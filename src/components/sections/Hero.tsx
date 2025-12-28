'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Button from '../ui/Button';
import MapWrapper from '@/components/map/MapWrapper';
import { useChallenges } from '@/hooks/useContests';
import { DIFFICULTY_SCALE } from '@/types/challenge';
import { ChallengeResponse } from '@/types/database';
import { DifficultyBadge } from '@/components/ui/DifficultyScale';
import { useLanguage } from '@/contexts/LanguageContext';

interface FloatingIconProps {
  icon: string;
  position: { top: string; left: string };
  delay: number;
  size: 'sm' | 'md' | 'lg';
}

const FloatingIcon = ({ icon, position, delay, size }: FloatingIconProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-20 h-20',
    lg: 'w-24 h-24'
  };

  return (
    <div
      className={`absolute ${sizeClasses[size]} transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      style={{
        top: position.top,
        left: position.left,
        animation: `float 6s ease-in-out infinite ${delay}ms`
      }}
    >
      <div className="w-full h-full flex items-center justify-center transform rotate-12 floating-icon opacity-70 hover:opacity-90">
        <span className="text-3xl md:text-4xl lg:text-5xl drop-shadow-lg">{icon}</span>
      </div>
    </div>
  );
};

const foodIcons = [
  // ORGANIC WAVE-LIKE DISTRIBUTION - Natural flowing pattern

  // TOP WAVE (Sparse at edges, dense in center) - Starting higher
  { icon: '🥗', position: { top: '3%', left: '8%' }, delay: 0, size: 'sm' as const },
  { icon: '🍕', position: { top: '7%', left: '18%' }, delay: 300, size: 'md' as const },
  { icon: '🍜', position: { top: '4%', left: '28%' }, delay: 600, size: 'sm' as const },
  { icon: '🌮', position: { top: '6%', left: '38%' }, delay: 900, size: 'lg' as const },
  { icon: '🍰', position: { top: '5%', left: '48%' }, delay: 1200, size: 'md' as const },
  { icon: '🥘', position: { top: '8%', left: '58%' }, delay: 1500, size: 'sm' as const },
  { icon: '🍔', position: { top: '3%', left: '68%' }, delay: 1800, size: 'md' as const },
  { icon: '🍲', position: { top: '7%', left: '78%' }, delay: 2100, size: 'lg' as const },
  { icon: '🍛', position: { top: '4%', left: '88%' }, delay: 2400, size: 'sm' as const },

  // UPPER FLOW (Curved pattern) - Starting higher
  { icon: '🧀', position: { top: '17%', left: '5%' }, delay: 2700, size: 'md' as const },
  { icon: '🍝', position: { top: '20%', left: '15%' }, delay: 3000, size: 'sm' as const },
  { icon: '🍣', position: { top: '15%', left: '25%' }, delay: 3300, size: 'md' as const },
  { icon: '🍳', position: { top: '19%', left: '35%' }, delay: 3600, size: 'lg' as const },
  { icon: '🥖', position: { top: '16%', left: '45%' }, delay: 3900, size: 'sm' as const },
  { icon: '🥨', position: { top: '21%', left: '55%' }, delay: 4200, size: 'md' as const },
  { icon: '🍙', position: { top: '14%', left: '65%' }, delay: 4500, size: 'lg' as const },
  { icon: '🍚', position: { top: '18%', left: '75%' }, delay: 4800, size: 'sm' as const },
  { icon: '🍘', position: { top: '22%', left: '85%' }, delay: 5100, size: 'md' as const },
  { icon: '🍥', position: { top: '13%', left: '95%' }, delay: 5400, size: 'sm' as const },

  // CENTER SWIRL (Dense cluster in middle)
  { icon: '🍟', position: { top: '35%', left: '12%' }, delay: 5700, size: 'md' as const },
  { icon: '🍤', position: { top: '38%', left: '22%' }, delay: 6000, size: 'lg' as const },
  { icon: '🌭', position: { top: '32%', left: '32%' }, delay: 6300, size: 'sm' as const },
  { icon: '🥙', position: { top: '36%', left: '42%' }, delay: 6600, size: 'md' as const },
  { icon: '🍩', position: { top: '40%', left: '52%' }, delay: 6900, size: 'lg' as const },
  { icon: '🧇', position: { top: '33%', left: '62%' }, delay: 7200, size: 'sm' as const },
  { icon: '🍪', position: { top: '37%', left: '72%' }, delay: 7500, size: 'md' as const },
  { icon: '🥯', position: { top: '41%', left: '82%' }, delay: 7800, size: 'lg' as const },
  { icon: '🥟', position: { top: '34%', left: '92%' }, delay: 8100, size: 'sm' as const },

  // MIDDLE FLOW (Alternating pattern)
  { icon: '🥞', position: { top: '48%', left: '8%' }, delay: 8400, size: 'lg' as const },
  { icon: '🥓', position: { top: '45%', left: '18%' }, delay: 8700, size: 'sm' as const },
  { icon: '🍫', position: { top: '50%', left: '28%' }, delay: 9000, size: 'md' as const },
  { icon: '🥚', position: { top: '47%', left: '38%' }, delay: 9300, size: 'lg' as const },
  { icon: '🥬', position: { top: '52%', left: '48%' }, delay: 9600, size: 'sm' as const },
  { icon: '🌰', position: { top: '46%', left: '58%' }, delay: 9900, size: 'md' as const },
  { icon: '🥡', position: { top: '51%', left: '68%' }, delay: 10200, size: 'lg' as const },
  { icon: '🦀', position: { top: '44%', left: '78%' }, delay: 10500, size: 'sm' as const },
  { icon: '🦞', position: { top: '49%', left: '88%' }, delay: 10800, size: 'md' as const },

  // LOWER WAVE (Sparse to dense)
  { icon: '🦐', position: { top: '58%', left: '15%' }, delay: 11100, size: 'lg' as const },
  { icon: '🦑', position: { top: '62%', left: '25%' }, delay: 11400, size: 'sm' as const },
  { icon: '🦪', position: { top: '55%', left: '35%' }, delay: 11700, size: 'md' as const },
  { icon: '🍄', position: { top: '60%', left: '45%' }, delay: 12000, size: 'lg' as const },
  { icon: '🥛', position: { top: '57%', left: '55%' }, delay: 12300, size: 'sm' as const },
  { icon: '🥭', position: { top: '61%', left: '65%' }, delay: 12600, size: 'md' as const },
  { icon: '🥒', position: { top: '54%', left: '75%' }, delay: 12900, size: 'lg' as const },
  { icon: '🥕', position: { top: '59%', left: '85%' }, delay: 13200, size: 'sm' as const },

  // BOTTOM FLOW (Dense at edges)
  { icon: '🥜', position: { top: '68%', left: '5%' }, delay: 13500, size: 'md' as const },
  { icon: '🍭', position: { top: '72%', left: '15%' }, delay: 13800, size: 'lg' as const },
  { icon: '🍼', position: { top: '65%', left: '25%' }, delay: 14100, size: 'sm' as const },
  { icon: '🥘', position: { top: '70%', left: '35%' }, delay: 14400, size: 'md' as const },
  { icon: '🌮', position: { top: '74%', left: '45%' }, delay: 14700, size: 'lg' as const },
  { icon: '🌯', position: { top: '67%', left: '55%' }, delay: 15000, size: 'sm' as const },
  { icon: '🥙', position: { top: '71%', left: '65%' }, delay: 15300, size: 'md' as const },
  { icon: '🧆', position: { top: '75%', left: '75%' }, delay: 15600, size: 'lg' as const },
  { icon: '🍳', position: { top: '66%', left: '85%' }, delay: 15900, size: 'sm' as const },
  { icon: '🧈', position: { top: '73%', left: '95%' }, delay: 16200, size: 'md' as const },

  // BOTTOM EDGE (Final wave)
  { icon: '🥞', position: { top: '82%', left: '8%' }, delay: 16500, size: 'lg' as const },
  { icon: '🧇', position: { top: '85%', left: '18%' }, delay: 16800, size: 'sm' as const },
  { icon: '🥯', position: { top: '80%', left: '28%' }, delay: 17100, size: 'md' as const },
  { icon: '🧀', position: { top: '84%', left: '38%' }, delay: 17400, size: 'lg' as const },
  { icon: '🥓', position: { top: '87%', left: '48%' }, delay: 17700, size: 'sm' as const },
  { icon: '🥩', position: { top: '81%', left: '58%' }, delay: 18000, size: 'md' as const },
  { icon: '🍗', position: { top: '86%', left: '68%' }, delay: 18300, size: 'lg' as const },
  { icon: '🍖', position: { top: '83%', left: '78%' }, delay: 18600, size: 'sm' as const },
  { icon: '🦴', position: { top: '88%', left: '88%' }, delay: 18900, size: 'md' as const },
  { icon: '🌭', position: { top: '79%', left: '98%' }, delay: 19200, size: 'lg' as const }
];

const ChallengeCard = ({ challenge }: { challenge: ChallengeResponse }) => {
  const { t } = useLanguage();
  const difficulty = typeof challenge.difficulty === 'string' ?
    (challenge.difficulty_scale || parseInt(challenge.difficulty) || 5) :
    challenge.difficulty;

  return (
    <Link href={`/contests/${challenge.id}`} className="group block h-full">
      <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100 h-full flex flex-col">
        <div className="relative h-48 overflow-hidden">
          <Image
            src={challenge.image}
            alt={challenge.title}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-300"
          />
          {/* Only show verified badge when verified */}
          {challenge.verified && (
            <div className="absolute top-3 left-3 z-10">
              <span className="inline-flex items-center gap-0.5 px-2 py-1 bg-blue-600 text-white rounded-full text-xs font-semibold shadow-lg">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                {t('common.verified')}
              </span>
            </div>
          )}
          <div className="absolute top-3 right-3 flex gap-2">
            <DifficultyBadge difficulty={difficulty} className="text-xs" />
          </div>
        </div>
        <div className="p-5 flex flex-col flex-grow overflow-hidden">
          <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2 group-hover:text-orange-600 transition-colors break-words">
            {challenge.title}
          </h3>
          <p className="text-sm text-gray-600 mb-3 flex items-center gap-1 truncate">
            <span>📍</span>
            <span className="truncate">{challenge.city}, {challenge.country}</span>
          </p>
          <p className="text-sm text-gray-700 mb-4 line-clamp-3 flex-grow break-words">
            {challenge.description}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-500 mt-auto gap-2">
            <span className="flex items-center gap-1 truncate">
              <span>⏱️</span>
              <span className="truncate">{challenge.time_limit || t('common.noLimit')}</span>
            </span>
            <span className="flex items-center gap-1 whitespace-nowrap">
              <span>🎯</span> {challenge.successRate}% {t('common.successRate')}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default function Hero() {
  const { t } = useLanguage();
  // Fetch challenges from database
  const { data: challenges = [], isLoading, error } = useChallenges();

  // Get 3 most recent challenges
  const latestChallenges = challenges
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 3);

  // Calculate statistics from real data
  const totalAttempts = challenges.reduce((sum, c) => sum + (c._count?.attempts || 0), 0);
  const activeUsers = Math.floor(totalAttempts * 0.15); // Estimate active users as 15% of total attempts
  const activeChallenges = challenges.length;
  const totalCountries = new Set(challenges.map(c => c.country)).size;

  // Show loading state
  if (isLoading) {
    return (
      <section className="relative min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 overflow-hidden">
        <div className="relative z-10 py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
              <p className="text-gray-600">{t('common.loading')}</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Show error state
  if (error) {
    return (
      <section className="relative min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 overflow-hidden">
        <div className="relative z-10 py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center">
              <p className="text-red-600 mb-4">{t('common.errorLoading')}</p>
              <p className="text-gray-600">{t('common.tryAgainLater')}</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 overflow-hidden">
      {/* Floating Food Icons */}
      {foodIcons.map((food, index) => (
        <FloatingIcon
          key={index}
          icon={food.icon}
          position={food.position}
          delay={food.delay}
          size={food.size}
        />
      ))}

      {/* Main Content */}
      <div className="relative z-10 py-20 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Hero Header */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight text-gray-900">
              {t('hero.title')}
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              {t('hero.subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/contests">
                <Button
                  variant="primary"
                  size="lg"
                  className="px-8 py-4 text-lg font-semibold"
                >
                  {t('hero.exploreChallenges')}
                </Button>
              </Link>
              <Link href="/add-contest">
                <Button
                  variant="secondary"
                  size="lg"
                  className="px-8 py-4 text-lg font-semibold"
                >
                  {t('common.addYourChallenge')}
                </Button>
              </Link>
            </div>
          </div>

          {/* Statistics Bar */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-16 border border-gray-100">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-6">
              <div className="text-center group hover:scale-105 transition-transform duration-300">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl mb-4 shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </div>
                <div className="text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">{activeChallenges}</div>
                <div className="text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('hero.activeChallenges')}</div>
              </div>
              <div className="text-center group hover:scale-105 transition-transform duration-300">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl mb-4 shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">{totalCountries}</div>
                <div className="text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('hero.countries')}</div>
              </div>
              <div className="text-center group hover:scale-105 transition-transform duration-300">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl mb-4 shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">{totalAttempts.toLocaleString()}</div>
                <div className="text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('hero.totalAttempts')}</div>
              </div>
              <div className="text-center group hover:scale-105 transition-transform duration-300">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl mb-4 shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">{activeUsers.toLocaleString()}</div>
                <div className="text-xs font-semibold text-gray-600 uppercase tracking-wider">{t('hero.activeUsers')}</div>
              </div>
            </div>
          </div>

          {/* Latest Challenges */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">{t('hero.latestChallenges')}</h2>
                <p className="text-gray-600">{t('hero.latestDesc')}</p>
              </div>
              <Link href="/contests" className="text-orange-600 hover:text-orange-700 font-semibold flex items-center gap-2">
                {t('hero.viewAll')} →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch overflow-visible">
              {latestChallenges.map((challenge) => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))}
            </div>
          </div>

          {/* Map Preview */}
          <div className="mb-16">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{t('hero.exploreMap')}</h2>
              <p className="text-gray-600">{t('hero.mapDesc')}</p>
            </div>
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100" style={{ height: '500px' }}>
              <MapWrapper
                contests={challenges}
                onContestSelect={(contest) => {
                  // Navigate to contests page with selected contest
                  if (typeof window !== 'undefined') {
                    window.location.href = '/contests';
                  }
                }}
              />
            </div>
            <div className="text-center mt-6">
              <Link href="/contests">
                <Button variant="secondary" size="md" className="px-6 py-3">
                  {t('common.openFullMap')}
                </Button>
              </Link>
            </div>
          </div>

          {/* Challenge of the Week */}
          <div className="mb-16">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-2 rounded-full font-semibold mb-4">
                <span className="text-xl">🔥</span>
                {t('common.challengeOfWeek')}
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{t('hero.featuredChallenge')}</h2>
              <p className="text-gray-600">{t('hero.featuredDesc')}</p>
            </div>

            <div className="bg-gradient-to-br from-white to-orange-50 rounded-3xl shadow-2xl overflow-hidden border border-orange-200">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                {/* Image Side */}
                <div className="relative h-80 lg:h-auto">
                  <Image
                    src={latestChallenges[0]?.image || '/placeholder.jpg'}
                    alt={latestChallenges[0]?.title || 'Challenge'}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-4 right-4">
                    <DifficultyBadge difficulty={latestChallenges[0]?.difficulty_scale || 5} className="px-4 py-2 text-sm font-bold shadow-lg" />
                  </div>
                </div>

                {/* Content Side */}
                <div className="p-8 lg:p-12 flex flex-col justify-center">
                  <h3 className="text-4xl font-bold text-gray-900 mb-4">
                    {latestChallenges[0]?.title || 'Featured Challenge'}
                  </h3>
                  <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                    {latestChallenges[0]?.description || 'An amazing food challenge awaits you!'}
                  </p>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-orange-100">
                      <div className="text-sm text-gray-600 mb-1">{t('contest.location')}</div>
                      <div className="font-semibold text-gray-900 flex items-center gap-1">
                        <span>📍</span>
                        {latestChallenges[0]?.city}, {latestChallenges[0]?.country}
                      </div>
                    </div>
                    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-orange-100">
                      <div className="text-sm text-gray-600 mb-1">{t('contest.successRate')}</div>
                      <div className="font-semibold text-green-600 text-xl">
                        {latestChallenges[0]?.successRate || 0}%
                      </div>
                    </div>
                    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-orange-100">
                      <div className="text-sm text-gray-600 mb-1">{t('contest.prize')}</div>
                      <div className="font-semibold text-orange-600 mb-2 truncate" title={latestChallenges[0]?.prize || t('contest.amazingPrize')}>
                        {latestChallenges[0]?.prize || t('contest.amazingPrize')}
                      </div>
                      {/* Prize Images */}
                      {latestChallenges[0]?.prize_images && latestChallenges[0].prize_images.length > 0 && (
                        <div className="flex gap-1">
                          {latestChallenges[0].prize_images.slice(0, 3).map((imageUrl: string, index: number) => (
                            <img
                              key={index}
                              src={imageUrl}
                              alt={`Prize ${index + 1}`}
                              className="w-8 h-8 object-cover rounded border border-orange-200 hover:opacity-80 transition-opacity cursor-pointer"
                              onClick={() => window.open(imageUrl, '_blank')}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-orange-100">
                      <div className="text-sm text-gray-600 mb-1">{t('hero.totalAttempts')}</div>
                      <div className="font-semibold text-blue-600 text-xl">
                        {latestChallenges[0]?._count?.attempts?.toLocaleString() || 0}
                      </div>
                    </div>
                  </div>

                  {/* CTA Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Link href={`/contests/${latestChallenges[0]?.id}`} className="flex-1">
                      <Button variant="primary" size="lg" className="w-full">
                        {t('contest.viewDetails')}
                      </Button>
                    </Link>
                    <Link href="/contests" className="flex-1">
                      <Button variant="secondary" size="lg" className="w-full">
                        {t('common.browseMore')}
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Background Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-orange-100 rounded-full opacity-20 blur-xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-yellow-100 rounded-full opacity-20 blur-xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-red-100 rounded-full opacity-15 blur-xl"></div>
      </div>
    </section>
  );
}
