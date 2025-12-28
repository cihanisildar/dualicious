'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import StepProgress from '@/components/ui/StepProgress';
import { useToast } from '@/hooks/useToast';
import { createChallenge } from '@/app/actions/challenges';
import type { ChallengeFormData } from '@/lib/validations/challenge';
import Container from '@/components/ui/Container';
import { getFormDataFromUrl, buildStepUrl } from '@/lib/step-navigation';
import { useSessionStorageImages } from '@/hooks/useSessionStorageImages';
import ImageLightbox from '@/components/ui/ImageLightbox';
import PageBackground from '@/components/ui/PageBackground';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrentUser } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

function Step4PageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success, error, loading, dismiss } = useToast();
  const { t, language, setLanguage } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: currentUserData } = useCurrentUser();
  const user = currentUserData?.user ?? null;

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        toast.error(t('auth.signOutError'));
        return;
      }

      toast.success(t('auth.signOutSuccess'));
      router.push('/');
    } catch (error) {
      toast.error(t('auth.signOutError'));
    }
  };

  const STEPS = [
    {
      title: t('addContest.steps.basicInfo.title'),
      description: t('addContest.steps.basicInfo.description')
    },
    {
      title: t('addContest.steps.details.title'),
      description: t('addContest.steps.details.description')
    },
    {
      title: t('addContest.steps.location.title'),
      description: t('addContest.steps.location.description')
    },
    {
      title: t('addContest.steps.review.title'),
      description: t('addContest.steps.review.description')
    }
  ];
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Use custom hooks for sessionStorage images
  const { images: prizeImages } = useSessionStorageImages('contestForm_prizeImages');
  const { images: imageUrls } = useSessionStorageImages('contestForm_imageUrls');

  // Parse complex data from URL with error handling
  const parseJsonSafely = <T,>(jsonString: string | undefined, fallback: T | null = null) => {
    if (!jsonString || jsonString === '' || jsonString === '[]' || jsonString === '{}') {
      return fallback;
    }
    try {
      return JSON.parse(jsonString);
    } catch (error) {
      console.warn('Failed to parse JSON:', jsonString, error);
      return fallback;
    }
  };

  // Get form data from URL parameters
  const urlFormData = getFormDataFromUrl(searchParams);

  const formData: ChallengeFormData = {
    ...urlFormData,
    // Use hook values for images
    prizeImages: prizeImages,
    imageUrls: imageUrls,
    coordinates: parseJsonSafely(urlFormData.coordinates, undefined),
  } as ChallengeFormData;

  const handleSubmit = async () => {

    try {
      setIsSubmitting(true);

      // Transform form data for database
      const challengeData = {
        title: formData.title || '',
        restaurant: formData.restaurant || '',
        description: formData.description || '',
        city: formData.location?.split(',')[0]?.trim() || '',
        country: formData.location?.split(',').slice(1).join(',').trim() || '',
        latitude: formData.coordinates?.lat || 0,
        longitude: formData.coordinates?.lng || 0,
        googleMapsLink: formData.googleMapsLink,
        difficulty: formData.difficulty as "Beginner" | "Intermediate" | "Advanced" | "Expert" | "Legendary",
        category: formData.category as "Quantity" | "Spicy" | "Speed" | "Unique" | "Team" | "Sweet",
        timeLimit: formData.timeLimit,
        prize: formData.prize || '',
        prizeImages: formData.prizeImages || [],
        image: formData.imageUrls?.[0] || '',
        images: formData.imageUrls || [],
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        rules: formData.rules ? formData.rules.split('\n').map(rule => rule.trim()).filter(rule => rule) : [],
        website: formData.website,
      };

      // Submit the challenge
      const result = await createChallenge(challengeData);

      if (result.success) {
        // Clear sessionStorage and URL parameters
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('contestForm_prizeImages');
          sessionStorage.removeItem('contestForm_imageUrls');
        }

        success(t('addContest.errors.createdSuccessfully'));

        // Redirect to contests page
        router.push('/contests');
      } else {
        console.error('Error creating challenge:', result.error);
        error(result.error || t('addContest.errors.failedToCreate'));
      }

    } catch (err) {
      console.error('Error creating contest:', err);
      error(t('addContest.errors.failedToCreate'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!formData) {
    return (
      <main className="relative min-h-screen overflow-hidden">
        <PageBackground />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-400 mx-auto mb-4"></div>
            <p className="text-gray-400">{t('addContest.form.loadingContestData')}</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <PageBackground />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* MENU Button - Top Right */}
        <div className="absolute top-4 right-4 lg:top-8 lg:right-8 z-20">
          <div className="flex flex-col items-end gap-3">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-orange-400 font-bold text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight hover:text-white transition-colors leading-none focus:outline-none font-barlow"
            >
              MENU
            </button>

            {/* Authenticated User Icons */}
            {user && (
              <div className="flex items-center gap-3">
                <Link
                  href="/my-contests"
                  className="p-2 bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 hover:border-orange-400/30 text-orange-400 hover:text-white transition-all duration-300 focus:outline-none"
                  title={t('common.myContests')}
                >
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                </Link>

                <Link
                  href="/my-submissions"
                  className="p-2 bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 hover:border-orange-400/30 text-orange-400 hover:text-white transition-all duration-300 focus:outline-none"
                  title={t('common.mySubmissions')}
                >
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </Link>

                <Link
                  href="/profile"
                  className="p-2 bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 hover:border-orange-400/30 text-orange-400 hover:text-white transition-all duration-300 focus:outline-none"
                  title={t('common.myProfile')}
                >
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </Link>

                {/* Language Switcher */}
                <button
                  onClick={() => setLanguage(language === 'en' ? 'tr' : 'en')}
                  className="px-3 py-2 bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 hover:border-orange-400/30 text-orange-400 hover:text-white transition-all duration-300 focus:outline-none font-bold text-sm md:text-base uppercase tracking-tight"
                  title={language === 'en' ? 'Switch to Turkish (Türkçe)' : 'Switch to English'}
                >
                  {language === 'en' ? 'EN' : 'TR'}
                </button>

                {/* Logout Icon */}
                <button
                  onClick={handleSignOut}
                  className="p-2 bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 hover:border-orange-400/30 text-orange-400 hover:text-white transition-all duration-300 focus:outline-none"
                  title={t('common.signOut')}
                >
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            )}

            {/* Language Switcher (when user is not authenticated) */}
            {!user && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setLanguage(language === 'en' ? 'tr' : 'en')}
                  className="px-3 py-2 bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 hover:border-orange-400/30 text-orange-400 hover:text-white transition-all duration-300 focus:outline-none font-bold text-sm md:text-base uppercase tracking-tight"
                  title={language === 'en' ? 'Switch to Turkish (Türkçe)' : 'Switch to English'}
                >
                  {language === 'en' ? 'EN' : 'TR'}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="max-w-7xl mx-auto">
            {/* DUELICIOUS Title */}
            <div className="mb-8 lg:mb-12">
              <Link href="/">
                <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold text-white mb-4 leading-none tracking-tight cursor-pointer hover:text-orange-400 transition-colors font-barlow">
                  DUELICIOUS
                </h1>
              </Link>

              {/* Animated Menu */}
              <AnimatePresence>
                {isMenuOpen && (
                  <>
                    {/* Overlay to close menu on click outside */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setIsMenuOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{
                        duration: 0.5,
                        ease: [0.4, 0, 0.2, 1],
                        height: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
                        opacity: { duration: 0.3, ease: [0.4, 0, 0.2, 1] }
                      }}
                      className="overflow-hidden relative z-20"
                    >
                      <motion.div
                        initial={{ y: -10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -10, opacity: 0 }}
                        transition={{
                          duration: 0.4,
                          ease: [0.4, 0, 0.2, 1],
                          delay: 0.1
                        }}
                        className="flex flex-wrap gap-x-0 gap-y-1 justify-start max-w-4xl items-center -mt-4"
                      >
                        <motion.div
                          initial={{ opacity: 0, x: -15 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.4,
                            ease: [0.4, 0, 0.2, 1],
                            delay: 0.15
                          }}
                          className="flex items-center"
                        >
                          <Link
                            href="/contests"
                            onClick={() => setIsMenuOpen(false)}
                            className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                          >
                            {t('common.browseContests')}
                          </Link>
                          <span className="text-gray-600/50 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight mx-1 font-barlow">/</span>
                        </motion.div>

                        <motion.div
                          initial={{ opacity: 0, x: -15 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.4,
                            ease: [0.4, 0, 0.2, 1],
                            delay: 0.175
                          }}
                          className="flex items-center"
                        >
                          <Link
                            href="/map"
                            onClick={() => setIsMenuOpen(false)}
                            className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                          >
                            {t('common.map')}
                          </Link>
                          <span className="text-gray-600/50 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight mx-1 font-barlow">/</span>
                        </motion.div>

                        <motion.div
                          initial={{ opacity: 0, x: -15 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.4,
                            ease: [0.4, 0, 0.2, 1],
                            delay: 0.2
                          }}
                          className="flex items-center"
                        >
                          <Link
                            href="/how-it-works"
                            onClick={() => setIsMenuOpen(false)}
                            className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                          >
                            {t('common.howItWorks')}
                          </Link>
                          <span className="text-gray-600/50 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight mx-1 font-barlow">/</span>
                        </motion.div>

                        <motion.div
                          initial={{ opacity: 0, x: -15 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.4,
                            ease: [0.4, 0, 0.2, 1],
                            delay: 0.25
                          }}
                          className="flex items-center"
                        >
                          <Link
                            href="/tips"
                            onClick={() => setIsMenuOpen(false)}
                            className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                          >
                            {t('common.tips')}
                          </Link>
                          <span className="text-gray-600/50 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight mx-1 font-barlow">/</span>
                        </motion.div>

                        <motion.div
                          initial={{ opacity: 0, x: -15 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.4,
                            ease: [0.4, 0, 0.2, 1],
                            delay: 0.3
                          }}
                          className="flex items-center"
                        >
                          <Link
                            href="/contact"
                            onClick={() => setIsMenuOpen(false)}
                            className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                          >
                            {t('common.contact')}
                          </Link>
                          {!user && (
                            <span className="text-gray-600/50 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight mx-1 font-barlow">/</span>
                          )}
                        </motion.div>

                        {!user && (
                          <motion.div
                            initial={{ opacity: 0, x: -15 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.4,
                              ease: [0.4, 0, 0.2, 1],
                              delay: 0.35
                            }}
                          >
                            <Link
                              href="/auth/signin"
                              onClick={() => setIsMenuOpen(false)}
                              className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                            >
                              {t('common.signIn')}
                            </Link>
                          </motion.div>
                        )}
                      </motion.div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>

              <h2 className="text-6xl md:text-7xl lg:text-8xl font-bold text-orange-400 leading-none tracking-tight font-barlow">
                {t('addContest.title')}
              </h2>
            </div>

            <div className="max-w-5xl mx-auto mt-12">
              {/* Step Progress */}
              <div className="mb-12">
                <StepProgress currentStep={4} totalSteps={4} steps={STEPS} />
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">

                {/* Left Column - Contest Info */}
                <div className="lg:col-span-2 space-y-6 overflow-hidden">

                  {/* Contest Overview */}
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 p-8 hover:border-orange-400/30 transition-all duration-300">
                    <div className="flex items-start gap-6">
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold text-white mb-2 break-urls uppercase tracking-tight">{formData.title}</h2>
                        <p className="text-gray-400 mb-4 break-urls">{formData.description}</p>

                        <div className="flex flex-wrap gap-3 mb-4">
                          <span className="px-3 py-1 bg-orange-900/20 text-orange-400 border border-orange-800 rounded-full text-sm font-medium uppercase tracking-tight">
                            {formData.category}
                          </span>
                          <span className="px-3 py-1 bg-blue-900/20 text-blue-400 border border-blue-800 rounded-full text-sm font-medium uppercase tracking-tight">
                            {formData.difficulty}
                          </span>
                          {formData.timeLimit && (
                            <span className="px-3 py-1 bg-green-900/20 text-green-400 border border-green-800 rounded-full text-sm font-medium uppercase tracking-tight">
                              {formData.timeLimit}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Rules */}
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 p-8 hover:border-orange-400/30 transition-all duration-300">
                    <h3 className="text-xl font-bold text-white mb-4 uppercase tracking-tight">{t('addContest.review.rules')}</h3>
                    <div className="prose prose-gray max-w-none">
                      <p className="text-gray-400 whitespace-pre-line break-urls">{formData.rules}</p>
                    </div>
                  </div>

                  {/* Prize & Details */}
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 p-8 hover:border-orange-400/30 transition-all duration-300">
                    <h3 className="text-xl font-bold text-white mb-4 uppercase tracking-tight">{t('addContest.review.prizeDetails')}</h3>
                    <div className="space-y-4">
                      {formData.prize && (
                        <div className="bg-orange-900/20 p-4 rounded-lg border border-orange-800/30">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-2xl">🏆</span>
                            <span className="font-semibold text-white uppercase tracking-tight">{t('addContest.review.prizeLabel')}</span>
                          </div>
                          <p className="text-gray-400 mb-3 break-urls">{formData.prize}</p>

                          {/* Prize Images */}
                          {formData.prizeImages && formData.prizeImages.length > 0 && (
                            <div>
                              <span className="text-sm font-medium text-gray-400 mb-2 block uppercase tracking-tight">{t('addContest.review.prizeImages')}</span>
                              <div className="grid grid-cols-3 gap-2">
                                {formData.prizeImages.map((imageUrl, index) => (
                                  <div key={index} className="relative group">
                                    <img
                                      src={imageUrl}
                                      alt={`Prize image ${index + 1}`}
                                      className="w-full h-20 object-cover rounded-lg border border-orange-800/30 hover:opacity-90 transition-opacity cursor-pointer"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setLightboxImage(imageUrl);
                                      }}
                                    />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg flex items-center justify-center pointer-events-none">
                                      <svg className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                                      </svg>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {formData.tags && (
                        <div>
                          <span className="text-sm font-medium text-gray-400 mb-2 block uppercase tracking-tight">{t('addContest.form.tags')}</span>
                          <div className="flex flex-wrap gap-2">
                            {formData.tags.split(',').map((tag, index) => (
                              <span key={index} className="px-3 py-1 bg-gray-800 text-gray-300 border border-gray-700 rounded-full text-sm break-words overflow-wrap-anywhere max-w-full">
                                #{tag.trim()}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column - Location & Actions */}
                <div className="space-y-6">

                  {/* Location Card */}
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 p-6 hover:border-orange-400/30 transition-all duration-300">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl">📍</span>
                      <h3 className="text-lg font-bold text-white uppercase tracking-tight">{t('addContest.review.location')}</h3>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <span className="text-sm font-medium text-gray-400 uppercase tracking-tight">{t('addContest.review.restaurant')}</span>
                        <p className="text-white font-medium">{formData.restaurant}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-400 uppercase tracking-tight">{t('addContest.review.address')}</span>
                        <p className="text-gray-300">{formData.location}</p>
                      </div>
                      {formData.coordinates && (
                        <div>
                          <span className="text-sm font-medium text-gray-400 uppercase tracking-tight">{t('addContest.review.coordinates')}</span>
                          <p className="text-gray-400 text-sm font-mono">
                            {formData.coordinates.lat.toFixed(4)}, {formData.coordinates.lng.toFixed(4)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 p-6 hover:border-orange-400/30 transition-all duration-300">
                    <div className="space-y-4">
                      <Button
                        onClick={handleSubmit}
                        variant="primary"
                        size="lg"
                        loading={isSubmitting}
                        loadingText={t('common.creatingContest')}
                        className="w-full py-4 text-lg font-semibold"
                      >
                        🚀 {t('addContest.buttons.createContest')}
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          const urlFormData = getFormDataFromUrl(searchParams);
                          const prevStepUrl = buildStepUrl(3, urlFormData);
                          router.push(prevStepUrl);
                        }}
                        disabled={isSubmitting}
                        className="w-full"
                      >
                        ← {t('addContest.buttons.previousStep')}
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => router.push('/contests')}
                        disabled={isSubmitting}
                        className="w-full text-gray-500"
                      >
                        {t('addContest.buttons.cancel')}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Image Lightbox */}
      <ImageLightbox
        isOpen={!!lightboxImage}
        imageUrl={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </main>
  );
}

export default function Step4Page() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-black text-white"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>}>
      <Step4PageContent />
    </Suspense>
  );
}
