const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { getContacts, searchUsers, updateProfile, getActiveUsers, registerFirebaseToken, getMyChats } = require('../controllers/userController');

const router = express.Router();

router.use(authMiddleware);
router.get('/contacts', getContacts);
router.get('/search', searchUsers);
router.get('/active', getActiveUsers);
router.get('/chats', getMyChats);
router.post('/token', registerFirebaseToken);
router.patch('/me', updateProfile);

module.exports = router;
