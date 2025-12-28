'use client';

import { DIFFICULTY_SCALE, CHALLENGE_CATEGORIES } from '@/types/challenge';
import { ChallengeResponse } from '@/types/database';
import { useLanguage } from '@/contexts/LanguageContext';

interface ContestListItemProps {
  contest: ChallengeResponse;
  isSelected?: boolean;
  onClick?: (contest: ChallengeResponse) => void;
}

export default function ContestListItem({ contest, isSelected, onClick }: ContestListItemProps) {
  const { t } = useLanguage();
  const difficulty = typeof contest.difficulty === 'string' ? 
    (contest.difficulty_scale || parseInt(contest.difficulty) || 5) : 
    contest.difficulty;
  const categoryConfig = CHALLENGE_CATEGORIES[contest.category as keyof typeof CHALLENGE_CATEGORIES];

  const getDifficultyColor = (difficulty: number) => {
    const color = DIFFICULTY_SCALE.getColor(difficulty);
    const colors = {
      green: 'bg-green-900/50 text-green-400 border border-green-700',
      blue: 'bg-blue-900/50 text-blue-400 border border-blue-700',
      orange: 'bg-orange-900/50 text-orange-400 border border-orange-700',
      red: 'bg-red-900/50 text-red-400 border border-red-700',
      purple: 'bg-purple-900/50 text-purple-400 border border-purple-700'
    };
    return colors[color as keyof typeof colors];
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onClick?.(contest);
  };

  return (
    <div
      onClick={handleClick}
      className={`p-3.5 border-b border-gray-800 cursor-pointer transition-all hover:bg-black/30 ${
        isSelected ? 'bg-black/40 border-l-4 border-l-orange-400' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-12 h-12 bg-black/50 backdrop-blur-sm rounded-lg flex items-center justify-center text-xl border border-gray-800 shadow-md">
          {categoryConfig.icon}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white text-xs line-clamp-2 mb-1.5 leading-tight">
            {contest.title}
          </h3>

          <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
            <span className="text-sm">📍</span>
            <span className="truncate font-medium">{contest.city}</span>
          </div>

          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
            <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${getDifficultyColor(difficulty)}`}>
              {DIFFICULTY_SCALE.getIcon(difficulty)} {difficulty}/10
            </span>
            {contest.verified && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-blue-900/60 text-blue-400 rounded-md text-xs font-semibold border border-blue-700/50">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                {t('common.verified')}
              </span>
            )}
          </div>

          <div className="flex items-center text-xs text-gray-400 font-medium">
            <span>⭐ {contest.averageRating ? contest.averageRating.toFixed(1) : '0.0'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
