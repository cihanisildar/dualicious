'use client';

import { ChallengeResponse } from '@/types/database';
import ContestListItem from './ContestListItem';
import { useLanguage } from '@/contexts/LanguageContext';

interface ContestListProps {
  contests: ChallengeResponse[];
  selectedContestId?: string;
  onContestSelect?: (contest: ChallengeResponse) => void;
}

export default function ContestList({ contests, selectedContestId, onContestSelect }: ContestListProps) {
  const { t } = useLanguage();
  
  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-800 bg-black/20 backdrop-blur-sm sticky top-0 z-10 flex-shrink-0">
        <h2 className="text-sm font-bold text-white mb-1.5 tracking-wide">{t('contest.foodContests')}</h2>
        <p className="text-xs text-gray-400 font-medium">{contests.length} {t('contest.contestsWorldwide')}</p>
      </div>

      {/* Contest List */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {contests.length > 0 ? (
          contests.map(contest => (
            <ContestListItem
              key={contest.id}
              contest={contest}
              isSelected={selectedContestId === contest.id}
              onClick={onContestSelect}
            />
          ))
        ) : (
          <div className="p-8 text-center text-gray-400">
            <div className="text-4xl mb-2">🔍</div>
            <p className="text-sm font-medium">{t('contest.noContestsFound')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
