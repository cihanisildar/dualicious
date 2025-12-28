'use server'

import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';

// TEST FUNCTION - DISABLE IN PRODUCTION
// This function should be removed or disabled in production for security
export async function testR2Connection() {
  try {
    const r2Client = new S3Client({
      region: 'auto',
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      },
    });

    // Test connection by listing objects
    const command = new ListObjectsV2Command({
      Bucket: process.env.R2_BUCKET_NAME!,
      MaxKeys: 1, // Just test with 1 object
    });

    await r2Client.send(command);
    
    return {
      success: true,
      message: 'R2 connection successful!',
      bucket: process.env.R2_BUCKET_NAME,
    };
  } catch (error) {
    console.error('R2 connection test failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
