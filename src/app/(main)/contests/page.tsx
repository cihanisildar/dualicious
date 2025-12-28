'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import type { Category, Difficulty } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrentUser } from '@/hooks/useAuth';
import { useChallenges } from '@/hooks/useContests';
import { ChallengeResponse } from '@/types/database';
import { PageLoading } from '@/components/ui/Loading';
import PageBackground from '@/components/ui/PageBackground';
import { DarkSelect, DarkSelectItem } from '@/components/ui/DarkSelect';

export default function ContestsPage() {
  const { t, language, setLanguage } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: currentUserData } = useCurrentUser();
  const user = currentUserData?.user ?? null;
  const userProfile = currentUserData?.profile ?? null;

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All Types');
  const [countryFilter, setCountryFilter] = useState<string>('All Countries');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All Difficulties');

  // Fetch all challenges
  const { data: challenges = [], isLoading, error } = useChallenges();
  const databaseChallenges = challenges as ChallengeResponse[];

  // Filter challenges
  const filteredChallenges = useMemo(() => {
    let filtered = [...databaseChallenges];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(challenge =>
        challenge.title?.toLowerCase().includes(query) ||
        challenge.restaurant?.toLowerCase().includes(query) ||
        challenge.city?.toLowerCase().includes(query) ||
        challenge.country?.toLowerCase().includes(query) ||
        challenge.description?.toLowerCase().includes(query)
      );
    }

    // Type filter
    if (typeFilter !== 'All Types') {
      filtered = filtered.filter(challenge => challenge.category === typeFilter);
    }

    // Country filter
    if (countryFilter !== 'All Countries') {
      filtered = filtered.filter(challenge => challenge.country === countryFilter);
    }

    // Difficulty filter
    if (difficultyFilter !== 'All Difficulties') {
      const difficultyNum = parseInt(difficultyFilter);
      filtered = filtered.filter(challenge => {
        const challengeDifficulty = challenge.difficulty_scale || challenge.difficulty || 5;
        if (difficultyNum === 1) return challengeDifficulty <= 3;
        if (difficultyNum === 2) return challengeDifficulty > 3 && challengeDifficulty <= 5;
        if (difficultyNum === 3) return challengeDifficulty > 5 && challengeDifficulty <= 7;
        if (difficultyNum === 4) return challengeDifficulty > 7 && challengeDifficulty <= 9;
        if (difficultyNum === 5) return challengeDifficulty > 9;
        return true;
      });
    }

    return filtered;
  }, [databaseChallenges, searchQuery, typeFilter, countryFilter, difficultyFilter]);

  // Get unique categories and countries for filters
  const uniqueCategories = useMemo(() => {
    const categories = new Set<string>();
    databaseChallenges.forEach(challenge => {
      if (challenge.category) {
        categories.add(challenge.category);
      }
    });
    return Array.from(categories).sort();
  }, [databaseChallenges]);

  const uniqueCountries = useMemo(() => {
    const countries = new Set<string>();
    databaseChallenges.forEach(challenge => {
      if (challenge.country) {
        countries.add(challenge.country);
      }
    });
    return Array.from(countries).sort();
  }, [databaseChallenges]);

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 3) return 'Easy';
    if (difficulty <= 5) return 'Medium';
    if (difficulty <= 7) return 'Hard';
    if (difficulty <= 9) return 'Expert';
    return 'Legendary';
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 3) return 'text-green-400';
    if (difficulty <= 5) return 'text-blue-400';
    if (difficulty <= 7) return 'text-orange-400';
    if (difficulty <= 9) return 'text-red-400';
    return 'text-purple-400';
  };

  // Show loading state
  if (isLoading) {
    return <PageLoading text={t('common.loadingChallenges')} />;
  }

  // Show error state
  if (error) {
    return (
      <main className="relative min-h-screen overflow-hidden">
        <PageBackground />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-400 mb-4 text-xl">{t('common.errorLoading')}</p>
            <p className="text-gray-400">{t('common.tryAgainLater')}</p>
          </div>
        </div>
      </main>
    );
  }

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
              <h2 className="text-6xl md:text-7xl lg:text-8xl font-bold text-orange-400 leading-none tracking-tight font-barlow">
                {t('common.allContests')}
              </h2>
            </div>

            <div className="max-w-7xl mx-auto mt-8">
              {/* Search and Filters */}
              <div className="mb-6 space-y-4">
                <div className="flex flex-col md:flex-row gap-4">
                  {/* Search Input - 60% */}
                  <input
                    type="text"
                    placeholder={t('common.searchChallenges')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full md:w-[60%] h-[48px] px-4 py-3 bg-black/40 backdrop-blur-sm border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-400/50 transition-colors"
                  />

                  {/* Filter Dropdowns - 40% */}
                  <div className="w-full md:w-[40%] flex gap-4">
                    <DarkSelect
                      value={typeFilter}
                      onValueChange={setTypeFilter}
                      placeholder="All Types"
                      className="flex-1 h-[48px]"
                    >
                      <DarkSelectItem value="All Types">All Types</DarkSelectItem>
                      {uniqueCategories.map(category => (
                        <DarkSelectItem key={category} value={category}>{category}</DarkSelectItem>
                      ))}
                    </DarkSelect>

                    <DarkSelect
                      value={countryFilter}
                      onValueChange={setCountryFilter}
                      placeholder="All Countries"
                      className="flex-1 h-[48px]"
                    >
                      <DarkSelectItem value="All Countries">All Countries</DarkSelectItem>
                      {uniqueCountries.map(country => (
                        <DarkSelectItem key={country} value={country}>{country}</DarkSelectItem>
                      ))}
                    </DarkSelect>

                    <DarkSelect
                      value={difficultyFilter}
                      onValueChange={setDifficultyFilter}
                      placeholder="All Difficulties"
                      className="flex-1 h-[48px]"
                    >
                      <DarkSelectItem value="All Difficulties">All Difficulties</DarkSelectItem>
                      <DarkSelectItem value="1">Easy (1-3)</DarkSelectItem>
                      <DarkSelectItem value="2">Medium (4-5)</DarkSelectItem>
                      <DarkSelectItem value="3">Hard (6-7)</DarkSelectItem>
                      <DarkSelectItem value="4">Expert (8-9)</DarkSelectItem>
                      <DarkSelectItem value="5">Legendary (10+)</DarkSelectItem>
                    </DarkSelect>
                  </div>
                </div>

                {/* Count */}
                <div className="text-white text-sm">
                  {filteredChallenges.length} Challenge{filteredChallenges.length !== 1 ? 's' : ''}
                </div>
              </div>

              {/* Table */}
              {filteredChallenges.length === 0 ? (
                <div className="text-center py-16 bg-black/40 backdrop-blur-sm rounded-xl border border-gray-800">
                  <div className="text-5xl mb-3">🍽️</div>
                  <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-tight">
                    {t('common.noChallengesFound')}
                  </h3>
                  <p className="text-gray-400 text-sm mb-4 uppercase tracking-tight">
                    {t('common.tryAdjustingFilters')}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-gray-800">
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Challenge</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Difficulty</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Type</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Location</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Prize</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Attempts</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Success Rate</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Map</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredChallenges.map((challenge) => {
                        const difficulty = challenge.difficulty_scale || challenge.difficulty || 5;
                        const successRate = challenge.successRate || 0;
                        const totalAttempts = challenge._count?.attempts || challenge.totalAttempts || 0;

                        return (
                          <tr key={challenge.id} className="border-b border-gray-800/50 hover:bg-black/20 transition-colors">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-16 h-16 rounded overflow-hidden flex-shrink-0 bg-gray-800">
                                  {challenge.image ? (
                                    <img
                                      src={challenge.image}
                                      alt={challenge.title}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-2xl">
                                      🍔
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <Link
                                    href={`/contests/${challenge.id}`}
                                    className="text-white hover:text-orange-400 transition-colors font-semibold block"
                                  >
                                    {challenge.restaurant ? `${challenge.restaurant}'s ` : ''}{challenge.title || 'Unknown Challenge'}
                                  </Link>
                                  {challenge.verified && (
                                    <span className="text-xs text-orange-400 uppercase tracking-tight">✓ Verified</span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`font-semibold ${getDifficultyColor(difficulty)}`}>
                                {getDifficultyLabel(difficulty)} ({difficulty}/10)
                              </span>
                            </td>
                            <td className="py-3 px-4 text-gray-300 text-sm">{challenge.category || '-'}</td>
                            <td className="py-3 px-4 text-gray-300 text-sm">
                              {challenge.city && challenge.country
                                ? `${challenge.city}, ${challenge.country}`
                                : challenge.country || challenge.city || '-'}
                            </td>
                            <td className="py-3 px-4">
                              {challenge.prize ? (
                                <span className="text-orange-400 text-sm font-semibold">{challenge.prize}</span>
                              ) : (
                                <span className="text-gray-500 text-sm">-</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-gray-300 text-sm">{totalAttempts.toLocaleString()}</td>
                            <td className="py-3 px-4">
                              <span className={`text-sm font-semibold ${successRate >= 50 ? 'text-green-400' : successRate >= 25 ? 'text-orange-400' : 'text-red-400'}`}>
                                {Math.round(successRate)}%
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              {challenge.id && (
                                <Link
                                  href={`/contests/${challenge.id}`}
                                  className="text-gray-400 hover:text-orange-400 transition-colors"
                                  title="View details"
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                  </svg>
                                </Link>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
