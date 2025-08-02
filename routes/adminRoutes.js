import express from 'express';
import {
  getAllUsers,
  getAllDrivers,
  approveDriver,
  cancelDriver,
} from '../controller/adminController.js';
import { protectAdmin } from '../middleware/adminAuth.js';

const router = express.Router();

router.use(protectAdmin); // All below routes require admin access

// GET all users and drivers
router.get('/users', getAllUsers);
router.get('/drivers', getAllDrivers);

// PUT approve and cancel driver
router.patch('/drivers/:driverId/approve', approveDriver);
router.patch('/drivers/:driverId/cancel', cancelDriver);

export default router;
