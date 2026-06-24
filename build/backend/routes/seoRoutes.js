const express = require('express');
const router = express.Router();
const { getAllSeo, getSeo, updateSeo } = require('../controllers/seoController');
const { protect } = require('../middleware/auth');

router.get('/', getAllSeo);
router.get('/:page', getSeo);
router.put('/:page', protect, updateSeo);

module.exports = router;
