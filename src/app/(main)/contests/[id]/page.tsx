'use client';

import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CHALLENGE_CATEGORIES } from '@/types/challenge';
import Button from '@/components/ui/Button';
import MapWrapper from '@/components/map/MapWrapper';
import { getChallengeById } from '@/app/actions/challenges';
import { getCurrentUser } from '@/app/actions/auth';
import { Contest, UserResponse, ChallengeResponse } from '@/types/database';
import toast from 'react-hot-toast';
import { PageLoading } from '@/components/ui/Loading';
import AttemptSubmissionModal from '@/components/contests/AttemptSubmissionModal';
import EditAttemptModal from '@/components/contests/EditAttemptModal';
import PartnershipBadge from '@/components/ui/PartnershipBadge';
import { DifficultyBadge } from '@/components/ui/DifficultyScale';
import ConfirmationModal from '@/components/ui/ConfirmationModal';
import PageBackground from '@/components/ui/PageBackground';
import { deleteAttempt } from '@/app/actions/challenges';
import ImageLightbox from '@/components/ui/ImageLightbox';
import ReportButton from '@/components/ui/ReportButton'
import { useLanguage } from '@/contexts/LanguageContext';
import { getUserAttemptReports } from '@/app/actions/reporting';
import { useCurrentUser } from '@/hooks/useAuth';

// Type definitions
interface Rule {
  rule: string;
}

interface Creator {
  name: string;
  avatar?: string;
}

interface Nutrition {
  estimatedCalories: number;
  weight: string;
  allergens: string[];
}

interface Contact {
  website?: string;
  phone?: string;
}

interface Attempt {
  id: string;
  user_id: string;
  user?: {
    name: string;
  };
  success: boolean;
  comment?: string;
  rating?: number;
  personal_difficulty?: number;
  completion_time?: string;
  photo_urls?: string[];
  video_url?: string;
  created_at: string;
}

interface ContestData extends Omit<Contest, 'contact'> {
  creator_id: string;
  attempts?: Attempt[];
  creator?: Creator;
  rules?: Rule[];
  nutrition?: Nutrition;
  contact?: Contact;
  report_count?: number;
}

interface EnrichedChallenge extends ChallengeResponse {
  rules?: { id: string; rule: string; order?: number }[];
  requirements?: { min_age?: number; waiver?: boolean; reservation_required?: boolean; team_size_min?: number; team_size_max?: number }[];
  nutrition?: { estimated_calories?: number; weight?: string; allergens?: string[] }[];
  contact?: { phone?: string; website?: string }[];
  creator?: Creator;
  attempts?: Attempt[];
  report_count?: number;
  _count?: {
    attempts: number;
    reviews: number;
  };
}

