import express from 'express';
import multer from 'multer';
import path from 'path';
import JobFormController from '../controllers/JobFormController.js';

const router = express.Router();

// Ensure uploads/ exists or create it manually before running
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = /pdf|doc|docx/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowed.test(file.mimetype);
    if (ext && mimetype) return cb(null, true);
    cb(new Error('Only .pdf, .doc, .docx files are allowed'));
  },
});

// ✅ Route: POST /apply-job
router.post('/apply-job', upload.single('cv'), JobFormController.submitApplication);

export default router;

