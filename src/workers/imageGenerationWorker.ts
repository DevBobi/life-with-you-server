import { Worker, Job } from 'bullmq';
import redis from '../config/redis';
import { ImageGenerationJob } from '../queues/imageGenerationQueue';
import { openRouterClient } from '../lib/openrouter';
import { uploadFromUrl, generateBlobName } from '../lib/azure-blob';
import prisma from '../config/database';
import logger from '../config/logger';

const worker = new Worker<ImageGenerationJob>(
  'image-generation',
  async (job: Job<ImageGenerationJob>) => {
    const { userId, momentId, imagePrompt, momentIndex } = job.data;

    logger.info('Processing image generation job', {
      userId,
      momentId,
      momentIndex,
    });

    try {
      // Update moment status to processing
      await prisma.generatedMoment.update({
        where: { id: momentId },
        data: { status: 'processing' },
      });

      // Generate image using OpenRouter
      const imageUrl = await openRouterClient.generateImage(imagePrompt);

      // Upload to Azure Blob Storage
      const blobName = generateBlobName(userId, `moment-${momentIndex}.jpg`, 'moments');
      const uploadResult = await uploadFromUrl(imageUrl, blobName, 'image/jpeg');

      // Update moment with image URL
      await prisma.generatedMoment.update({
        where: { id: momentId },
        data: {
          imageUrl: uploadResult.url,
          azureBlobName: uploadResult.blobName,
          status: 'completed',
        },
      });

      logger.info('Image generation completed', {
        userId,
        momentId,
        imageUrl: uploadResult.url,
      });

      return { success: true, imageUrl: uploadResult.url };
    } catch (error: any) {
      logger.error('Image generation job failed', {
        userId,
        momentId,
        error: error.message,
      });

      // Update moment status to failed
      await prisma.generatedMoment.update({
        where: { id: momentId },
        data: {
          status: 'failed',
          errorMessage: error.message,
        },
      });

      throw error;
    }
  },
  {
    connection: redis,
    concurrency: 5, // Process up to 5 jobs concurrently
  }
);

worker.on('completed', (job) => {
  logger.info('Image generation job completed', {
    jobId: job.id,
    userId: job.data.userId,
  });
});

worker.on('failed', (job, err) => {
  logger.error('Image generation job failed', {
    jobId: job?.id,
    userId: job?.data.userId,
    error: err.message,
  });
});

// Check Redis connection and log appropriately
const checkRedisAndLogWorker = () => {
  const status = redis.status;
  if (status === 'ready' || status === 'connect') {
    logger.info('Image generation worker started');
  } else {
    logger.warn('Image generation worker initialized (Redis not connected - worker will not process jobs until Redis is available)');
  }
};

checkRedisAndLogWorker();
redis.once('ready', () => {
  logger.info('Image generation worker ready (Redis connected)');
});

export default worker;

