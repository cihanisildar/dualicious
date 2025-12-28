'use client';

import { useState } from 'react';
import { Challenge, DIFFICULTY_SCALE, CHALLENGE_CATEGORIES } from '@/types/challenge';
import Button from './Button';
import Card from './Card';
import { useLanguage } from '@/contexts/LanguageContext';

interface ChallengeCardProps {
  challenge: Challenge;
  onViewDetails?: (challenge: Challenge) => void;
  onShare?: (challenge: Challenge) => void;
  featured?: boolean;
}

export default function ChallengeCard({
  challenge,
  onViewDetails,
  onShare,
  featured = false
}: ChallengeCardProps) {
  const { t } = useLanguage();
  const [imageError, setImageError] = useState(false);
  const difficulty = typeof challenge.difficulty === 'string' ?
    ((challenge as any).difficulty_scale || parseInt(challenge.difficulty) || 5) :
    challenge.difficulty;
  const categoryConfig = CHALLENGE_CATEGORIES[challenge.category];

  const getDifficultyColor = (difficulty: number) => {
    const color = DIFFICULTY_SCALE.getColor(difficulty);
    const colors = {
      green: 'bg-green-100 text-green-800 border-green-200',
      blue: 'bg-blue-100 text-blue-800 border-blue-200',
      orange: 'bg-orange-100 text-orange-800 border-orange-200',
      red: 'bg-red-100 text-red-800 border-red-200',
      purple: 'bg-purple-100 text-purple-800 border-purple-200'
    };
    return colors[color as keyof typeof colors];
  };

  const formatSuccessRate = (rate: number) => {
    if (rate < 1) return `${(rate * 100).toFixed(1)}%`;
    return `${Math.round(rate)}%`;
  };

  return (
    <Card className={`group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden ${
      featured ? 'ring-2 ring-orange-200 shadow-lg' : ''
    }`}>
      {featured && (
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-medium text-center py-1 z-10">
          ⭐ {t('contest.featuredChallenge')}
        </div>
      )}

      <div className="relative">
        {challenge.image && !imageError ? (
          <img
            src={challenge.image}
            alt={challenge.title}
            className="w-full h-48 object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-48 bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
            <span className="text-6xl">{categoryConfig.icon}</span>
          </div>
        )}

        <div className="absolute top-4 left-4 flex gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(difficulty)}`}>
            {DIFFICULTY_SCALE.getIcon(difficulty)} {difficulty}/10
          </span>
          {challenge.verified && (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
              ✓ {t('common.verified')}
            </span>
          )}
        </div>

        <div className="absolute top-4 right-4">
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-900/80 text-white backdrop-blur-sm">
            {categoryConfig.icon} {challenge.category}
          </span>
        </div>

        <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1">
          <div className="flex items-center gap-1 text-xs text-gray-600">
            <span>⭐</span>
            <span className="font-medium">{challenge.averageRating.toFixed(1)}</span>
            <span>({challenge.reviews.length})</span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-2">
            {challenge.title}
          </h3>
        </div>

        <div className="flex items-center gap-2 mb-3 text-sm text-gray-600">
          <span>📍</span>
          <span>{challenge.restaurant}</span>
          <span>•</span>
          <span>{challenge.location.city}, {challenge.location.country}</span>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {challenge.description}
        </p>

        <div className="grid grid-cols-3 gap-3 mb-4 text-xs">
          <div className="text-center p-2 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900">{t('contest.successRate')}</div>
            <div className="text-gray-600">{formatSuccessRate(challenge.successRate)}</div>
          </div>
          <div className="text-center p-2 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900">{t('contest.attempts')}</div>
            <div className="text-gray-600">{challenge.totalAttempts.toLocaleString()}</div>
          </div>
          <div className="text-center p-2 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900">{t('contest.timeLimit')}</div>
            <div className="text-gray-600">{challenge.timeLimit || t('common.noLimit')}</div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center gap-1 text-sm text-gray-600 mb-2">
            <span>🏆</span>
            <span className="font-medium">{t('contest.prize')}:</span>
            <span>{challenge.prize}</span>
          </div>
          
          {/* Prize Images */}
          {(challenge as any).prizeImages && (challenge as any).prizeImages.length > 0 && (
            <div className="flex gap-1 mb-2">
              {(challenge as any).prizeImages.slice(0, 3).map((imageUrl: string, index: number) => (
                <img
                  key={index}
                  src={imageUrl}
                  alt={`Prize ${index + 1}`}
                  className="w-12 h-12 object-cover rounded border border-gray-200 hover:opacity-80 transition-opacity cursor-pointer"
                  onClick={() => window.open(imageUrl, '_blank')}
                />
              ))}
            </div>
          )}
        </div>

        {challenge.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {challenge.tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full break-words overflow-wrap-anywhere max-w-full">
                #{tag}
              </span>
            ))}
            {challenge.tags.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full flex-shrink-0">
                +{challenge.tags.length - 3} {t('contest.more')}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-xs">
              {challenge.submittedBy.avatar ? (
                <img
                  src={challenge.submittedBy.avatar}
                  alt={challenge.submittedBy.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                challenge.submittedBy.name.charAt(0).toUpperCase()
              )}
            </div>
            <span className="text-xs text-gray-600">by {challenge.submittedBy.name}</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onShare?.(challenge)}
              className="p-2 rounded-lg hover:bg-gray-50"
            >
              📤
            </Button>
            <Button
              size="sm"
              onClick={() => onViewDetails?.(challenge)}
              className="bg-orange-500 text-white hover:bg-orange-600 px-4 py-2 rounded-lg font-medium"
            >
              {t('contest.viewDetails')}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}