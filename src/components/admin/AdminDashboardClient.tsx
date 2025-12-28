'use client';

import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';

interface Stats {
  hiddenChallenges: number;
  hiddenReviews: number;
  pendingReports: number;
  pendingAppeals: number;
  pendingContests: number;
  pendingVerifications: number;
}

interface VerificationMetrics {
  totalChallenges: number;
  verifiedChallenges: number;
  unverifiedChallenges: number;
  businessChallenges: number;
  recentVerifications: number;
  verificationRate: number;
}

interface AdminDashboardClientProps {
  stats: Stats;
  verificationMetrics: VerificationMetrics | null;
}

export default function AdminDashboardClient({ stats, verificationMetrics }: AdminDashboardClientProps) {
  const { t } = useLanguage();

  const totalPending =
    stats.hiddenChallenges +
    stats.hiddenReviews +
    stats.pendingReports +
    stats.pendingAppeals +
    stats.pendingContests +
    stats.pendingVerifications;

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {t('admin.dashboard.title')}
      </h1>

      {/* Moderation Overview Section */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">{t('admin.dashboard.moderationOverview')}</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          {/* Total Pending - Featured Card */}
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white shadow-md">
            <p className="text-sm font-medium opacity-90">{t('admin.dashboard.totalPendingItems')}</p>
            <p className="text-4xl font-bold mt-2">{totalPending}</p>
            <p className="text-xs mt-2 opacity-75">{t('admin.dashboard.requiresAttention')}</p>
          </div>

          {/* Pending Reports */}
          <Link
            href="/admin/moderation"
            className="bg-white rounded-lg p-6 shadow-md border-l-4 border-yellow-500 hover:shadow-lg transition-shadow"
          >
            <p className="text-sm font-medium text-gray-600">{t('admin.dashboard.pendingReports')}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingReports}</p>
            <p className="text-sm text-yellow-600 mt-1">{t('admin.dashboard.awaitingReview')}</p>
          </Link>

          {/* Pending Appeals */}
          <Link
            href="/admin/moderation"
            className="bg-white rounded-lg p-6 shadow-md border-l-4 border-purple-500 hover:shadow-lg transition-shadow"
          >
            <p className="text-sm font-medium text-gray-600">{t('admin.dashboard.pendingAppeals')}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingAppeals}</p>
            <p className="text-sm text-purple-600 mt-1">{t('admin.dashboard.needsDecision')}</p>
          </Link>

          {/* Business Verifications */}
          <Link
            href="/admin/verifications"
            className="bg-white rounded-lg p-6 shadow-md border-l-4 border-green-500 hover:shadow-lg transition-shadow"
          >
            <p className="text-sm font-medium text-gray-600">{t('admin.dashboard.pendingVerifications')}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingVerifications}</p>
            <p className="text-sm text-green-600 mt-1">{t('admin.dashboard.businessRequests')}</p>
          </Link>
        </div>

        {/* Second Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Hidden Challenges */}
          <Link
            href="/admin/hidden-content"
            className="bg-white rounded-lg p-6 shadow-md border-l-4 border-red-500 hover:shadow-lg transition-shadow"
          >
            <p className="text-sm font-medium text-gray-600">{t('admin.dashboard.hiddenChallenges')}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.hiddenChallenges}</p>
            <p className="text-sm text-red-600 mt-1">{t('admin.dashboard.autoHidden')}</p>
          </Link>

          {/* Hidden Reviews */}
          <Link
            href="/admin/hidden-content"
            className="bg-white rounded-lg p-6 shadow-md border-l-4 border-orange-500 hover:shadow-lg transition-shadow"
          >
            <p className="text-sm font-medium text-gray-600">{t('admin.dashboard.hiddenReviews')}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.hiddenReviews}</p>
            <p className="text-sm text-orange-600 mt-1">{t('admin.dashboard.autoHidden')}</p>
          </Link>

          {/* Pending Contests */}
          <Link
            href="/admin/moderation"
            className="bg-white rounded-lg p-6 shadow-md border-l-4 border-teal-500 hover:shadow-lg transition-shadow"
          >
            <p className="text-sm font-medium text-gray-600">{t('admin.dashboard.pendingContests')}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.pendingContests}</p>
            <p className="text-sm text-teal-600 mt-1">{t('admin.dashboard.awaitingApproval')}</p>
          </Link>
        </div>
      </div>

      {/* Challenge Verification Metrics */}
      {verificationMetrics && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">{t('admin.dashboard.challengeVerificationMetrics')}</h2>
            <Link
              href="/admin/challenge-verification"
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              {t('admin.dashboard.viewFullDashboard')} →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Verification Rate */}
            <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg p-6 text-white shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium opacity-90">{t('admin.dashboard.verificationRate')}</p>
                  <p className="text-3xl font-bold mt-1">{verificationMetrics.verificationRate}%</p>
                  <p className="text-xs mt-1 opacity-75">
                    {verificationMetrics.verifiedChallenges} / {verificationMetrics.totalChallenges}
                  </p>
                </div>
                <div className="w-16 h-16">
                  <svg className="w-full h-full" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="rgba(255,255,255,0.3)"
                      strokeWidth="2"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="white"
                      strokeWidth="2"
                      strokeDasharray={`${verificationMetrics.verificationRate}, 100`}
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Unverified Challenges */}
            <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-orange-500">
              <p className="text-sm font-medium text-gray-600">{t('admin.dashboard.awaitingVerification')}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {verificationMetrics.unverifiedChallenges}
              </p>
              <p className="text-sm text-orange-600 mt-1">{t('admin.dashboard.needReview')}</p>
            </div>

            {/* Auto-Verified (Business) */}
            <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-purple-500">
              <p className="text-sm font-medium text-gray-600">{t('admin.dashboard.autoVerified')}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {verificationMetrics.businessChallenges}
              </p>
              <p className="text-sm text-purple-600 mt-1">{t('admin.dashboard.fromVerifiedBusinesses')}</p>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-indigo-500">
              <p className="text-sm font-medium text-gray-600">{t('admin.dashboard.last30Days')}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {verificationMetrics.recentVerifications}
              </p>
              <p className="text-sm text-indigo-600 mt-1">{t('admin.dashboard.recentlyVerified')}</p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {t('admin.dashboard.quickActions')}
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Link
              href="/admin/moderation"
              className="flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              {t('admin.dashboard.reviewReports')}
            </Link>
            <Link
              href="/admin/hidden-content"
              className="flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
            >
              {t('admin.dashboard.reviewHiddenContent')}
            </Link>
            <Link
              href="/admin/challenge-verification"
              className="flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-cyan-600 hover:bg-cyan-700"
            >
              {t('admin.dashboard.verifyChallenges')}
            </Link>
            <Link
              href="/admin/verifications"
              className="flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
            >
              {t('admin.dashboard.verifyBusinesses')}
            </Link>
            <Link
              href="/admin/users"
              className="flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
            >
              {t('admin.dashboard.manageUsers')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
