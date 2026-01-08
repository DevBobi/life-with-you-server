import { Router } from 'express';
import multer from 'multer';
import {
  uploadPhoto,
  getPhotos,
  deletePhoto,
} from '../controllers/photoController';
import { requireAuth } from '../middlewares/auth';
import { uploadLimiter } from '../middlewares/rateLimiter';

const router = Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

router.post(
  '/upload',
  requireAuth,
  uploadLimiter,
  upload.single('photo'),
  uploadPhoto
);
router.get('/', requireAuth, getPhotos);
router.delete('/:photoId', requireAuth, deletePhoto);

export default router;

