// models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    role: {
      type: String,
      enum: ['rider', 'driver', 'admin'],
      default: 'rider',
    },
    isVerified: { type: Boolean, default: false },

    driverProfile: {
      carMake: { type: String },
      carModel: { type: String },
      carYear: { type: String },
      licensePlate: { type: String },
      availableSeats: { type: Number },
      bio: { type: String },
      experience: { type: String },
      preferredRoutes: [String],
      rating: { type: Number, default: 0 },
      numberOfTrips: { type: Number, default: 0 },
      profilePhoto: { type: String }, // Cloudinary or URL
      driverLicenseImage: { type: String }, // Cloudinary or URL
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
      },
    },
  },

  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);
