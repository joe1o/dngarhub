import express from 'express';
import {
  createOrder,
  getBuyerOrders,
  getVendorOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Create order
router.post('/', protect, createOrder);

// Get buyer's orders
router.get('/buyer', protect, getBuyerOrders);

// Get vendor's orders
router.get('/vendor', protect, getVendorOrders);

// Get single order
router.get('/:id', protect, getOrderById);

// Update order status (vendor only)
router.put('/:id/status', protect, updateOrderStatus);

// Cancel order (buyer only)
router.put('/:id/cancel', protect, cancelOrder);

export default router;
