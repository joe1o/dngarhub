import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import fileUpload from 'express-fileupload';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/database.js';
import connectCloudinary from './config/cloudinary.js';

// Import routes
import authRoutes from './routes/auth.js';
import animalRoutes from './routes/animals.js';
import aiRoutes from './routes/ai.js';
import adminRoutes from './routes/admin.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import favoriteRoutes from './routes/favorites.js';
import chatRoutes from './routes/chat.js';
import orderRoutes from './routes/orders.js';
import reportRoutes from './routes/reports.js';
import mandiRoutes from './routes/mandis.js';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Initialize Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  },
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Parse cookies

// File upload middleware
app.use(fileUpload({
  useTempFiles: true,
  tempFileDir: '/tmp/',
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max file size
}));

// CORS Configuration (IMPORTANT for cookies)
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true, // Essential for cookies to work
}));

// Connect to Database
connectDB();

// Connect to Cloudinary
connectCloudinary();

// Socket.io Connection Handler
io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  socket.on('send_message', async (data) => {
    console.log('📨 Message received:', data);
    // Emit to recipient (will implement in Phase 4)
    io.to(data.recipientId).emit('new_message', data);
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});

// Routes
app.get('/', (req, res) => {
  res.json({
    message: '🚀 DngarHub API is running',
    version: '1.0.0',
    status: 'active',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/animals', animalRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/mandis', mandiRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Server Error',
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`
  
  DngarHub Server Running          
  Port: ${PORT}                     
  Mode: ${process.env.NODE_ENV}    

  `);
});

export { io };
