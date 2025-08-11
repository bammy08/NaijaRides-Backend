// controllers/driverController.js
import User from '../models/User.js';

// @desc    Become a driver (onboarding)
// @route   POST /api/driver/become
// @access  Private
export const becomeDriver = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const {
      carMake,
      carModel,
      carYear,
      licensePlate,
      availableSeats,
      bio,
      experience,
      preferredRoutes,
    } = req.body;

    user.role = 'driver';

    // Ensure driverProfile exists
    user.driverProfile = {
      carMake,
      carModel,
      carYear,
      licensePlate,
      availableSeats,
      bio,
      experience,
      preferredRoutes,
      status: 'pending',
    };

    // ✅ Handle uploaded images
    if (req.files?.profilePhoto?.[0]) {
      user.driverProfile.profilePhoto = req.files.profilePhoto[0].path;
    }

    if (req.files?.driverLicenseImage?.[0]) {
      user.driverProfile.driverLicenseImage =
        req.files.driverLicenseImage[0].path;
    }

    await user.save();

    res.status(200).json({
      message: 'Driver profile created',
      driverProfile: user.driverProfile,
    });
  } catch (err) {
    console.error('Become driver error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// @desc    Get my driver profile
// @route   GET /api/driver/me
// @access  Private
export const getDriverProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user || user.role !== 'driver') {
      return res.status(404).json({ message: 'Driver profile not found' });
    }
    res.status(200).json({ driverProfile: user.driverProfile, user });
  } catch (err) {
    console.error('Get driver profile error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// @desc    Upload driver's profile photo or license
// @route   POST /api/driver/upload-docs
// @access  Private
// Upload both profile photo and driver's license
export const uploadDriverDocuments = async (req, res) => {
  try {
    console.log('Files received:', req.files);
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'driver') {
      return res
        .status(404)
        .json({ message: 'Driver not found or not authorized' });
    }

    if (!user.driverProfile) {
      user.driverProfile = {};
    }

    if (req.files.profilePhoto) {
      user.driverProfile.profilePhoto = req.files.profilePhoto[0].path;
    }

    if (req.files.driverLicenseImage) {
      user.driverProfile.driverLicenseImage =
        req.files.driverLicenseImage[0].path;
    }

    await user.save();

    res.status(200).json({
      message: 'Driver documents uploaded successfully',
      driverProfile: user.driverProfile,
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// @desc    Update driver profile
// @route   PUT /api/driver/update
// @access  Private
export const updateDriverProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'driver') {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    // If driverProfile doesn't exist yet, create it
    if (!user.driverProfile) {
      user.driverProfile = {};
    }

    const updatableFields = [
      'carMake',
      'carModel',
      'carYear',
      'licensePlate',
      'availableSeats',
      'bio',
      'experience',
      'preferredRoutes',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        user.driverProfile[field] = req.body[field];
      }
    });

    // Optionally allow updating photos
    if (req.files?.profilePhoto?.[0]) {
      user.driverProfile.profilePhoto = req.files.profilePhoto[0].path;
    }
    if (req.files?.driverLicenseImage?.[0]) {
      user.driverProfile.driverLicenseImage =
        req.files.driverLicenseImage[0].path;
    }

    await user.save();

    res.status(200).json({
      message: 'Driver profile updated successfully',
      driverProfile: user.driverProfile,
    });
  } catch (err) {
    console.error('Update driver profile error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
