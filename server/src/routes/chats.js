const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { createDirectChat, createGroupChat, getChatMessages, addContact } = require('../controllers/chatController');

const router = express.Router();
router.use(authMiddleware);

router.post('/direct', createDirectChat);
router.post('/group', createGroupChat);
router.get('/:chatId/messages', getChatMessages);
router.post('/contacts', addContact);

module.exports = router;
