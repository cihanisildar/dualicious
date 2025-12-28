'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { moderateChallenge, moderateReview, moderateAttempt } from '@/app/actions/moderation'
import { useLanguage } from '@/contexts/LanguageContext'
import type { HiddenChallenge, HiddenReview, HiddenAttempt } from '@/types/reporting'

interface HiddenContentReviewProps {
  challenges: HiddenChallenge[]
  reviews: HiddenReview[]
  attempts: HiddenAttempt[]
}

export function HiddenContentReview({ challenges, reviews, attempts }: HiddenContentReviewProps) {
  const [activeTab, setActiveTab] = useState<'challenges' | 'reviews' | 'attempts'>('challenges')
  const { t } = useLanguage()

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('challenges')}
            className={`${activeTab === 'challenges'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Hidden Challenges ({challenges.length})
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`${activeTab === 'reviews'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Hidden Reviews ({reviews.length})
          </button>
          <button
            onClick={() => setActiveTab('attempts')}
            className={`${activeTab === 'attempts'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            {t('admin.hiddenContent.attemptsLabel')} ({attempts.length})
          </button>
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'challenges' && (
        <div className="space-y-4">
          {challenges.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <p className="text-gray-500">{t('admin.hiddenContent.noHiddenChallenges')}</p>
            </div>
          ) : (
            challenges.map((challenge) => (
              <HiddenChallengeCard key={challenge.id} challenge={challenge} />
            ))
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <p className="text-gray-500">{t('admin.hiddenContent.noHiddenReviews')}</p>
            </div>
          ) : (
            reviews.map((review) => (
              <HiddenReviewCard key={review.id} review={review} />
            ))
          )}
        </div>
      )}

      {activeTab === 'attempts' && (
        <div className="space-y-4">
          {attempts.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <p className="text-gray-500">{t('admin.hiddenContent.noHiddenAttempts')}</p>
            </div>
          ) : (
            attempts.map((attempt) => (
              <HiddenAttemptCard key={attempt.id} attempt={attempt} />
            ))
          )}
        </div>
      )}
    </div>
  )
}

function HiddenChallengeCard({ challenge }: { challenge: HiddenChallenge }) {
  const router = useRouter()
  const { t } = useLanguage()
  const [isExpanded, setIsExpanded] = useState(false)
  const [adminNotes, setAdminNotes] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  return (
    <div className="bg-white border border-red-300 rounded-lg overflow-hidden">
      <div className="bg-red-50 px-4 py-3 border-b border-red-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-red-100 text-red-800">
              {t('admin.hiddenContent.autoHidden')}
            </span>
            <span className="text-sm font-medium text-red-900">
              {challenge.report_count} {challenge.report_count === 1 ? t('common.report') : t('common.reports')}
            </span>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-sm text-red-700 hover:text-red-900"
          >
            {isExpanded ? t('common.less') : t('common.viewDetails')}
          </button>
        </div>
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {challenge.title}
        </h3>

        <div className="grid grid-cols-2 gap-4 text-sm mb-3">
          <div>
            <span className="text-gray-500">{t('admin.hiddenContent.restaurant')}:</span>{' '}
            <span className="text-gray-900">{challenge.restaurant}</span>
          </div>
          <div>
            <span className="text-gray-500">{t('admin.hiddenContent.location')}:</span>{' '}
            <span className="text-gray-900">{challenge.city}, {challenge.country}</span>
          </div>
          <div>
            <span className="text-gray-500">{t('admin.hiddenContent.createdBy')}:</span>{' '}
            <span className="text-gray-900">{challenge.creator?.name || t('common.unknown')}</span>
          </div>
          <div>
            <span className="text-gray-500">{t('admin.hiddenContent.created')}:</span>{' '}
            <span className="text-gray-900">{new Date(challenge.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        <p className="text-sm text-gray-700 mb-4">
          {challenge.description}
        </p>

        {isExpanded && (
          <div className="space-y-4 pt-4 border-t border-gray-200">
            {/* Additional Details */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">{t('admin.hiddenContent.additionalInformation')}:</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">{t('admin.hiddenContent.difficulty')}:</span>{' '}
                  <span className="text-gray-900">{challenge.difficulty}</span>
                </div>
                <div>
                  <span className="text-gray-500">{t('admin.hiddenContent.category')}:</span>{' '}
                  <span className="text-gray-900">{challenge.category}</span>
                </div>
                <div>
                  <span className="text-gray-500">{t('admin.hiddenContent.prize')}:</span>{' '}
                  <span className="text-gray-900">{challenge.prize}</span>
                </div>
                <div>
                  <span className="text-gray-500">{t('admin.hiddenContent.timeLimit')}:</span>{' '}
                  <span className="text-gray-900">{challenge.time_limit || 'None'}</span>
                </div>
              </div>
            </div>

            {/* Admin Actions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('common.adminNotes')}
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                placeholder={t('admin.hiddenContent.addInternalNotes')}
              />
            </div>

            <div className="flex space-x-3">
              <button
                className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isProcessing}
                onClick={async () => {
                  if (!confirm(t('admin.hiddenContent.approveRestoreChallenge'))) return
                  setIsProcessing(true)

                  const result = await moderateChallenge({
                    challengeId: challenge.id,
                    action: 'approve',
                    reason: adminNotes || t('admin.hiddenContent.reviewedAndRestored'),
                    reportIds: [], // Clear all reports
                  })

                  setIsProcessing(false)

                  if (result.success) {
                    alert(t('admin.hiddenContent.challengeRestored'))
                    router.refresh()
                  } else {
                    alert(`Error: ${result.error}`)
                  }
                }}
              >
                {isProcessing ? t('common.submitting') : t('common.approveRestore')}
              </button>
              <button
                className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isProcessing}
                onClick={async () => {
                  if (!confirm(t('admin.hiddenContent.removeChallengePermanently'))) return
                  setIsProcessing(true)

                  const result = await moderateChallenge({
                    challengeId: challenge.id,
                    action: 'remove',
                    reason: adminNotes || t('admin.hiddenContent.removedPermanentlyByAdmin'),
                    reportIds: [], // Clear all reports
                  })

                  setIsProcessing(false)

                  if (result.success) {
                    alert(t('admin.hiddenContent.challengeRemoved'))
                    router.refresh()
                  } else {
                    alert(`Error: ${result.error}`)
                  }
                }}
              >
                {isProcessing ? t('common.submitting') : t('common.removePermanently')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function HiddenReviewCard({ review }: { review: HiddenReview }) {
  const router = useRouter()
  const { t } = useLanguage()
  const [isExpanded, setIsExpanded] = useState(false)
  const [adminNotes, setAdminNotes] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  return (
    <div className="bg-white border border-orange-300 rounded-lg overflow-hidden">
      <div className="bg-orange-50 px-4 py-3 border-b border-orange-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
              AUTO-HIDDEN REVIEW
            </span>
            <span className="text-sm font-medium text-orange-900">
              {review.report_count} {review.report_count === 1 ? t('common.report') : t('common.reports')}
            </span>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-sm text-orange-700 hover:text-orange-900"
          >
            {isExpanded ? t('common.less') : t('common.viewDetails')}
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-3">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm text-gray-500">Review by:</span>
            <span className="text-sm font-medium text-gray-900">{review.user?.name || 'Unknown'}</span>
            <span className="text-sm text-gray-500">·</span>
            <span className="text-sm text-gray-500">{new Date(review.created_at).toLocaleDateString()}</span>
          </div>
          {review.challenge && (
            <div className="text-sm text-gray-500">
              Challenge: <span className="text-gray-900">{review.challenge.title}</span>
            </div>
          )}
        </div>

        <p className="text-sm text-gray-700 mb-4">
          {review.comment}
        </p>

        {isExpanded && (
          <div className="space-y-4 pt-4 border-t border-gray-200">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('common.adminNotes')}
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                placeholder="Add internal notes..."
              />
            </div>

            <div className="flex space-x-3">
              <button
                className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isProcessing}
                onClick={async () => {
                  if (!confirm(t('admin.hiddenContent.approveRestoreReview'))) return
                  setIsProcessing(true)

                  const result = await moderateReview({
                    reviewId: review.id,
                    action: 'approve',
                    reason: adminNotes || t('admin.hiddenContent.reviewedAndRestored'),
                    reportIds: [], // Clear all reports
                  })

                  setIsProcessing(false)

                  if (result.success) {
                    alert(t('admin.hiddenContent.reviewRestored'))
                    router.refresh()
                  } else {
                    alert(`Error: ${result.error}`)
                  }
                }}
              >
                {isProcessing ? t('common.submitting') : t('common.approveRestore')}
              </button>
              <button
                className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isProcessing}
                onClick={async () => {
                  if (!confirm(t('admin.hiddenContent.removeReviewPermanently'))) return
                  setIsProcessing(true)

                  const result = await moderateReview({
                    reviewId: review.id,
                    action: 'remove',
                    reason: adminNotes || t('admin.hiddenContent.removedPermanentlyByAdmin'),
                    reportIds: [], // Clear all reports
                  })

                  setIsProcessing(false)

                  if (result.success) {
                    alert(t('admin.hiddenContent.reviewRemoved'))
                    router.refresh()
                  } else {
                    alert(`Error: ${result.error}`)
                  }
                }}
              >
                {isProcessing ? t('common.submitting') : t('common.removePermanently')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function HiddenAttemptCard({ attempt }: { attempt: HiddenAttempt }) {
  const router = useRouter()
  const { t } = useLanguage()
  const [isExpanded, setIsExpanded] = useState(false)
  const [adminNotes, setAdminNotes] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  return (
    <div className="bg-white border border-purple-300 rounded-lg overflow-hidden">
      <div className="bg-purple-50 px-4 py-3 border-b border-purple-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
              {t('admin.hiddenContent.autoHiddenAttempt')}
            </span>
            <span className="text-sm font-medium text-purple-900">
              {attempt.report_count} {attempt.report_count === 1 ? t('common.report') : t('common.reports')}
            </span>
            <span className={`text-sm font-medium px-2 py-1 rounded ${attempt.success
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
              }`}>
              {attempt.success ? t('common.attemptStatus.success') : t('common.attemptStatus.failed')}
            </span>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-sm text-purple-700 hover:text-purple-900"
          >
            {isExpanded ? t('common.less') : t('common.viewDetails')}
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-3">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm text-gray-500">{t('admin.hiddenContent.attemptBy')}</span>
            <span className="text-sm font-medium text-gray-900">{attempt.user?.name || 'Unknown'}</span>
            <span className="text-sm text-gray-500">·</span>
            <span className="text-sm text-gray-500">{new Date(attempt.created_at).toLocaleDateString()}</span>
          </div>
          {attempt.challenge && (
            <div className="text-sm text-gray-500">
              Challenge: <span className="text-gray-900">{attempt.challenge.title}</span>
            </div>
          )}
        </div>

        {attempt.comment && (
          <p className="text-sm text-gray-700 mb-4">
            {attempt.comment}
          </p>
        )}

        {isExpanded && (
          <div className="space-y-4 pt-4 border-t border-gray-200">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('common.adminNotes')}
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                placeholder="Add internal notes..."
              />
            </div>

            <div className="flex space-x-3">
              <button
                className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isProcessing}
                onClick={async () => {
                  if (!confirm(t('admin.hiddenContent.approveRestoreAttempt'))) return
                  setIsProcessing(true)

                  const result = await moderateAttempt({
                    attemptId: attempt.id,
                    action: 'approve',
                    reason: adminNotes || t('admin.hiddenContent.reviewedAndRestored'),
                    reportIds: [],
                  })

                  setIsProcessing(false)

                  if (result.success) {
                    alert(t('admin.hiddenContent.attemptRestored'))
                    router.refresh()
                  } else {
                    alert(`Error: ${result.error}`)
                  }
                }}
              >
                {isProcessing ? t('common.submitting') : t('common.approveRestore')}
              </button>
              <button
                className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isProcessing}
                onClick={async () => {
                  if (!confirm(t('admin.hiddenContent.removeAttempt'))) return
                  setIsProcessing(true)

                  const result = await moderateAttempt({
                    attemptId: attempt.id,
                    action: 'remove',
                    reason: adminNotes || t('admin.hiddenContent.removedPermanentlyByAdmin'),
                    reportIds: [],
                  })

                  setIsProcessing(false)

                  if (result.success) {
                    alert(t('admin.hiddenContent.attemptRemoved'))
                    router.refresh()
                  } else {
                    alert(`Error: ${result.error}`)
                  }
                }}
              >
                {isProcessing ? t('common.submitting') : t('common.removePermanently')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
