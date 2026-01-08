import { Router } from 'express';
import { getProfile, createOrUpdateProfile } from '../controllers/userController';
import { requireAuth } from '../middlewares/auth';

const router = Router();

router.get('/profile', requireAuth, getProfile);
router.post('/profile', requireAuth, createOrUpdateProfile);

export default router;

