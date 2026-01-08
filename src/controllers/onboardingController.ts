import { Request, Response } from 'express';
import Joi from 'joi';
import prisma from '../config/database';
import logger from '../config/logger';

const onboardingSchema = Joi.object({
  userAge: Joi.number().integer().min(18).max(100).optional(),
  partnerAge: Joi.number().integer().min(18).max(100).optional(),
  userPersonality: Joi.string().optional(),
  partnerPersonality: Joi.string().optional(),
  currentCityType: Joi.string().optional(),
  homeLocation: Joi.string().optional(),
  relationshipStatus: Joi.string().optional(),
  beenTogetherDuration: Joi.string().optional(),
  conflictResolution: Joi.string().optional(),
  weddingPreference: Joi.string().optional(),
  weddingLocation: Joi.string().optional(),
  travelDestinations: Joi.array().items(Joi.string()).optional(),
  sharedHobbies: Joi.array().items(Joi.string()).optional(),
  cuisines: Joi.array().items(Joi.string()).optional(),
  holidays: Joi.array().items(Joi.string()).optional(),
  userFamilyCloseness: Joi.string().optional(),
  partnerFamilyCloseness: Joi.string().optional(),
  childrenAmount: Joi.string().optional(),
  dreamLifestyle: Joi.string().optional(),
  userProfession: Joi.string().optional(),
  partnerProfession: Joi.string().optional(),
  pets: Joi.string().optional(),
  selectedMilestones: Joi.array().items(Joi.string()).max(3).optional(),
  isComplete: Joi.boolean().optional(),
});

export const getOnboardingAnswers = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const user = await prisma.userProfile.findUnique({
      where: { clerkId: userId },
      include: { onboardingAnswers: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user.onboardingAnswers || {});
  } catch (error: any) {
    logger.error('Get onboarding answers error', { error: error.message });
    res.status(500).json({ error: 'Failed to get onboarding answers' });
  }
};

export const saveOnboardingAnswers = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    // Validate request body
    const { error, value } = onboardingSchema.validate(req.body, {
      allowUnknown: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // Get or create user profile
    const user = await prisma.userProfile.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Upsert onboarding answers
    const answers = await prisma.onboardingAnswers.upsert({
      where: { userId: user.id },
      update: value,
      create: {
        userId: user.id,
        ...value,
      },
    });

    logger.info('Onboarding answers saved', { userId: user.id });
    res.json(answers);
  } catch (error: any) {
    logger.error('Save onboarding answers error', { error: error.message });
    res.status(500).json({ error: 'Failed to save onboarding answers' });
  }
};

