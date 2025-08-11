// routes/driverRoutes.js
import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
import {
  becomeDriver,
  getDriverProfile,
  updateDriverProfile,
  uploadDriverDocuments,
} from '../controller/driverController.js';

const router = express.Router();

// POST /api/drivers/become
// This route handles full driver onboarding, including file + form data
router.post(
  '/become',
  protect,
  upload.fields([
    { name: 'profilePhoto', maxCount: 1 },
    { name: 'driverLicenseImage', maxCount: 1 },
  ]),
  becomeDriver
);

// GET /api/drivers/me
// Get the current logged-in driver's profile
router.get('/me', protect, getDriverProfile);

// POST /api/drivers/upload-docs
// Optional route for uploading documents separately if needed
router.post(
  '/upload-docs',
  protect,
  upload.fields([
    { name: 'profilePhoto', maxCount: 1 },
    { name: 'driverLicenseImage', maxCount: 1 },
  ]),
  uploadDriverDocuments
);

router.put(
  '/update',
  protect,
  upload.fields([
    { name: 'profilePhoto', maxCount: 1 },
    { name: 'driverLicenseImage', maxCount: 1 },
  ]),
  updateDriverProfile
);

export default router;
