'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { moderateChallenge, moderateReview, processAppeal } from '@/app/actions/moderation'
import { getReports } from '@/app/actions/reporting'
import { useLanguage } from '@/contexts/LanguageContext'
import type { ReportWithDetails, AppealWithDetails } from '@/types/reporting'

interface ModerationQueueProps {
  reports: ReportWithDetails[]
  appeals: AppealWithDetails[]
}

export function ModerationQueue({ reports, appeals }: ModerationQueueProps) {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState<'reports' | 'appeals'>('reports')

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('reports')}
            className={`${
              activeTab === 'reports'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            {t('admin.moderation.reports')} ({reports.length})
          </button>
          <button
            onClick={() => setActiveTab('appeals')}
            className={`${
              activeTab === 'appeals'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            {t('admin.moderation.appeals')} ({appeals.length})
          </button>
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <p className="text-gray-500">{t('admin.moderation.noPendingReports')}</p>
            </div>
          ) : (
            reports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))
          )}
        </div>
      )}

      {activeTab === 'appeals' && (
        <div className="space-y-4">
          {appeals.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <p className="text-gray-500">{t('admin.moderation.noPendingAppeals')}</p>
            </div>
          ) : (
            appeals.map((appeal) => (
              <AppealCard key={appeal.id} appeal={appeal} />
            ))
          )}
        </div>
      )}
    </div>
  )
}

