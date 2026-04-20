import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Shared pages
import Login from './pages/shared/Login';
import Signup from './pages/shared/Signup';
import Home from './pages/shared/Home';
import Chat from './pages/shared/Chat';

// Buyer pages
import AnimalDetail from './pages/buyer/AnimalDetail';
import ProductDetail from './pages/buyer/ProductDetail';
import Cart from './pages/buyer/Cart';
import Favorites from './pages/buyer/Favorites';
import Account from './pages/buyer/Account';
import Checkout from './pages/buyer/Checkout';
import Orders from './pages/buyer/Orders';
import OrderDetail from './pages/buyer/OrderDetail';
import BuyerMandis from './pages/buyer/Mandis';
import MandiAnimals from './pages/buyer/MandiAnimals';

// Seller pages
import Dashboard from './pages/seller/Dashboard';
import AddListing from './pages/seller/AddListing';
import MyListings from './pages/seller/MyListings';
import MyProducts from './pages/seller/MyProducts';
import EditListing from './pages/seller/EditListing';
import EditProduct from './pages/seller/EditProduct';
import VendorOrders from './pages/seller/VendorOrders';
import Profile from './pages/seller/Profile';
import Analytics from './pages/seller/Analytics';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/Users';
import AdminReports from './pages/admin/Reports';
import GenerateReports from './pages/admin/GenerateReports';
import AdminMandis from './pages/admin/Mandis';
import ManageListings from './pages/admin/ManageListings';

import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/animals/:id" element={<AnimalDetail />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/account" element={<Account />} />
          <Route path="/mandis" element={<BuyerMandis />} />
          <Route path="/mandi/:mandiId/animals" element={<MandiAnimals />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/chat/:chatId" element={<Chat />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/vendor-orders" element={<VendorOrders />} />
          
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          {/* Protected routes - Seller Dashboard */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/analytics" 
            element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/add-listing" 
            element={
              <ProtectedRoute>
                <AddListing />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/my-listings" 
            element={
              <ProtectedRoute>
                <MyListings />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/my-products" 
            element={
              <ProtectedRoute>
                <MyProducts />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/edit-listing/:id" 
            element={
              <ProtectedRoute>
                <EditListing />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/edit-product/:id" 
            element={
              <ProtectedRoute>
                <EditProduct />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute>
                <AdminUsers />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin/reports" 
            element={
              <ProtectedRoute>
                <AdminReports />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin/generate-reports" 
            element={
              <ProtectedRoute>
                <GenerateReports />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin/mandis" 
            element={
              <ProtectedRoute>
                <AdminMandis />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/admin/listings" 
            element={
              <ProtectedRoute>
                <ManageListings />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
