const express = require('express');
const router = express.Router();
const {
  createRoom,
  getAllRooms,
  updateRoom,
  deleteRoom,
  getRoomById,
  addRoomReview,
} = require('../controllers/roomController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, admin, createRoom)
  .get(getAllRooms);

router.route('/:id')
  .get(getRoomById)
  .put(protect, admin, updateRoom)
  .delete(protect, admin, deleteRoom);

router.route('/:id/reviews')
  .post(protect, addRoomReview);

module.exports = router;
