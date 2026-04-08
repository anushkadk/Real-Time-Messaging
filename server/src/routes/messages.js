const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { sendTextMessage, editMessage, deleteMessage, markAsRead } = require('../controllers/messageController');

const router = express.Router();
router.use(authMiddleware);

router.post('/', sendTextMessage);
router.patch('/:messageId', editMessage);
router.delete('/:messageId', deleteMessage);
router.post('/read', markAsRead);

module.exports = router;
