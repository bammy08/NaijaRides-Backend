import express from 'express';
import {
  publishRide,
  getAllRides,
  getMyRides,
  cancelRide,
  completeRide,
  updateRide,
} from '../controller/rideController.js';
import { protect } from '../middleware/authMiddleware.js';
import { protectAdmin } from '../middleware/adminAuth.js';

const router = express.Router();

// Driver creates a ride
router.post('/publish', protect, publishRide);

// Admin: View all rides
router.get('/admin', protect, protectAdmin, getAllRides);

// Driver: View own rides
router.get('/my-rides', protect, getMyRides);

// Admin or Driver: Cancel a ride
router.patch('/cancel/:rideId', protect, cancelRide);

// Driver: Mark as completed
router.patch('/complete/:rideId', protect, completeRide);
router.put('/:rideId', protect, updateRide);

export default router;
