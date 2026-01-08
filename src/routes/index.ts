import { Router } from 'express';
import userRoutes from './userRoutes';
import onboardingRoutes from './onboardingRoutes';
import photoRoutes from './photoRoutes';
import storyRoutes from './storyRoutes';
import webhookRoutes from './webhookRoutes';

const router = Router();

router.use('/users', userRoutes);
router.use('/onboarding', onboardingRoutes);
router.use('/photos', photoRoutes);
router.use('/story', storyRoutes);
router.use('/webhooks', webhookRoutes);

export default router;

