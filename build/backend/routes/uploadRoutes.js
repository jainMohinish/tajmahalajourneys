const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { uploadImage, uploadImages } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');

router.post('/', protect, upload.single('image'), uploadImage);
router.post('/multiple', protect, upload.array('images', 10), uploadImages);

module.exports = router;
