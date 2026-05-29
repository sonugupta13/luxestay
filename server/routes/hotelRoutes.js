const express = require('express');
const router = express.Router();
const { getHotels, getHotelById, createHotel } = require('../controllers/hotelController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getHotels).post(protect, admin, createHotel);
router.route('/:id').get(getHotelById);

module.exports = router;
