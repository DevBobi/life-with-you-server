import { Router } from 'express';
import {
  generateStory,
  getStory,
  getMoment,
} from '../controllers/storyController';
import { requireAuth } from '../middlewares/auth';
import { generationLimiter } from '../middlewares/rateLimiter';

const router = Router();

router.post('/generate', requireAuth, generationLimiter, generateStory);
router.get('/', requireAuth, getStory);
router.get('/moment/:momentId', requireAuth, getMoment);

export default router;

