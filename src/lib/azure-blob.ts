import { containerClient } from '../config/azure';
import { BlobClient } from '@azure/storage-blob';
import axios from 'axios';
import sharp from 'sharp';
import logger from '../config/logger';

export interface UploadResult {
  url: string;
  blobName: string;
}

/**
 * Upload a file from a URL to Azure Blob Storage
 */
export async function uploadFromUrl(
  url: string,
  blobName: string,
  contentType: string = 'image/jpeg'
): Promise<UploadResult> {
  try {
    logger.info('Downloading image from URL', { url: url.substring(0, 100) });

    // Download the image
    const response = await axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 30000,
    });

    let imageBuffer = Buffer.from(response.data);

    // Process image with Sharp (resize, optimize)
    imageBuffer = await sharp(imageBuffer)
      .resize(1024, 1024, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({ quality: 85 })
      .toBuffer();

    // Upload to Azure
    const blobClient = containerClient.getBlockBlobClient(blobName);
    
    await blobClient.upload(imageBuffer, imageBuffer.length, {
      blobHTTPHeaders: {
        blobContentType: contentType,
      },
    });

    const uploadedUrl = blobClient.url;
    logger.info('Image uploaded to Azure', { blobName, url: uploadedUrl });

    return {
      url: uploadedUrl,
      blobName,
    };
  } catch (error: any) {
    logger.error('Azure upload error', { error: error.message, blobName });
    throw new Error(`Failed to upload to Azure: ${error.message}`);
  }
}

/**
 * Upload a file buffer directly to Azure Blob Storage
 */
export async function uploadBuffer(
  buffer: Buffer,
  blobName: string,
  contentType: string = 'image/jpeg'
): Promise<UploadResult> {
  try {
    // Process image with Sharp
    const processedBuffer = await sharp(buffer)
      .resize(1024, 1024, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({ quality: 85 })
      .toBuffer();

    const blobClient = containerClient.getBlockBlobClient(blobName);
    
    await blobClient.upload(processedBuffer, processedBuffer.length, {
      blobHTTPHeaders: {
        blobContentType: contentType,
      },
    });

    return {
      url: blobClient.url,
      blobName,
    };
  } catch (error: any) {
    logger.error('Azure buffer upload error', { error: error.message, blobName });
    throw new Error(`Failed to upload buffer to Azure: ${error.message}`);
  }
}

/**
 * Generate a unique blob name for a file
 */
export function generateBlobName(userId: string, filename: string, prefix: string = 'photos'): string {
  const timestamp = Date.now();
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
  return `${prefix}/${userId}/${timestamp}-${sanitizedFilename}`;
}

