import { Request, Response } from 'express';
import prisma from '../config/database';
import logger from '../config/logger';

export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const user = await prisma.userProfile.findUnique({
      where: { clerkId: userId },
      include: {
        relationshipProfile: true,
        onboardingAnswers: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error: any) {
    logger.error('Get profile error', { error: error.message });
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

export const createOrUpdateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { email, firstName, lastName } = req.body;

    const user = await prisma.userProfile.upsert({
      where: { clerkId: userId },
      update: {
        email,
        firstName,
        lastName,
      },
      create: {
        clerkId: userId,
        email,
        firstName,
        lastName,
      },
    });

    res.json(user);
  } catch (error: any) {
    logger.error('Create/update profile error', { error: error.message });
    res.status(500).json({ error: 'Failed to create/update profile' });
  }
};

