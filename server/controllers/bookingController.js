const Booking = require('../models/Booking');

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
  try {
    const { room, checkInDate, checkOutDate, totalPrice } = req.body;

    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);

    if (end <= start) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date' });
    }

    // Check room availability (overlap checking)
    const overlappingBooking = await Booking.findOne({
      room,
      status: { $ne: 'cancelled' },
      $or: [
        {
          checkInDate: { $lt: end },
          checkOutDate: { $gt: start }
        }
      ]
    });

    if (overlappingBooking) {
      return res.status(400).json({ message: 'Room is already booked for the selected dates' });
    }

    const booking = new Booking({
      user: req.user._id,
      room,
      checkInDate,
      checkOutDate,
      totalPrice,
    });

    const createdBooking = await booking.save();
    res.status(201).json(createdBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is the owner of this booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to cancel this booking' });
    }

    booking.status = 'cancelled';
    const updatedBooking = await booking.save();
    res.status(200).json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user bookings
// @route   GET /api/bookings/mybookings
// @access  Private
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id }).populate({
      path: 'room',
      select: 'title price images roomType capacity'
    });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private/Admin
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate({ path: 'user', select: 'name email' })
      .populate({ path: 'room', select: 'title price roomType capacity' });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id
// @access  Private/Admin
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.status = status;
    const updatedBooking = await booking.save();
    
    const populatedBooking = await Booking.findById(updatedBooking._id)
      .populate({ path: 'user', select: 'name email' })
      .populate({ path: 'room', select: 'title price roomType capacity' });

    res.json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createBooking, getMyBookings, cancelBooking, getAllBookings, updateBookingStatus };
