'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { updateAttempt } from '@/app/actions/challenges';
import { useToast } from '@/hooks/useToast';
import Button from '@/components/ui/Button';
import DifficultyScale from '@/components/ui/DifficultyScale';
import { uploadImageAction } from '@/app/actions/upload';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';

const editAttemptSchema = z.object({
  success: z.boolean(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(1, 'Please provide a comment'),
  completionTime: z.string().optional(),
  personalDifficulty: z.number().min(1).max(10),
  videoUrl: z.string().optional(),
});

type EditAttemptFormData = z.infer<typeof editAttemptSchema>;

interface EditAttemptModalProps {
  isOpen: boolean;
  onClose: () => void;
  attemptId: string;
  attemptData: {
    id: string;
    user_id: string;
    success: boolean;
    comment?: string;
    rating?: number;
    personal_difficulty?: number;
    completion_time?: string;
    photo_urls?: string[];
    video_url?: string;
    created_at: string;
  } | null;
  onAttemptUpdated?: () => void;
}

export default function EditAttemptModal({
  isOpen,
  onClose,
  attemptId,
  attemptData,
  onAttemptUpdated,
}: EditAttemptModalProps) {
  const { t } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { success, error } = useToast();
  const router = useRouter();

  const form = useForm<EditAttemptFormData>({
    resolver: zodResolver(editAttemptSchema),
    mode: 'onChange',
    defaultValues: {
      success: attemptData?.success || false,
      rating: attemptData?.rating || 5,
      comment: attemptData?.comment || '',
      completionTime: attemptData?.completion_time || '',
      personalDifficulty: attemptData?.personal_difficulty || 5,
      videoUrl: attemptData?.video_url || '',
    },
  });

  const { register, handleSubmit, watch, setValue, formState: { errors } } = form;
  const watchedValues = watch();

  // Initialize form with existing data when modal opens
  useEffect(() => {
    if (isOpen && attemptData) {
      form.reset({
        success: attemptData.success,
        rating: attemptData.rating,
        comment: attemptData.comment,
        completionTime: attemptData.completion_time || '',
        personalDifficulty: attemptData.personal_difficulty,
        videoUrl: attemptData.video_url || '',
      });
      setUploadedPhotos(attemptData.photo_urls || []);
    }
  }, [isOpen, attemptData, form]);

  const handlePhotoUpload = async (files: FileList) => {
    setIsUploading(true);
    try {
      const fileArray = Array.from(files);
      const result = await uploadImageAction(fileArray[0]); // Upload first file for now
      if (result.success && result.urls) {
        setUploadedPhotos(prev => [...prev, ...result.urls!]);
      } else {
        throw new Error(result.error || 'Upload failed');
      }
    } catch (err) {
      error('Failed to upload photos');
    } finally {
      setIsUploading(false);
    }
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: EditAttemptFormData) => {
    console.log('🔄 Editing attempt started');
    console.log('📝 Form data:', data);
    console.log('📸 Uploaded photos:', uploadedPhotos);
    console.log('🏆 Attempt ID:', attemptId);
    console.log('🔍 Form errors:', form.formState.errors);
    
    // Check if form is valid
    if (!form.formState.isValid) {
      console.error('❌ Form is not valid:', form.formState.errors);
      error('Please fix the form errors before submitting');
      return;
    }
    
    try {
      setIsSubmitting(true);

      const updateData = {
        success: data.success,
        rating: data.rating,
        comment: data.comment,
        completionTime: data.completionTime || undefined,
        notes: data.comment,
        videoUrl: data.videoUrl || undefined,
        photoUrls: uploadedPhotos,
        personalDifficulty: data.personalDifficulty,
      };

      console.log('📤 Updating attempt:', updateData);

      const result = await updateAttempt(attemptId, updateData);

      console.log('📥 Server response:', result);

      if (result.success) {
        console.log('✅ Attempt updated successfully!');
        success('Attempt updated successfully!');
        onClose();
        // Reset form
        form.reset();
        setUploadedPhotos([]);
        // Refresh the page to show updated stats
        router.refresh();
        // Notify parent component to refresh attempt data
        onAttemptUpdated?.();
      } else {
        // Translate "Not authenticated" error
        const errorMessage = result.error === 'Not authenticated' 
          ? t('auth.notAuthenticated')
          : (result.error || 'Failed to update attempt');
        error(errorMessage);
      }
    } catch (err) {
      error('Failed to update attempt');
    } finally {
      setIsSubmitting(false);
      console.log('🏁 Update process completed');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Edit Attempt</h2>
              <p className="text-gray-600">Update your attempt details</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={async (e) => {
            e.preventDefault();
            console.log('🔥 Edit form submit event triggered');
            console.log('📋 Form state:', form.formState);
            console.log('✅ Is form valid:', form.formState.isValid);
            console.log('❌ Form errors:', form.formState.errors);
            
            // Manual validation
            const isValid = await form.trigger();
            console.log('🔍 Manual validation result:', isValid);
            
            if (isValid) {
              handleSubmit(onSubmit)(e);
            } else {
              console.error('❌ Form validation failed');
              error('Please fix the form errors before submitting');
            }
          }} className="space-y-6">
            {/* Success/Failure Toggle */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Did you complete the challenge? *
              </label>
              <div className="flex gap-4">
                <label className={`flex items-center gap-2 cursor-pointer p-3 rounded-lg border-2 transition-all ${
                  watchedValues.success === true 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-gray-200 hover:border-green-300'
                }`}>
                  <input
                    type="radio"
                    name="success"
                    checked={watchedValues.success === true}
                    onChange={() => setValue('success', true)}
                    className="w-4 h-4 text-green-600 focus:outline-none"
                  />
                  <span className={`font-medium ${
                    watchedValues.success === true ? 'text-green-700' : 'text-green-600'
                  }`}>✅ Success</span>
                </label>
                <label className={`flex items-center gap-2 cursor-pointer p-3 rounded-lg border-2 transition-all ${
                  watchedValues.success === false 
                    ? 'border-red-500 bg-red-50' 
                    : 'border-gray-200 hover:border-red-300'
                }`}>
                  <input
                    type="radio"
                    name="success"
                    checked={watchedValues.success === false}
                    onChange={() => setValue('success', false)}
                    className="w-4 h-4 text-red-600 focus:outline-none"
                  />
                  <span className={`font-medium ${
                    watchedValues.success === false ? 'text-red-700' : 'text-red-600'
                  }`}>❌ Failed</span>
                </label>
              </div>
            </div>

            {/* Star Rating */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Rate this challenge (1-5 stars) *
              </label>
              <div className="flex gap-2 items-center">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setValue('rating', star)}
                      className={`text-3xl transition-all duration-200 hover:scale-110 focus:outline-none ${
                        star <= watchedValues.rating ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                    >
                      {star <= watchedValues.rating ? '★' : '☆'}
                    </button>
                  ))}
                </div>
                <span className="text-lg font-semibold text-gray-700 ml-3">
                  {watchedValues.rating}/5
                </span>
              </div>
              {errors.rating && (
                <p className="text-sm text-red-600">{errors.rating.message}</p>
              )}
            </div>

            {/* Comment */}
            <div className="space-y-3">
              <label htmlFor="comment" className="block text-sm font-medium text-gray-700">
                Share your experience *
              </label>
              <textarea
                id="comment"
                {...register('comment')}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Tell us about your attempt, tips for others, or what made it challenging..."
              />
              {errors.comment && (
                <p className="text-sm text-red-600">{errors.comment.message}</p>
              )}
            </div>

            {/* Completion Time */}
            <div className="space-y-3">
              <label htmlFor="completionTime" className="block text-sm font-medium text-gray-700">
                Completion Time (optional)
              </label>
              <input
                type="text"
                id="completionTime"
                {...register('completionTime')}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="e.g., 15 minutes, 1 hour, etc."
              />
            </div>

            {/* Personal Difficulty */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                How difficult was it for you? (1-10)
              </label>
              <div className="space-y-2">
                <input
                  type="range"
                  min="1"
                  max="10"
                  {...register('personalDifficulty', { valueAsNumber: true })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Easy (1)</span>
                  <span className="font-bold">{watchedValues.personalDifficulty}/10</span>
                  <span>Impossible (10)</span>
                </div>
                <DifficultyScale difficulty={watchedValues.personalDifficulty} size="sm" />
              </div>
            </div>

            {/* Photo Upload */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Photos (optional)
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => e.target.files && handlePhotoUpload(e.target.files)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                disabled={isUploading}
              />
              {isUploading && (
                <p className="text-sm text-blue-600">Uploading photos...</p>
              )}
              
              {/* Display uploaded photos */}
              {uploadedPhotos.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {uploadedPhotos.map((url, index) => (
                    <div key={index} className="relative">
                      <img
                        src={url}
                        alt={`Upload ${index + 1}`}
                        className="w-full h-20 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Video URL */}
            <div className="space-y-3">
              <label htmlFor="videoUrl" className="block text-sm font-medium text-gray-700">
                Video URL (optional)
              </label>
              <input
                type="url"
                id="videoUrl"
                {...register('videoUrl')}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="YouTube, TikTok, or other video link"
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-6">
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting || isUploading}
                className="flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    Updating...
                  </>
                ) : (
                  'Update Attempt'
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
