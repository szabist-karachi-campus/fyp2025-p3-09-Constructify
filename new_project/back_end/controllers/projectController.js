import { defaultEmptyResponse } from "../config/defaultResponses.js";
import { optionFormat, projectFormat } from "../config/formats.js";
import sendEmail from "../helpers/mailer.js";
import Project from "../models/Project.js";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defaultEmailFormat } from "../utils/defaultMailFormat.js";
import Notification from "../models/Notification.js";
import Bid from "../models/Bid.js";
import Company from "../models/Company.js";

export const getOnSellProjects = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    let query = { ownershipStatus: 'on_sell' };
    let skip = 0;
    let limit = 10;

    if (req.query.page && req.query.perPage) {
      skip = (req.query.page - 1) * req.query.perPage;
      limit = parseInt(req.query.perPage);
    }

    if (req.query.search) {
      const search = req.query.search;
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } }
      ];
    }

    if (req.query.completionStatus) {
      if (!['not_started', 'in_progress', 'completed'].includes(req.query.completionStatus)) {
        response.message = "Invalid completion status";
        return res.status(400).json(response);
      }
      query.completionStatus = req.query.completionStatus;
    }

    if (req.query.type) {
      query.type = req.query.type;
    }

    const [projects, total] = await Promise.all([
      Project.find(query)
        .populate('owner', 'name phone email')
        .populate('postedBy', 'name phone email')
        .limit(limit)
        .skip(skip),
      Project.countDocuments(query)
    ]);

    response.success = true;
    response.message = 'On-sell projects fetched successfully';
    response.total = total;
    response.projects = projects.map(project => projectFormat(project));
    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching on-sell projects: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const getOnSellProject = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const projectId = req.params.id;

    const project = await Project.findOne({
      _id: projectId,
      ownershipStatus: 'on_sell'
    })
      .populate('owner', 'id name phone email')
      .populate('postedBy', 'id name phone email');

    if (!project) {
      response.message = 'Project not found or not available for sale';
      response.errors = { general: 'No on-sell project found with the provided ID.' };
      return res.status(404).json(response);
    }

    response.success = true;
    response.message = 'On-sell project fetched successfully';
    response.project = projectFormat(project);

    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching on-sell project:', error);
    response.message = "Internal Server Error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const submitProjectBid = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id } = req.params;
    const { bidAmount, message } = req.body;
    const userId = req.user?.id;

    if(!req.user){
      response.message = "You are not allowed to perform this action.";
      return res.status(403).json(response);
    } 

    const project = await Project.findById(id).populate('owner');
    if (!project) {
      response.message = 'Project not found';
      return res.status(404).json(response);
    }

    if(req.user.id == project?.owner?.id){
      response.message = "You already own this project.";
      return res.status(200).json(response);
    } 

    const newBid = new Bid({
      project: id,
      bidder: userId,
      amount: bidAmount,
      message,
      status: 'pending'
    });

    await newBid.save();

    const bids = await Bid.find({ project: id })
      .populate('bidder', 'name email')
      .sort({ createdAt: -1 });

    const generateBidTable = (bids) => {
      return `
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background-color: #f8f9fa;">
              <th style="padding: 12px; text-align: left; border: 1px solid #dee2e6;">Bidder</th>
              <th style="padding: 12px; text-align: left; border: 1px solid #dee2e6;">Email</th>
              <th style="padding: 12px; text-align: left; border: 1px solid #dee2e6;">Amount</th>
              <th style="padding: 12px; text-align: left; border: 1px solid #dee2e6;">Date</th>
              <th style="padding: 12px; text-align: left; border: 1px solid #dee2e6;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${bids.map(bid => `
              <tr>
                <td style="padding: 12px; border: 1px solid #dee2e6;">${bid.bidder?.name || 'Unknown'}</td>
                <td style="padding: 12px; border: 1px solid #dee2e6;">${bid.bidder?.email || 'Unknown'}</td>
                <td style="padding: 12px; border: 1px solid #dee2e6;">$${bid.amount.toLocaleString()}</td>
                <td style="padding: 12px; border: 1px solid #dee2e6;">${new Date(bid.createdAt).toLocaleDateString()}</td>
                <td style="padding: 12px; border: 1px solid #dee2e6; text-transform: capitalize;">${bid.status}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    };

    if (project.owner && project.owner.email) {
      await sendEmail(
        project.owner.email,
        `New Bid Received for ${project.name}`,
        `Hello ${project.owner.name},\n\nYou have received a new bid for your project "${project.name}".\n\nBid Amount: $${bidAmount}\nMessage: ${message}\n\nPlease log in to your account to review and respond to this bid.\n\nBest regards,\nYour Construction Marketplace Team`,
        {
          html: defaultEmailFormat(
            `New Bid Received for ${project.name}`,
            project.owner.name,
            `
              <p>You have received a new bid for your project <strong>${project.name}</strong>.</p>
              
              <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <h3 style="margin-top: 0;">Bid Details</h3>
                <p><strong>Amount:</strong> $${bidAmount}</p>
                <p><strong>Message:</strong> ${message}</p>
              </div>
              
              <h3>Bid History for ${project.name}</h3>
              ${generateBidTable(bids)}
              
              <p>Please log in to your account to review and respond to this bid.</p>
            `
          )
        }
      );
    }

    response.success = true;
    response.message = 'Bid submitted successfully';
    res.status(201).json(response);
  } catch (error) {
    console.error('Error submitting bid:', error);
    response.message = error.message || 'Internal server error';
    res.status(500).json(response);
  }
};

