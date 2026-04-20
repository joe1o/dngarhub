import express from 'express';
import { protect, isVendor } from '../middleware/auth.js';
import {
  createProduct,
  getProducts,
  getProductById,
  getMyProducts,
  updateProduct,
  deleteProduct,
  updateStock,
} from '../controllers/productController.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);

// Protected routes - Vendor only (specific routes before :id)
router.post('/', protect, isVendor, createProduct);
router.get('/vendor/my-products', protect, isVendor, getMyProducts);
router.put('/:id/stock', protect, isVendor, updateStock);

// Public route with ID (must be after specific routes)
router.get('/:id', getProductById);

// Protected routes with ID
router.put('/:id', protect, isVendor, updateProduct);
router.delete('/:id', protect, isVendor, deleteProduct);

export default router;
