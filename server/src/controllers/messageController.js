const { createMessage, findMessageById, updateMessage, getMessagesByChat, markAsSeen, searchMessages } = require('../models/Message');

async function sendTextMessage(req, res) {
  const { chatId, content, type, mediaUrl, replyTo } = req.body;
  if (!chatId || (!content && !mediaUrl)) {
    return res.status(400).json({ success: false, message: 'chatId and content or mediaUrl are required' });
  }

  const message = await createMessage({
    chat: chatId,
    sender: req.user.id,
    content: content || '',
    type: type || 'text',
    mediaUrl: mediaUrl || '',
    replyTo: replyTo || null,
    seenBy: [req.user.id],
  });

  res.status(201).json({ success: true, data: message });
}

async function editMessage(req, res) {
  const { messageId } = req.params;
  const { content } = req.body;
  const message = await findMessageById(messageId);
  if (!message || message.sender !== req.user.id) {
    return res.status(404).json({ success: false, message: 'Message not found' });
  }

  await updateMessage(messageId, { content });
  const updatedMessage = await findMessageById(messageId);
  res.json({ success: true, data: updatedMessage });
}

async function deleteMessage(req, res) {
  const { messageId } = req.params;
  const message = await findMessageById(messageId);
  if (!message || message.sender !== req.user.id) {
    return res.status(404).json({ success: false, message: 'Message not found' });
  }

  await updateMessage(messageId, { deleted: true });
  const updatedMessage = await findMessageById(messageId);
  res.json({ success: true, data: updatedMessage });
}

async function markAsRead(req, res) {
  const { chatId } = req.body;
  if (!chatId) return res.status(400).json({ success: false, message: 'chatId required' });

  const messages = await getMessagesByChat(chatId);
  for (const msg of messages) {
    if (!msg.seenBy.includes(req.user.id)) {
      await markAsSeen(msg.id, req.user.id);
    }
  }
  res.json({ success: true, message: 'Messages marked as read' });
}

module.exports = { sendTextMessage, editMessage, deleteMessage, markAsRead };
