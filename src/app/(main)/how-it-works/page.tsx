'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import PageBackground from '@/components/ui/PageBackground';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrentUser } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

export default function HowItWorksPage() {
  const { t, language, setLanguage } = useLanguage();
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

  return (
    <main className="relative min-h-screen overflow-hidden">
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
            {/* DUELICIOUS Title */}
            <div className="mb-8 lg:mb-12">
              <Link href="/">
                <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold text-white mb-1 leading-none tracking-tight font-barlow">
                  DUELICIOUS
                </h1>
              </Link>
              <h2 className="text-6xl md:text-7xl lg:text-8xl font-bold text-orange-400 mb-4 leading-none tracking-tight font-barlow">
                {t('howItWorks.title').toUpperCase()}
              </h2>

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

              {/* Spacer to maintain consistent spacing after menu */}
              <div className="h-4" />

              <p className="text-gray-400 text-xl md:text-2xl mt-4 uppercase tracking-tight">
                {t('howItWorks.subtitle')}
              </p>
            </div>

            {/* Main Content */}
            <div className="mt-12 lg:mt-16">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
                {/* Left Side - Content */}
                <div className="space-y-8">
                  {/* Step 1 */}
                  <div className="flex items-start space-x-6 group">
                    <div className="flex-shrink-0">
                      <div className="w-14 h-14 bg-orange-400/20 border border-orange-400/30 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <span className="text-orange-400 font-bold text-xl">1</span>
                      </div>
                    </div>
                    <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 flex-1 border border-gray-800 shadow-lg hover:shadow-xl hover:border-orange-400/30 transition-all duration-300">
                      <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight font-barlow">{t('howItWorks.step1Title')}</h3>
                      <p className="text-gray-400 leading-relaxed">
                        {t('howItWorks.step1Desc')}
                      </p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex items-start space-x-6 group">
                    <div className="flex-shrink-0">
                      <div className="w-14 h-14 bg-orange-400/20 border border-orange-400/30 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <span className="text-orange-400 font-bold text-xl">2</span>
                      </div>
                    </div>
                    <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 flex-1 border border-gray-800 shadow-lg hover:shadow-xl hover:border-orange-400/30 transition-all duration-300">
                      <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight font-barlow">{t('howItWorks.step2Title')}</h3>
                      <p className="text-gray-400 leading-relaxed">
                        {t('howItWorks.step2Desc')}
                      </p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex items-start space-x-6 group">
                    <div className="flex-shrink-0">
                      <div className="w-14 h-14 bg-orange-400/20 border border-orange-400/30 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <span className="text-orange-400 font-bold text-xl">3</span>
                      </div>
                    </div>
                    <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 flex-1 border border-gray-800 shadow-lg hover:shadow-xl hover:border-orange-400/30 transition-all duration-300">
                      <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight font-barlow">{t('howItWorks.step3Title')}</h3>
                      <p className="text-gray-400 leading-relaxed">
                        {t('howItWorks.step3Desc')}
                      </p>
                    </div>
                  </div>

                  {/* Step 4 */}
                  <div className="flex items-start space-x-6 group">
                    <div className="flex-shrink-0">
                      <div className="w-14 h-14 bg-orange-400/20 border border-orange-400/30 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <span className="text-orange-400 font-bold text-xl">4</span>
                      </div>
                    </div>
                    <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 flex-1 border border-gray-800 shadow-lg hover:shadow-xl hover:border-orange-400/30 transition-all duration-300">
                      <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight font-barlow">{t('howItWorks.step4Title')}</h3>
                      <p className="text-gray-400 leading-relaxed">
                        {t('howItWorks.step4Desc')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Side - Visual */}
                <div className="flex justify-center lg:sticky lg:top-24">
                  <div className="relative">
                    {/* Main Card */}
                    <div className="w-80 bg-black/60 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 p-8 hover:shadow-3xl hover:border-orange-400/30 transition-all duration-300">
                      <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-orange-400/20 border border-orange-400/30 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                          <span className="text-3xl">🍽️</span>
                        </div>
                        <h4 className="text-xl font-bold text-white mb-2 uppercase tracking-tight">The Big Texan Challenge</h4>
                        <p className="text-gray-400 text-sm flex items-center justify-center gap-1">
                          <span>📍</span>
                          Amarillo, Texas
                        </p>
                      </div>

                      <div className="space-y-3 mb-6">
                        <div className="flex items-center justify-between text-sm bg-black/40 border border-gray-800 rounded-xl p-3">
                          <span className="text-gray-400 font-medium uppercase tracking-tight">{t('common.difficulty')}</span>
                          <span className="bg-orange-400/20 text-orange-400 px-3 py-1 rounded-full text-xs font-semibold border border-orange-400/30 uppercase">💀 Expert</span>
                        </div>
                        <div className="flex items-center justify-between text-sm bg-black/40 border border-gray-800 rounded-xl p-3">
                          <span className="text-gray-400 font-medium uppercase tracking-tight">{t('common.successRate')}</span>
                          <span className="text-orange-400 font-bold">15%</span>
                        </div>
                        <div className="flex items-center justify-between text-sm bg-black/40 border border-gray-800 rounded-xl p-3">
                          <span className="text-gray-400 font-medium uppercase tracking-tight">{t('common.prize')}</span>
                          <span className="text-orange-400 font-bold">Free meal ($72)</span>
                        </div>
                      </div>

                      <div className="border-t border-gray-800 pt-4">
                        <p className="text-sm text-gray-400 leading-relaxed">
                          Finish a 72oz steak, shrimp cocktail, baked potato, salad, and bread roll in one hour.
                        </p>
                      </div>
                    </div>

                    {/* Floating Elements */}
                    <div className="absolute -top-4 -right-4 w-10 h-10 bg-orange-400/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg animate-bounce border border-orange-400">
                      <span className="text-white text-lg font-bold">✓</span>
                    </div>
                    <div className="absolute -bottom-4 -left-4 w-14 h-14 bg-orange-400/20 border border-orange-400/30 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-orange-400 text-2xl">⭐</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Section */}
            <div className="mt-16 lg:mt-20">
              <div className="max-w-4xl mx-auto">
                <div className="bg-orange-400/20 backdrop-blur-sm border border-orange-400/30 rounded-3xl shadow-2xl p-12 text-center">
                  <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-tight font-barlow">{t('howItWorks.readyTitle')}</h2>
                  <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto uppercase tracking-tight">
                    {t('howItWorks.readyDesc')}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link href="/contests">
                      <button className="bg-orange-400 text-black hover:bg-orange-500 px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 uppercase tracking-tight">
                        {t('howItWorks.browseChallenges')}
                      </button>
                    </Link>
                    <Link href="/add-contest">
                      <button className="border-2 border-orange-400 text-orange-400 hover:bg-orange-400/10 px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 backdrop-blur-sm uppercase tracking-tight">
                        {t('howItWorks.addChallenge')}
                      </button>
                    </Link>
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
