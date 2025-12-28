'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChallengeResponse } from '@/types/database';
import { useLanguage } from '@/contexts/LanguageContext';

interface DarkChallengeCardProps {
  challenge: ChallengeResponse;
  featured?: boolean;
}

export default function DarkChallengeCard({ challenge, featured = false }: DarkChallengeCardProps) {
  const { t } = useLanguage();
  const [imageError, setImageError] = useState(false);

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 3) return 'text-green-400 border-green-400/30 bg-green-400/10';
    if (difficulty <= 5) return 'text-blue-400 border-blue-400/30 bg-blue-400/10';
    if (difficulty <= 7) return 'text-orange-400 border-orange-400/30 bg-orange-400/10';
    if (difficulty <= 9) return 'text-red-400 border-red-400/30 bg-red-400/10';
    return 'text-purple-400 border-purple-400/30 bg-purple-400/10';
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 3) return 'Easy';
    if (difficulty <= 5) return 'Medium';
    if (difficulty <= 7) return 'Hard';
    if (difficulty <= 9) return 'Expert';
    return 'Legendary';
  };

  const categoryIcons: Record<string, string> = {
    'Quantity': '🍔',
    'Spicy': '🌶️',
    'Speed': '⚡',
    'Unique': '🎯',
    'Team': '👥',
    'Sweet': '🍰',
  };

  const difficulty = challenge.difficulty_scale || challenge.difficulty || 5;
  const successRate = challenge.successRate || 0;
  const totalAttempts = challenge._count?.attempts || challenge.totalAttempts || 0;

  return (
    <Link href={`/contests/${challenge.id}`} className="group block h-full min-w-0">
      <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-800 hover:border-orange-400/30 hover:shadow-3xl transition-all duration-300 overflow-hidden h-full flex flex-col w-full">
        {featured && (
          <div className="bg-gradient-to-r from-orange-400/20 to-red-400/20 border-b border-orange-400/30 text-orange-400 text-xs font-bold text-center py-2 uppercase tracking-tight">
            ⭐ {t('contest.featuredChallenge')}
          </div>
        )}

        <div className="relative h-48 overflow-hidden">
          {challenge.image && !imageError ? (
            <img
              src={challenge.image}
              alt={challenge.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
              <span className="text-6xl">{categoryIcons[challenge.category] || '🍽️'}</span>
            </div>
          )}

          {/* Dark overlay on image */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-tight ${getDifficultyColor(difficulty)}`}>
              {getDifficultyLabel(difficulty)}
            </span>
            {challenge.verified && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-orange-400/20 text-orange-400 border border-orange-400/30 uppercase tracking-tight">
                ✓ Verified
              </span>
            )}
          </div>

          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-black/60 backdrop-blur-sm text-white border border-gray-700 uppercase tracking-tight">
              {categoryIcons[challenge.category] || '🍽️'} {challenge.category}
            </span>
          </div>

          {/* Stats overlay at bottom */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-gray-700">
              <div className="flex items-center gap-1.5 text-xs text-white">
                <span className="text-orange-400">🔥</span>
                <span className="font-bold">{totalAttempts.toLocaleString()}</span>
                <span className="text-gray-400">attempts</span>
              </div>
            </div>
            <div className="bg-black/60 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-gray-700">
              <div className="flex items-center gap-1.5 text-xs text-white">
                <span className="text-green-400">✓</span>
                <span className="font-bold">{Math.round(successRate)}%</span>
                <span className="text-gray-400">success</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 flex-1 flex flex-col">
          <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-400 transition-colors line-clamp-2 uppercase tracking-tight">
            {challenge.title}
          </h3>

          <div className="flex items-center gap-2 mb-3 min-w-0">
            <span className="text-orange-400 text-sm flex-shrink-0">📍</span>
            <span className="text-gray-400 text-sm uppercase tracking-tight truncate">
              {challenge.restaurant}
            </span>
          </div>

          <p className="text-gray-400 text-sm mb-4 line-clamp-2 leading-relaxed">
            {challenge.description}
          </p>

          <div className="mt-auto pt-4 border-t border-gray-800 flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="text-gray-400 text-xs uppercase tracking-tight truncate">
                {challenge.city}, {challenge.country}
              </span>
            </div>
            {challenge.prize && (
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <span className="text-orange-400 text-sm">🏆</span>
                <span className="text-orange-400 text-xs font-bold uppercase tracking-tight whitespace-nowrap">
                  {challenge.prize}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

