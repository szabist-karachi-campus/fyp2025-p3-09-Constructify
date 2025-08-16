import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Admin from '../models/Admin.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import JobApplication from '../models/JobApplication.js';
import Notification from '../models/Notification.js';
import Product from '../models/Product.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import Verification from '../models/Verification.js';

// Load environment variables
dotenv.config();

// MongoDB connection URI
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/constructify';

// Connect to MongoDB
const connectDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected:', MONGO_URI);
  } catch (err) {
    console.error('MongoDB Connection Error:', err.message);
    process.exit(1);
  }
};

// Hash password helper
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

// Clear existing data
const clearDatabase = async () => {
  try {
    console.log('Clearing database...');
    await Admin.deleteMany();
    await Company.deleteMany();
    await Job.deleteMany();
    await JobApplication.deleteMany();
    await Notification.deleteMany();
    await Product.deleteMany();
    await Project.deleteMany();
    await User.deleteMany();
    await Verification.deleteMany();
    console.log('Database cleared successfully');
  } catch (err) {
    console.error('Error clearing database:', err.message);
    process.exit(1);
  }
};

// Construction-specific data generators
const generateConstructionProjects = (companyId) => {
  return [
    {
      name: 'Downtown Office Tower',
      description: '35-story commercial office building in central business district',
      image: 'https://example.com/projects/office-tower.jpg',
      address: '100 Business Ave, Metropolis',
      type: 'commercial',
      owner: companyId,
      postedBy: companyId,
      progress: 65,
      laborCount: 120,
      completionStatus: 'in_progress',
      approvalStatus: 'approved',
      ownershipStatus: 'owned',
      startDate: new Date('2022-05-15'),
      estimatedCompletionDate: new Date('2024-08-30'),
      estimatedCost: 85000000,
      latitude: 34.0522,
      longitude: -118.2437,
      budget: 90000000,
      materialNeeds: 850
    },
    {
      name: 'Riverfront Suspension Bridge',
      description: '1.2km suspension bridge connecting north and south districts',
      image: 'https://example.com/projects/bridge.jpg',
      address: 'Riverfront Highway, Metropolis',
      type: 'infrastructure',
      owner: companyId,
      postedBy: companyId,
      progress: 30,
      laborCount: 85,
      completionStatus: 'in_progress',
      approvalStatus: 'approved',
      ownershipStatus: 'owned',
      startDate: new Date('2023-02-10'),
      estimatedCompletionDate: new Date('2025-11-15'),
      estimatedCost: 120000000,
      latitude: 34.0580,
      longitude: -118.2500,
      budget: 125000000,
      materialNeeds: 1200
    },
    {
      name: 'Greenfield Residential Complex',
      description: '250-unit luxury apartment complex with amenities',
      image: 'https://example.com/projects/residential.jpg',
      address: '500 Suburban Lane, Metropolis',
      type: 'residential',
      owner: companyId,
      postedBy: companyId,
      progress: 15,
      laborCount: 60,
      completionStatus: 'in_progress',
      approvalStatus: 'approved',
      ownershipStatus: 'owned',
      startDate: new Date('2023-06-01'),
      estimatedCompletionDate: new Date('2026-03-31'),
      estimatedCost: 75000000,
      latitude: 34.0400,
      longitude: -118.2600,
      budget: 80000000,
      materialNeeds: 950
    },
    {
      name: 'Hospital Renovation',
      description: 'Complete renovation of Metropolitan General Hospital',
      image: 'https://example.com/projects/hospital.jpg',
      address: '300 Health Street, Metropolis',
      type: 'healthcare',
      owner: companyId,
      postedBy: companyId,
      progress: 40,
      laborCount: 95,
      completionStatus: 'in_progress',
      approvalStatus: 'approved',
      ownershipStatus: 'owned',
      startDate: new Date('2022-11-01'),
      estimatedCompletionDate: new Date('2024-12-15'),
      estimatedCost: 60000000,
      latitude: 34.0480,
      longitude: -118.2550,
      budget: 65000000,
      materialNeeds: 700
    }
  ];
};

