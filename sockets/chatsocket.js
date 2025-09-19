const Chat = require('../models/chatmodel.js');

function chatSocket(io) {
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Listen for sending a message
    socket.on('send_message', async (data) => {
      const { chatId, senderId, text, receiverSocketId } = data;

      try {
        const message = await Chat.createMessage(chatId, senderId, text);

        // Emit message to the receiver
        io.to(receiverSocketId).emit('new_message', message);
      } catch (err) {
        console.error('Error saving message:', err);
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
}

module.exports = chatSocket;
