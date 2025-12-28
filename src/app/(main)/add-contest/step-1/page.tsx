'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import StepProgress from '@/components/ui/StepProgress';
import PageBackground from '@/components/ui/PageBackground';
import { useToast } from '@/hooks/useToast';
import {
  step1Schema,
  type ChallengeFormData
} from '@/lib/validations/challenge';
import { z } from 'zod';
import Container from '@/components/ui/Container';
import { buildStepUrl, getFormDataFromUrl } from '@/lib/step-navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrentUser } from '@/hooks/useAuth';
import { DarkSelect, DarkSelectItem } from '@/components/ui/DarkSelect';
import { Controller } from 'react-hook-form';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

function Step1PageContent() {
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

  // Get form data from URL parameters
  const urlFormData = getFormDataFromUrl(searchParams);

  const { control, register, handleSubmit, formState: { errors }, watch, setValue } = useForm<z.infer<typeof step1Schema>>({
    resolver: zodResolver(step1Schema),
    mode: 'onChange',
    defaultValues: {
      title: urlFormData.title || '',
      description: urlFormData.description || '',
      difficulty: (urlFormData.difficulty as 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Legendary') || 'Intermediate',
      category: urlFormData.category || '',
      timeLimit: urlFormData.timeLimit || '',
    },
  });
  const watchedValues = watch();

  const onSubmit = async (data: z.infer<typeof step1Schema>) => {
    // Prevent multiple submissions
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      // Navigate to step 2 with form data in URL
      const nextStepUrl = buildStepUrl(2, {
        ...urlFormData, // Include any existing data from URL
        ...data // Add current step data
      });

      router.push(nextStepUrl);

    } catch (err) {
      console.error('Error proceeding to next step:', err);
      error(t('addContest.errors.failedToProceed'));
      setIsSubmitting(false);
    }
  };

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
                          initial={{ opacity: 0, x: -20 }}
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

            <div className="max-w-4xl mx-auto mt-12">
              {/* Step Progress */}
              <div className="mb-8">
                <StepProgress currentStep={1} totalSteps={4} steps={STEPS} />
              </div>

              {/* Form */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 p-8 hover:border-orange-400/30 transition-all duration-300">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="title" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                        {t('addContest.form.contestTitle')} *
                      </label>
                      <input
                        type="text"
                        id="title"
                        {...register('title')}
                        className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${errors.title ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                          }`}
                        placeholder={t('addContest.form.titlePlaceholder')}
                      />
                      {errors.title && <p className="mt-2 text-sm text-red-400">{errors.title.message}</p>}
                    </div>

                    <div>
                      <label htmlFor="category" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                        {t('addContest.form.category')} *
                      </label>
                      <Controller
                        name="category"
                        control={control}
                        render={({ field }) => (
                          <DarkSelect
                            value={field.value || ''}
                            onValueChange={field.onChange}
                            placeholder={t('addContest.form.selectCategory')}
                            className={`w-full ${errors.category ? 'border-red-400 bg-red-900/20' : ''
                              }`}
                          >
                            <DarkSelectItem value="Quantity">📏 {t('addContest.form.categoryQuantity')}</DarkSelectItem>
                            <DarkSelectItem value="Spicy">🌶️ {t('addContest.form.categorySpicy')}</DarkSelectItem>
                            <DarkSelectItem value="Speed">⚡ {t('addContest.form.categorySpeed')}</DarkSelectItem>
                            <DarkSelectItem value="Unique">🦄 {t('addContest.form.categoryUnique')}</DarkSelectItem>
                            <DarkSelectItem value="Team">👥 {t('addContest.form.categoryTeam')}</DarkSelectItem>
                            <DarkSelectItem value="Sweet">🍰 {t('addContest.form.categorySweet')}</DarkSelectItem>
                          </DarkSelect>
                        )}
                      />
                      {errors.category && <p className="mt-2 text-sm text-red-400">{errors.category.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="description" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                      {t('addContest.form.description')} *
                    </label>
                    <textarea
                      id="description"
                      {...register('description')}
                      rows={4}
                      className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 break-urls resize-none ${errors.description ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                        }`}
                      placeholder={t('addContest.form.descriptionPlaceholder')}
                    />
                    {errors.description && <p className="mt-2 text-sm text-red-400">{errors.description.message}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="difficulty" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                        {t('addContest.form.difficultyLevel')} *
                      </label>
                      <Controller
                        name="difficulty"
                        control={control}
                        render={({ field }) => (
                          <DarkSelect
                            value={field.value || ''}
                            onValueChange={field.onChange}
                            placeholder={t('addContest.form.selectDifficulty')}
                            className={`w-full ${errors.difficulty ? 'border-red-400 bg-red-900/20' : ''
                              }`}
                          >
                            <DarkSelectItem value="Beginner">{t('addContest.form.difficultyBeginner')}</DarkSelectItem>
                            <DarkSelectItem value="Intermediate">{t('addContest.form.difficultyIntermediate')}</DarkSelectItem>
                            <DarkSelectItem value="Advanced">{t('addContest.form.difficultyAdvanced')}</DarkSelectItem>
                            <DarkSelectItem value="Expert">{t('addContest.form.difficultyExpert')}</DarkSelectItem>
                            <DarkSelectItem value="Legendary">{t('addContest.form.difficultyLegendary')}</DarkSelectItem>
                          </DarkSelect>
                        )}
                      />
                      {errors.difficulty && <p className="mt-2 text-sm text-red-400">{errors.difficulty.message}</p>}
                    </div>

                    <div>
                      <label htmlFor="timeLimit" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                        {t('addContest.form.timeLimit')} *
                      </label>
                      <input
                        type="text"
                        id="timeLimit"
                        {...register('timeLimit')}
                        className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${errors.timeLimit ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                          }`}
                        placeholder={t('addContest.form.timeLimitPlaceholder')}
                      />
                      {errors.timeLimit && <p className="mt-2 text-sm text-red-400">{errors.timeLimit.message}</p>}
                    </div>
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex justify-between pt-6">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => router.push('/contests')}
                      disabled={isSubmitting}
                    >
                      {t('addContest.buttons.cancel')}
                    </Button>

                    <Button
                      type="submit"
                      variant="primary"
                      loading={isSubmitting}
                      loadingText={t('common.saving')}
                      disabled={isSubmitting}
                    >
                      {t('addContest.buttons.nextStep')}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function Step1Page() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-black text-white"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>}>
      <Step1PageContent />
    </Suspense>
  );
}
