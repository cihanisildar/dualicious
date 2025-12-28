'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useChallenges } from '@/hooks/useContests';
import { useLanguage } from '@/contexts/LanguageContext';
import { PageLoading } from '@/components/ui/Loading';
import PageBackground from '@/components/ui/PageBackground';
import { useCurrentUser } from '@/hooks/useAuth';
import { ChallengeResponse } from '@/types/database';
import DarkChallengeCard from '@/components/challenges/DarkChallengeCard';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

export default function Home() {
  const { t, language, setLanguage } = useLanguage();
  const { data: challenges = [], isLoading, error } = useChallenges();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: currentUserData } = useCurrentUser();
  const user = currentUserData?.user ?? null;
  const userProfile = currentUserData?.profile ?? null;
  const router = useRouter();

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

  const databaseChallenges = challenges as ChallengeResponse[];

  // Get latest challenges (most recently added)
  const latestChallenges = useMemo(() => {
    return [...databaseChallenges]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 3);
  }, [databaseChallenges]);

  // Get popular challenges (highest total attempts)
  const popularChallenges = useMemo(() => {
    return [...databaseChallenges]
      .sort((a, b) => (b._count?.attempts || 0) - (a._count?.attempts || 0))
      .slice(0, 3);
  }, [databaseChallenges]);

  // Get featured challenges
  const featuredChallenges = useMemo(() => {
    return databaseChallenges
      .filter(c => c.featured)
      .slice(0, 3);
  }, [databaseChallenges]);

  // Calculate statistics
  const totalAttempts = databaseChallenges.reduce((sum, c) => sum + (c._count?.attempts || 0), 0);
  const totalCountries = new Set(databaseChallenges.map(c => c.country)).size;

  if (isLoading) {
    return <PageLoading />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-2">{t('common.errorLoading')}</p>
          <p className="text-muted-foreground">{t('common.tryAgainLater')}</p>
        </div>
      </div>
    );
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <PageBackground />

      {/* Main Content Overlay */}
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
                  href="/add-contest"
                  className="p-2 bg-black/40 backdrop-blur-sm rounded-lg border border-gray-800 hover:border-orange-400/30 text-orange-400 hover:text-white transition-all duration-300 focus:outline-none"
                  title={t('common.shareChallenge')}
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
            {/* Main Title - BEARDTOWN style */}
            <div className="mb-8 lg:mb-12">
              <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold text-white mb-4 leading-none tracking-tight font-barlow">
                DUELICIOUS
              </h1>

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
                              className="block text-gray-400 hover:text-orange-400 font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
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

              {/* Spacer to maintain consistent spacing after menu */}
              <div className="h-4" />
            </div>

            {/* Featured Challenges Section */}
            {featuredChallenges.length > 0 && (
              <div className="mb-12 lg:mb-16">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-white font-bold text-3xl md:text-4xl lg:text-5xl mb-2 uppercase tracking-tight font-barlow">
                      {t('hero.featuredChallenges')}
                    </h2>
                    <p className="text-gray-400 text-sm md:text-base uppercase tracking-tight">
                      {t('hero.featuredDesc')}
                    </p>
                  </div>
                  <Link
                    href="/contests"
                    className="text-orange-400 hover:text-orange-500 font-bold text-lg md:text-xl uppercase tracking-tight transition-colors"
                  >
                    {t('hero.viewAll')} →
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 w-full">
                  {featuredChallenges.map((challenge) => (
                    <DarkChallengeCard key={challenge.id} challenge={challenge} featured />
                  ))}
                </div>
              </div>
            )}

            {/* Latest Challenges Section */}
            {latestChallenges.length > 0 && (
              <div className="mb-12 lg:mb-16">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-white font-bold text-3xl md:text-4xl lg:text-5xl mb-2 uppercase tracking-tight font-barlow">
                      {t('hero.latestChallenges')}
                    </h2>
                    <p className="text-gray-400 text-sm md:text-base uppercase tracking-tight">
                      {t('hero.latestDesc')}
                    </p>
                  </div>
                  <Link
                    href="/contests"
                    className="text-orange-400 hover:text-orange-500 font-bold text-lg md:text-xl uppercase tracking-tight transition-colors"
                  >
                    {t('hero.viewAll')} →
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 w-full">
                  {latestChallenges.map((challenge) => (
                    <DarkChallengeCard key={challenge.id} challenge={challenge} />
                  ))}
                </div>
              </div>
            )}

            {/* Popular Challenges Section */}
            {popularChallenges.length > 0 && (
              <div className="mb-12 lg:mb-16">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-white font-bold text-3xl md:text-4xl lg:text-5xl mb-2 uppercase tracking-tight font-barlow">
                      {t('common.popularChallenges')}
                    </h2>
                    <p className="text-gray-400 text-sm md:text-base uppercase tracking-tight">
                      {t('hero.popularDesc')}
                    </p>
                  </div>
                  <Link
                    href="/contests"
                    className="text-orange-400 hover:text-orange-500 font-bold text-lg md:text-xl uppercase tracking-tight transition-colors"
                  >
                    {t('hero.viewAll')} →
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 w-full">
                  {popularChallenges.map((challenge) => (
                    <DarkChallengeCard key={challenge.id} challenge={challenge} />
                  ))}
                </div>
              </div>
            )}

            {/* Stats Section - Elegant */}
            <div className="mt-16 lg:mt-20 pt-12 lg:pt-16 border-t border-gray-800/50">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
                <div className="text-center">
                  <div className="text-white font-bold text-5xl md:text-6xl lg:text-7xl mb-3 leading-none tracking-tight font-barlow">
                    {databaseChallenges.length}
                  </div>
                  <div className="text-white text-sm md:text-base uppercase tracking-wider font-semibold">
                    {t('hero.activeChallenges')}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-white font-bold text-5xl md:text-6xl lg:text-7xl mb-3 leading-none tracking-tight font-barlow">
                    {totalCountries}
                  </div>
                  <div className="text-white text-sm md:text-base uppercase tracking-wider font-semibold">
                    {t('hero.countries')}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-white font-bold text-5xl md:text-6xl lg:text-7xl mb-3 leading-none tracking-tight font-barlow">
                    {totalAttempts.toLocaleString()}
                  </div>
                  <div className="text-white text-sm md:text-base uppercase tracking-wider font-semibold">
                    {t('hero.totalAttempts')}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-white font-bold text-5xl md:text-6xl lg:text-7xl mb-3 leading-none tracking-tight font-barlow">
                    {databaseChallenges.length > 0 ? Math.round(databaseChallenges.reduce((sum, c) => sum + (c.successRate || 0), 0) / databaseChallenges.length) : 0}%
                  </div>
                  <div className="text-white text-sm md:text-base uppercase tracking-wider font-semibold">
                    {t('hero.avgSuccess')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
