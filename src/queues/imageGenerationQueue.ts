import { Queue } from 'bullmq';
import redis from '../config/redis';
import logger from '../config/logger';

export interface ImageGenerationJob {
  userId: string;
  momentId: string;
  imagePrompt: string;
  momentIndex: number;
}

export const imageGenerationQueue = new Queue<ImageGenerationJob>('image-generation', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      age: 3600, // Keep completed jobs for 1 hour
      count: 1000,
    },
    removeOnFail: {
      age: 24 * 3600, // Keep failed jobs for 24 hours
    },
  },
});

imageGenerationQueue.on('error', (error) => {
  logger.error('Image generation queue error', { 
    error: error instanceof Error ? error.message : String(error) 
  });
});

// Check Redis connection before logging success
const checkRedisAndLog = () => {
  const status = redis.status;
  if (status === 'ready' || status === 'connect') {
    logger.info('Image generation queue initialized');
  } else {
    logger.warn('Image generation queue initialized (Redis not connected - queue will not work until Redis is available)');
  }
};

// Check immediately and also when Redis connects
checkRedisAndLog();
redis.once('ready', () => {
  logger.info('Image generation queue ready (Redis connected)');
});

