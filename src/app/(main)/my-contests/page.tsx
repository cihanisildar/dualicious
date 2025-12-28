'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import type { Category, Difficulty } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrentUser } from '@/hooks/useAuth';
import { useAttempts } from '@/hooks/useAttempts';
import Loading from '@/components/ui/Loading';
import PageBackground from '@/components/ui/PageBackground';
import { DarkSelect, DarkSelectItem } from '@/components/ui/DarkSelect';

interface ChallengeAttempt {
  id: string;
  success: boolean;
  completion_time: string | null;
  notes: string | null;
  attempted_at: string;
  challenge: {
    id: string;
    title: string;
    restaurant: string;
    city: string;
    country: string;
    category: Category;
    difficulty: Difficulty;
    image: string;
    prize: string;
    time_limit?: string;
    nutrition?: {
      weight?: string;
      estimated_calories?: number;
    };
  };
}

export default function MyContestsPage() {
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: currentUserData, isLoading: isLoadingUser } = useCurrentUser();
  const user = currentUserData?.user ?? null;

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [resultFilter, setResultFilter] = useState<'all' | 'won' | 'lost'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('All Types');
  const [countryFilter, setCountryFilter] = useState<string>('All Countries');

  // Fetch attempts using tanstack/react-query
  const { data: attemptsData, isLoading } = useAttempts({
    result: resultFilter,
    type: typeFilter,
    country: countryFilter === 'All Countries' ? undefined : countryFilter,
    search: searchQuery || undefined,
  });

  const attempts: ChallengeAttempt[] = attemptsData?.success ? (attemptsData.data || []) : [];

  // Get unique categories and countries for filters
  const uniqueCategories = useMemo(() => {
    const categories = new Set<string>();
    attempts.forEach(attempt => {
      if (attempt.challenge?.category) {
        categories.add(attempt.challenge.category);
      }
    });
    return Array.from(categories).sort();
  }, [attempts]);

  const uniqueCountries = useMemo(() => {
    const countries = new Set<string>();
    attempts.forEach(attempt => {
      if (attempt.challenge?.country) {
        countries.add(attempt.challenge.country);
      }
    });
    return Array.from(countries).sort();
  }, [attempts]);

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }).replace(/\//g, '/');
  };

  // Calculate time percentage
  const calculateTimePercentage = (completionTime: string | null, timeLimit: string | undefined) => {
    if (!completionTime || !timeLimit) return null;
    
    // Parse time strings (format: "MM:SS" or "HH:MM:SS")
    const parseTime = (timeStr: string) => {
      const parts = timeStr.split(':').map(Number);
      if (parts.length === 2) {
        return parts[0] * 60 + parts[1]; // MM:SS to seconds
      } else if (parts.length === 3) {
        return parts[0] * 3600 + parts[1] * 60 + parts[2]; // HH:MM:SS to seconds
      }
      return 0;
    };

    const completed = parseTime(completionTime);
    const limit = parseTime(timeLimit);
    
    if (limit === 0) return null;
    
    return Math.round((completed / limit) * 100);
  };

  // Show loading while checking auth or fetching data
  if (isLoadingUser || isLoading) {
    return (
      <main className="relative min-h-screen overflow-hidden">
        <PageBackground />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <Loading />
        </div>
      </main>
    );
  }

  // Redirect if not authenticated - use router.replace to avoid adding to history
  if (!isLoadingUser && !user) {
    router.replace('/auth/signin');
    return (
      <main className="relative min-h-screen overflow-hidden">
        <PageBackground />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <Loading />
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
                      </motion.div>
                      </motion.div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
              
              {/* Orange Title */}
              <h2 className="text-6xl md:text-7xl lg:text-8xl font-bold text-orange-400 leading-none tracking-tight font-barlow">
                {t('common.myContests')}
              </h2>
            </div>

            <div className="max-w-7xl mx-auto mt-8">
              {/* Search and Filters */}
              <div className="mb-6 space-y-4">
                <div className="flex flex-col md:flex-row gap-4">
                  {/* Search Input - 60% */}
                  <input
                    type="text"
                    placeholder={t('common.filterChallenges')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full md:w-[60%] h-[48px] px-4 py-3 bg-black/40 backdrop-blur-sm border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-400/50 transition-colors"
                  />
                  
                  {/* Filter Dropdowns - 40% */}
                  <div className="w-full md:w-[40%] flex gap-4">
                    <DarkSelect
                      value={resultFilter}
                      onValueChange={(value) => setResultFilter(value as 'all' | 'won' | 'lost')}
                      placeholder="All Results"
                      className="flex-1 h-[48px]"
                    >
                      <DarkSelectItem value="all">All Results</DarkSelectItem>
                      <DarkSelectItem value="won">Succeeded</DarkSelectItem>
                      <DarkSelectItem value="lost">Failed</DarkSelectItem>
                    </DarkSelect>
                    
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
                  </div>
                </div>
                
                {/* Count */}
                <div className="text-white text-sm">
                  {attempts.length} Challenge{attempts.length !== 1 ? 's' : ''}
                </div>
              </div>

              {/* Table */}
              {attempts.length === 0 ? (
                <div className="text-center py-16 bg-black/40 backdrop-blur-sm rounded-xl border border-gray-800">
                  <div className="text-5xl mb-3">🍽️</div>
                  <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-tight">
                    {t('common.noAttemptsYet')}
                  </h3>
                  <p className="text-gray-400 text-sm mb-4 uppercase tracking-tight">
                    {t('common.startFoodChallengeJourney')}
                  </p>
                  <Link href="/contests">
                    <button className="px-6 py-2 bg-orange-400 text-white rounded-lg hover:bg-orange-500 transition-colors uppercase tracking-tight">
                      {t('common.browseChallenges')}
                    </button>
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-gray-800">
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Challenge</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Video Date</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Result</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Time Used</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Type</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Price</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Weight</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Calories</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Map</th>
                        <th className="text-left py-3 px-4 text-white text-sm font-semibold uppercase tracking-tight">Country</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attempts.map((attempt) => {
                        const timePercentage = calculateTimePercentage(attempt.completion_time, attempt.challenge?.time_limit);
                        return (
                          <tr key={attempt.id} className="border-b border-gray-800/50 hover:bg-black/20 transition-colors">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-16 h-16 rounded overflow-hidden flex-shrink-0 bg-gray-800">
                                  {attempt.challenge?.image ? (
                                    <img
                                      src={attempt.challenge.image}
                                      alt={attempt.challenge.title}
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
                                    href={`/contests/${attempt.challenge?.id}`}
                                    className="text-white hover:text-orange-400 transition-colors font-semibold block"
                                  >
                                    {attempt.challenge?.restaurant ? `${attempt.challenge.restaurant}'s ` : ''}{attempt.challenge?.title || 'Unknown Challenge'}
                                  </Link>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-gray-300 text-sm">{formatDate(attempt.attempted_at)}</td>
                            <td className="py-3 px-4">
                              {attempt.success ? (
                                <span className="text-green-400 font-semibold">Succeeded</span>
                              ) : (
                                <span className="text-red-400 font-semibold">Failed</span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              {attempt.completion_time && attempt.challenge?.time_limit ? (
                                <div>
                                  <div className="text-gray-300 text-sm">
                                    {attempt.completion_time} / {attempt.challenge.time_limit}
                                  </div>
                                  {timePercentage !== null && (
                                    <div className="text-gray-500 text-xs">{timePercentage}%</div>
                                  )}
                                </div>
                              ) : (
                                <span className="text-gray-500 text-sm">-</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-gray-300 text-sm">{attempt.challenge?.category || '-'}</td>
                            <td className="py-3 px-4">
                              {attempt.challenge?.prize ? (
                                <div>
                                  <div className="text-gray-300 text-sm">{attempt.challenge.prize}</div>
                                  {attempt.success && (
                                    <div className="text-green-400 text-xs">Meal Free</div>
                                  )}
                                </div>
                              ) : (
                                <span className="text-gray-500 text-sm">-</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-gray-300 text-sm">{attempt.challenge?.nutrition?.weight || '-'}</td>
                            <td className="py-3 px-4 text-gray-300 text-sm">{attempt.challenge?.nutrition?.estimated_calories ? `${attempt.challenge.nutrition.estimated_calories}` : '-'}</td>
                            <td className="py-3 px-4">
                              {attempt.challenge?.id && (
                                <Link 
                                  href={`/contests/${attempt.challenge.id}`}
                                  className="text-gray-400 hover:text-orange-400 transition-colors"
                                  title="View on map"
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                  </svg>
                                </Link>
                              )}
                            </td>
                            <td className="py-3 px-4 text-gray-300 text-sm">{attempt.challenge?.country || '-'}</td>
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
