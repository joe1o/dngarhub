import express from 'express';
import {
  createAnimal,
  getAnimals,
  getAnimalById,
  updateAnimal,
  deleteAnimal,
  markAsSold,
  getSellerAnimals,
} from '../controllers/animalController.js';
import { protect, isSeller } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getAnimals); // Get all approved animals with filters
router.get('/:id', getAnimalById); // Get single animal details

// Protected routes (require authentication)
router.post('/', protect, isSeller, createAnimal); // Create new listing
router.put('/:id', protect, updateAnimal); // Update listing (only owner)
router.delete('/:id', protect, deleteAnimal); // Delete listing (only owner)
router.put('/:id/sold', protect, markAsSold); // Mark as sold

// Seller dashboard
router.get('/seller/my-listings', protect, isSeller, getSellerAnimals); // Get seller's own animals

export default router;
