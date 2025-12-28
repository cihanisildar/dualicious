'use client';

import { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import MapWrapper from '@/components/map/MapWrapper';
import { useChallenges } from '@/hooks/useContests';
import { ChallengeResponse } from '@/types/database';
import { PageLoading } from '@/components/ui/Loading';
import PageBackground from '@/components/ui/PageBackground';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrentUser } from '@/hooks/useAuth';
import { DarkSelect, DarkSelectItem } from '@/components/ui/DarkSelect';

const normalizeCountryName = (country?: string) =>
  (country ?? '').trim().toLowerCase();

export default function MapPage() {
  const { t, language, setLanguage } = useLanguage();
  const [selectedContestId, setSelectedContestId] = useState<string | undefined>();
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: currentUserData } = useCurrentUser();
  const user = currentUserData?.user ?? null;
  const userProfile = currentUserData?.profile ?? null;
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Fetch challenges from database
  const { data: challenges = [], isLoading, error } = useChallenges();
  const databaseChallenges = challenges as ChallengeResponse[];

  const challengesWithLocation = useMemo(
    () => databaseChallenges.filter(challenge => challenge.latitude && challenge.longitude),
    [databaseChallenges]
  );

  const handleContestSelect = (contestOrId: ChallengeResponse | string) => {
    const id = typeof contestOrId === 'string' ? contestOrId : contestOrId.id;
    setSelectedContestId(id);
  };

  // Filter contests based on country only
  const availableCountries = useMemo(() => {
    const countryMap = new Map<string, string>();

    challengesWithLocation.forEach(challenge => {
      const countryName = challenge.country?.trim();
      if (!countryName) {
        return;
      }

      const key = normalizeCountryName(countryName);
      if (!key) {
        return;
      }

      if (!countryMap.has(key)) {
        countryMap.set(key, countryName);
      }
    });

    return Array.from(countryMap.values()).sort((a, b) =>
      a.localeCompare(b, language === 'tr' ? 'tr' : undefined, { sensitivity: 'base' })
    );
  }, [challengesWithLocation, language]);

  const normalizedSelectedCountry = normalizeCountryName(selectedCountry);
  const hasSelectedCountry =
    selectedCountry === 'all' ||
    availableCountries.some(country => normalizeCountryName(country) === normalizedSelectedCountry);

  const effectiveSelectedCountry = hasSelectedCountry ? selectedCountry : 'all';

  const filteredContests = useMemo(() => {
    if (effectiveSelectedCountry === 'all') {
      return challengesWithLocation;
    }

    const normalizedTarget = normalizeCountryName(effectiveSelectedCountry);

    return challengesWithLocation.filter(
      contest => normalizeCountryName(contest.country) === normalizedTarget
    );
  }, [challengesWithLocation, effectiveSelectedCountry]);

  // Get popular contests (highest total attempts)
  const popularContests = useMemo(() => {
    return [...databaseChallenges]
      .sort((a, b) => (b._count?.attempts || 0) - (a._count?.attempts || 0))
      .slice(0, 3);
  }, [databaseChallenges]);

  // Get latest contests (most recently added)
  const latestContests = useMemo(() => {
    return [...databaseChallenges]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 3);
  }, [databaseChallenges]);

  // Get unique countries for filter
  const countries = availableCountries;

  // Show loading state
  if (isLoading) {
    return <PageLoading text={t('common.loadingChallenges')} />;
  }

  // Show error state
  if (error) {
    return (
      <main className="relative min-h-screen overflow-hidden">
        <PageBackground />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-red-400 mb-4 text-xl">{t('common.errorLoading')}</p>
            <p className="text-gray-400">{t('common.tryAgainLater')}</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="contests-page relative min-h-screen overflow-hidden bg-[#3a3a3a]">
      {/* Map as Background Layer */}
      <div className="fixed inset-0 z-0" style={{ height: '100vh', width: '100vw', backgroundColor: '#3a3a3a' }}>
        <div className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'auto', backgroundColor: '#3a3a3a', cursor: 'grab' }}>
          <MapWrapper
            contests={filteredContests}
            selectedContestId={selectedContestId}
            onContestSelect={handleContestSelect}
            selectedCountry={effectiveSelectedCountry !== 'all' ? effectiveSelectedCountry : undefined}
          />
        </div>
      </div>

      {/* Dark Overlay for better text readability */}
      <div className="fixed inset-0 bg-black/30 z-[1]" style={{ pointerEvents: 'none' }} />

      {/* Main Content Overlay */}
      <div className="relative z-10 min-h-screen flex flex-col pointer-events-none" style={{ width: '100%', height: '100%' }}>
        {/* MENU Button and User Icons - Top Right */}
        <div className="absolute top-4 right-4 lg:top-8 lg:right-8 z-20 pointer-events-auto">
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
          </div>
        </div>

        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="max-w-7xl mx-auto">
            {/* DUELICIOUS CHALLENGE MAP Title */}
            <div className="mb-8 lg:mb-12 pointer-events-none">
              <Link href="/" className="pointer-events-auto inline-block">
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
                      className="fixed inset-0 z-10 pointer-events-auto"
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
                      className="overflow-hidden relative z-20 pointer-events-auto"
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
                            className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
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
                            className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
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
                            className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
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
                            className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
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
                            className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
                          >
                            {t('common.contact')}
                          </Link>
                        </motion.div>
                      </motion.div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>

              {/* Orange Title */}
              <h2 className="text-6xl md:text-7xl lg:text-8xl font-bold text-orange-400 leading-none tracking-tight font-barlow pointer-events-none">
                {t('common.map')}
              </h2>
            </div>

            {/* Map Navigation Controls - Bottom Left */}
            <div className="absolute bottom-4 left-4 z-[1000] flex flex-col gap-1 pointer-events-auto">
              <button
                onClick={() => {
                  // Locate me / Center map functionality
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition((position) => {
                      // This would need to be implemented in the map component
                      console.log('Center map at:', position.coords.latitude, position.coords.longitude);
                    });
                  }
                }}
                className="w-10 h-10 bg-white text-black hover:bg-gray-100 rounded shadow-lg flex items-center justify-center transition-colors"
                title={t('common.locateMe')}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
              <button
                onClick={() => {
                  // Zoom in - would need map ref
                  console.log('Zoom in');
                }}
                className="w-10 h-10 bg-white text-black hover:bg-gray-100 rounded shadow-lg flex items-center justify-center transition-colors font-bold text-lg"
                title={t('common.zoomIn')}
              >
                +
              </button>
              <button
                onClick={() => {
                  // Zoom out - would need map ref
                  console.log('Zoom out');
                }}
                className="w-10 h-10 bg-white text-black hover:bg-gray-100 rounded shadow-lg flex items-center justify-center transition-colors font-bold text-lg"
                title={t('common.zoomOut')}
              >
                −
              </button>
            </div>

            {/* Locations Dropdown - Bottom Right */}
            <div className="absolute bottom-4 right-4 z-[1000] relative pointer-events-auto w-[10%]">
              <div>
                <DarkSelect
                  value={effectiveSelectedCountry}
                  onValueChange={setSelectedCountry}
                  placeholder={t('common.locations')}
                  className="w-full px-4 py-2.5 bg-black/80 backdrop-blur-sm border border-gray-600 rounded-lg text-sm font-bold uppercase tracking-tight shadow-lg"
                >
                  <DarkSelectItem value="all">{t('common.locations')}</DarkSelectItem>
                  {countries.map(country => (
                    <DarkSelectItem key={country} value={country}>{country}</DarkSelectItem>
                  ))}
                </DarkSelect>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

