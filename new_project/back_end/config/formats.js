 const formatDate = (date) => {
    if (!date) return null;
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit', 
        hourCycle: 'h23'
    };
    return new Date(date).toLocaleDateString('en-US', options);
};

export const projectFormat = (project) => {
    if(!project) return null;

    return {
        id: project._id,
        image: project.image ? `${process.env.APP_URL}${project.image}` : null,
        name: project.name,
        description: project.description,
        address: project.address,
        type: project.type,
        owner: project.owner
            ? {
                id: project.owner._id,
                name: project.owner.name,
                phone: project.owner.phone,
                email: project.owner.email,
            }
            : null,
        postedBy: project.postedBy
            ? {
                id: project.postedBy._id,
                name: project.postedBy.name,
                phone: project.postedBy.phone,
                email: project.postedBy.email,
            }
            : null,
        progress: project.progress,
        laborCount: project.laborCount,
        isActive: project.isActive,
        completionStatus: project.completionStatus,
        approvalStatus: project.approvalStatus,
        startDate: project.startDate,
        formattedStartDate: formatDate(project.startDate),
        estimatedCompletionDate: project.estimatedCompletionDate,
        formattedEstimatedCompletionDate: formatDate(project.estimatedCompletionDate),
        notes: project.notes,
        estimatedCost: project.estimatedCost,
        activeJobs: project.activeJobs,
        materialNeeds: project.materialNeeds,
        latitude: project.latitude || 0,
        longitude: project.longitude || 0,
        budget: project.budget || 0,
        ownershipStatus: project.ownershipStatus,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
        formattedCreatedAt: formatDate(project.createdAt),
        formattedUpdatedAt: formatDate(project.updatedAt)
    }
}

 export const userFormat = (user) => {
    return {
        id: user._id,
        image: user.image ? `${process.env.APP_URL}${user.image}` : null,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        companyId: user.companyId,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        formattedCreatedAt: formatDate(user.createdAt),
        formattedUpdatedAt: formatDate(user.updatedAt)
   }
}

export const companyFormat = (company) => {
    return {
        id: company._id,
        image: company.image ? `${process.env.APP_URL}${company.image}` : null,
        name: company.name,
        email: company.email,
        phone: company.phone,
        status: company.status,
        verified: company.verified,
        description: company.description,
        role: company.role,
        createdAt: company.createdAt,
        updatedAt: company.updatedAt,
        formattedCreatedAt: formatDate(company.createdAt),
        formattedUpdatedAt: formatDate(company.updatedAt)
    }
}

export const adminFormat = (admin) => {
    return {
        id: admin._id,
        image: admin.image ? `${process.env.APP_URL}${admin.image}` : null,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        role: admin.role,
        createdAt: admin.createdAt,
        updatedAt: admin.updatedAt,
        formattedCreatedAt: formatDate(admin.createdAt),
        formattedUpdatedAt: formatDate(admin.updatedAt)
    }
}

export const productFormat = (product) => {
    if(!product) return null;

    return {
        id: product._id,
        image: product.image ? `${process.env.APP_URL}${product.image}` : null,
        name: product.name,
        company: product.company,
        website: product.website,
        address: product.address,
        quality: product.quality,
        description: product.description,
        category: product.category,
        tags: product.tags,
        status: product.status,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
        formattedCreatedAt: formatDate(product.createdAt),
        formattedUpdatedAt: formatDate(product.updatedAt)
    }
}

export const notificationFormat = (notification) => {
    if(!notification) return null;

    return {
        id: notification._id,
        image: notification.image ? `${process.env.APP_URL}${notification.image}` : null,
        icon: notification.icon,
        from: notification.from,
        fromType: notification.fromType,
        read: notification.isRead,
        message: notification.message,
        name: notification.name,
        type: notification.type,
        data: notification.data,
        createdAt: notification.createdAt,
        updatedAt: notification.updatedAt,
        formattedCreatedAt: formatDate(notification.createdAt),
        formattedUpdatedAt: formatDate(notification.updatedAt)
    }
}

export const jobFormat = (job) => {
    if(!job) return null;

    return {
        id: job._id,
        name: job.name,        
        company: job.company
            ? {
                id: job.company._id,
                name: job.company.name,
                name: job.company.name,
                phone: job.company.phone,
                image: job.company.image ? `${process.env.APP_URL}${job.company.image}` : null,
            } : null,
        project: job.project
            ? {
                id: job.project._id,
                name: job.project.name,
                image: job.project.image ? `${process.env.APP_URL}${job.project.image}` : null,
                latitude: job.project.latitude,
                longitude: job.project.longitude,
                address: job.project.address
            } : null,
        description: job.description,
        requirements: job.requirements,
        location: job.location,
        jobType: job.jobType,
        salary: job.salary,
        category: job.category,
        skillsRequired: job.skillsRequired,
        status: job.status,
        deadline: job.deadline,
        formattedDeadline: formatDate(job.deadline),
        applicationsCount: job.applicationsCount,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
        formattedCreatedAt: formatDate(job.createdAt),
        formattedUpdatedAt: formatDate(job.updatedAt)
    }
}

export const jobApplicationFormat = (application) => {
    if (!application) return null;

    return {
        id: application._id,
        job: application.job
            ? {
                id: application.job._id,
                name: application.job.name,
                company: application.job.company
                    ? {
                        id: application.job.company._id,
                        name: application.job.company.name,
                        image: application.job.company.image ? `${process.env.APP_URL}${application.job.company.image}` : null,
                    } : null
            } : null,
        user: application.user
            ? {
                id: application.user._id,
                name: application.user.name,
                email: application.user.email,
                image: application.user.image ? `${process.env.APP_URL}${application.user.image}` : null,
            } : null,
        status: application.status,
        coverLetter: application.coverLetter,
        resume: application.resume,
        answers: application.answers,
        createdAt: application.createdAt,
        updatedAt: application.updatedAt,
        formattedCreatedAt: formatDate(application.createdAt),
        formattedUpdatedAt: formatDate(application.updatedAt)
    }
}

export const optionFormat = (entity, value, label) => {
    if (!entity) return null;

    return {
        value: entity[value],
        label: entity[label]
    }
}

export const queryFormat = (query) => {
  if (!query) return null;

  return {
    id: query._id || query.id,
    name: query.name,
    email: query.email,
    message: query.message, 
    responded: query.responded,
    createdAt: query.createdAt,
    updatedAt: query.updatedAt,
    formattedCreatedAt: formatDate(query.createdAt),
    formattedUpdatedAt: formatDate(query.updatedAt)
  };
};