function ReportCard({ report }: { report: ReportWithDetails }) {
  const router = useRouter()
  const { t } = useLanguage()
  const [isExpanded, setIsExpanded] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [adminNotes, setAdminNotes] = useState('')

  const reportTypeColors: Record<string, string> = {
    spam: 'bg-yellow-100 text-yellow-800',
    inappropriate: 'bg-red-100 text-red-800',
    dangerous: 'bg-red-100 text-red-800',
    fake: 'bg-orange-100 text-orange-800',
    duplicate: 'bg-blue-100 text-blue-800',
    other: 'bg-gray-100 text-gray-800',
  }

  const targetType = report.challenge_id ? t('admin.moderation.challenge') : t('admin.moderation.review')
  const targetTitle = report.challenge?.title || report.review?.comment?.substring(0, 50) + '...'
  const reportCount = report.challenge?.report_count || report.review?.report_count || 0

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${reportTypeColors[report.report_type]}`}>
                {t(`common.reportTypes.${report.report_type}`)}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                {targetType}
              </span>
              {reportCount >= 5 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  {reportCount} {reportCount === 1 ? t('common.report') : t('common.reports')}
                </span>
              )}
            </div>

            <h3 className="text-lg font-medium text-gray-900 mb-1">
              {targetTitle}
            </h3>

            <p className="text-sm text-gray-500 mb-2">
              {t('admin.moderation.reportedBy')} {report.reporter?.name || t('common.unknown')} · {new Date(report.created_at).toLocaleDateString()}
            </p>

            <p className="text-sm text-gray-700">
              {report.reason}
            </p>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="ml-4 text-sm text-blue-600 hover:text-blue-800"
          >
            {isExpanded ? t('common.less') : t('admin.moderation.more')}
          </button>
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="space-y-3">
              {report.challenge && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-1">{t('admin.moderation.challengeDetails')}:</h4>
                  <p className="text-sm text-gray-700">
                    {t('admin.hiddenContent.restaurant')}: {report.challenge.restaurant}
                  </p>
                  <p className="text-sm text-gray-700">
                    {t('admin.hiddenContent.createdBy')}: {report.challenge.creator_id}
                  </p>
                </div>
              )}

              {report.review && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-1">{t('admin.moderation.reviewContent')}:</h4>
                  <p className="text-sm text-gray-700">
                    {report.review.comment}
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('admin.moderation.adminNotesOptional')}
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={2}
                  className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md mb-3"
                  placeholder={t('admin.moderation.addInternalNotes')}
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={async () => {
                    if (!confirm(t('admin.moderation.approveReportRemoveContent'))) return
                    setIsProcessing(true)

                    const result = report.challenge_id
                      ? await moderateChallenge({
                          challengeId: report.challenge_id,
                          action: 'remove',
                          reason: adminNotes || t('admin.moderation.removedBasedOnValidReport'),
                          reportIds: [report.id],
                        })
                      : report.review_id
                        ? await moderateReview({
                            reviewId: report.review_id,
                            action: 'remove',
                            reason: adminNotes || t('admin.moderation.removedBasedOnValidReport'),
                            reportIds: [report.id],
                          })
                        : { success: false, error: 'Invalid report: missing challenge_id and review_id' }

                    setIsProcessing(false)

                    if (result.success) {
                      alert(t('admin.moderation.contentRemoved'))
                      router.refresh()
                    } else {
                      alert(`Error: ${result.error}`)
                    }
                  }}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? t('admin.moderation.processing') : t('admin.moderation.approveReportRemove')}
                </button>
                <button
                  onClick={async () => {
                    if (!confirm(t('admin.moderation.rejectReportKeepContent'))) return
                    setIsProcessing(true)

                    const result = report.challenge_id
                      ? await moderateChallenge({
                          challengeId: report.challenge_id,
                          action: 'approve',
                          reason: adminNotes || t('admin.moderation.contentReviewedAndApproved'),
                          reportIds: [report.id],
                        })
                      : report.review_id
                        ? await moderateReview({
                            reviewId: report.review_id,
                            action: 'approve',
                            reason: adminNotes || t('admin.moderation.contentReviewedAndApproved'),
                            reportIds: [report.id],
                          })
                        : { success: false, error: 'Invalid report: missing challenge_id and review_id' }

                    setIsProcessing(false)

                    if (result.success) {
                      alert(t('admin.moderation.reportRejectedContentKept'))
                      router.refresh()
                    } else {
                      alert(`Error: ${result.error}`)
                    }
                  }}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? t('admin.moderation.processing') : t('admin.moderation.rejectReportKeep')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function AppealCard({ appeal }: { appeal: AppealWithDetails }) {
  const router = useRouter()
  const { t } = useLanguage()
  const [isExpanded, setIsExpanded] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [adminResponse, setAdminResponse] = useState('')

  const targetType = appeal.challenge_id ? t('admin.moderation.challenge') : t('admin.moderation.review')
  const targetTitle = appeal.challenge?.title || (appeal.review_id ? t('admin.moderation.review') : 'Review')

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                {t('common.appeal')}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                {targetType}
              </span>
            </div>

            <h3 className="text-lg font-medium text-gray-900 mb-1">
              {targetTitle}
            </h3>

            <p className="text-sm text-gray-500 mb-2">
              {t('admin.moderation.appealBy')} {appeal.appellant?.name || t('common.unknown')} · {new Date(appeal.created_at).toLocaleDateString()}
            </p>

            <p className="text-sm text-gray-700">
              {appeal.reason}
            </p>

            {appeal.evidence && (
              <div className="mt-2">
                <p className="text-sm font-medium text-gray-900">{t('admin.moderation.evidence')}:</p>
                <p className="text-sm text-gray-700">{appeal.evidence}</p>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="ml-4 text-sm text-blue-600 hover:text-blue-800"
          >
            {isExpanded ? t('common.less') : t('admin.moderation.more')}
          </button>
        </div>

        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('admin.moderation.adminResponseWillBeSent')}
                </label>
                <textarea
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  rows={3}
                  className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md mb-3"
                  placeholder={t('admin.moderation.provideFeedbackToUser')}
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={async () => {
                    if (!confirm(t('admin.moderation.approveAppealRestoreContent'))) return
                    setIsProcessing(true)

                    const result = await processAppeal({
                      appealId: appeal.id,
                      action: 'approve',
                      adminResponse: adminResponse || t('admin.moderation.appealApprovedContentRestoredMessage'),
                    })

                    setIsProcessing(false)

                    if (result.success) {
                      alert(t('admin.moderation.appealApprovedContentRestored'))
                      router.refresh()
                    } else {
                      alert(`Error: ${result.error}`)
                    }
                  }}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? t('admin.moderation.processing') : t('admin.moderation.approveAppealRestore')}
                </button>
                <button
                  onClick={async () => {
                    if (!adminResponse.trim()) {
                      alert(t('admin.moderation.pleaseProvideResponse'))
                      return
                    }
                    if (!confirm(t('admin.moderation.rejectAppeal'))) return
                    setIsProcessing(true)

                    const result = await processAppeal({
                      appealId: appeal.id,
                      action: 'reject',
                      adminResponse,
                    })

                    setIsProcessing(false)

                    if (result.success) {
                      alert(t('admin.moderation.appealRejected'))
                      router.refresh()
                    } else {
                      alert(`Error: ${result.error}`)
                    }
                  }}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? t('admin.moderation.processing') : t('admin.moderation.rejectAppealAction')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
