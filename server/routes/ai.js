import express from 'express';
import { analyzeAnimalImage } from '../controllers/aiController.js';
import { protect, isSeller } from '../middleware/auth.js';

const router = express.Router();

// AI image analysis endpoint
router.post('/analyze', protect, isSeller, analyzeAnimalImage);

export default router;
