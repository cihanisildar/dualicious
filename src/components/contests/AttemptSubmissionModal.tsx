'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createAttempt } from '@/app/actions/challenges';
import { useToast } from '@/hooks/useToast';
import Button from '@/components/ui/Button';
import DifficultyScale from '@/components/ui/DifficultyScale';
import { uploadImageAction } from '@/app/actions/upload';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';

// Schema will be created inside component to access translations
const createAttemptSchema = (t: (key: string) => string) => z.object({
  success: z.boolean(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(10, t('contest.attemptForm.commentMinLength')),
  completionTime: z.string().optional(),
  personalDifficulty: z.number().min(1).max(10),
  videoUrl: z.string().url().optional().or(z.literal('')),
});

interface AttemptSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  contestId: string;
  contestTitle: string;
  onAttemptSubmitted?: () => void;
}

export default function AttemptSubmissionModal({
  isOpen,
  onClose,
  contestId,
  contestTitle,
  onAttemptSubmitted,
}: AttemptSubmissionModalProps) {
  const { t } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { success, error } = useToast();
  const router = useRouter();

  const attemptSchema = createAttemptSchema(t);
  type AttemptFormData = z.infer<typeof attemptSchema>;

  const form = useForm<AttemptFormData>({
    resolver: zodResolver(attemptSchema),
    defaultValues: {
      success: false,
      rating: 5,
      comment: '',
      completionTime: '',
      personalDifficulty: 5,
      videoUrl: '',
    },
  });

  const { register, handleSubmit, watch, setValue, formState: { errors } } = form;
  const watchedValues = watch();

  const handlePhotoUpload = async (files: FileList) => {
    setIsUploading(true);
    try {
      const fileArray = Array.from(files);
      const result = await uploadImageAction(fileArray[0]); // Upload first file for now
      if (result.success && result.urls) {
        setUploadedPhotos(prev => [...prev, ...result.urls!]);
      } else {
        throw new Error(result.error || t('contest.attemptForm.uploadError'));
      }
    } catch (err) {
      error(t('contest.attemptForm.uploadError'));
    } finally {
      setIsUploading(false);
    }
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: AttemptFormData) => {
    console.log('🚀 Attempt submission started');
    console.log('📝 Form data:', data);
    console.log('📸 Uploaded photos:', uploadedPhotos);
    console.log('🏆 Contest ID:', contestId);
    console.log('✅ Success value:', data.success, 'Type:', typeof data.success);
    
    try {
      setIsSubmitting(true);

      const submissionData = {
        challengeId: contestId,
        success: data.success,
        rating: data.rating,
        comment: data.comment,
        completionTime: data.completionTime || undefined,
        notes: data.comment,
        videoUrl: data.videoUrl || undefined,
        photoUrls: uploadedPhotos,
        personalDifficulty: data.personalDifficulty,
      };

      console.log('📤 Submitting to server:', submissionData);

      const result = await createAttempt(submissionData);

      console.log('📥 Server response:', result);

      if (result.success) {
        console.log('✅ Attempt submitted successfully!');
        success(t('contest.attemptForm.submitSuccess'));
        onClose();
        // Reset form
        form.reset();
        setUploadedPhotos([]);
        // Refresh the page to show updated stats
        router.refresh();
        // Notify parent component to refresh attempt data
        onAttemptSubmitted?.();
      } else {
        // Translate "Not authenticated" error
        const errorMessage = result.error === 'Not authenticated' 
          ? t('auth.notAuthenticated')
          : (result.error || t('contest.attemptForm.submitError'));
        error(errorMessage);
      }
    } catch (err) {
      error(t('contest.attemptForm.submitError'));
    } finally {
      setIsSubmitting(false);
      console.log('🏁 Submission process completed');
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
              <h2 className="text-2xl font-bold text-gray-900">{t('contest.attemptForm.title')}</h2>
              <p className="text-gray-600">{contestTitle}</p>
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

          <form onSubmit={(e) => {
            console.log('🔥 Form submit event triggered');
            handleSubmit(onSubmit)(e);
          }} className="space-y-6">
            {/* Success/Failure Toggle */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                {t('contest.attemptForm.didYouComplete')} *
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
                  }`}>✅ {t('contest.attemptForm.success')}</span>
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
                  }`}>❌ {t('contest.attemptForm.failed')}</span>
                </label>
              </div>
            </div>

            {/* Star Rating */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                {t('contest.attemptForm.rateChallenge')} *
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
                {t('contest.attemptForm.shareExperience')} *
              </label>
              <textarea
                id="comment"
                {...register('comment')}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder={t('contest.attemptForm.shareExperiencePlaceholder')}
              />
              {errors.comment && (
                <p className="text-sm text-red-600">{errors.comment.message}</p>
              )}
            </div>

            {/* Completion Time */}
            <div className="space-y-3">
              <label htmlFor="completionTime" className="block text-sm font-medium text-gray-700">
                {t('contest.attemptForm.completionTime')}
              </label>
              <input
                type="text"
                id="completionTime"
                {...register('completionTime')}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder={t('contest.attemptForm.completionTimePlaceholder')}
              />
            </div>

            {/* Personal Difficulty */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                {t('contest.attemptForm.howDifficult')}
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
                  <span>{t('contest.attemptForm.easy')}</span>
                  <span className="font-bold">{watchedValues.personalDifficulty}/10</span>
                  <span>{t('contest.attemptForm.impossible')}</span>
                </div>
                <DifficultyScale difficulty={watchedValues.personalDifficulty} size="sm" />
              </div>
            </div>

            {/* Photo Upload */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                {t('contest.attemptForm.photos')}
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
                <p className="text-sm text-blue-600">{t('contest.attemptForm.uploadingPhotos')}</p>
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
                {t('contest.attemptForm.videoUrl')}
              </label>
              <input
                type="url"
                id="videoUrl"
                {...register('videoUrl')}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder={t('contest.attemptForm.videoUrlPlaceholder')}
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
                {t('contest.attemptForm.cancel')}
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
                    {t('contest.attemptForm.submitting')}
                  </>
                ) : (
                  t('contest.attemptForm.submit')
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
