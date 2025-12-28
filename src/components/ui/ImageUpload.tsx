'use client';

import { useState, useRef, useMemo } from 'react';
import { useToast } from '@/hooks/useToast';
import { uploadImagesAction } from '@/app/actions/upload';
import { useLanguage } from '@/contexts/LanguageContext';

interface ImageUploadProps {
  onImagesChange: (urls: string[]) => void;
  maxImages?: number;
  existingImages?: string[];
  className?: string;
}

// Helper function to filter out invalid image URLs
const filterValidImages = (urls: string[]): string[] => {
  return urls.filter(url => url && typeof url === 'string' && url.trim().length > 0 && url !== 'null' && url !== 'undefined');
};

export default function ImageUpload({
  onImagesChange,
  maxImages = 5,
  existingImages = [],
  className = '',
}: ImageUploadProps) {
  const { t } = useLanguage();
  const [uploading, setUploading] = useState(false);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { success, error } = useToast();

  // Derive valid images directly from props - no local state needed
  const validImages = useMemo(() => filterValidImages(existingImages), [existingImages]);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    if (files.length === 0) return;
    
    // Check if adding these files would exceed max
    if (validImages.length + files.length > maxImages) {
      error(`Maximum ${maxImages} images allowed`);
      return;
    }

    // Check file sizes (max 2MB per file - consistent with hint text)
    const maxFileSize = 2 * 1024 * 1024; // 2MB in bytes
    const oversizedFiles = files.filter(file => file.size > maxFileSize);
    
    if (oversizedFiles.length > 0) {
      error(`Some files are too large. Maximum file size is 2MB per image. Please compress your images.`);
      return;
    }

    setUploading(true);

    try {
      // Upload files using server action
      const result = await uploadImagesAction(files);

      if (result.success && result.urls) {
        const validNewUrls = filterValidImages(result.urls);
        const newImages = filterValidImages([...validImages, ...validNewUrls]);
        // Update parent immediately - parent will update the prop
        onImagesChange(newImages);
        if (validNewUrls.length > 0) {
          success(`Uploaded ${validNewUrls.length} image(s) successfully`);
        }
        if (validNewUrls.length < result.urls.length) {
          error('Some images failed to upload');
        }
      } else {
        error(result.error || 'Upload failed');
      }
    } catch (err) {
      console.error('Upload error:', err);
      error('Failed to upload images');
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = (index: number) => {
    const newImages = validImages.filter((_, i) => i !== index);
    // Update parent immediately - parent will update the prop
    onImagesChange(newImages);
    // Remove error state for this image
    const imageUrl = validImages[index];
    if (imageUrl) {
      setImageErrors(prev => {
        const newSet = new Set(prev);
        newSet.delete(imageUrl);
        return newSet;
      });
    }
  };

  const handleImageError = (url: string, event?: React.SyntheticEvent<HTMLImageElement, Event>) => {
    // Prevent error from bubbling and causing console noise
    event?.preventDefault?.();
    setImageErrors(prev => new Set(prev).add(url));
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <label className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
        Images ({validImages.length}/{maxImages})
      </label>

      {/* Upload Button */}
      <div className="flex items-center gap-4 flex-wrap">
        <button
          type="button"
          onClick={openFileDialog}
          disabled={uploading || validImages.length >= maxImages}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors font-semibold"
        >
          {uploading ? t('common.uploading') : 'Choose Images'}
        </button>
        
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/jpg,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />

        <span className="text-sm text-gray-400">
          {validImages.length >= maxImages ? 'Maximum images reached' : 'PNG, JPG, WebP up to 2MB each'}
        </span>
      </div>

      {/* Image Preview Grid - Suppress hydration warning for dynamic content */}
      {validImages.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4" suppressHydrationWarning>
          {validImages.map((url, index) => (
            <div key={url} className="relative group">
              {imageErrors.has(url) ? (
                <div className="w-full h-24 rounded-lg border-2 border-red-500/50 bg-red-900/20 flex flex-col items-center justify-center gap-1">
                  <span className="text-xs text-red-400 text-center px-2">Failed to load</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImageErrors(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(url);
                        return newSet;
                      });
                    }}
                    className="text-xs text-red-300 hover:text-red-200 underline"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <img
                  src={url}
                  alt={`Upload ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg border-2 border-white/20 hover:border-orange-400/50 transition-colors"
                  suppressHydrationWarning
                  loading="lazy"
                  onError={(e) => handleImageError(url, e)}
                  onLoad={() => {
                    // Remove from errors if it successfully loads
                    setImageErrors(prev => {
                      if (prev.has(url)) {
                        const newSet = new Set(prev);
                        newSet.delete(url);
                        return newSet;
                      }
                      return prev;
                    });
                  }}
                />
              )}
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100 z-10"
                aria-label={`Remove image ${index + 1}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload Progress */}
      {uploading && (
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-500"></div>
          Uploading images...
        </div>
      )}
    </div>
  );
}
