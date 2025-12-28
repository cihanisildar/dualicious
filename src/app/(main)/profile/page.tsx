'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '@/components/ui/Button';
import { getCurrentUser, updateUser } from '@/app/actions/users';
import toast from 'react-hot-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrentUser } from '@/hooks/useAuth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Loading from '@/components/ui/Loading';
import PageBackground from '@/components/ui/PageBackground';

export default function ProfilePage() {
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: currentUserData, isLoading: isLoadingUser } = useCurrentUser();
  const user = currentUserData?.user ?? null;
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bio: ''
  });

  // Fetch profile using tanstack/react-query
  const { data: profileData, isLoading: isLoadingProfile } = useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      const result = await getCurrentUser();
      if (result.success && result.data) {
        return {
          name: result.data.name || '',
          email: result.data.email || '',
          bio: result.data.bio || '',
          avatar: result.data.avatar || ''
        };
      }
      return null;
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const profile = profileData || {
    name: '',
    email: '',
    bio: '',
    avatar: ''
  };

  const isLoading = isLoadingUser || isLoadingProfile;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error(t('profile.nameRequired'));
      return;
    }

    setIsSaving(true);

    try {
      const result = await updateUser({
        name: formData.name.trim(),
        bio: formData.bio.trim() || undefined
      });

      if (result.success) {
        setIsEditing(false);
        toast.success(t('profile.updateSuccess'));
        // Invalidate and refetch profile data
        queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      } else {
        toast.error(result.error || t('profile.updateFailed'));
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(t('profile.updateFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: profile.name,
      bio: profile.bio
    });
    setIsEditing(false);
  };

  const handleEdit = () => {
    setFormData({
      name: profile.name,
      bio: profile.bio
    });
    setIsEditing(true);
  };

  const getUserInitials = () => {
    return profile.name
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Show loading while checking auth or fetching data
  if (isLoading) {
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
                {t('profile.title').toUpperCase()}
              </h2>
            </div>

            <div className="max-w-5xl mx-auto mt-12">
              {/* Main Profile Card */}
              <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 p-6 mb-4 hover:border-orange-400/30 transition-all duration-300">
                {/* Header with Avatar */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    {profile.avatar ? (
                      <img
                        src={profile.avatar}
                        alt={profile.name}
                        className="w-20 h-20 rounded-full border-4 border-orange-800/30"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 text-white flex items-center justify-center text-2xl font-bold border-4 border-orange-800/30">
                        {getUserInitials()}
                      </div>
                    )}
                    <div>
                      <h1 className="text-2xl font-bold text-white uppercase tracking-tight">{profile.name}</h1>
                      <p className="text-sm text-gray-400">{profile.email}</p>
                    </div>
                  </div>

                  {!isEditing && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleEdit}
                    >
                      {t('profile.editProfile')}
                    </Button>
                  )}
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Name */}
                    <div>
                      <label htmlFor="name" className="block text-sm font-semibold text-white mb-1 uppercase tracking-tight">
                        {t('profile.fullName')}
                      </label>
                      {isEditing ? (
                        <input
                          id="name"
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full px-4 py-2 rounded-lg border border-gray-700 bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 transition-all duration-200"
                          placeholder={t('profile.enterYourName')}
                        />
                      ) : (
                        <div className="px-4 py-2 bg-black/60 rounded-lg border border-gray-800 text-white">
                          {profile.name || t('profile.notSet')}
                        </div>
                      )}
                    </div>

                    {/* Email (Read-only) */}
                    <div>
                      <label htmlFor="email" className="block text-sm font-semibold text-white mb-1 uppercase tracking-tight">
                        {t('profile.emailAddress')}
                      </label>
                      <div className="px-4 py-2 bg-black/60 rounded-lg border border-gray-800 text-gray-400">
                        {profile.email}
                      </div>
                    </div>
                  </div>

                  {/* Bio */}
                  <div>
                    <label htmlFor="bio" className="block text-sm font-semibold text-white mb-1 uppercase tracking-tight">
                      {t('profile.bio')}
                    </label>
                    {isEditing ? (
                      <textarea
                        id="bio"
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-2 rounded-lg border border-gray-700 bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 resize-none transition-all duration-200"
                        placeholder={t('profile.tellAboutYourself')}
                      />
                    ) : (
                      <div className="px-4 py-2 bg-black/60 rounded-lg border border-gray-800 min-h-[80px] text-gray-400">
                        {profile.bio || t('profile.noBioYet')}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  {isEditing && (
                    <div className="flex justify-end space-x-3 pt-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleCancel}
                        disabled={isSaving}
                      >
                        {t('profile.cancel')}
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        loading={isSaving}
                        loadingText={t('common.saving')}
                      >
                        {t('profile.saveChanges')}
                      </Button>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
