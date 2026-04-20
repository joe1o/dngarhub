import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  getFavorites,
  addToFavorites,
  removeFromFavorites,
  toggleFavorite,
  clearFavorites
} from '../controllers/favoriteController.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/', getFavorites);
router.post('/', addToFavorites);
router.post('/toggle', toggleFavorite);
router.delete('/:itemId', removeFromFavorites);
router.delete('/', clearFavorites);

export default router;
