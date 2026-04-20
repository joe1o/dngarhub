import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  startChat,
  getUserChats,
  getChatById,
  sendMessage,
  markAsRead,
  deleteChat,
} from '../controllers/chatController.js';

const router = express.Router();

// All chat routes require authentication
router.use(protect);

// Start or get existing chat
router.post('/start', startChat);

// Get all user's conversations
router.get('/', getUserChats);

// Get specific chat with full message history
router.get('/:chatId', getChatById);

// Send message in chat
router.post('/:chatId/message', sendMessage);

// Mark all messages as read
router.put('/:chatId/read', markAsRead);

// Delete chat
router.delete('/:chatId', deleteChat);

export default router;
