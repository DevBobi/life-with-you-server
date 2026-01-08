import { Router } from 'express';
import { Webhook } from 'svix';
import prisma from '../config/database';
import logger from '../config/logger';

const router = Router();

// Clerk webhook handler
router.post('/clerk', async (req, res) => {
  const svixId = req.headers['svix-id'] as string;
  const svixTimestamp = req.headers['svix-timestamp'] as string;
  const svixSignature = req.headers['svix-signature'] as string;

  if (!svixId || !svixTimestamp || !svixSignature) {
    return res.status(400).json({ error: 'Missing svix headers' });
  }

  const svixSecret = process.env.SVIX_SECRET;
  if (!svixSecret) {
    return res.status(500).json({ error: 'Svix secret not configured' });
  }

  const wh = new Webhook(svixSecret);

  let evt: any;

  try {
    evt = wh.verify(JSON.stringify(req.body), {
      'svix-id': svixId,
      'svix-timestamp': svixTimestamp,
      'svix-signature': svixSignature,
    }) as any;
  } catch (err) {
    logger.error('Webhook verification failed', { error: err });
    return res.status(400).json({ error: 'Webhook verification failed' });
  }

  const { type, data } = evt;

  try {
    switch (type) {
      case 'user.created':
        // Create user profile when Clerk user is created
        await prisma.userProfile.upsert({
          where: { clerkId: data.id },
          update: {
            email: data.email_addresses[0]?.email_address,
            firstName: data.first_name,
            lastName: data.last_name,
          },
          create: {
            clerkId: data.id,
            email: data.email_addresses[0]?.email_address,
            firstName: data.first_name,
            lastName: data.last_name,
          },
        });
        logger.info('User created via webhook', { clerkId: data.id });
        break;

      case 'user.updated':
        // Update user profile when Clerk user is updated
        await prisma.userProfile.update({
          where: { clerkId: data.id },
          data: {
            email: data.email_addresses[0]?.email_address,
            firstName: data.first_name,
            lastName: data.last_name,
          },
        });
        logger.info('User updated via webhook', { clerkId: data.id });
        break;

      case 'user.deleted':
        // Delete user profile when Clerk user is deleted
        await prisma.userProfile.delete({
          where: { clerkId: data.id },
        });
        logger.info('User deleted via webhook', { clerkId: data.id });
        break;

      default:
        logger.info('Unhandled webhook event', { type });
    }

    res.json({ received: true });
  } catch (error: any) {
    logger.error('Webhook handler error', { error: error.message, type });
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

export default router;

