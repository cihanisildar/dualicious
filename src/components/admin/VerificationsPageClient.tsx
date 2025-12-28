'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { BusinessVerificationReview } from '@/components/admin/BusinessVerificationReview';

interface VerificationsPageClientProps {
  verifications: any[];
}

export default function VerificationsPageClient({ verifications }: VerificationsPageClientProps) {
  const { t } = useLanguage();

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {t('admin.verifications.title')}
      </h1>

      {/* Summary */}
      <div className="mb-8 bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-green-900">
              {t('admin.verifications.pendingRequests')}
            </h2>
            <p className="text-sm text-green-700 mt-1">
              {t('admin.verifications.reviewDocuments')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-green-900">
              {verifications.length}
            </p>
            <p className="text-sm text-green-700">{t('admin.verifications.pending')}</p>
          </div>
        </div>
      </div>

      {/* Business Verifications Component */}
      <BusinessVerificationReview verifications={verifications} />
    </div>
  );
}