const generateConstructionJobs = (companyId, projects) => {
  return [
    {
      name: 'Construction Project Manager',
      company: companyId,
      project: projects[0]._id,
      description: 'Oversee all aspects of the Downtown Office Tower construction project',
      requirements: [
        '10+ years construction management experience',
        'PMP certification preferred',
        'High-rise construction experience'
      ],
      location: 'Metropolis, CA',
      jobType: 'full-time',
      salary: {
        amount: 110000,
        currency: 'USD',
        isNegotiable: true
      },
      category: 'Management',
      skillsRequired: ['Project Management', 'Budgeting', 'Team Leadership'],
      status: 'published',
      deadline: new Date('2023-12-15'),
      applicationsCount: 8
    },
    {
      name: 'Structural Engineer',
      company: companyId,
      project: projects[1]._id,
      description: 'Design and oversee structural elements of the Riverfront Suspension Bridge',
      requirements: [
        'Professional Engineer (PE) license',
        '5+ years bridge design experience',
        'Masters in Civil Engineering'
      ],
      location: 'Metropolis, CA',
      jobType: 'full-time',
      salary: {
        amount: 95000,
        currency: 'USD',
        isNegotiable: false
      },
      category: 'Engineering',
      skillsRequired: ['Structural Analysis', 'CAD', 'Bridge Design'],
      status: 'published',
      deadline: new Date('2023-11-30'),
      applicationsCount: 5
    },
    {
      name: 'Site Supervisor',
      company: companyId,
      project: projects[2]._id,
      description: 'Daily on-site supervision of Greenfield Residential Complex construction',
      requirements: [
        '5+ years construction supervision',
        'OSHA 30 certification',
        'Residential construction experience'
      ],
      location: 'Metropolis, CA',
      jobType: 'full-time',
      salary: {
        amount: 75000,
        currency: 'USD',
        isNegotiable: true
      },
      category: 'Supervision',
      skillsRequired: ['Construction Supervision', 'Safety Compliance', 'Scheduling'],
      status: 'published',
      deadline: new Date('2023-12-01'),
      applicationsCount: 12
    },
    {
      name: 'HVAC Technician',
      company: companyId,
      project: projects[3]._id,
      description: 'Install and maintain HVAC systems for Hospital Renovation project',
      requirements: [
        'HVAC certification',
        '3+ years commercial HVAC experience',
        'Healthcare facility experience preferred'
      ],
      location: 'Metropolis, CA',
      jobType: 'contract',
      salary: {
        amount: 35,
        currency: 'USD',
        isNegotiable: false
      },
      category: 'Skilled Trade',
      skillsRequired: ['HVAC Installation', 'System Maintenance', 'Blueprint Reading'],
      status: 'published',
      deadline: new Date('2023-11-15'),
      applicationsCount: 6
    }
  ];
};

const generateConstructionProducts = (userId) => {
  return [
    {
      name: 'Portland Cement Type I',
      mainImage: 'https://example.com/products/cement.jpg',
      company: 'Construction Materials Inc.',
      address: '200 Industrial Park, Metropolis',
      quality: 'Premium',
      description: 'General purpose cement for all construction applications',
      category: 'Construction Materials',
      subCategory: 'Cement',
      tags: ['cement', 'binding', 'construction'],
      price: 12.50,
      discount: 0,
      stock: 5000,
      unit: "50kg bags",
      specifications: {
        color: "Gray",
        material: "Portland cement",
        weight: "50kg",
        settingTime: "45 minutes"
      },
      status: "approved",
      featured: true,
      addedBy: userId
    },
    {
      name: 'Rebar #5 (16mm)',
      mainImage: 'https://example.com/products/rebar.jpg',
      company: 'Steel Products Co.',
      address: '150 Foundry Road, Metropolis',
      quality: 'Industrial',
      description: 'Deformed steel reinforcing bar for concrete construction',
      category: 'Construction Materials',
      subCategory: 'Rebar',
      tags: ['steel', 'rebar', 'reinforcement'],
      price: 0.85,
      discount: 0.05,
      stock: 20000,
      unit: "meter",
      specifications: {
        diameter: "16mm",
        material: "Carbon steel",
        yieldStrength: "420 MPa",
        length: "12m"
      },
      status: "approved",
      featured: false,
      addedBy: userId
    },
    {
      name: 'Structural Steel Beam (W12x26)',
      mainImage: 'https://example.com/products/steel-beam.jpg',
      company: 'Metro Steel Suppliers',
      address: '300 Foundry Road, Metropolis',
      quality: 'Structural',
      description: 'American standard wide flange beam for structural applications',
      category: 'Construction Materials',
      subCategory: 'Structural Steel',
      tags: ['steel', 'beam', 'structural'],
      price: 3.20,
      discount: 0,
      stock: 500,
      unit: "foot",
      specifications: {
        depth: "12.22 in",
        width: "6.49 in",
        weight: "26 lb/ft",
        material: "ASTM A992"
      },
      status: "approved",
      featured: true,
      addedBy: userId
    }
  ];
};

