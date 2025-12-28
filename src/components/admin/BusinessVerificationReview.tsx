'use client'

import { useState } from 'react'
import { reviewBusinessVerification } from '@/app/actions/rbac'
import { useRouter } from 'next/navigation'
import type { BusinessVerificationWithDetails } from '@/types/rbac'

interface BusinessVerificationReviewProps {
  verifications: BusinessVerificationWithDetails[]
}

export function BusinessVerificationReview({ verifications }: BusinessVerificationReviewProps) {
  const router = useRouter()

  if (verifications.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
        <div className="flex flex-col items-center">
          <svg
            className="h-12 w-12 text-gray-400 mb-3"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-gray-500 text-lg">No pending verifications</p>
          <p className="text-gray-400 text-sm mt-1">You're all caught up!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {verifications.map((verification) => (
        <VerificationCard
          key={verification.id}
          verification={verification}
          onUpdate={() => router.refresh()}
        />
      ))}
    </div>
  )
}

function VerificationCard({
  verification,
  onUpdate,
}: {
  verification: BusinessVerificationWithDetails
  onUpdate: () => void
}) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [adminNotes, setAdminNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)

  const handleApprove = async () => {
    if (!confirm('Are you sure you want to approve this business verification?')) {
      return
    }

    setIsProcessing(true)
    const result = await reviewBusinessVerification({
      requestId: verification.id,
      action: 'approve',
      adminNotes: adminNotes || 'Business verified and approved',
    })

    setIsProcessing(false)

    if (result.success) {
      alert('Business approved successfully!')
      onUpdate()
    } else {
      alert(`Error: ${result.error}`)
    }
  }

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason')
      return
    }

    setIsProcessing(true)
    const result = await reviewBusinessVerification({
      requestId: verification.id,
      action: 'reject',
      adminNotes,
      rejectionReason,
    })

    setIsProcessing(false)

    if (result.success) {
      alert('Business verification rejected')
      setShowRejectModal(false)
      onUpdate()
    } else {
      alert(`Error: ${result.error}`)
    }
  }

  const handleRequestInfo = async () => {
    const info = prompt('What additional information do you need?')
    if (!info) return

    setIsProcessing(true)
    const result = await reviewBusinessVerification({
      requestId: verification.id,
      action: 'request_info',
      adminNotes: info,
    })

    setIsProcessing(false)

    if (result.success) {
      alert('Information request sent to user')
      onUpdate()
    } else {
      alert(`Error: ${result.error}`)
    }
  }

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        {/* Header */}
        <div className="bg-green-50 px-6 py-4 border-b border-green-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <svg
                  className="h-6 w-6 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {verification.business_name}
                </h3>
                <p className="text-sm text-gray-600">
                  Submitted by {verification.user?.name || 'Unknown'} on{' '}
                  {new Date(verification.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-sm font-medium text-green-700 hover:text-green-900"
            >
              {isExpanded ? 'Show Less' : 'Review Details'}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <span className="text-sm text-gray-500">Business Name:</span>
              <p className="text-sm font-medium text-gray-900">
                {verification.business_name}
              </p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Website:</span>
              <p className="text-sm font-medium text-gray-900">
                {verification.business_website ? (
                  <a
                    href={verification.business_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {verification.business_website}
                  </a>
                ) : (
                  'Not provided'
                )}
              </p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Phone:</span>
              <p className="text-sm font-medium text-gray-900">
                {verification.business_phone || 'Not provided'}
              </p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Address:</span>
              <p className="text-sm font-medium text-gray-900">
                {verification.business_address}
              </p>
            </div>
          </div>

          {/* Reason */}
          <div className="mb-4">
            <span className="text-sm text-gray-500 block mb-1">Reason for Verification:</span>
            <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
              {verification.reason}
            </p>
          </div>

          {/* Expanded Details */}
          {isExpanded && (
            <div className="space-y-4 pt-4 border-t border-gray-200">
              {/* Business Description */}
              {verification.business_description && (
                <div>
                  <span className="text-sm font-medium text-gray-700 block mb-1">
                    Business Description:
                  </span>
                  <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                    {verification.business_description}
                  </p>
                </div>
              )}

              {/* Documents */}
              <div>
                <span className="text-sm font-medium text-gray-700 block mb-2">
                  Verification Documents:
                </span>
                <div className="space-y-2">
                  {verification.business_license && (
                    <div className="flex items-center justify-between bg-blue-50 p-3 rounded-md">
                      <div className="flex items-center space-x-2">
                        <svg
                          className="h-5 w-5 text-blue-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <span className="text-sm text-gray-700">Business License</span>
                      </div>
                      <a
                        href={verification.business_license}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        View Document
                      </a>
                    </div>
                  )}

                  {verification.tax_id_document && (
                    <div className="flex items-center justify-between bg-blue-50 p-3 rounded-md">
                      <div className="flex items-center space-x-2">
                        <svg
                          className="h-5 w-5 text-blue-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <span className="text-sm text-gray-700">Tax ID Document</span>
                      </div>
                      <a
                        href={verification.tax_id_document}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        View Document
                      </a>
                    </div>
                  )}

                  {verification.proof_of_ownership && verification.proof_of_ownership.length > 0 && (
                    <div>
                      <span className="text-sm text-gray-600 block mb-2">
                        Proof of Ownership:
                      </span>
                      {verification.proof_of_ownership.map((doc: string, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between bg-blue-50 p-3 rounded-md mb-2"
                        >
                          <div className="flex items-center space-x-2">
                            <svg
                              className="h-5 w-5 text-blue-600"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                            <span className="text-sm text-gray-700">Document {idx + 1}</span>
                          </div>
                          <a
                            href={doc}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                          >
                            View
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Admin Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Notes (internal):
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                  className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  placeholder="Add internal notes about this verification..."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={handleApprove}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? 'Processing...' : 'Approve & Verify'}
                </button>
                <button
                  onClick={() => setShowRejectModal(true)}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Reject
                </button>
                <button
                  onClick={handleRequestInfo}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-2 border border-blue-300 rounded-md shadow-sm text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Request More Info
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Reject Business Verification
            </h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rejection Reason (will be sent to user):
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                className="shadow-sm focus:ring-red-500 focus:border-red-500 block w-full sm:text-sm border-gray-300 rounded-md"
                placeholder="e.g., Business license is expired. Please resubmit with updated documents."
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleReject}
                disabled={isProcessing || !rejectionReason.trim()}
                className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Processing...' : 'Confirm Rejection'}
              </button>
              <button
                onClick={() => setShowRejectModal(false)}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
