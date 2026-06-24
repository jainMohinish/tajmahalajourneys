const express = require('express');
const router = express.Router();
const {
  getItineraries,
  getItinerary,
  createItinerary,
  updateItinerary,
  deleteItinerary,
  getStats,
} = require('../controllers/itineraryController');
const { protect } = require('../middleware/auth');

router.get('/stats/summary', protect, getStats);
router.get('/', getItineraries);
router.get('/:idOrSlug', getItinerary);
router.post('/', protect, createItinerary);
router.put('/:id', protect, updateItinerary);
router.delete('/:id', protect, deleteItinerary);

module.exports = router;
