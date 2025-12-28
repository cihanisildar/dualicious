import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

// Initialize R2 client (R2 is S3-compatible)
const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

export interface ImageUploadOptions {
  folder?: string;
  maxSize?: number; // in bytes
  allowedTypes?: string[];
}

const DEFAULT_OPTIONS: Required<ImageUploadOptions> = {
  folder: 'challenges',
  maxSize: 5 * 1024 * 1024, // 5MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
};

/**
 * Upload image to Cloudflare R2
 */
export async function uploadImageToR2(
  file: File,
  options: ImageUploadOptions = {}
): Promise<UploadResult> {
  try {
    const opts = { ...DEFAULT_OPTIONS, ...options };

    // Validate file
    if (!opts.allowedTypes.includes(file.type)) {
      return {
        success: false,
        error: `Invalid file type. Allowed: ${opts.allowedTypes.join(', ')}`,
      };
    }

    if (file.size > opts.maxSize) {
      return {
        success: false,
        error: `File too large. Max size: ${opts.maxSize / 1024 / 1024}MB`,
      };
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 15);
    const extension = file.name.split('.').pop() || 'jpg';
    const filename = `${timestamp}-${randomId}.${extension}`;
    const key = `${opts.folder}/${filename}`;

    // Convert File to Buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload to R2
    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
      Body: buffer,
      ContentType: file.type,
      CacheControl: 'public, max-age=31536000', // 1 year cache
    });

    await r2Client.send(command);

    // Return public URL
    // R2.dev subdomain requires bucket name in the path: pub-[ACCOUNT_ID].r2.dev/[bucket-name]/[key]
    const bucketName = process.env.R2_BUCKET_NAME!;
    const publicUrl = `${process.env.R2_PUBLIC_URL}/${bucketName}/${key}`;
    
    return {
      success: true,
      url: publicUrl,
    };
  } catch (error) {
    console.error('R2 upload error:', error);
    return {
      success: false,
      error: 'Failed to upload image',
    };
  }
}

/**
 * Upload multiple images to R2
 */
export async function uploadMultipleImagesToR2(
  files: File[],
  options: ImageUploadOptions = {}
): Promise<{ success: boolean; urls: string[]; errors: string[] }> {
  const results = await Promise.all(
    files.map(file => uploadImageToR2(file, options))
  );

  const urls: string[] = [];
  const errors: string[] = [];

  results.forEach((result, index) => {
    if (result.success && result.url) {
      urls.push(result.url);
    } else {
      errors.push(`File ${index + 1}: ${result.error || 'Upload failed'}`);
    }
  });

  return {
    success: urls.length > 0,
    urls,
    errors,
  };
}

/**
 * Delete image from R2
 */
export async function deleteImageFromR2(imageUrl: string): Promise<boolean> {
  try {
    // Extract key from URL
    const url = new URL(imageUrl);
    const key = url.pathname.substring(1); // Remove leading slash

    const command = new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
    });

    await r2Client.send(command);
    return true;
  } catch (error) {
    console.error('R2 delete error:', error);
    return false;
  }
}

/**
 * Generate presigned URL for direct upload (optional optimization)
 */
export async function generatePresignedUploadUrl(
  filename: string,
  contentType: string,
  folder: string = 'challenges'
): Promise<{ success: boolean; uploadUrl?: string; key?: string; error?: string }> {
  try {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 15);
    const extension = filename.split('.').pop() || 'jpg';
    const key = `${folder}/${timestamp}-${randomId}.${extension}`;

    // For now, we'll use direct upload. You can implement presigned URLs later if needed
    return {
      success: true,
      key,
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to generate upload URL',
    };
  }
}
