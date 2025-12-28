'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { HiddenContentReview } from '@/components/admin/HiddenContentReview';
import type { ChallengeResponse } from '@/types/database';

interface HiddenContentPageClientProps {
  hiddenChallenges: ChallengeResponse[];
  hiddenReviews: any[];
  hiddenAttempts?: any[];
}

export default function HiddenContentPageClient({ hiddenChallenges, hiddenReviews, hiddenAttempts = [] }: HiddenContentPageClientProps) {
  const { t } = useLanguage();

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {t('admin.hiddenContent.title')}
      </h1>

      {/* Summary */}
      <div className="mb-8 bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-red-900">
              {t('admin.hiddenContent.autoHiddenContent')}
            </h2>
            <p className="text-sm text-red-700 mt-1">
              {hiddenChallenges.length} {t('admin.hiddenContent.challengesLabel')} · {hiddenReviews.length} {t('admin.hiddenContent.reviewsLabel')} · {hiddenAttempts.length} {t('admin.hiddenContent.attemptsLabel')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-red-900">
              {hiddenChallenges.length + hiddenReviews.length + hiddenAttempts.length}
            </p>
            <p className="text-sm text-red-700">{t('admin.hiddenContent.totalHidden')}</p>
          </div>
        </div>
      </div>

      {/* Hidden Content Component */}
      <HiddenContentReview
        challenges={hiddenChallenges as any}
        reviews={hiddenReviews}
        attempts={hiddenAttempts}
      />
    </div>
  );
}
