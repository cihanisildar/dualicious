'use client';

import { updateChallenge, getChallengeByIdForEdit } from '@/app/actions/challenges';
import LeafletMapWrapper from '@/components/map/LeafletMapWrapper';
import GoogleMapsLinkInput from '@/components/restaurants/GoogleMapsLinkInput';
import RestaurantSearch from '@/components/restaurants/RestaurantSearch';
import Button from '@/components/ui/Button';
import ImageUpload from '@/components/ui/ImageUpload';
import Loading from '@/components/ui/Loading';
import PageBackground from '@/components/ui/PageBackground';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrentUser } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import type { RestaurantSearchResult } from '@/lib/restaurant-search';
import { challengeFormSchema, type ChallengeFormData } from '@/lib/validations/challenge';
import type { Challenge } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';

// Type for challenge data with related entities
type ChallengeWithRelations = Challenge & {
  creator?: {
    id: string;
    name: string | null;
    email: string;
    avatar: string | null;
  } | null;
  rules?: Array<{
    id: string;
    rule: string;
    order?: number;
  }> | null;
  requirements?: unknown;
  nutrition?: unknown;
  contact?: unknown;
};

function EditContestContent() {
  const router = useRouter();
  const params = useParams();
  const { success, error } = useToast();
  const { t, language, setLanguage } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: currentUserData } = useCurrentUser();
  const user = currentUserData?.user ?? null;
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load contest data using React Query
  const { data: contestResult, isLoading: isLoadingData, error: contestError } = useQuery({
    queryKey: ['contest-edit', params.id],
    queryFn: async () => {
      const result = await getChallengeByIdForEdit(params.id as string);
      if (!result.success) {
        throw new Error(result.error || 'Failed to load contest');
      }
      if (!result.data?.id || !result.data?.title) {
        throw new Error('Invalid contest data');
      }
      return result.data;
    },
    enabled: !!params.id,
    staleTime: Infinity, // Never consider data stale - only fetch once
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    refetchOnMount: false, // Don't refetch on mount if data exists
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnReconnect: false, // Don't refetch on reconnect
    retry: 1,
  });

  const contestData = contestResult || null;

  if (isLoadingData) {
    return (
      <main className="relative min-h-screen overflow-hidden">
        <PageBackground />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <Loading />
        </div>
      </main>
    );
  }

  // Handle errors declaratively
  if (contestError) {
    const errorMessage = contestError instanceof Error ? contestError.message : 'Failed to load contest';
    return (
      <main className="relative min-h-screen overflow-hidden">
        <PageBackground />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-400 text-xl mb-4">{errorMessage}</p>
            <Button
              onClick={() => router.push('/contests')}
              variant="primary"
              className="mt-4"
            >
              {t('common.browseContests')}
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (!contestData) {
    return null;
  }

  // Now that we have contestData, we can create the form with proper default values
  return <EditFormWithData contestData={contestData} />;
}

function EditFormWithData({ contestData }: { contestData: ChallengeWithRelations }) {
  const router = useRouter();
  const params = useParams();
  const { success, error } = useToast();
  const { t, language, setLanguage } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: currentUserData } = useCurrentUser();
  const user = currentUserData?.user ?? null;
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper function to filter out invalid image URLs
  const filterValidImageUrls = (urls: unknown): string[] => {
    if (!Array.isArray(urls)) {
      return [];
    }
    return urls.filter((url): url is string => 
      url && typeof url === 'string' && url.trim().length > 0 && url !== 'null' && url !== 'undefined'
    );
  };

  // Compute default values and initial selected restaurant from contest data
  const { defaultValues, initialRestaurant } = useMemo(() => {
    const restaurant: RestaurantSearchResult | null =
      contestData.latitude && contestData.longitude
        ? {
            id: `existing_${contestData.id}`,
            name: contestData.restaurant || '',
            address: '',
            city: contestData.city || '',
            country: contestData.country || '',
            latitude: contestData.latitude,
            longitude: contestData.longitude,
            category: 'Restaurant'
          }
        : null;

    // Filter images to remove empty/invalid URLs
    const challengeImages = Array.isArray(contestData.images) 
      ? filterValidImageUrls(contestData.images)
      : (contestData.image && typeof contestData.image === 'string' && contestData.image.trim() 
          ? [contestData.image] 
          : []);
    
    const prizeImages = filterValidImageUrls(contestData.prize_images || []);

    return {
      defaultValues: {
        title: contestData.title || '',
        category: contestData.category || '',
        difficulty: (contestData.difficulty || 'Intermediate') as 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Legendary',
        description: contestData.description || '',
        timeLimit: contestData.time_limit || '',
        rules: contestData.rules?.map((r: { rule: string }) => r.rule).join('\n') || '',
        prize: contestData.prize || '',
        imageUrls: challengeImages,
        prizeImages: prizeImages,
        tags: contestData.tags?.join(', ') || '',
        location: contestData.city && contestData.country ? `${contestData.city}, ${contestData.country}` : '',
        restaurant: contestData.restaurant || '',
        coordinates: {
          lat: contestData.latitude || 0,
          lng: contestData.longitude || 0
        },
        googleMapsLink: contestData.google_maps_link || '',
      },
      initialRestaurant: restaurant,
    };
  }, [contestData]);

  // Initialize selectedRestaurant state from computed value
  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantSearchResult | null>(initialRestaurant);

  const form = useForm<ChallengeFormData>({
    resolver: zodResolver(challengeFormSchema) as Resolver<ChallengeFormData>,
    mode: 'onChange',
    defaultValues,
  });

  const { register, handleSubmit, formState: { errors }, watch, setValue } = form;

  const watchedValues = watch();
  const locationParts = watchedValues.location?.split(',').map((s: string) => s.trim()) || [];
  const city = locationParts[0] || '';
  const country = locationParts.slice(1).join(', ') || '';

  const onSubmit = async (data: ChallengeFormData) => {
    try {
      setIsSubmitting(true);

      // Transform data
      const updateData = {
        title: data.title,
        restaurant: data.restaurant,
        description: data.description,
        city: data.location?.split(',')[0]?.trim() || '',
        country: data.location?.split(',').slice(1).join(',').trim() || '',
        latitude: data.coordinates?.lat || 0,
        longitude: data.coordinates?.lng || 0,
        googleMapsLink: data.googleMapsLink || '',
        difficulty: data.difficulty as "Beginner" | "Intermediate" | "Advanced" | "Expert" | "Legendary",
        category: data.category as "Quantity" | "Spicy" | "Speed" | "Unique" | "Team" | "Sweet",
        timeLimit: data.timeLimit,
        prize: data.prize || '',
        image: data.imageUrls?.[0] || '',
        images: data.imageUrls || [],
        prizeImages: data.prizeImages || [],
        tags: data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
      };

      const result = await updateChallenge(params.id as string, updateData);

      if (result.success) {
        success(t('editContest.success.updatedSuccessfully'));
        router.push(`/contests/${params.id}`);
      } else {
        // Translate "Not authenticated" error
        const errorMessage = result.error === 'Not authenticated' 
          ? t('auth.notAuthenticated')
          : (result.error || t('editContest.success.updateFailed'));
        error(errorMessage);
      }
    } catch (err) {
      error(t('editContest.success.updateFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <PageBackground />
      
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* MENU Button and User Icons - Top Right */}
        <div className="absolute top-4 right-4 lg:top-8 lg:right-8 z-20">
          <div className="flex flex-col items-end gap-3">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-orange-400 font-bold text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight hover:text-white transition-colors leading-none focus:outline-none font-barlow"
            >
              MENU
            </button>
            
            {user && (
              <div className="flex items-center gap-3">
                <Link
                  href="/add-contest/step-1"
                  className="p-2 bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 hover:border-orange-400/30 text-orange-400 hover:text-white transition-all duration-300 focus:outline-none"
                  title={t('common.addYourChallenge')}
                >
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </Link>
                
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
            <div className="mb-6 lg:mb-8">
              <div className="flex flex-col">
                <Link href="/" className="block">
                  <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold text-white mb-1 leading-none tracking-tight font-barlow">
                    DUELICIOUS
                  </h1>
                </Link>
                <h2 className="text-6xl md:text-7xl lg:text-8xl font-bold text-orange-400 leading-none tracking-tight font-barlow">
                  {t('editContest.title')}
                </h2>
              </div>
            </div>

            {/* Animated Menu */}
            <AnimatePresence>
              {isMenuOpen && (
                <>
                  {/* Overlay to close menu on click outside */}
                  <div
                    onClick={() => setIsMenuOpen(false)}
                    className="fixed inset-0 z-10" 
                  />
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden relative z-20"
                  >
                    <motion.div
                      initial={{ y: -20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -20, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="pt-6 flex flex-wrap gap-x-4 md:gap-x-6 gap-y-1 justify-start max-w-2xl"
                    >
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                      >
                        <Link 
                          href="/contests"
                          onClick={() => setIsMenuOpen(false)}
                          className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                        >
                          {t('common.browseContests')}
                        </Link>
                      </motion.div>
                      <span className="text-gray-600/50 text-6xl md:text-7xl lg:text-8xl leading-none font-barlow">/</span>
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.125 }}
                      >
                        <Link 
                          href="/map"
                          onClick={() => setIsMenuOpen(false)}
                          className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                        >
                          {t('common.map')}
                        </Link>
                      </motion.div>
                      <span className="text-gray-600/50 text-6xl md:text-7xl lg:text-8xl leading-none font-barlow">/</span>
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 }}
                      >
                        <Link 
                          href="/how-it-works"
                          onClick={() => setIsMenuOpen(false)}
                          className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                        >
                          {t('common.howItWorks')}
                        </Link>
                      </motion.div>
                      <span className="text-gray-600/50 text-6xl md:text-7xl lg:text-8xl leading-none font-barlow">/</span>
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <Link 
                          href="/tips"
                          onClick={() => setIsMenuOpen(false)}
                          className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                        >
                          {t('common.tips')}
                        </Link>
                      </motion.div>
                      <span className="text-gray-600/50 text-6xl md:text-7xl lg:text-8xl leading-none font-barlow">/</span>
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.25 }}
                      >
                        <Link 
                          href="/contact"
                          onClick={() => setIsMenuOpen(false)}
                          className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                        >
                          {t('common.contact')}
                        </Link>
                      </motion.div>
                      {!user && (
                        <>
                          <span className="text-gray-600/50 text-6xl md:text-7xl lg:text-8xl leading-none font-barlow">/</span>
                          <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                          >
                            <Link 
                              href="/auth/signin"
                              onClick={() => setIsMenuOpen(false)}
                              className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow"
                            >
                              {t('common.signIn')}
                            </Link>
                          </motion.div>
                        </>
                      )}
                    </motion.div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            <div className="max-w-4xl mx-auto mt-12">
              {/* Header */}
              <div className="text-center mb-8">
                <p className="text-gray-400 text-sm uppercase tracking-tight">{t('editContest.subtitle')}</p>
              </div>

              {/* Form */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 p-8 hover:border-orange-400/30 transition-all duration-300">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* Title and Category */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="title" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                        {t('addContest.form.contestTitle')} *
                      </label>
                      <input
                        type="text"
                        id="title"
                        {...register('title')}
                        className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${
                          errors.title ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                        }`}
                        placeholder={t('addContest.form.titlePlaceholder')}
                      />
                      {errors.title && <p className="mt-2 text-sm text-red-400">{errors.title.message}</p>}
                    </div>

                    <div>
                      <label htmlFor="category" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                        {t('addContest.form.category')} *
                      </label>
                      <select
                        id="category"
                        {...register('category')}
                        className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${
                          errors.category ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                        }`}
                      >
                        <option value="" className="bg-gray-900">{t('addContest.form.selectCategory')}</option>
                        <option value="Quantity" className="bg-gray-900">📏 {t('addContest.form.categoryQuantity')}</option>
                        <option value="Spicy" className="bg-gray-900">🌶️ {t('addContest.form.categorySpicy')}</option>
                        <option value="Speed" className="bg-gray-900">⚡ {t('addContest.form.categorySpeed')}</option>
                        <option value="Unique" className="bg-gray-900">🦄 {t('addContest.form.categoryUnique')}</option>
                        <option value="Team" className="bg-gray-900">👥 {t('addContest.form.categoryTeam')}</option>
                        <option value="Sweet" className="bg-gray-900">🍰 {t('addContest.form.categorySweet')}</option>
                      </select>
                      {errors.category && <p className="mt-2 text-sm text-red-400">{errors.category.message}</p>}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label htmlFor="description" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                      {t('addContest.form.description')} *
                    </label>
                    <textarea
                      id="description"
                      {...register('description')}
                      rows={4}
                      className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 resize-none transition-all duration-200 ${
                        errors.description ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                      }`}
                      placeholder={t('addContest.form.descriptionPlaceholder')}
                    />
                    {errors.description && <p className="mt-2 text-sm text-red-400">{errors.description.message}</p>}
                  </div>

                  {/* Difficulty and Time Limit */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="difficulty" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                        {t('addContest.form.difficultyLevel')} *
                      </label>
                      <select
                        id="difficulty"
                        {...register('difficulty')}
                        className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${
                          errors.difficulty ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                        }`}
                      >
                        <option value="Beginner" className="bg-gray-900">{t('addContest.form.difficultyBeginner')}</option>
                        <option value="Intermediate" className="bg-gray-900">{t('addContest.form.difficultyIntermediate')}</option>
                        <option value="Advanced" className="bg-gray-900">{t('addContest.form.difficultyAdvanced')}</option>
                        <option value="Expert" className="bg-gray-900">{t('addContest.form.difficultyExpert')}</option>
                        <option value="Legendary" className="bg-gray-900">{t('addContest.form.difficultyLegendary')}</option>
                      </select>
                      {errors.difficulty && <p className="mt-2 text-sm text-red-400">{errors.difficulty.message}</p>}
                    </div>

                    <div>
                      <label htmlFor="timeLimit" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                        {t('addContest.form.timeLimit')}
                      </label>
                      <input
                        type="text"
                        id="timeLimit"
                        {...register('timeLimit')}
                        className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${
                          errors.timeLimit ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                        }`}
                        placeholder={t('addContest.form.timeLimitPlaceholder')}
                      />
                      {errors.timeLimit && <p className="mt-2 text-sm text-red-400">{errors.timeLimit.message}</p>}
                    </div>
                  </div>

                  {/* Rules */}
                  <div>
                    <label htmlFor="rules" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                      {t('addContest.form.rules')}
                    </label>
                    <textarea
                      id="rules"
                      {...register('rules')}
                      rows={4}
                      className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 resize-none transition-all duration-200 ${
                        errors.rules ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                      }`}
                      placeholder={t('addContest.form.rulesPlaceholder')}
                    />
                    {errors.rules && <p className="mt-2 text-sm text-red-400">{errors.rules.message}</p>}
                  </div>

                  {/* Prize */}
                  <div>
                    <label htmlFor="prize" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                      {t('addContest.form.prize')}
                    </label>
                    <input
                      type="text"
                      id="prize"
                      {...register('prize')}
                      className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${
                        errors.prize ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                      }`}
                      placeholder={t('addContest.form.prizePlaceholder')}
                    />
                    {errors.prize && <p className="mt-2 text-sm text-red-400">{errors.prize.message}</p>}
                  </div>

                  {/* Challenge Images */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                      {t('addContest.form.contestImages')}
                    </label>
                    <ImageUpload
                      onImagesChange={(images) => setValue('imageUrls', images)}
                      maxImages={5}
                      existingImages={watchedValues.imageUrls || []}
                    />
                    <p className="mt-1 text-xs text-gray-400 uppercase tracking-tight">{t('addContest.form.contestImagesHint')}</p>
                    {errors.imageUrls && <p className="mt-2 text-sm text-red-400">{errors.imageUrls.message}</p>}
                  </div>

                  {/* Prize Images */}
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                      {t('addContest.form.prizeImages')}
                    </label>
                    <ImageUpload
                      onImagesChange={(images) => setValue('prizeImages', images)}
                      maxImages={3}
                      existingImages={watchedValues.prizeImages || []}
                    />
                    <p className="mt-1 text-xs text-gray-400 uppercase tracking-tight">{t('addContest.form.prizeImagesHint')}</p>
                    {errors.prizeImages && <p className="mt-2 text-sm text-red-400">{errors.prizeImages.message}</p>}
                  </div>

                  {/* Tags */}
                  <div>
                    <label htmlFor="tags" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                      {t('addContest.form.tags')}
                    </label>
                    <input
                      type="text"
                      id="tags"
                      {...register('tags')}
                      className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${
                        errors.tags ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                      }`}
                      placeholder={t('addContest.form.tagsPlaceholder')}
                    />
                    {errors.tags && <p className="mt-2 text-sm text-red-400">{errors.tags.message}</p>}
                    <p className="mt-1 text-xs text-gray-400 uppercase tracking-tight">{t('addContest.form.tagsHint')}</p>
                  </div>

                  {/* Location */}
                  <div>
                    <label htmlFor="location" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                      {t('addContest.form.cityCountry')} *
                    </label>
                    <input
                      type="text"
                      id="location"
                      {...register('location')}
                      className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${
                        errors.location ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                      }`}
                      placeholder={t('addContest.form.locationPlaceholder')}
                    />
                    {errors.location && <p className="mt-2 text-sm text-red-400">{errors.location.message}</p>}
                    <p className="mt-1 text-xs text-gray-400 uppercase tracking-tight">{t('addContest.form.locationFormat')}</p>
                  </div>

                  <div className="space-y-4">
                    {/* Option 1: Search for Restaurant */}
                    <div>
                      <label className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                        {t('addContest.form.restaurantSearch')}
                      </label>
                      <RestaurantSearch
                        onRestaurantSelect={(restaurant) => {
                          setSelectedRestaurant(restaurant);
                          setValue('restaurant', restaurant.name);
                          setValue('coordinates', { 
                            lat: restaurant.latitude, 
                            lng: restaurant.longitude 
                          });
                          setValue('location', `${restaurant.city}, ${restaurant.country}`);
                        }}
                        city={city}
                        country={country}
                        selectedRestaurant={selectedRestaurant}
                      />
                    </div>

                    {/* Divider */}
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-700" />
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-black/40 text-gray-400 uppercase tracking-tight">{t('editContest.form.or')}</span>
                      </div>
                    </div>

                    {/* Option 2: Google Maps Link */}
                    <div>
                      <label className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                        {t('addContest.form.googleMapsLink')}
                      </label>
                      <GoogleMapsLinkInput
                        onLocationSelect={(restaurant) => {
                          setSelectedRestaurant(restaurant);
                          setValue('restaurant', restaurant.name);
                          setValue('coordinates', { 
                            lat: restaurant.latitude, 
                            lng: restaurant.longitude 
                          });
                          setValue('location', `${restaurant.city}, ${restaurant.country}`);
                        }}
                        onLinkChange={(link) => {
                          setValue('googleMapsLink', link);
                        }}
                        selectedRestaurant={selectedRestaurant}
                      />
                    </div>
                  </div>

                  {/* Restaurant Name Display */}
                  <div>
                    <label htmlFor="restaurant" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                      {t('addContest.form.restaurantNameLabel')} *
                    </label>
                    <input
                      type="text"
                      id="restaurant"
                      {...register('restaurant')}
                      className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${
                        errors.restaurant ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                      }`}
                      placeholder={t('addContest.form.restaurantSearchPlaceholder')}
                    />
                    {errors.restaurant && <p className="mt-2 text-sm text-red-400">{errors.restaurant.message}</p>}
                  </div>

                  {/* Map Preview */}
                  {(watchedValues.coordinates || selectedRestaurant) && (
                    <div className="mt-6">
                      <label className="block text-sm font-semibold text-white mb-3 uppercase tracking-tight">
                        📍 {t('addContest.form.locationPreview')}
                      </label>
                      <LeafletMapWrapper
                        city={city}
                        country={country}
                        restaurant={selectedRestaurant?.name || watchedValues.restaurant}
                        coordinates={selectedRestaurant ? {
                          lat: selectedRestaurant.latitude,
                          lng: selectedRestaurant.longitude
                        } : watchedValues.coordinates}
                        onLocationFound={(lat, lng) => {
                          setValue('coordinates', { lat, lng });
                        }}
                      />
                      <p className="mt-2 text-xs text-gray-400">
                        💡 {selectedRestaurant 
                          ? t('editContest.form.locationTip')
                          : t('editContest.form.locationTipMap')}
                      </p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex justify-between pt-6">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => router.push(`/contests/${params.id}`)}
                      disabled={isSubmitting}
                    >
                      {t('editContest.buttons.cancel')}
                    </Button>

                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isSubmitting}
                      className="flex items-center gap-2"
                      loading={isSubmitting}
                      loadingText={t('editContest.buttons.updating')}
                    >
                      {t('editContest.buttons.updateContest')}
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

export default function EditContestPage() {
  return <EditContestContent />;
}
