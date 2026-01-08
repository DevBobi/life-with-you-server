import { clerkMiddleware, getAuth } from '@clerk/express';
import { Request, Response, NextFunction } from 'express';
import logger from '../config/logger';

export const authMiddleware = clerkMiddleware();

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = getAuth(req);
    
    if (!userId) {
      logger.warn('Unauthorized request attempt', { path: req.path });
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Attach userId to request for use in controllers
    (req as any).userId = userId;
    next();
  } catch (error) {
    logger.error('Auth middleware error', { error });
    return res.status(401).json({ error: 'Unauthorized' });
  }
};

