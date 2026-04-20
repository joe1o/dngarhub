import Chat from '../models/Chat.js';
import User from '../models/User.js';
import Animal from '../models/Animal.js';
import Product from '../models/Product.js';

// @desc    Start or get existing chat
// @route   POST /api/chat/start
// @access  Private
export const startChat = async (req, res) => {
  try {
    const { recipientId, animalId, productId } = req.body;
    const userId = req.user.id;

    // Validate recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found',
      });
    }

    // Don't allow chat with yourself
    if (userId === recipientId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot start chat with yourself',
      });
    }

    // Validate animal if provided
    if (animalId) {
      const animal = await Animal.findById(animalId);
      if (!animal) {
        return res.status(404).json({
          success: false,
          message: 'Animal not found',
        });
      }
    }

    // Validate product if provided
    if (productId) {
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }
    }

    // Check if chat already exists between these users for this animal/product
    let chat = await Chat.findOne({
      participants: { $all: [userId, recipientId] },
      ...(animalId && { animalReference: animalId }),
      ...(productId && { productReference: productId }),
    }).populate('participants', 'name profilePicture')
      .populate('animalReference', 'breed category images price')
      .populate('productReference', 'name category images price');

    // If no chat exists, create one
    if (!chat) {
      chat = await Chat.create({
        participants: [userId, recipientId],
        animalReference: animalId || null,
        productReference: productId || null,
        messages: [],
      });

      // Populate the newly created chat
      chat = await Chat.findById(chat._id)
        .populate('participants', 'name profilePicture')
        .populate('animalReference', 'breed category images price')
        .populate('productReference', 'name category images price');
    }

    res.status(200).json({
      success: true,
      chat,
    });
  } catch (error) {
    console.error('Start chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start chat',
      error: error.message,
    });
  }
};

// @desc    Get all user's conversations
// @route   GET /api/chat
// @access  Private
export const getUserChats = async (req, res) => {
  try {
    const userId = req.user.id;

    const chats = await Chat.find({
      participants: userId,
    })
      .populate('participants', 'name profilePicture')
      .populate('animalReference', 'breed category images price')
      .populate('productReference', 'name category images price')
      .sort({ lastMessage: -1 });

    // Add unread count for each chat
    const chatsWithUnread = chats.map(chat => {
      const unreadCount = chat.messages.filter(
        msg => !msg.isRead && msg.sender.toString() !== userId
      ).length;

      return {
        ...chat.toObject(),
        unreadCount,
        lastMessageText: chat.messages.length > 0 
          ? chat.messages[chat.messages.length - 1].text 
          : '',
      };
    });

    res.status(200).json({
      success: true,
      chats: chatsWithUnread,
    });
  } catch (error) {
    console.error('Get user chats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chats',
      error: error.message,
    });
  }
};

// @desc    Get specific chat with full message history
// @route   GET /api/chat/:chatId
// @access  Private
export const getChatById = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    const chat = await Chat.findById(chatId)
      .populate('participants', 'name profilePicture')
      .populate('animalReference', 'breed category images price seller')
      .populate('productReference', 'name category images price vendor')
      .populate('messages.sender', 'name profilePicture');

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    // Verify user is a participant
    const isParticipant = chat.participants.some(
      p => p._id.toString() === userId
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this chat',
      });
    }

    res.status(200).json({
      success: true,
      chat,
    });
  } catch (error) {
    console.error('Get chat by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chat',
      error: error.message,
    });
  }
};

// @desc    Send message in chat
// @route   POST /api/chat/:chatId/message
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { text } = req.body;
    const userId = req.user.id;

    if (!text || text.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Message text is required',
      });
    }

    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    // Verify user is a participant
    const isParticipant = chat.participants.some(
      p => p.toString() === userId
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this chat',
      });
    }

    // Add message
    const newMessage = {
      sender: userId,
      text: text.trim(),
      timestamp: new Date(),
      isRead: false,
    };

    chat.messages.push(newMessage);
    chat.lastMessage = new Date();
    await chat.save();

    // Populate only the new message sender (don't need entire chat)
    await chat.populate('messages.sender', 'name profilePicture');
    
    // Get the last message (the one we just added)
    const addedMessage = chat.messages[chat.messages.length - 1];

    res.status(200).json({
      success: true,
      message: addedMessage,
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: error.message,
    });
  }
};

// @desc    Mark all messages in chat as read
// @route   PUT /api/chat/:chatId/read
// @access  Private
export const markAsRead = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    // Verify user is a participant
    const isParticipant = chat.participants.some(
      p => p.toString() === userId
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this chat',
      });
    }

    // Mark all messages from other users as read
    chat.messages.forEach(msg => {
      if (msg.sender.toString() !== userId) {
        msg.isRead = true;
      }
    });

    await chat.save();

    res.status(200).json({
      success: true,
      message: 'Messages marked as read',
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark messages as read',
      error: error.message,
    });
  }
};

// @desc    Delete chat
// @route   DELETE /api/chat/:chatId
// @access  Private
export const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found',
      });
    }

    // Verify user is a participant
    const isParticipant = chat.participants.some(
      p => p.toString() === userId
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You are not a participant in this chat',
      });
    }

    await Chat.findByIdAndDelete(chatId);

    res.status(200).json({
      success: true,
      message: 'Chat deleted successfully',
    });
  } catch (error) {
    console.error('Delete chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete chat',
      error: error.message,
    });
  }
};
