import express from 'express';
import { createReport } from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/reports
// @desc    Create a new report (for buyers/users)
// @access  Private
router.post('/', protect, createReport);

export default router;
