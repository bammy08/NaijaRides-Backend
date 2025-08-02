import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { generateOTP } from '../utils/otp.js';
import { sendOtpEmail } from '../utils/email.js';
import OtpToken from '../models/OtpToken.js';

// REGISTER USER

export const registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, role } = req.body;

    // 1. Check if user already exists
    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: 'Email already registered' });

    // 2. Generate OTP
    const otp = generateOTP();

    // 3. Send OTP email first
    try {
      await sendOtpEmail(email, otp);
    } catch (err) {
      // If sending email fails, do NOT create user
      return res
        .status(500)
        .json({ message: 'Failed to send OTP email', error: err.message });
    }

    // 4. Create user only after OTP email sent successfully
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      phone,
      role,
      isVerified: false,
    });

    // 5. Save OTP token for verification
    await OtpToken.create({
      email,
      otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 min expiry
    });

    // 6. Respond success with user info
    res.status(201).json({
      message: 'Registered successfully, please verify your email',
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Registration failed', error: error.message });
  }
};

// VERIFY OTP

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    console.log('Verifying OTP:', { email, otp, otpType: typeof otp });

    const record = await OtpToken.findOne({ email, otp: String(otp) });
    if (!record) return res.status(400).json({ message: 'Invalid OTP' });

    if (record.expiresAt < new Date())
      return res.status(400).json({ message: 'OTP expired' });

    // Mark user as verified
    const updatedUser = await User.findOneAndUpdate(
      { email },
      { isVerified: true },
      { new: true }
    );

    // ✅ Generate JWT token
    const token = jwt.sign({ id: updatedUser._id }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    // Remove OTP tokens for this email
    await OtpToken.deleteMany({ email });

    // ✅ Return token and user
    res.status(200).json({
      message: 'Email verified successfully',
      token, // ✅ <-- this was missing
      user: {
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        isVerified: updatedUser.isVerified,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'OTP verification failed', error: error.message });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password'); // ensure password is selected if it's excluded
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    if (!user.isVerified)
      return res
        .status(403)
        .json({ message: 'Please verify your email first' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res.status(400).json({ message: 'Invalid credentials' });

    // Generate JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    // Return actual user info (but NOT password)
    const { _id, firstName, lastName, role } = user;

    res.status(200).json({
      message: 'Login successful',
      user: { id: _id, firstName, lastName, email, role },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

// RESEND OTP
export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified)
      return res.status(400).json({ message: 'User already verified' });

    // Remove previous OTPs
    await OtpToken.deleteMany({ email });

    const otp = String(generateOTP()); // Ensure it's a string

    await OtpToken.create({
      email,
      otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await sendOtpEmail(email, otp);

    res.status(200).json({ message: 'OTP resent successfully' });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Resend OTP failed', error: error.message });
  }
};

// PASSWORD RESET REQUEST (send OTP)
export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    await OtpToken.deleteMany({ email });

    const otp = generateOTP();

    await OtpToken.create({
      email,
      otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await sendOtpEmail(email, otp);

    res.status(200).json({ message: 'Password reset OTP sent' });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Password reset request failed', error: error.message });
  }
};

// PASSWORD RESET VERIFY OTP & UPDATE PASSWORD
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const record = await OtpToken.findOne({ email, otp });
    if (!record) return res.status(400).json({ message: 'Invalid OTP' });
    if (record.expiresAt < new Date())
      return res.status(400).json({ message: 'OTP expired' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.password = newPassword;
    await user.save();

    await OtpToken.deleteMany({ email });

    res.status(200).json({ message: 'Password reset successful' });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Password reset failed', error: error.message });
  }
};
