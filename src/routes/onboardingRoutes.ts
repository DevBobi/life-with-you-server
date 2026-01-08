import { Router } from 'express';
import {
  getOnboardingAnswers,
  saveOnboardingAnswers,
} from '../controllers/onboardingController';
import { requireAuth } from '../middlewares/auth';

const router = Router();

router.get('/answers', requireAuth, getOnboardingAnswers);
router.post('/answers', requireAuth, saveOnboardingAnswers);

export default router;

