import { BlobServiceClient } from '@azure/storage-blob';

const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME || 'life-with-you-photos';

if (!connectionString) {
  throw new Error('AZURE_STORAGE_CONNECTION_STRING is required');
}

const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
const containerClient = blobServiceClient.getContainerClient(containerName);

// Ensure container exists
containerClient.createIfNotExists().catch((err) => {
  if (err.statusCode !== 409) {
    // 409 means container already exists, which is fine
    console.error('Error creating Azure container:', err);
  }
});

export { blobServiceClient, containerClient, containerName };

