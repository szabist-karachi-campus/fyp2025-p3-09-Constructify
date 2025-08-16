// controllers/JobFormController.js
import JobForm from '../models/JobForm.js';

const JobFormController = {
  submitApplication: async (req, res) => {
    try {
      const { fullName, email, phoneNumber, experienceLevel, coverLetter } = req.body;
      const cvFile = req.file;

      if (!cvFile) {
        return res.status(400).json({ message: 'CV file is required' });
      }

      const newApplication = new JobForm({
        fullName,
        email,
        phoneNumber,
        experienceLevel,
        coverLetter,
        cvFilePath: cvFile.path,
      });

      await newApplication.save();
      res.status(201).json({ message: 'Application submitted successfully' });
    } catch (error) {
      console.error('Error submitting application:', error);
      res.status(500).json({ message: 'Server error. Could not submit application.' });
    }
  },
};

export default JobFormController;
