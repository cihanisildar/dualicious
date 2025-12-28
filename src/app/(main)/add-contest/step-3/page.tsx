'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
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
import LeafletMapWrapper from '@/components/map/LeafletMapWrapper';
import RestaurantSearch from '@/components/restaurants/RestaurantSearch';
import GoogleMapsLinkInput from '@/components/restaurants/GoogleMapsLinkInput';
import { step3Schema } from '@/lib/validations/challenge';
import { z } from 'zod';
import type { RestaurantSearchResult } from '@/lib/restaurant-search';
import Container from '@/components/ui/Container';
import { buildStepUrl, getFormDataFromUrl } from '@/lib/step-navigation';
import { useSessionStorageLocation } from '@/hooks/useSessionStorageLocation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrentUser } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

function Step3PageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { error } = useToast();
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
  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantSearchResult | null>(null);
  const [formInitialized, setFormInitialized] = useState(false);

  // Use session storage for location persistence
  const {
    locationData,
    setRestaurant,
    setCoordinates,
    isLoaded: isLocationLoaded
  } = useSessionStorageLocation('contest-location');

  const form = useForm<z.infer<typeof step3Schema>>({
    resolver: zodResolver(step3Schema),
    mode: 'onChange',
    defaultValues: {
      location: '',
      restaurant: '',
      coordinates: undefined,
      googleMapsLink: '',
    },
  });

  // Initialize form with URL data and session storage
  useEffect(() => {
    if (formInitialized) return;

    const urlFormData = getFormDataFromUrl(searchParams);

    const coordinates = urlFormData.coordinates && typeof urlFormData.coordinates === 'object'
      ? urlFormData.coordinates
      : undefined;

    const formData: z.infer<typeof step3Schema> = {
      location: urlFormData.location || '',
      restaurant: urlFormData.restaurant || '',
      coordinates: coordinates as { lat: number; lng: number } | undefined,
      googleMapsLink: urlFormData.googleMapsLink || '',
    };

    if (isLocationLoaded && locationData.restaurant) {
      formData.restaurant = locationData.restaurant.name;
      formData.coordinates = locationData.coordinates || undefined;
      formData.googleMapsLink = locationData.googleMapsLink;
      setSelectedRestaurant(locationData.restaurant);
    }

    form.reset(formData);
    setFormInitialized(true);
  }, [searchParams, form, isLocationLoaded, locationData, formInitialized]);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = form;
  const watchedValues = watch();

  // Memoize the onLocationFound callback to prevent infinite loops
  const handleLocationFound = useCallback((lat: number, lng: number) => {
    setValue('coordinates', { lat, lng });
  }, [setValue]);

  const onSubmit = async (data: z.infer<typeof step3Schema>) => {
    // Prevent multiple submissions
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      // Get form data from URL parameters
      const urlFormData = getFormDataFromUrl(searchParams);

      // Convert coordinates object to string for URL
      const coordinatesString = data.coordinates
        ? JSON.stringify(data.coordinates)
        : undefined;

      // Navigate to step 4 with form data in URL
      const nextStepUrl = buildStepUrl(4, {
        ...urlFormData,
        location: data.location,
        restaurant: data.restaurant,
        coordinates: coordinatesString,
        googleMapsLink: data.googleMapsLink
      });

      router.push(nextStepUrl);

    } catch (err) {
      console.error('Error proceeding to next step:', err);
      error(t('addContest.errors.failedToProceed'));
      setIsSubmitting(false);
    }
  };

  const locationParts = watchedValues.location?.split(',').map((s: string) => s.trim()) || [];
  const city = locationParts[0] || '';
  const country = locationParts.slice(1).join(', ') || '';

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

            <div className="max-w-4xl mx-auto mt-12">
              {/* Step Progress */}
              <div className="mb-8">
                <StepProgress currentStep={3} totalSteps={4} steps={STEPS} />
              </div>

              {/* Form */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 p-8 hover:border-orange-400/30 transition-all duration-300">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* City and Country Input */}
                  <div>
                    <label htmlFor="location" className="block text-sm font-semibold text-white mb-2 uppercase tracking-tight">
                      {t('addContest.form.cityCountry')} *
                    </label>
                    <input
                      type="text"
                      id="location"
                      {...register('location')}
                      className={`w-full px-4 py-3 border rounded-xl bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200 ${errors.location ? 'border-red-400 bg-red-900/20' : 'border-gray-700 hover:border-orange-400/30'
                        }`}
                      placeholder={t('addContest.form.locationPlaceholder')}
                    />
                    {errors.location && <p className="mt-2 text-sm text-red-400">{errors.location.message}</p>}
                    <p className="mt-1 text-xs text-gray-400">{t('addContest.form.locationFormat')}</p>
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
                          // Save to session storage with search source
                          setRestaurant(restaurant, 'search');
                          setCoordinates({ lat: restaurant.latitude, lng: restaurant.longitude });
                        }}
                        city={city}
                        country={country}
                        selectedRestaurant={selectedRestaurant || (isLocationLoaded ? locationData.restaurant : null)}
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
                          // Save to session storage (already handled in GoogleMapsLinkInput)
                        }}
                        onLinkChange={(link) => {
                          setValue('googleMapsLink', link);
                          // Save to session storage (already handled in GoogleMapsLinkInput)
                        }}
                        selectedRestaurant={selectedRestaurant || (isLocationLoaded ? locationData.restaurant : null)}
                      />
                    </div>
                  </div>

                  {/* Live Location Preview Map */}
                  <div className="mt-6">
                    <label className="block text-sm font-semibold text-white mb-3 uppercase tracking-tight">
                      📍 {t('addContest.form.locationPreview')}
                    </label>
                    <LeafletMapWrapper
                      key={selectedRestaurant
                        ? `restaurant-${selectedRestaurant.latitude}-${selectedRestaurant.longitude}`
                        : (isLocationLoaded && locationData.coordinates
                          ? `coords-${locationData.coordinates.lat}-${locationData.coordinates.lng}`
                          : 'no-coords')}
                      city={city}
                      country={country}
                      restaurant={selectedRestaurant?.name || watchedValues.restaurant || (isLocationLoaded ? locationData.restaurant?.name : '')}
                      coordinates={selectedRestaurant ? {
                        lat: selectedRestaurant.latitude,
                        lng: selectedRestaurant.longitude
                      } : (isLocationLoaded && locationData.coordinates ? {
                        lat: locationData.coordinates.lat,
                        lng: locationData.coordinates.lng
                      } : undefined)}
                      onLocationFound={handleLocationFound}
                    />
                    <p className="mt-2 text-xs text-gray-400">
                      💡 {selectedRestaurant
                        ? t('addContest.form.locationTipSearch')
                        : t('addContest.form.locationTipMap')}
                    </p>
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex justify-between pt-6">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        const urlFormData = getFormDataFromUrl(searchParams);
                        const prevStepUrl = buildStepUrl(2, urlFormData);
                        router.push(prevStepUrl);
                      }}
                      disabled={isSubmitting}
                    >
                      {t('addContest.buttons.previous')}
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

export default function Step3Page() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-black text-white"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>}>
      <Step3PageContent />
    </Suspense>
  );
}
