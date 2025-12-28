'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '@/components/ui/Button';
import type { Category, Difficulty } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrentUser } from '@/hooks/useAuth';
import { useSubmissions } from '@/hooks/useSubmissions';
import Loading from '@/components/ui/Loading';
import PageBackground from '@/components/ui/PageBackground';

type SubmissionStatus = 'pending' | 'approved' | 'rejected';

interface Submission {
  id: string;
  title: string;
  restaurant: string;
  city: string;
  country: string;
  category: Category;
  difficulty: Difficulty;
  image: string;
  submission_status: SubmissionStatus;
  rejection_reason?: string;
  created_at: string;
}

export default function MySubmissionsPage() {
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: currentUserData, isLoading: isLoadingUser } = useCurrentUser();
  const user = currentUserData?.user ?? null;
  const [filter, setFilter] = useState<SubmissionStatus | 'all'>('all');

  // Fetch submissions using tanstack/react-query
  const { data: submissionsData, isLoading } = useSubmissions();
  
  const submissions: Submission[] = submissionsData?.success ? (submissionsData.data || []) : [];

  const filteredSubmissions = submissions.filter(submission => {
    if (filter === 'all') return true;
    return submission.submission_status === filter;
  });

  const getStatusBadge = (status: SubmissionStatus) => {
    const badges = {
      pending: { color: 'bg-yellow-900/20 text-yellow-400 border border-yellow-800', text: '⏳ Pending Review' },
      approved: { color: 'bg-green-900/20 text-green-400 border border-green-800', text: '✓ Approved' },
      rejected: { color: 'bg-red-900/20 text-red-400 border border-red-800', text: '✗ Rejected' }
    };
    return badges[status];
  };

  const getDifficultyColor = (difficulty: Difficulty) => {
    const colors = {
      Beginner: 'bg-green-900/20 text-green-400 border border-green-800',
      Intermediate: 'bg-purple-900/20 text-purple-400 border border-purple-800',
      Advanced: 'bg-yellow-900/20 text-yellow-400 border border-yellow-800',
      Expert: 'bg-orange-900/20 text-orange-400 border border-orange-800',
      Legendary: 'bg-red-900/20 text-red-400 border border-red-800',
    };
    return colors[difficulty as keyof typeof colors];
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

  // Redirect if not authenticated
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
                {t('submissions.title').toUpperCase()}
              </h2>
            </div>

            <div className="max-w-7xl mx-auto mt-12">
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <p className="text-gray-400 text-sm uppercase tracking-tight">{t('submissions.subtitle')}</p>
                </div>
                <Link href="/add-contest">
                  <Button variant="primary" size="md">
                    {t('submissions.reportChallenge')}
                  </Button>
                </Link>
              </div>


              {/* Filters */}
              <div className="flex flex-wrap gap-2 mb-6">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors uppercase tracking-tight ${
                    filter === 'all'
                      ? 'bg-orange-400 text-white'
                      : 'bg-black/40 text-gray-400 hover:bg-black/60 border border-gray-800'
                  }`}
                >
                  {t('submissions.filters.all')} ({submissions.length})
                </button>
                <button
                  onClick={() => setFilter('pending')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors uppercase tracking-tight ${
                    filter === 'pending'
                      ? 'bg-orange-400 text-white'
                      : 'bg-black/40 text-gray-400 hover:bg-black/60 border border-gray-800'
                  }`}
                >
                  {t('submissions.filters.pending')} ({submissions.filter(s => s.submission_status === 'pending').length})
                </button>
                <button
                  onClick={() => setFilter('approved')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors uppercase tracking-tight ${
                    filter === 'approved'
                      ? 'bg-orange-400 text-white'
                      : 'bg-black/40 text-gray-400 hover:bg-black/60 border border-gray-800'
                  }`}
                >
                  {t('submissions.filters.approved')} ({submissions.filter(s => s.submission_status === 'approved').length})
                </button>
                <button
                  onClick={() => setFilter('rejected')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors uppercase tracking-tight ${
                    filter === 'rejected'
                      ? 'bg-orange-400 text-white'
                      : 'bg-black/40 text-gray-400 hover:bg-black/60 border border-gray-800'
                  }`}
                >
                  {t('submissions.filters.rejected')} ({submissions.filter(s => s.submission_status === 'rejected').length})
                </button>
              </div>

              {/* Submissions Grid */}
              {filteredSubmissions.length === 0 ? (
                <div className="text-center py-16 bg-black/40 backdrop-blur-sm rounded-xl border border-gray-800">
                  <div className="text-5xl mb-3">🍽️</div>
                  <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-tight">
                    {filter === 'all' ? t('submissions.empty.noneYet') : t('submissions.empty.noneFilter').replace('{status}', t(`submissions.filters.${filter}`))}
                  </h3>
                  <p className="text-gray-400 text-sm mb-4 uppercase tracking-tight">{t('submissions.empty.ctaText')}</p>
                  {filter === 'all' && (
                    <Link href="/add-contest">
                      <Button variant="primary" size="md">
                        {t('submissions.empty.ctaButton')}
                      </Button>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredSubmissions.map((submission) => {
                    const statusBadge = getStatusBadge(submission.submission_status);
                    
                    return (
                      <div
                        key={submission.id}
                        className="bg-black/40 backdrop-blur-sm rounded-xl border border-gray-800 overflow-hidden hover:border-orange-400/30 transition-all duration-300"
                      >
                  {/* Image */}
                  <div className="relative h-40 bg-gray-200">
                    {submission.image ? (
                      <img
                        src={submission.image}
                        alt={submission.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl">
                        🍔
                      </div>
                    )}
                    
                        {/* Status Badge */}
                        <div className="absolute top-2 right-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusBadge.color} uppercase tracking-tight`}>
                            {t(`submissions.status.${submission.submission_status}`)}
                          </span>
                        </div>

                      </div>

                      {/* Content */}
                      <div className="p-4">
                        <h3 className="text-lg font-bold text-white mb-1 line-clamp-1 uppercase tracking-tight">
                          {submission.title}
                        </h3>
                        <p className="text-sm text-gray-400 mb-2 line-clamp-1">
                          {submission.restaurant}
                        </p>

                        <div className="flex items-center text-xs text-gray-400 mb-3">
                          <span>📍</span>
                          <span className="ml-1 truncate">
                            {submission.city}, {submission.country}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mb-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(submission.difficulty)}`}>
                            {submission.difficulty}
                          </span>
                          <span className="px-2 py-1 bg-gray-800 text-gray-300 border border-gray-700 rounded-full text-xs font-semibold">
                            {submission.category}
                          </span>
                        </div>

                        {/* Rejection Reason */}
                        {submission.submission_status === 'rejected' && submission.rejection_reason && (
                          <div className="bg-red-900/20 border border-red-800 rounded-lg p-2 mb-3">
                            <p className="text-xs text-red-400">
                              <strong className="uppercase tracking-tight">{t('submissions.labels.reason')}</strong> {submission.rejection_reason}
                            </p>
                          </div>
                        )}

                        {/* Submitted Date */}
                        <p className="text-xs text-gray-400 mb-3 uppercase tracking-tight">
                          {t('submissions.labels.submitted').replace('{date}', new Date(submission.created_at).toLocaleDateString())}
                        </p>

                        {/* Actions */}
                        <div className="flex gap-2">
                          <Link href={`/contests/${submission.id}`} className="flex-1">
                            <Button variant="ghost" size="sm" className="w-full text-sm">
                              {t('submissions.labels.view')}
                            </Button>
                          </Link>
                          {submission.submission_status === 'pending' && (
                            <Link href={`/contests/${submission.id}/edit`} className="flex-1">
                              <Button variant="primary" size="sm" className="w-full text-sm">
                                {t('submissions.labels.edit')}
                              </Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

