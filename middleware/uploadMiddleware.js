// middleware/uploadMiddleware.js
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    let folder = 'naijaride';
    let public_id = undefined;

    // Optional: differentiate folders or filenames
    if (file.fieldname === 'profilePhoto') {
      folder = 'naijaride/profile-photos';
    } else if (file.fieldname === 'driverLicenseImage') {
      folder = 'naijaride/driver-licenses';
    }

    return {
      folder,
      allowed_formats: ['jpg', 'jpeg', 'png'],
      public_id: `${file.fieldname}-${Date.now()}`,
      transformation: [{ width: 500, height: 500, crop: 'limit' }],
    };
  },
});

const upload = multer({ storage });

export default upload;
