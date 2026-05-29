const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Room title is required'],
    },
    price: {
      type: Number,
      required: [true, 'Room price is required'],
    },
    description: {
      type: String,
      required: [true, 'Room description is required'],
    },
    images: {
      type: [String],
      default: [],
    },
    roomType: {
      type: String,
      required: [true, 'Room type is required'],
      enum: ['Standard', 'Deluxe', 'Suite', 'Penthouse'],
    },
    availability: {
      type: Boolean,
      default: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Room capacity is required'],
    },
    amenities: {
      type: [String],
      default: [],
    },
    reviews: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        name: {
          type: String,
          required: true,
        },
        rating: {
          type: Number,
          required: true,
          min: 1,
          max: 5,
        },
        comment: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        }
      }
    ]
  },
  {
    timestamps: true,
  }
);

const Room = mongoose.model('Room', roomSchema);
module.exports = Room;
