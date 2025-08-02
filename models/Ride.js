import mongoose from 'mongoose';

const rideSchema = new mongoose.Schema(
  {
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fromCity: { type: String, required: true },
    toCity: { type: String, required: true },

    pickupPoint: { type: String, required: true },
    dropoffPoint: { type: String, required: true },

    distance: { type: Number }, // in kilometers, optional (can be calculated)
    departureTime: { type: Date, required: true },
    availableSeats: { type: Number, required: true },
    pricePerSeat: { type: Number, required: true },

    status: {
      type: String,
      enum: ['active', 'cancelled', 'completed'],
      default: 'active',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Ride', rideSchema);