// Seed data
const seedDatabase = async () => {
  try {
    console.log('Seeding database...');

    // Create Admin
    const admin = await Admin.create({
      name: 'Construction Admin',
      email: 'admin@constructify.com',
      phone: '5551001001',
      password: await hashPassword('Admin@1234'),
      image: 'https://example.com/construction-admin.jpg'
    });

    // Create Construction Company
    const constructionCompany = await Company.create({
      name: 'Metropolis Construction Group',
      email: 'info@metropolisconstruction.com',
      phone: '5552002002',
      description: 'Full-service construction firm specializing in commercial, residential, and infrastructure projects',
      password: await hashPassword('Construction@2023'),
      image: 'https://example.com/metropolis-construction.jpg',
      address: '100 Builder Street, Metropolis, CA 90210',
      website: 'https://metropolisconstruction.com',
      establishedYear: '1995',
      status: 'approved',
      verified: true
    });

    // Create Projects
    const projects = await Project.insertMany(
      generateConstructionProjects(constructionCompany._id)
    );
    console.log(`Created ${projects.length} construction projects`);

    // Create Jobs
    const jobs = await Job.insertMany(
      generateConstructionJobs(constructionCompany._id, projects)
    );
    console.log(`Created ${jobs.length} construction jobs`);

    // Create Users (Construction Professionals)
    const projectManager = await User.create({
      name: 'Robert Johnson',
      email: 'r.johnson@example.com',
      phone: '5553003003',
      password: await hashPassword('Project@123'),
      image: 'https://example.com/project-manager.jpg',
      verified: true
    });

    const civilEngineer = await User.create({
      name: 'Sarah Williams',
      email: 's.williams@example.com',
      phone: '5554004004',
      password: await hashPassword('Engineer@123'),
      image: 'https://example.com/civil-engineer.jpg',
      verified: true
    });

    // Create Job Applications
    await JobApplication.create([
      {
        job: jobs[0]._id, // Project Manager position
        user: projectManager._id,
        status: 'reviewed',
        coverLetter: 'I have successfully managed 5 high-rise construction projects in the past 8 years...',
        resume: {
          url: 'https://example.com/resumes/robert-johnson.pdf',
          name: 'Robert_Johnson_Resume.pdf'
        },
        answers: [
          {
            question: 'What was the largest project you managed?',
            answer: 'A 45-story mixed-use tower with $120M budget'
          }
        ]
      },
      {
        job: jobs[1]._id, // Structural Engineer position
        user: civilEngineer._id,
        status: 'shortlisted',
        coverLetter: 'As a licensed PE with bridge design expertise, I would bring valuable skills to your team...',
        resume: {
          url: 'https://example.com/resumes/sarah-williams.pdf',
          name: 'Sarah_Williams_Resume.pdf'
        }
      }
    ]);

    // Create Construction Products
    await Product.insertMany(
      generateConstructionProducts(projectManager._id)
    );
    console.log('Created construction products');

    // Create Notifications
    await Notification.create([
      {
        recipient: admin._id,
        recipientType: 'Admin',
        from: constructionCompany._id,
        fromType: 'Company',
        name: 'New Project Started',
        message: 'Metropolis Construction Group has started the Downtown Office Tower project',
        type: 'project',
        data: { projectId: projects[0]._id }
      },
      {
        recipient: projectManager._id,
        recipientType: 'User',
        name: 'Application Update',
        message: 'Your application for Construction Project Manager has been reviewed',
        type: 'application',
        data: { jobId: jobs[0]._id }
      }
    ]);

    // Create Verification
    await Verification.create({
      email: 'newcontractor@example.com',
      code: '654321',
      account: 'user'
    });

    console.log('Construction database seeded successfully');
  } catch (err) {
    console.error('Error seeding database:', err.message);
    process.exit(1);
  }
};

// Run the seeder
const runSeeder = async () => {
  try {
    await connectDB();
    await clearDatabase();
    await seedDatabase();
  } catch (err) {
    console.error('Seeder error:', err.message);
  } finally {
    mongoose.disconnect();
    process.exit(0);
  }
};

runSeeder();