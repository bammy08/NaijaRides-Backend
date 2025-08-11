import Ride from '../models/Ride.js';

// Driver publishes a ride
export const publishRide = async (req, res) => {
  try {
    const {
      fromCity,
      toCity,
      pickupPoint,
      dropoffPoint,
      departureTime,
      availableSeats,
      pricePerSeat,
      distance, // You can calculate this with Maps API
    } = req.body;

    const newRide = new Ride({
      driver: req.user._id,
      fromCity,
      toCity,
      pickupPoint,
      dropoffPoint,
      departureTime,
      availableSeats,
      pricePerSeat,
      distance,
    });

    const savedRide = await newRide.save();
    res
      .status(201)
      .json({ message: 'Ride published successfully', ride: savedRide });
  } catch (error) {
    console.error('Publish ride error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ADMIN: Get all rides
export const getAllRides = async (req, res) => {
  try {
    const rides = await Ride.find().populate(
      'driver',
      'firstName lastName email'
    );
    res.json(rides);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// DRIVER: Get all rides for logged-in driver
export const getMyRides = async (req, res) => {
  try {
    const rides = await Ride.find({ driver: req.user._id });
    res.json(rides);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// DRIVER or ADMIN: Cancel a ride
export const cancelRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.rideId);
    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    // If driver, check ownership
    if (req.user.role === 'driver' && !ride.driver.equals(req.user._id)) {
      return res.status(403).json({ message: 'Unauthorized: not your ride' });
    }

    ride.status = 'cancelled';
    await ride.save();

    res.json({ message: 'Ride cancelled', ride });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// DRIVER: Mark ride as completed
export const completeRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.rideId);
    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    if (!ride.driver.equals(req.user._id)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    ride.status = 'completed';
    await ride.save();

    res.json({ message: 'Ride marked as completed', ride });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
// DRIVER: Update ride details
export const updateRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.rideId);

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    // Only the ride owner can update
    if (!ride.driver.equals(req.user._id)) {
      return res.status(403).json({ message: 'Unauthorized: not your ride' });
    }

    // Update allowed fields
    const allowedUpdates = [
      'fromCity',
      'toCity',
      'pickupPoint',
      'dropoffPoint',
      'departureTime',
      'availableSeats',
      'pricePerSeat',
      'distance',
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        ride[field] = req.body[field];
      }
    });

    const updatedRide = await ride.save();

    res.json({
      message: 'Ride updated successfully',
      ride: updatedRide,
    });
  } catch (err) {
    console.error('Update ride error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