export default function ContestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const contestId = params.id as string;
  const [contest, setContest] = useState<ContestData | null>(null);
  const [currentUser, setCurrentUser] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAttemptModalOpen, setIsAttemptModalOpen] = useState(false);
  const [isEditAttemptModalOpen, setIsEditAttemptModalOpen] = useState(false);
  const [userAttempt, setUserAttempt] = useState<Attempt | null>(null);
  const [editingAttempt, setEditingAttempt] = useState<Attempt | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingAttempt, setDeletingAttempt] = useState<Attempt | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [userReports, setUserReports] = useState<Record<string, { report_type: string; status: string; created_at: string }>>({});
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { t, language, setLanguage } = useLanguage();
  const { data: currentUserData } = useCurrentUser();
  const user = currentUserData?.user ?? null;

  const handleAttemptSubmitted = async () => {
    // Refresh the contest data to get the new attempt
    try {
      setLoading(true);

      // Fetch contest and current user in parallel
      const [contestResult, userResult] = await Promise.all([
        getChallengeById(contestId),
        getCurrentUser()
      ]);

      if (!contestResult.success) {
        setError(contestResult.error || 'Failed to fetch contest');
        return;
      }

      // Set current user (null if not authenticated)
      if (userResult.user) {
        const userData: UserResponse = {
          id: userResult.user.id,
          email: userResult.user.email,
          name: userResult.user.name,
          role: (userResult.profile?.role as any) || 'USER',
          created_at: userResult.profile?.created_at || new Date().toISOString(),
          updated_at: userResult.profile?.updated_at || new Date().toISOString(),
        };
        setCurrentUser(userData);
      }

      // Transform the database data to match the expected format
      const challenge = contestResult.data as EnrichedChallenge;
      if (!challenge) return;

      const transformedContest: ContestData = {
        id: challenge.id,
        title: challenge.title,
        restaurant: challenge.restaurant,
        description: challenge.description,
        difficulty: typeof challenge.difficulty === 'string' ?
          (challenge.difficulty_scale || parseInt(challenge.difficulty) || 5) :
          challenge.difficulty,
        image: challenge.image,
        category: challenge.category || 'Food Challenge',
        tags: challenge.tags || [],
        location: {
          city: challenge.city,
          country: challenge.country,
          coordinates: challenge.latitude && challenge.longitude ? {
            lat: challenge.latitude,
            lng: challenge.longitude
          } : undefined
        },
        detailedRules: challenge.rules?.map((rule: { rule: string }) => rule.rule) || [],
        verified: challenge.verified || false,
        prize: challenge.prize,
        prizeImages: challenge.prize_images || [],
        timeLimit: challenge.time_limit,
        successRate: challenge.successRate || 0,
        totalAttempts: challenge._count?.attempts || 0,
        requirements: {
          minAge: challenge.requirements?.[0]?.min_age,
          waiver: challenge.requirements?.[0]?.waiver,
          reservationRequired: challenge.requirements?.[0]?.reservation_required,
          teamSize: challenge.requirements?.[0]?.team_size_min && challenge.requirements?.[0]?.team_size_max ? {
            min: challenge.requirements[0].team_size_min,
            max: challenge.requirements[0].team_size_max
          } : undefined
        },
        nutrition: challenge.nutrition?.[0] ? {
          estimatedCalories: challenge.nutrition[0].estimated_calories || 0,
          weight: challenge.nutrition[0].weight || '',
          allergens: challenge.nutrition[0].allergens || []
        } : undefined,
        contact: challenge.contact?.[0] ? {
          website: challenge.contact[0].website,
          phone: challenge.contact[0].phone
        } : undefined,
        partnershipStatus: challenge.partnership_status,
        verifiedByRestaurant: challenge.verified_by_restaurant,
        creator_id: challenge.creator_id,
        creator: challenge.creator,
        rules: challenge.rules || [],
        attempts: (challenge.attempts || []).filter((attempt: any) =>
          !attempt.moderation_status || attempt.moderation_status === 'active'
        ),
        report_count: challenge.report_count || 0
      };

      setContest(transformedContest);

      // Find user's latest attempt
      if (userResult.user && challenge && challenge.attempts) {
        const userAttempts = challenge.attempts.filter((attempt: Attempt) => attempt.user_id === userResult.user.id);
        if (userAttempts.length > 0) {
          // Sort by created_at and get the latest
          const latestAttempt = userAttempts.sort((a: Attempt, b: Attempt) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )[0];
          setUserAttempt(latestAttempt);
        }

        // Refresh user's report status for all attempts
        if (challenge.attempts.length > 0) {
          const attemptIds = challenge.attempts
            .filter((attempt: Attempt) => attempt.comment) // Only attempts with comments
            .map((attempt: Attempt) => attempt.id);

          if (attemptIds.length > 0) {
            const reportsResult = await getUserAttemptReports(attemptIds);
            if (reportsResult.success && reportsResult.data) {
              setUserReports(reportsResult.data);
            }
          }
        }
      }

    } catch (err) {
      console.error('Error refreshing data:', err);
      setError('Failed to refresh data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAttempt = async () => {
    if (!deletingAttempt) return;

    try {
      setIsDeleting(true);
      const result = await deleteAttempt(deletingAttempt.id);

      if (result.success) {
        toast.success(t('common.attemptDeletedSuccess'));
        setIsDeleteModalOpen(false);
        setDeletingAttempt(null);
        // Refresh the contest data
        await handleAttemptSubmitted();
      } else {
        toast.error(result.error || t('common.failedToDeleteAttempt'));
      }
    } catch (error) {
      console.error('Error deleting attempt:', error);
      toast.error(t('common.failedToDeleteAttempt'));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShareChallenge = async () => {
    const shareUrl = window.location.href;
    const shareText = t('common.shareChallengeText')
      .replace('{title}', contest?.title || '')
      .replace('{restaurant}', contest?.restaurant || '');

    // Check if Web Share API is supported
    if (navigator.share) {
      try {
        await navigator.share({
          title: contest?.title || t('common.shareChallengeTitle'),
          text: shareText,
          url: shareUrl,
        });
      } catch (error) {
        // User cancelled sharing or error occurred
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('Error sharing:', error);
          fallbackShare(shareUrl, shareText);
        }
        // Don't show any toast for user cancellation
      }
    } else {
      // Fallback to clipboard copy
      fallbackShare(shareUrl, shareText);
    }
  };

  const fallbackShare = async (url: string, text: string) => {
    try {
      await navigator.clipboard.writeText(`${text}\n\n${url}`);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      // Final fallback - show the URL in an alert
      alert(`${t('common.shareChallenge')}:\n\n${text}\n\n${url}`);
    }
  };

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);

        // Fetch contest and current user in parallel
        const [contestResult, userResult] = await Promise.all([
          getChallengeById(contestId),
          getCurrentUser()
        ]);

        if (!contestResult.success) {
          setError(contestResult.error || 'Failed to fetch contest');
          return;
        }

        // Set current user (null if not authenticated)
        if (userResult.user) {
          const userData: UserResponse = {
            id: userResult.user.id,
            email: userResult.user.email,
            name: userResult.user.name,
            role: (userResult.profile?.role as any) || 'USER',
            created_at: userResult.profile?.created_at || new Date().toISOString(),
            updated_at: userResult.profile?.updated_at || new Date().toISOString(),
          };
          setCurrentUser(userData);
        }

        // Transform the database data to match the expected format
        const challenge = contestResult.data as EnrichedChallenge;
        if (!challenge) return;

        const transformedContest: ContestData = {
          id: challenge.id,
          title: challenge.title,
          restaurant: challenge.restaurant,
          description: challenge.description,
          difficulty: typeof challenge.difficulty === 'string' ?
            (challenge.difficulty_scale || parseInt(challenge.difficulty) || 5) :
            challenge.difficulty,
          category: challenge.category,
          timeLimit: challenge.time_limit,
          prize: challenge.prize,
          successRate: challenge.successRate || 0,
          totalAttempts: challenge._count?.attempts || 0,
          averageRating: challenge.averageRating || 0,
          image: challenge.image,
          tags: challenge.tags || [],
          location: {
            city: challenge.city,
            country: challenge.country,
            coordinates: {
              lat: challenge.latitude,
              lng: challenge.longitude
            }
          },
          detailedRules: challenge.rules?.map((rule: { rule: string }) => rule.rule) || [],
          verified: challenge.verified || false,
          requirements: {
            minAge: challenge.requirements?.[0]?.min_age,
            waiver: challenge.requirements?.[0]?.waiver,
            reservationRequired: challenge.requirements?.[0]?.reservation_required,
            teamSize: challenge.requirements?.[0]?.team_size_min && challenge.requirements?.[0]?.team_size_max ? {
              min: challenge.requirements[0].team_size_min,
              max: challenge.requirements[0].team_size_max
            } : undefined
          },
          nutrition: challenge.nutrition?.[0] ? {
            estimatedCalories: challenge.nutrition[0].estimated_calories || 0,
            weight: challenge.nutrition[0].weight || '',
            allergens: challenge.nutrition[0].allergens || []
          } : undefined,
          contact: {
            website: challenge.contact?.[0]?.website,
            phone: challenge.contact?.[0]?.phone
          },
          creator_id: challenge.creator_id,
          attempts: (challenge.attempts || []).filter((attempt: any) =>
            !attempt.moderation_status || attempt.moderation_status === 'active'
          ),
          report_count: challenge.report_count || 0
        };

        setContest(transformedContest);

        // Find user's latest attempt if they have one
        if (userResult.user && transformedContest.attempts) {
          const userAttempts = transformedContest.attempts.filter(
            (attempt: Attempt) => attempt.user_id === userResult.user.id
          );
          // Sort by created_at descending and get the latest
          const latestAttempt = userAttempts.sort((a: Attempt, b: Attempt) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )[0];
          setUserAttempt(latestAttempt || null);
        }

        // Fetch user's report status for all attempts
        if (userResult.user && transformedContest.attempts && transformedContest.attempts.length > 0) {
          const attemptIds = transformedContest.attempts
            .filter((attempt: Attempt) => attempt.comment) // Only attempts with comments
            .map((attempt: Attempt) => attempt.id);

          if (attemptIds.length > 0) {
            const reportsResult = await getUserAttemptReports(attemptIds);
            if (reportsResult.success && reportsResult.data) {
              setUserReports(reportsResult.data);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to fetch contest data');
      } finally {
        setLoading(false);
      }
    }

    if (contestId) {
      fetchData();
    }
  }, [contestId]);

  if (loading) {
    return <PageLoading text={t('common.loadingChallenge')} />;
  }

  if (error || !contest) {
    return (
      <main className="relative min-h-screen overflow-hidden">
        <PageBackground />
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4 uppercase tracking-tight">{t('common.challengeNotFound')}</h1>
            <p className="text-gray-400 mb-8 uppercase tracking-tight">
              {error || t('common.challengeNotFoundDesc')}
            </p>
            <Link href="/contests">
              <Button variant="primary" size="lg">
                {t('common.browseAllChallenges')}
              </Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const categoryInfo = CHALLENGE_CATEGORIES[contest.category as keyof typeof CHALLENGE_CATEGORIES];

  return (
    <main className="relative min-h-screen overflow-hidden">
      <PageBackground />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* MENU Button - Top Right */}
        <div className="absolute top-4 right-4 lg:top-8 lg:right-8 z-50">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-orange-400 font-bold text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight hover:text-white transition-colors leading-none focus:outline-none font-barlow"
          >
            MENU
          </button>
        </div>

        {/* Hero Section with Image */}
        <div className="relative h-96">
          <Image
            src={contest.image}
            alt={contest.title}
            fill
            className="object-cover opacity-60"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

          {/* DUELICIOUS Title and Back Button */}
          <div className="absolute top-6 left-6 z-10">
            <Link href="/" className="block mb-2">
              <h1 className="text-4xl md:text-5xl font-bold text-white leading-none tracking-tight font-barlow">
                DUELICIOUS
              </h1>
            </Link>
            <Link
              href="/contests"
              className="flex items-center gap-2 text-gray-400 hover:text-orange-400 transition-colors uppercase tracking-tight"
            >
              <span className="text-xl">←</span>
              <span className="font-medium">{t('common.back')}</span>
            </Link>
          </div>


          {/* Verified Badge - Bottom Right (Only shown when verified) */}
          {contest.verified && (
            <div className="absolute bottom-6 right-6 z-10">
              <span className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-sm font-semibold bg-blue-900/20 text-blue-400 border border-blue-800 shadow-lg backdrop-blur-sm">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                {t('common.verified')}
              </span>
            </div>
          )}

          {/* Title and Badges */}
          <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-wrap gap-3 mb-4">
                <DifficultyBadge difficulty={contest.difficulty} className="px-4 py-2 text-sm font-semibold" />
                <span className="px-4 py-2 rounded-full text-sm font-semibold bg-white/20 backdrop-blur-sm border border-white/30">
                  {categoryInfo.icon} {contest.category}
                </span>
                <PartnershipBadge
                  status={contest.partnershipStatus}
                  verifiedByRestaurant={contest.verifiedByRestaurant}
                  className="backdrop-blur-sm"
                />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-2 break-words font-barlow">{contest.title}</h1>
              <p className="text-xl opacity-90 flex items-center gap-2 break-words">
                <span>📍</span>
                {contest.restaurant} • {contest.location.city}, {contest.location.country}
              </p>
            </div>
          </div>

          {/* Animated Menu - Below MENU button */}
          <AnimatePresence>
            {isMenuOpen && (
              <>
                {/* Overlay to close menu on click outside */}
                <div
                  onClick={() => setIsMenuOpen(false)}
                  className="fixed inset-0 z-10"
                />
                <div className="absolute top-20 lg:top-28 right-4 lg:right-8 z-40">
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
                      className="flex flex-col gap-y-2 items-end"
                    >
                      <motion.div
                        initial={{ opacity: 0, x: 15 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.4,
                          ease: [0.4, 0, 0.2, 1],
                          delay: 0.15
                        }}
                      >
                        <Link
                          href="/contests"
                          onClick={() => setIsMenuOpen(false)}
                          className="block text-gray-400 hover:text-orange-400 font-bold text-4xl md:text-5xl lg:text-6xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
                        >
                          {t('common.browseContests')}
                        </Link>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: 15 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.4,
                          ease: [0.4, 0, 0.2, 1],
                          delay: 0.175
                        }}
                      >
                        <Link
                          href="/map"
                          onClick={() => setIsMenuOpen(false)}
                          className="block text-gray-400 hover:text-orange-400 font-bold text-4xl md:text-5xl lg:text-6xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
                        >
                          {t('common.map')}
                        </Link>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: 15 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.4,
                          ease: [0.4, 0, 0.2, 1],
                          delay: 0.2
                        }}
                      >
                        <Link
                          href="/how-it-works"
                          onClick={() => setIsMenuOpen(false)}
                          className="block text-gray-400 hover:text-orange-400 font-bold text-4xl md:text-5xl lg:text-6xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
                        >
                          {t('common.howItWorks')}
                        </Link>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: 15 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.4,
                          ease: [0.4, 0, 0.2, 1],
                          delay: 0.25
                        }}
                      >
                        <Link
                          href="/tips"
                          onClick={() => setIsMenuOpen(false)}
                          className="block text-gray-400 hover:text-orange-400 font-bold text-4xl md:text-5xl lg:text-6xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
                        >
                          {t('common.tips')}
                        </Link>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: 15 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.4,
                          ease: [0.4, 0, 0.2, 1],
                          delay: 0.3
                        }}
                      >
                        <Link
                          href="/contact"
                          onClick={() => setIsMenuOpen(false)}
                          className="block text-gray-400 hover:text-orange-400 font-bold text-4xl md:text-5xl lg:text-6xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
                        >
                          {t('common.contact')}
                        </Link>
                      </motion.div>

                      {!user && (
                        <motion.div
                          initial={{ opacity: 0, x: 15 }}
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
                            className="block text-gray-400 hover:text-orange-400 font-bold text-4xl md:text-5xl lg:text-6xl leading-none tracking-tight transition-colors whitespace-nowrap font-barlow uppercase"
                          >
                            {t('common.signIn')}
                          </Link>
                        </motion.div>
                      )}
                    </motion.div>
                  </motion.div>
                </div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Main Content */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Main Content */}
              <div className="lg:col-span-2 space-y-8">
                {/* Quick Stats */}
                <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl p-6 border border-gray-800 hover:border-orange-400/30 transition-all duration-300">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-orange-400 mb-1 break-words overflow-wrap-anywhere">
                        {contest.successRate}%
                      </div>
                      <div className="text-sm text-gray-400 uppercase tracking-tight">{t('common.successRate')}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-400 mb-1 break-words overflow-wrap-anywhere">
                        {contest.totalAttempts.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-400 uppercase tracking-tight">{t('common.totalAttempts')}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-400 mb-1 break-words overflow-wrap-anywhere">
                        {contest.timeLimit || t('common.notAvailable')}
                      </div>
                      <div className="text-sm text-gray-400 uppercase tracking-tight">{t('common.timeLimit')}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-400 mb-1 break-words overflow-wrap-anywhere">
                        ⭐ {contest.averageRating}
                      </div>
                      <div className="text-sm text-gray-400 uppercase tracking-tight">{t('common.rating')}</div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-800 hover:border-orange-400/30 transition-all duration-300">
                  <h2 className="text-2xl font-bold text-white mb-4 uppercase tracking-tight font-barlow">{t('common.aboutThisChallenge')}</h2>
                  <p className="text-gray-400 text-lg leading-relaxed break-words overflow-wrap-anywhere">{contest.description}</p>
                </div>

                {/* Rules */}
                <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-800 hover:border-orange-400/30 transition-all duration-300">
                  <h2 className="text-2xl font-bold text-white mb-6 uppercase tracking-tight font-barlow">{t('common.officialRules')}</h2>
                  <ul className="space-y-4">
                    {contest.detailedRules.map((rule, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-900/20 text-orange-400 border border-orange-800 flex items-center justify-center text-sm font-semibold">
                          {index + 1}
                        </span>
                        <span className="text-gray-400 pt-0.5 break-words overflow-wrap-anywhere">{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Nutrition Info */}
                {contest.nutrition && (
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-800 hover:border-orange-400/30 transition-all duration-300">
                    <h2 className="text-2xl font-bold text-white mb-6 uppercase tracking-tight font-barlow">{t('common.nutritionInformation')}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-orange-900/20 rounded-xl p-4 border border-orange-800/30">
                        <div className="text-sm text-gray-400 mb-1 uppercase tracking-tight">{t('common.calories')}</div>
                        <div className="text-2xl font-bold text-orange-400">
                          {contest.nutrition.estimatedCalories.toLocaleString()}
                        </div>
                      </div>
                      <div className="bg-blue-900/20 rounded-xl p-4 border border-blue-800/30">
                        <div className="text-sm text-gray-400 mb-1 uppercase tracking-tight">{t('common.weight')}</div>
                        <div className="text-2xl font-bold text-blue-400">
                          {contest.nutrition.weight}
                        </div>
                      </div>
                      <div className="bg-red-900/20 rounded-xl p-4 border border-red-800/30">
                        <div className="text-sm text-gray-400 mb-1 uppercase tracking-tight">{t('common.allergens')}</div>
                        <div className="text-sm font-medium text-red-400 mt-2 break-words overflow-wrap-anywhere">
                          {contest.nutrition.allergens.join(', ')}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* All Attempts Section */}
                {contest.attempts && contest.attempts.length > 0 && (
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-800 hover:border-orange-400/30 transition-all duration-300">
                    <h2 className="text-2xl font-bold text-white mb-6 uppercase tracking-tight font-barlow">
                      {t('common.allAttempts')} ({contest.totalAttempts})
                    </h2>
                    <div className="space-y-4">
                      {contest.attempts.map((attempt: Attempt, index: number) => {
                        const isCurrentUser = currentUser && attempt.user_id === currentUser.id;
                        return (
                          <div key={index} className={`border rounded-xl p-4 hover:bg-black/60 transition-colors ${isCurrentUser ? 'border-blue-800/50 bg-blue-900/20' : 'border-gray-800'
                            } ${editingAttempt?.id === attempt.id ? 'ring-2 ring-blue-400 bg-blue-900/30' : ''}`}>
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${isCurrentUser
                                  ? 'bg-gradient-to-br from-blue-400 to-blue-600'
                                  : 'bg-gradient-to-br from-orange-400 to-orange-600'
                                  }`}>
                                  {attempt.user?.name?.charAt(0) || 'U'}
                                </div>
                                <div>
                                  <div className="font-semibold text-white flex items-center gap-2 break-words overflow-wrap-anywhere">
                                    {attempt.user?.name || t('common.anonymous')}
                                    {isCurrentUser && (
                                      <span className="text-xs bg-blue-900/20 text-blue-400 border border-blue-800 px-2 py-1 rounded-full flex-shrink-0 uppercase tracking-tight">
                                        {t('common.you')}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-sm text-gray-400">
                                    {new Date(attempt.created_at).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {/* Report button or status - only show if not current user's attempt and user is authenticated */}
                                {currentUser && !isCurrentUser && attempt.comment && (
                                  <>
                                    {userReports[attempt.id] ? (
                                      <div
                                        className="flex items-center gap-1 text-xs text-gray-400 px-2 py-1 bg-gray-800 border border-gray-700 rounded-full"
                                        title={`${t('common.reportedTooltip')
                                          .replace('{type}', t(`common.reportTypes.${userReports[attempt.id].report_type}`))
                                          .replace('{status}', t(`common.reportStatus.${userReports[attempt.id].status}`) || userReports[attempt.id].status)}`}
                                      >
                                        <svg className="w-3 h-3 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="font-medium">{t('common.reported')}</span>
                                      </div>
                                    ) : (
                                      <ReportButton
                                        attemptId={attempt.id}
                                        contentType="attempt"
                                        variant="ghost"
                                        size="sm"
                                        iconOnly={true}
                                        className="text-gray-400 hover:text-red-400 h-8 w-8"
                                      />
                                    )}
                                  </>
                                )}
                                <div className={`px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-sm ${attempt.success
                                  ? 'bg-green-900/20 text-green-400 border-2 border-green-800'
                                  : 'bg-red-900/20 text-red-400 border-2 border-red-800'
                                  }`}>
                                  {attempt.success ? (
                                    <>
                                      <div className="flex items-center justify-center w-5 h-5 bg-green-500 rounded-full">
                                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                      </div>
                                      <span>{t('common.attemptStatus.success')}</span>
                                    </>
                                  ) : (
                                    <>
                                      <div className="flex items-center justify-center w-5 h-5 bg-red-500 rounded-full">
                                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                      </div>
                                      <span>{t('common.attemptStatus.failed')}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            {attempt.comment && (
                              <p className="text-gray-400 mb-2 break-words overflow-wrap-anywhere">{attempt.comment}</p>
                            )}
                            <div className="flex items-center justify-between text-sm">
                              {attempt.rating !== undefined && (
                                <div className="flex items-center gap-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <svg
                                      key={star}
                                      className={`w-4 h-4 ${star <= attempt.rating! ? 'text-yellow-400' : 'text-gray-600'
                                        }`}
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                  ))}
                                  <span className="ml-1 text-gray-400 font-medium">{attempt.rating}/5</span>
                                </div>
                              )}
                              {attempt.personal_difficulty && (
                                <div className="flex items-center gap-1 text-gray-400">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                  </svg>
                                  <DifficultyBadge difficulty={attempt.personal_difficulty} className="text-xs" />
                                </div>
                              )}
                            </div>
                            {attempt.completion_time && (
                              <div className="text-sm text-gray-400 mt-2 flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="font-medium">{t('common.completionTime')} {attempt.completion_time}</span>
                              </div>
                            )}

                            {/* Display photos if available */}
                            {attempt.photo_urls && attempt.photo_urls.length > 0 && (
                              <div className="mt-3">
                                <div className="text-sm text-gray-400 mb-2 flex items-center gap-1">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                  <span className="font-medium uppercase tracking-tight">{t('common.photos')} ({attempt.photo_urls.length})</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                  {attempt.photo_urls.map((photoUrl: string, photoIndex: number) => (
                                    <img
                                      key={photoIndex}
                                      src={photoUrl}
                                      alt={`Attempt photo ${photoIndex + 1}`}
                                      className="w-full h-20 object-cover rounded-lg border border-gray-700 hover:opacity-80 transition-opacity cursor-pointer"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setLightboxImage(photoUrl);
                                      }}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Display video if available */}
                            {attempt.video_url && (
                              <div className="mt-3">
                                <div className="text-sm text-gray-400 mb-2 flex items-center gap-1">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                  </svg>
                                  <span className="font-medium uppercase tracking-tight">{t('common.video')}</span>
                                </div>
                                <a
                                  href={attempt.video_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 text-orange-400 hover:text-orange-500 text-sm font-medium transition-colors"
                                >
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                                  </svg>
                                  {t('common.watchVideo')}
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                  </svg>
                                </a>
                              </div>
                            )}

                            {/* Edit button for current user's attempts */}
                            {isCurrentUser && (
                              <div className="mt-3 flex justify-end gap-2">
                                <button
                                  onClick={() => {
                                    setEditingAttempt(attempt);
                                    setIsEditAttemptModalOpen(true);
                                  }}
                                  className="flex items-center gap-1 bg-blue-900/20 hover:bg-blue-900/30 text-blue-400 hover:text-blue-300 border border-blue-800 text-sm font-medium transition-colors rounded-lg px-3 py-2"
                                >
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                  {t('common.edit')}
                                </button>
                                <button
                                  onClick={() => {
                                    setDeletingAttempt(attempt);
                                    setIsDeleteModalOpen(true);
                                  }}
                                  className="flex items-center gap-1 bg-red-900/20 hover:bg-red-900/30 text-red-400 hover:text-red-300 border border-red-800 text-sm font-medium transition-colors rounded-lg px-3 py-2"
                                >
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                  {t('common.delete')}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Map */}
                {contest.location.coordinates && (
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden border border-gray-800 hover:border-orange-400/30 transition-all duration-300">
                    <div className="p-6">
                      <h2 className="text-2xl font-bold text-white mb-2 uppercase tracking-tight font-barlow">{t('common.location')}</h2>
                      <p className="text-gray-400 mb-4">
                        {contest.restaurant} • {contest.location.city}, {contest.location.country}
                      </p>
                    </div>
                    <div className="h-96">
                      <MapWrapper
                        contests={[{
                          id: contest.id,
                          title: contest.title,
                          restaurant: contest.restaurant,
                          description: contest.description,
                          city: contest.location.city,
                          country: contest.location.country,
                          latitude: contest.location.coordinates?.lat || 0,
                          longitude: contest.location.coordinates?.lng || 0,
                          difficulty: contest.difficulty,
                          category: contest.category,
                          time_limit: contest.timeLimit,
                          prize: contest.prize,
                          image: contest.image,
                          tags: contest.tags,
                          successRate: contest.successRate,
                          totalAttempts: contest.totalAttempts,
                          averageRating: contest.averageRating,
                          verified: contest.verified,
                          featured: false,
                          active: true,
                          created_at: new Date().toISOString(),
                          updated_at: new Date().toISOString(),
                          creator_id: contest.creator_id
                        }]}
                        selectedContestId={contest.id}
                        onContestSelect={() => { }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Sidebar */}
              <div className="lg:col-span-1 space-y-6">
                {/* Prize Card */}
                <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl p-6 border border-gray-800 hover:border-orange-400/30 transition-all duration-300 sticky top-20">
                  <h3 className="text-lg font-semibold mb-2 text-white uppercase tracking-tight">{t('common.prize')}</h3>
                  <p className="text-2xl font-bold mb-4 break-all overflow-wrap-anywhere text-orange-400">{contest.prize}</p>

                  {/* Prize Images */}
                  {contest.prizeImages && contest.prizeImages.length > 0 && (
                    <div className="space-y-3">
                      <div className="text-sm font-medium text-gray-400 uppercase tracking-tight">{t('common.prizeImages')}</div>
                      <div className="grid grid-cols-1 gap-2">
                        {contest.prizeImages.map((imageUrl, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={imageUrl}
                              alt={`Prize image ${index + 1}`}
                              className="w-full h-32 object-cover rounded-lg border border-gray-700 hover:opacity-90 transition-opacity cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation();
                                setLightboxImage(imageUrl);
                              }}
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg flex items-center justify-center pointer-events-none">
                              <svg className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                              </svg>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Always show attempt button */}
                <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl p-6 border border-gray-800 hover:border-orange-400/30 transition-all duration-300">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full bg-orange-400 text-white hover:bg-orange-500 font-semibold"
                    onClick={() => setIsAttemptModalOpen(true)}
                  >
                    {userAttempt ? t('common.tryAgain') : t('common.attemptThisChallenge')}
                  </Button>

                  {/* Show attendance count */}
                  <div className="mt-3 text-center">
                    <div className="text-sm text-gray-400">
                      <span className="font-semibold text-orange-400">{contest.totalAttempts}</span> {t('common.totalAttempts').toLowerCase()}
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl p-6 border border-gray-800 hover:border-orange-400/30 transition-all duration-300">
                  <div className="space-y-2">
                    {/* Only show edit button to contest owner */}
                    {currentUser && contest && currentUser.id === contest.creator_id && (
                      <Link href={`/contests/${contestId}/edit`}>
                        <button className="w-full flex items-center justify-center gap-2 bg-orange-400 hover:bg-orange-500 text-white font-medium transition-colors rounded-lg py-2 px-3 uppercase tracking-tight">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          {t('common.editContest')}
                        </button>
                      </Link>
                    )}
                    <button
                      onClick={handleShareChallenge}
                      className="w-full flex items-center justify-center gap-2 bg-blue-900/20 hover:bg-blue-900/30 text-blue-400 hover:text-blue-300 border border-blue-800 font-medium transition-colors rounded-lg py-2 px-3 uppercase tracking-tight"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                      </svg>
                      {t('common.shareChallenge')}
                    </button>

                    {/* Report Button - Always show for testing */}
                    <ReportButton
                      challengeId={contestId}
                      contentType="challenge"
                      className="w-full justify-center bg-red-900/20 hover:bg-red-900/30 text-red-400 hover:text-red-300 border border-red-800"
                      variant="primary"
                    />
                  </div>
                </div>

                {/* Contact Info */}
                {contest.contact && (contest.contact.website || contest.contact.phone) && (
                  <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl p-6 border border-gray-800 hover:border-orange-400/30 transition-all duration-300">
                    <h3 className="text-lg font-bold text-white mb-4 uppercase tracking-tight">{t('common.contact')}</h3>
                    <div className="space-y-3">
                      {contest.contact.website && (
                        <a
                          href={contest.contact.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 text-orange-400 hover:text-orange-500 transition-colors break-all overflow-wrap-anywhere"
                        >
                          <span className="text-xl flex-shrink-0">🌐</span>
                          <span className="font-medium break-all overflow-wrap-anywhere uppercase tracking-tight">{t('common.visitWebsite')}</span>
                        </a>
                      )}
                      {contest.contact.phone && (
                        <a
                          href={`tel:${contest.contact.phone}`}
                          className="flex items-center gap-3 text-orange-400 hover:text-orange-500 transition-colors break-words overflow-wrap-anywhere"
                        >
                          <span className="text-xl flex-shrink-0">📞</span>
                          <span className="font-medium">{contest.contact.phone}</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Attempt Submission Modal */}
      <AttemptSubmissionModal
        isOpen={isAttemptModalOpen}
        onClose={() => setIsAttemptModalOpen(false)}
        contestId={contestId}
        contestTitle={contest?.title || ''}
        onAttemptSubmitted={handleAttemptSubmitted}
      />

      {/* Edit Attempt Modal */}
      <EditAttemptModal
        isOpen={isEditAttemptModalOpen}
        onClose={() => {
          setIsEditAttemptModalOpen(false);
          setEditingAttempt(null);
        }}
        attemptId={editingAttempt?.id || ''}
        attemptData={editingAttempt}
        onAttemptUpdated={handleAttemptSubmitted}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingAttempt(null);
        }}
        onConfirm={handleDeleteAttempt}
        title={t('common.deleteAttempt')}
        message={t('common.deleteAttemptConfirm')}
        confirmText={t('common.delete')}
        cancelText={t('common.cancel')}
        confirmVariant="danger"
        isLoading={isDeleting}
      />

      {/* Image Lightbox */}
      <ImageLightbox
        isOpen={!!lightboxImage}
        imageUrl={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </main>
  );
}
