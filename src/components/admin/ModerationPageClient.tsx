'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { ModerationQueue } from '@/components/admin/ModerationQueue';
import PendingContestsManager from '@/components/admin/PendingContestsManager';
import type { ReportWithDetails, AppealWithDetails } from '@/types/reporting';

interface PendingContest {
  id: string;
  title: string;
  description: string;
  image: string;
  location: string;
  created_at: string;
  creator: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
}

interface ModerationPageClientProps {
  pendingReports: ReportWithDetails[];
  pendingAppeals: AppealWithDetails[];
  pendingContests: PendingContest[];
}

export default function ModerationPageClient({ pendingReports, pendingAppeals, pendingContests }: ModerationPageClientProps) {
  const { t } = useLanguage();

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {t('admin.moderation.title')}
      </h1>

      {/* Summary */}
      <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-blue-900">
              {t('admin.dashboard.totalPendingItems')}
            </h2>
            <p className="text-sm text-blue-700 mt-1">
              {pendingReports.length} {t('admin.moderation.pendingReports')} · {pendingAppeals.length} {t('admin.moderation.pendingAppeals')} · {pendingContests.length} {t('admin.moderation.pendingContests')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-blue-900">
              {pendingReports.length + pendingAppeals.length + pendingContests.length}
            </p>
            <p className="text-sm text-blue-700">{t('admin.dashboard.totalPendingItems')}</p>
          </div>
        </div>
      </div>

      {/* Pending Contests Section */}
      {pendingContests.length > 0 && (
        <div className="mb-8">
          <PendingContestsManager initialContests={pendingContests} />
        </div>
      )}

      {/* Moderation Queue Component */}
      <ModerationQueue
        reports={pendingReports}
        appeals={pendingAppeals}
      />
    </div>
  );
}