export const getProjects = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    let query = {};
    let skip = 0;
    let limit = 10;

    if (req.query.page && req.query.perPage) {
      skip = (req.query.page - 1) * req.query.perPage;
      limit = req.query.perPage;
    }

    if (req.user && req.user.role === 'company') {
      query.owner = req.user.id;
    }

    if (req.query.status) {
      if (!['not_started', 'in_progress', 'completed'].includes(req.query.status)) {
        response.message = "Invalid status";
        return res.status(400).json(response);
      }
      query.completionStatus = req.query.status;
    }

    if (req.query.search) {
      const search = req.query.search;
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } }
      ];
    }

    const [projects, total] = await Promise.all([
      Project.find(query)
        .populate('owner', 'id name phone email')
        .populate('postedBy', 'id name phone email')
        .limit(limit)
        .skip(skip),
      Project.countDocuments(query)
    ]);

    response.success = true;
    response.message = 'Projects fetched successfully';
    response.total = total;
    response.projects = projects.map(project => projectFormat(project));
    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching projects: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};


export const deleteProject = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id } = req.params;

    const project = await Project.findById(id).populate('owner');
    if (!project) {
      response.message = "Project not found";
      return res.status(404).json(response);
    }

    await Project.findByIdAndDelete(id);

    if (project.owner && project.owner.email) {
      sendEmail(
        project.owner.email,
        'Project Deleted Notification',
        `Hello ${project.owner.name},\n\nWe regret to inform you that your project "${project.name}" has been deleted from our system.`,
        {
          html: defaultEmailFormat(
            "Project Deleted Notification",
            project.owner.name,
            `
            <p>We regret to inform you that your project <strong>${project.name}</strong> has been deleted from our system.</p>
            <p>Project details:</p>
            <ul>
              <li>Name: ${project.name}</li>
              <li>ID: ${project._id}</li>
              <li>Created: ${new Date(project.createdAt).toLocaleDateString()}</li>
            </ul>
            <p>If you believe this was a mistake, please contact us immediately.</p>
            `
          )
        }
      );
    }

    response.success = true;
    response.message = "Project deleted successfully";
    res.status(200).json(response);
  } catch (error) {
    console.error("Error deleting project: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const getProjectById = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const projectId = req.params.id;

    const project = await Project.findById(projectId)
      .populate('owner', 'id name phone email')
      .populate('postedBy', 'id name phone email');

    if (!project) {
      response.message = 'Project not found';
      response.errors = { ...response.errors, general: 'No project found with the provided ID.' };
      return res.status(404).json(response);
    }

    if (req.user.role == 'company' && req.user.id !== project.owner.id) {
      response.message = 'Access Denied';
      response.errors = { ...response.errors, general: 'You are not allowed to access this project.' };
      return res.status(404).json(response);
    }

    if (!project) {
      response.message = 'Project not found';
      response.errors = { ...response.errors, general: 'No project found with the provided ID.' };
      return res.status(404).json(response);
    }

    response.success = true;
    response.message = 'Project fetched successfully';
    response.project = projectFormat(project);

    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching project:', error);
    response.message = "Internal Server Error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const createProject = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    let {
      name,
      description,
      address,
      type,
      owner,
      postedBy,
      progress,
      laborCount,
      isActive,
      completionStatus,
      approvalStatus,
      ownershipStatus,
      startDate,
      estimatedCompletionDate,
      notes,
      estimatedCost,
      activeJobs,
      materialNeeds,
      latitude,
      longitude,
      budget,
      ownership
    } = req.body;

    if (req.user && req.user.role == 'company') {
      const company = await Company.findById(req.user.id);
      if (!company) {
        response.message = "Company not found";
        return res.status(404).json(response);
      }

      const projectsCount = await Project.countDocuments({ owner: req.user.id });

      if ((company.package === 'free' || company.package === null || company.package === undefined) && projectsCount >= 5) {
        response.message = "Free package limit reached (max 5 projects). Upgrade to create more projects.";
        return res.status(403).json(response);
      } else if (company.package === 'starter' && projectsCount >= 20) {
        response.message = "Starter package limit reached (max 20 projects). Upgrade to create more projects.";
        return res.status(403).json(response);
      }

      postedBy = req.user.id;
      owner = req.user.id;
    }

    console.log(name, type, owner, postedBy)

    if (!name || !type || !owner || !postedBy) {
      response.message = "Missing required fields";
      return res.status(400).json(response);
    }

    let imagePath;
    if (req.file) {
      imagePath = `/uploads/projects/${req.file.filename}`;
    }

    const newProject = new Project({
      name,
      description,
      address,
      type,
      owner,
      postedBy,
      progress: progress || 0,
      laborCount: laborCount || 0,
      isActive: isActive !== undefined ? isActive : true,
      completionStatus: completionStatus || 'not_started',
      approvalStatus: approvalStatus || 'pending',
      ownershipStatus: ownershipStatus || 'owned',
      startDate,
      estimatedCompletionDate,
      notes,
      estimatedCost: estimatedCost || 0,
      activeJobs: activeJobs || 0,
      materialNeeds: materialNeeds || 0,
      latitude,
      longitude,
      budget: budget || 0,
      ownership,
      image: imagePath || null
    });

    const savedProject = await newProject.save();

    const populatedProject = await Project.findById(savedProject._id)
      .populate('owner', 'name phone email')
      .populate('postedBy', 'name phone email');

    response.success = true;
    response.message = 'Project created successfully';
    response.project = projectFormat(populatedProject);

    res.status(201).json(response);
  } catch (error) {
    console.error("Error creating project:", error);

    if (req.file) {
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const filePath = path.join(__dirname, '../../public/uploads/projects', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, err => {
          if (err) console.error('Error cleaning up file:', err);
        });
      }
    }

    if (error.name === 'ValidationError') {
      response.message = "Validation error";
      response.errors = {};
      Object.keys(error.errors).forEach((key) => {
        response.errors[key] = error.errors[key].message;
      });
      return res.status(400).json(response);
    }

    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const updateProject = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id } = req.params;

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    const project = await Project.findById(id).populate('owner', 'id name email');
    if (!project) {
      response.success = false;
      response.message = "Project not found";
      return res.status(404).json(response);
    }
    
    if (req.user?.role == 'company' && req?.user?.id !== project?.owner?.id) {
      response.message = 'Access Denied';
      response.errors = { ...response.errors, general: 'You are not allowed to access this project.' };
      return res.status(404).json(response);
    }

    if (req.file) {
      if (project.image) {
        const oldImagePath = path.join(__dirname, '../../public', project.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlink(oldImagePath, (err) => {
            if (err) console.error('Error deleting old image:', err);
          });
        }
      }
      project.image = `/uploads/projects/${req.file.filename}`;
    }

    const fieldsToUpdate = [
      'name',
      'description',
      'address',
      'type',
      'progress',
      'laborCount',
      'completionStatus',
      'approvalStatus',
      'ownershipStatus',
      'startDate',
      'estimatedCompletionDate',
      'notes',
      'estimatedCost',
      'activeJobs',
      'materialNeeds',
      'latitude',
      'longitude',
      'budget'
    ];

    const originalOwnershipStatus = project.ownershipStatus;
    const newOwnershipStatus = req.body.ownershipStatus;
    const isOwnershipChanging = newOwnershipStatus && 
                               newOwnershipStatus !== originalOwnershipStatus;

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        if ((field === 'startDate' || field === 'estimatedCompletionDate') && req.body[field]) {
          project[field] = new Date(req.body[field]);
        } else {
          project[field] = req.body[field];
        }
      }
    });

    const updatedProject = await project.save();

    if (isOwnershipChanging) {
      let action, message;
      
      if (newOwnershipStatus === 'on_sell') {
        action = 'Put On Sale';
        message = `Your project "${updatedProject.name}" has been listed for sale.`;
      } else if (newOwnershipStatus === 'owned') {
        action = 'Removed From Sale';
        message = `Your project "${updatedProject.name}" is no longer listed for sale.`;
      } else {
        action = 'Ownership Status Changed';
        message = `The ownership status of your project "${updatedProject.name}" has been changed to ${newOwnershipStatus}.`;
      }

      await sendEmail(
        updatedProject.owner.email,
        `Project ${action}`,
        message,
        {
          html: defaultEmailFormat(
            `Project ${action}`,
            updatedProject.owner.name,
            `
              <p>${message}</p>
              <p>Project Details:</p>
              <ul>
                <li>Name: ${updatedProject.name}</li>
                <li>Status: ${updatedProject.ownershipStatus.replace('_', ' ')}</li>
                <li>Type: ${updatedProject.type}</li>
              </ul>
              <p>If you did not make this change, please contact support immediately.</p>
            `
          )
        }
      );
    }

    if(updatedProject?.owner) {
      await Notification.create({
          image: updatedProject?.image,
          icon: updatedProject?.name.charAt(0),
          recipient: updatedProject?.owner?._id, 
          recipientType: 'Company',
          from: updatedProject?.owner?._id,
          fromType: 'Company',
          name: 'Project Update',
          message: `Project ${updatedProject?.name} updated.`,
          type: 'project-update',
          data: JSON.stringify({
          projectId: updatedProject?._id,
        })
      })

      sendEmail(
        updatedProject?.owner?.email,
        'Project Updated',
        `Your company's project has been updated.`,
        {
          html: defaultEmailFormat(
            "Project Updated",
            updatedProject.name,
            `<p>Your registered project in our system has been updated.</p>`
          )
        }
      );
    }

    response.success = true;
    response.message = "Project updated successfully";
    response.project = projectFormat(updatedProject);
    return res.status(200).json(response);

  } catch (error) {
    console.error("Error updating project:", error);

    if (req.file) {
      const filePath = path.join(__dirname, '../../public/uploads/projects', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, err => {
          if (err) console.error('Error cleaning up file:', err);
        });
      }
    }

    response.message = error.message || "Internal server error";
    return res.status(500).json(response);
  }
};

export const getProjectsAsOption = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    let query = {};

    if (req.user && req.user.role == 'company') {
      query.owner = req.user.id;
    }

    const projects = await Project.find(query);

    response.success = true;
    response.message = 'Projects as option fetched';
    response.projects = projects.map(project => optionFormat(project, 'id', 'name'));
    res.status(200).json(response);
  } catch (error) {
    console.error("Error deleting company: ", error);
    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
}

export default {
  getProjects,
  deleteProject,
  getProjectById,
  createProject,
  updateProject,
  getProjectsAsOption,
  getOnSellProjects,
  getOnSellProject,
  submitProjectBid,
};
