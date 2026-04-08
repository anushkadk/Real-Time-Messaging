const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { findUserById, updateUser } = require('../models/User');
const { findChatById, updateChat, getChatsForUser } = require('../models/Chat');
const { createMessage, findMessageById, updateMessage, markAsSeen, getMessagesByChat } = require('../models/Message');
const { sendPushNotification } = require('../services/notificationService');

const activeSockets = new Map();

function setupSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: true, credentials: true },
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication error'));

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = payload.id;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.userId;
    activeSockets.set(userId, socket.id);

    await updateUser(userId, { online: true, lastSeen: new Date() });
    io.emit('user-status-changed', { userId, online: true });

    const chats = await getChatsForUser(userId);
    chats.forEach((chat) => socket.join(chat.id));

    socket.on('join-chat', (chatId) => {
      socket.join(chatId);
    });

    socket.on('leave-chat', (chatId) => {
      socket.leave(chatId);
    });

    socket.on('typing', ({ chatId, isTyping }) => {
      socket.to(chatId).emit('typing', { chatId, userId, isTyping });
    });

    socket.on('send-message', async (payload) => {
      const message = await createMessage({
        chat: payload.chatId,
        sender: userId,
        content: payload.content || '',
        type: payload.type || 'text',
        mediaUrl: payload.mediaUrl || '',
        replyTo: payload.replyTo || null,
        deliveredTo: payload.deliveredTo || [],
        seenBy: [userId],
      });

      await updateChat(payload.chatId, { latestMessage: message.id });

      const fullMessage = await findMessageById(message.id);
      const sender = await findUserById(fullMessage.sender);
      const populatedMessage = { ...fullMessage, sender: { id: sender.id, name: sender.name, avatar: sender.avatar } };
      socket.to(payload.chatId).emit('message-received', populatedMessage);
      socket.emit('message-received', populatedMessage);

      const chat = await findChatById(payload.chatId);
      const recipients = chat.participants.filter((id) => id !== userId);
      for (const recipientId of recipients) {
        const recipient = await findUserById(recipientId);
        const socketId = activeSockets.get(recipientId);
        if (!socketId && recipient.firebaseTokens?.length) {
          sendPushNotification(recipient.firebaseTokens, {
            title: `New message from ${sender.name}`,
            body: payload.type === 'text' ? payload.content : `Sent a ${payload.type}`,
            data: { chatId: payload.chatId },
          });
        }
      }
    });

    socket.on('edit-message', async ({ messageId, content }) => {
      const message = await findMessageById(messageId);
      if (message && message.sender === userId) {
        await updateMessage(messageId, { content });
        const updatedMessage = await findMessageById(messageId);
        io.to(message.chat).emit('message-updated', updatedMessage);
      }
    });

    socket.on('delete-message', async ({ messageId }) => {
      const message = await findMessageById(messageId);
      if (message && message.sender === userId) {
        await updateMessage(messageId, { deleted: true });
        const updatedMessage = await findMessageById(messageId);
        io.to(message.chat).emit('message-deleted', updatedMessage);
      }
    });

    socket.on('mark-read', async ({ chatId }) => {
      const messages = await getMessagesByChat(chatId);
      for (const msg of messages) {
        if (!msg.seenBy.includes(userId)) {
          await markAsSeen(msg.id, userId);
        }
      }
      io.to(chatId).emit('message-read', { chatId, userId });
    });

    socket.on('disconnect', async () => {
      activeSockets.delete(userId);
      await updateUser(userId, { online: false, lastSeen: new Date() });
      io.emit('user-status-changed', { userId, online: false });
    });
  });
}

module.exports = { setupSocketServer };
