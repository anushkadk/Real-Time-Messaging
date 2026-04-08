const express = require('express');
const multer = require('multer');
const { authMiddleware } = require('../middleware/authMiddleware');
const { uploadFile } = require('../controllers/uploadController');

const storage = multer.memoryStorage();
const upload = multer({ storage });

const router = express.Router();
router.use(authMiddleware);
router.post('/', upload.single('file'), uploadFile);

module.exports = router;
