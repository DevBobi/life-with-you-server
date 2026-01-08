import { Request, Response } from 'express';
import prisma from '../config/database';
import { generateStoryMoments } from '../services/storyGeneration';
import { imageGenerationQueue } from '../queues/imageGenerationQueue';
import logger from '../config/logger';

export const generateStory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const user = await prisma.userProfile.findUnique({
      where: { clerkId: userId },
      include: { onboardingAnswers: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.onboardingAnswers || !user.onboardingAnswers.isComplete) {
      return res.status(400).json({ error: 'Onboarding not complete' });
    }

    // Check if story already exists
    const existingMoments = await prisma.generatedMoment.findMany({
      where: { userId: user.id },
    });

    if (existingMoments.length > 0) {
      // Return existing story
      const moments = await prisma.generatedMoment.findMany({
        where: { userId: user.id },
        orderBy: { momentIndex: 'asc' },
      });
      return res.json({ moments, isNew: false });
    }

    // Generate story moments
    const moments = generateStoryMoments(user.onboardingAnswers);

    // Create moment records in database
    const createdMoments = await Promise.all(
      moments.map((moment, index) =>
        prisma.generatedMoment.create({
          data: {
            userId: user.id,
            momentIndex: index,
            caption: moment.caption,
            imagePrompt: moment.imagePrompt,
            status: 'pending',
          },
        })
      )
    );

    // Enqueue image generation jobs
    for (const moment of createdMoments) {
      await imageGenerationQueue.add('generate-image', {
        userId: user.id,
        momentId: moment.id,
        imagePrompt: moment.imagePrompt,
        momentIndex: moment.momentIndex,
      });
    }

    logger.info('Story generation initiated', {
      userId: user.id,
      momentCount: createdMoments.length,
    });

    res.json({
      moments: createdMoments,
      isNew: true,
      message: 'Story generation started. Images will be generated in the background.',
    });
  } catch (error: any) {
    logger.error('Generate story error', { error: error.message });
    res.status(500).json({ error: 'Failed to generate story' });
  }
};

export const getStory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const user = await prisma.userProfile.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const moments = await prisma.generatedMoment.findMany({
      where: { userId: user.id },
      orderBy: { momentIndex: 'asc' },
    });

    if (moments.length === 0) {
      return res.status(404).json({ error: 'Story not found' });
    }

    res.json({ moments });
  } catch (error: any) {
    logger.error('Get story error', { error: error.message });
    res.status(500).json({ error: 'Failed to get story' });
  }
};

export const getMoment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { momentId } = req.params;

    const user = await prisma.userProfile.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const moment = await prisma.generatedMoment.findFirst({
      where: {
        id: momentId,
        userId: user.id,
      },
    });

    if (!moment) {
      return res.status(404).json({ error: 'Moment not found' });
    }

    res.json(moment);
  } catch (error: any) {
    logger.error('Get moment error', { error: error.message });
    res.status(500).json({ error: 'Failed to get moment' });
  }
};

