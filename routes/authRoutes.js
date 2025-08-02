import express from 'express';

import {
  login,
  registerUser,
  requestPasswordReset,
  resendOtp,
  resetPassword,
  verifyOtp,
} from '../controller/authController.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', resendOtp);
router.post('/login', login);
router.post('/request-password-reset', requestPasswordReset);
router.post('/reset-password', resetPassword);

export default router;
