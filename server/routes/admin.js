import express from 'express';
import {
  getPendingListings,
  approveAnimal,
  rejectAnimal,
  getAdminStats,
  getAllUsers,
  toggleBanUser,
  toggleVerifyUser,
  getAllReports,
  resolveReport,
  dismissReport,
  getAllMandis,
  createMandi,
  updateMandi,
  deleteMandi,
  getAllAnimals,
  getAllProducts,
  deleteAnimal,
  deleteProduct,
  approveProduct,
  rejectProduct,
} from '../controllers/adminController.js';
import {
  generateSalesReportPDF,
  generateSalesReportExcel,
  generateUsersReportPDF,
  generateUsersReportExcel,
  generateListingsReportPDF,
  generateListingsReportExcel,
} from '../controllers/reportController.js';
import { protect, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// All routes require admin authentication
router.use(protect);
router.use(isAdmin);

// Admin stats
router.get('/stats', getAdminStats);

// Pending listings management
router.get('/pending-listings', getPendingListings);
router.put('/approve/:id', approveAnimal);
router.put('/reject/:id', rejectAnimal);

// Animals management
router.get('/animals', getAllAnimals);
router.delete('/animals/:id', deleteAnimal);
router.put('/animals/:id/approve', approveAnimal);
router.put('/animals/:id/reject', rejectAnimal);

// Products management
router.get('/products', getAllProducts);
router.delete('/products/:id', deleteProduct);
router.put('/products/:id/approve', approveProduct);
router.put('/products/:id/reject', rejectProduct);

// User management
router.get('/users', getAllUsers);
router.put('/users/:id/ban', toggleBanUser);
router.put('/users/:id/verify', toggleVerifyUser);

// Reports management
router.get('/reports', getAllReports);
router.put('/reports/:id/resolve', resolveReport);
router.put('/reports/:id/dismiss', dismissReport);

// Mandis management
router.get('/mandis', getAllMandis);
router.post('/mandis', createMandi);
router.put('/mandis/:id', updateMandi);
router.delete('/mandis/:id', deleteMandi);

// Report Downloads
router.get('/reports/sales/pdf', generateSalesReportPDF);
router.get('/reports/sales/excel', generateSalesReportExcel);
router.get('/reports/users/pdf', generateUsersReportPDF);
router.get('/reports/users/excel', generateUsersReportExcel);
router.get('/reports/listings/pdf', generateListingsReportPDF);
router.get('/reports/listings/excel', generateListingsReportExcel);

export default router;
