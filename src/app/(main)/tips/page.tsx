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

export default function TipsPage() {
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

  const tips = [
    {
      category: t('tips.category1'),
      icon: "📋",
      color: "orange",
      items: [
        {
          title: t('tips.tip1Title'),
          description: t('tips.tip1Desc'),
          icon: "🔍"
        },
        {
          title: t('tips.tip2Title'),
          description: t('tips.tip2Desc'),
          icon: "⚠️"
        },
        {
          title: t('tips.tip3Title'),
          description: t('tips.tip3Desc'),
          icon: "💪"
        },
        {
          title: t('tips.tip4Title'),
          description: t('tips.tip4Desc'),
          icon: "💧"
        }
      ]
    },
    {
      category: t('tips.category2'),
      icon: "⚡",
      color: "blue",
      items: [
        {
          title: t('tips.tip5Title'),
          description: t('tips.tip5Desc'),
          icon: "⏱️"
        },
        {
          title: t('tips.tip6Title'),
          description: t('tips.tip6Desc'),
          icon: "🎯"
        },
        {
          title: t('tips.tip7Title'),
          description: t('tips.tip7Desc'),
          icon: "🧠"
        },
        {
          title: t('tips.tip8Title'),
          description: t('tips.tip8Desc'),
          icon: "🩺"
        }
      ]
    },
    {
      category: t('tips.category3'),
      icon: "🌶️",
      color: "red",
      items: [
        {
          title: t('tips.tip9Title'),
          description: t('tips.tip9Desc'),
          icon: "🥛"
        },
        {
          title: t('tips.tip10Title'),
          description: t('tips.tip10Desc'),
          icon: "👀"
        },
        {
          title: t('tips.tip11Title'),
          description: t('tips.tip11Desc'),
          icon: "🍞"
        },
        {
          title: t('tips.tip12Title'),
          description: t('tips.tip12Desc'),
          icon: "🔥"
        }
      ]
    },
    {
      category: t('tips.category4'),
      icon: "✅",
      color: "green",
      items: [
        {
          title: t('tips.tip13Title'),
          description: t('tips.tip13Desc'),
          icon: "🍵"
        },
        {
          title: t('tips.tip14Title'),
          description: t('tips.tip14Desc'),
          icon: "💦"
        },
        {
          title: t('tips.tip15Title'),
          description: t('tips.tip15Desc'),
          icon: "📸"
        },
        {
          title: t('tips.tip16Title'),
          description: t('tips.tip16Desc'),
          icon: "📚"
        }
      ]
    },
    {
      category: t('tips.category5'),
      icon: "🛡️",
      color: "purple",
      items: [
        {
          title: t('tips.tip17Title'),
          description: t('tips.tip17Desc'),
          icon: "👨‍⚕️"
        },
        {
          title: t('tips.tip18Title'),
          description: t('tips.tip18Desc'),
          icon: "🚨"
        },
        {
          title: t('tips.tip19Title'),
          description: t('tips.tip19Desc'),
          icon: "👥"
        },
        {
          title: t('tips.tip20Title'),
          description: t('tips.tip20Desc'),
          icon: "🔞"
        }
      ]
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      orange: {
        bg: "bg-orange-400/20 border-orange-400/30",
        text: "text-orange-400",
        border: "border-orange-400/30",
        bgLight: "bg-orange-400/10",
        iconBg: "bg-orange-400/20 border-orange-400/30"
      },
      blue: {
        bg: "bg-orange-400/20 border-orange-400/30",
        text: "text-orange-400",
        border: "border-orange-400/30",
        bgLight: "bg-orange-400/10",
        iconBg: "bg-orange-400/20 border-orange-400/30"
      },
      red: {
        bg: "bg-orange-400/20 border-orange-400/30",
        text: "text-orange-400",
        border: "border-orange-400/30",
        bgLight: "bg-orange-400/10",
        iconBg: "bg-orange-400/20 border-orange-400/30"
      },
      green: {
        bg: "bg-orange-400/20 border-orange-400/30",
        text: "text-orange-400",
        border: "border-orange-400/30",
        bgLight: "bg-orange-400/10",
        iconBg: "bg-orange-400/20 border-orange-400/30"
      },
      purple: {
        bg: "bg-orange-400/20 border-orange-400/30",
        text: "text-orange-400",
        border: "border-orange-400/30",
        bgLight: "bg-orange-400/10",
        iconBg: "bg-orange-400/20 border-orange-400/30"
      }
    };
    return colors[color as keyof typeof colors];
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
                {t('tips.title').toUpperCase()}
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
                {t('tips.subtitle')}
              </p>
            </div>

            {/* Main Content */}
            <div className="mt-12 lg:mt-16 space-y-16">
              {tips.map((section, index) => {
                const colors = getColorClasses(section.color);
                return (
                  <div key={index} className="space-y-6">
                    {/* Section Header */}
                    <div className="flex items-center gap-4 mb-8">
                      <div className={`w-16 h-16 ${colors.bg} rounded-2xl flex items-center justify-center shadow-lg border`}>
                        <span className="text-3xl">{section.icon}</span>
                      </div>
                      <h2 className="text-3xl md:text-4xl font-bold text-white uppercase tracking-tight font-barlow">{section.category}</h2>
                    </div>

                    {/* Tips Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {section.items.map((tip, tipIndex) => (
                        <div
                          key={tipIndex}
                          className={`bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-gray-800 ${colors.border} shadow-lg hover:shadow-xl hover:border-orange-400/30 transition-all duration-300 hover:-translate-y-1 group`}
                        >
                          <div className="flex items-start gap-4">
                            <div className={`flex-shrink-0 w-12 h-12 ${colors.iconBg} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border`}>
                              <span className="text-2xl">{tip.icon}</span>
                            </div>
                            <div className="flex-1">
                              <h3 className={`text-xl font-bold mb-2 ${colors.text} uppercase tracking-tight font-barlow`}>
                                {tip.title}
                              </h3>
                              <p className="text-gray-400 leading-relaxed">
                                {tip.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Important Notice Section */}
            <div className="mt-16 lg:mt-20">
              <div className="max-w-4xl mx-auto">
                <div className="bg-orange-400/20 backdrop-blur-sm border border-orange-400/30 rounded-3xl shadow-2xl p-12 text-center">
                  <div className="w-20 h-20 bg-orange-400/20 border border-orange-400/30 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="text-4xl">⚠️</span>
                  </div>
                  <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-tight font-barlow">{t('tips.safetyNotice')}</h2>
                  <p className="text-xl text-gray-400 mb-4 max-w-2xl mx-auto uppercase tracking-tight">
                    {t('tips.safetyDesc1')}
                  </p>
                  <p className="text-lg text-gray-400 max-w-2xl mx-auto uppercase tracking-tight">
                    {t('tips.safetyDesc2')}
                  </p>
                </div>
              </div>
            </div>

            {/* CTA Section */}
            <div className="mt-16 lg:mt-20">
              <div className="max-w-4xl mx-auto">
                <div className="bg-orange-400/20 backdrop-blur-sm border border-orange-400/30 rounded-3xl shadow-2xl p-12 text-center">
                  <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-tight font-barlow">{t('tips.readyTitle')}</h2>
                  <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto uppercase tracking-tight">
                    {t('tips.readyDesc')}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link href="/contests">
                      <button className="bg-orange-400 text-black hover:bg-orange-500 px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 uppercase tracking-tight">
                        {t('common.browseContests')}
                      </button>
                    </Link>
                    <Link href="/how-it-works">
                      <button className="border-2 border-orange-400 text-orange-400 hover:bg-orange-400/10 px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 backdrop-blur-sm uppercase tracking-tight">
                        {t('common.howItWorks')}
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
