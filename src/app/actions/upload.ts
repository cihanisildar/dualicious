'use server'

import { uploadImageToR2, uploadMultipleImagesToR2 } from '@/lib/r2-upload'
import { checkRateLimit, RATE_LIMITS } from '@/lib/rate-limit'
import { createClient } from '@/lib/supabase/server'

export interface UploadResult {
  success: boolean;
  urls?: string[];
  error?: string;
}

/**
 * Server Action: Upload multiple images to R2
 */
export async function uploadImagesAction(files: File[]): Promise<UploadResult> {
  try {
    if (!files || files.length === 0) {
      return { success: false, error: 'No files provided' };
    }

    // Get authenticated user for rate limiting
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Rate limit by user ID
    const rateLimit = await checkRateLimit(`upload:${user.id}`, RATE_LIMITS.UPLOAD)
    if (!rateLimit.allowed) {
      return { success: false, error: rateLimit.error }
    }

    // Validate files
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        return { 
          success: false, 
          error: `Invalid file type: ${file.type}. Allowed: ${allowedTypes.join(', ')}` 
        };
      }

      if (file.size > maxSize) {
        return { 
          success: false, 
          error: `File too large: ${file.name}. Max size: 5MB` 
        };
      }
    }

    // Upload to R2
    const result = await uploadMultipleImagesToR2(files, {
      folder: 'challenges',
      maxSize,
      allowedTypes,
    });

    if (!result.success) {
      return { 
        success: false, 
        error: result.errors.join(', ') 
      };
    }

    return {
      success: true,
      urls: result.urls,
    };

  } catch (error) {
    console.error('Upload action error:', error);
    return { 
      success: false, 
      error: 'Failed to upload images' 
    };
  }
}

/**
 * Server Action: Upload single image to R2
 */
export async function uploadImageAction(file: File): Promise<UploadResult> {
  try {
    // Get authenticated user for rate limiting
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Rate limit by user ID
    const rateLimit = await checkRateLimit(`upload:${user.id}`, RATE_LIMITS.UPLOAD)
    if (!rateLimit.allowed) {
      return { success: false, error: rateLimit.error }
    }

    const result = await uploadImageToR2(file, {
      folder: 'challenges',
      maxSize: 5 * 1024 * 1024, // 5MB
      allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    });

    if (!result.success) {
      return { 
        success: false, 
        error: result.error || 'Upload failed' 
      };
    }

    return {
      success: true,
      urls: [result.url!],
    };

  } catch (error) {
    console.error('Upload action error:', error);
    return { 
      success: false, 
      error: 'Failed to upload image' 
    };
  }
}
