import User from '../models/User.js';

// Get all users (excluding passwords)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all drivers (excluding passwords)
export const getAllDrivers = async (req, res) => {
  try {
    const drivers = await User.find({ role: 'driver' }).select('-password');
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Approve a driver
// Approve a driver
export const approveDriver = async (req, res) => {
  try {
    const { driverId } = req.params;

    const driver = await User.findOne({ _id: driverId, role: 'driver' });
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    if (!driver.driverProfile) {
      return res.status(400).json({ message: 'Driver profile not found' });
    }

    driver.driverProfile.status = 'approved';
    await driver.save();

    res.json({ message: 'Driver approved successfully', driver });
  } catch (err) {
    console.error('Approve driver error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Cancel (reject) a driver
export const cancelDriver = async (req, res) => {
  try {
    const { driverId } = req.params;

    const driver = await User.findOne({ _id: driverId, role: 'driver' });
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    if (!driver.driverProfile) {
      return res.status(400).json({ message: 'Driver profile not found' });
    }

    driver.driverProfile.status = 'rejected';
    await driver.save();

    res.json({ message: 'Driver approval canceled', driver });
  } catch (err) {
    console.error('Cancel driver error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
