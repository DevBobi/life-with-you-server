import { Request, Response } from 'express';
import prisma from '../config/database';
import { uploadBuffer, generateBlobName } from '../lib/azure-blob';
import logger from '../config/logger';

export const uploadPhoto = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const user = await prisma.userProfile.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check photo count limit (max 5)
    const existingPhotos = await prisma.uploadedPhoto.count({
      where: { userId: user.id },
    });

    if (existingPhotos >= 5) {
      return res.status(400).json({ error: 'Maximum 5 photos allowed' });
    }

    // Generate blob name
    const blobName = generateBlobName(user.id, req.file.originalname, 'photos');

    // Upload to Azure
    const uploadResult = await uploadBuffer(
      req.file.buffer,
      blobName,
      req.file.mimetype
    );

    // Save to database
    const photo = await prisma.uploadedPhoto.create({
      data: {
        userId: user.id,
        azureUrl: uploadResult.url,
        azureBlobName: uploadResult.blobName,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
      },
    });

    logger.info('Photo uploaded', { userId: user.id, photoId: photo.id });
    res.json(photo);
  } catch (error: any) {
    logger.error('Upload photo error', { error: error.message });
    res.status(500).json({ error: 'Failed to upload photo' });
  }
};

export const getPhotos = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const user = await prisma.userProfile.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const photos = await prisma.uploadedPhoto.findMany({
      where: { userId: user.id },
      orderBy: { uploadedAt: 'desc' },
    });

    res.json(photos);
  } catch (error: any) {
    logger.error('Get photos error', { error: error.message });
    res.status(500).json({ error: 'Failed to get photos' });
  }
};

export const deletePhoto = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { photoId } = req.params;

    const user = await prisma.userProfile.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const photo = await prisma.uploadedPhoto.findFirst({
      where: {
        id: photoId,
        userId: user.id,
      },
    });

    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    await prisma.uploadedPhoto.delete({
      where: { id: photoId },
    });

    logger.info('Photo deleted', { userId: user.id, photoId });
    res.json({ success: true });
  } catch (error: any) {
    logger.error('Delete photo error', { error: error.message });
    res.status(500).json({ error: 'Failed to delete photo' });
  }
};

