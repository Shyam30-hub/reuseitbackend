const express = require('express');
const Chat = require('../models/chatmodel');
const pool = require('../db');  // For additional user info
const authenticate = require('../middleware/authmiddleware');
const router = express.Router();

// Create a new chat between two users
router.post('/create', authenticate, async (req, res) => {
  const { user1Id, user2Id } = req.body;

  if (!user1Id || !user2Id) {
    return res.status(400).json({ message: 'Both user1Id and user2Id are required' });
  }

  try {
    const chat = await Chat.createChat(user1Id, user2Id);
    res.status(201).json({ success: true, chat });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.get('/my-chats', authenticate, async (req, res) => {
  const userId = req.user.id;  // Extracted from JWT middleware

  try {
    const chats = await Chat.getUserChats(userId);

    const detailedChats = await Promise.all(chats.map(async (chat) => {
      const otherUserId = chat.other_user_id;
      const userResult = await pool.query('SELECT id, name FROM users WHERE id = $1', [otherUserId]);
      const otherUser = userResult.rows[0];

      return {
        chat_id: chat.chat_id,
        user1_id: chat.user1_id,
        user2_id: chat.user2_id,
        last_message: chat.last_message,
        last_message_timestamp: chat.last_message_timestamp,
        other_user: otherUser
      };
    }));

    res.json({ success: true, chats: detailedChats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:chatId/messages', authenticate, async (req, res) => {
  const chatId = req.params.chatId;

  try {
    const messages = await Chat.getChatHistory(chatId);

    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send message in a chat
router.post('/:chatId/message', authenticate, async (req, res) => {
  const { text } = req.body;
  const { chatId } = req.params;
  const senderId = req.user.id;

  if (!text) {
    return res.status(400).json({ message: 'Message text is required' });
  }

  try {
    const message = await Chat.createMessage(chatId, senderId, text);
    res.status(201).json({ success: true, message });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
