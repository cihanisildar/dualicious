'use client'

import { useState, useEffect } from 'react'
import { getChallenges, bulkVerifyChallenges, getVerificationMetrics } from '@/app/actions/challenges'
import Button from '@/components/ui/Button'
import { Check, X, Filter, TrendingUp, Award, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLanguage } from '@/contexts/LanguageContext'

interface Challenge {
  id: string
  title: string
  restaurant: string
  city: string
  country: string
  verified: boolean
  created_at: string
  creator: {
    name: string
    email: string
  }
}

interface VerificationMetrics {
  totalChallenges: number
  verifiedChallenges: number
  unverifiedChallenges: number
  businessChallenges: number
  recentVerifications: number
  verificationRate: number
}

export default function ChallengeVerificationClient() {
  const { t } = useLanguage()
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [metrics, setMetrics] = useState<VerificationMetrics | null>(null)
  const [selectedChallenges, setSelectedChallenges] = useState<Set<string>>(new Set())
  const [filterVerified, setFilterVerified] = useState<'all' | 'verified' | 'unverified'>('unverified')
  const [isLoading, setIsLoading] = useState(true)
  const [isVerifying, setIsVerifying] = useState(false)

  useEffect(() => {
    loadData()
  }, [filterVerified])

  const loadData = async () => {
    setIsLoading(true)
    try {
      // Load challenges
      const challengesResult = await getChallenges({
        verified: filterVerified === 'all' ? undefined : filterVerified === 'verified'
      })

      if (challengesResult.success && challengesResult.data) {
        setChallenges(challengesResult.data as Challenge[])
      }

      // Load metrics
      const metricsResult = await getVerificationMetrics()
      if (metricsResult.success && metricsResult.data) {
        setMetrics(metricsResult.data as VerificationMetrics)
      }
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error(t('admin.challengeVerification.loadingError'))
    } finally {
      setIsLoading(false)
    }
  }

  const handleSelectChallenge = (challengeId: string) => {
    const newSelected = new Set(selectedChallenges)
    if (newSelected.has(challengeId)) {
      newSelected.delete(challengeId)
    } else {
      newSelected.add(challengeId)
    }
    setSelectedChallenges(newSelected)
  }

  const handleSelectAll = () => {
    if (selectedChallenges.size === challenges.length) {
      setSelectedChallenges(new Set())
    } else {
      setSelectedChallenges(new Set(challenges.map(c => c.id)))
    }
  }

  const handleBulkVerify = async () => {
    if (selectedChallenges.size === 0) {
      toast.error(t('admin.challengeVerification.selectAtLeastOne'))
      return
    }

    setIsVerifying(true)
    try {
      const result = await bulkVerifyChallenges(Array.from(selectedChallenges))

      if (result.success) {
        toast.success(result.message || t('admin.challengeVerification.verifySuccess').replace('{count}', selectedChallenges.size.toString()))
        setSelectedChallenges(new Set())
        await loadData() // Reload data to show updated state
      } else {
        toast.error(result.error || t('admin.challengeVerification.verifyError'))
      }
    } catch (error) {
      console.error('Error bulk verifying:', error)
      toast.error(t('admin.challengeVerification.verifyError'))
    } finally {
      setIsVerifying(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{t('admin.challengeVerification.title')}</h1>
        <p className="mt-2 text-gray-600">{t('admin.challengeVerification.subtitle')}</p>
      </div>

      {/* Metrics Dashboard */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Total Challenges */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('admin.challengeVerification.totalChallenges')}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.totalChallenges}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Award className="h-8 w-8 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Verified Challenges */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('admin.challengeVerification.verifiedChallenges')}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.verifiedChallenges}</p>
                <p className="text-sm text-green-600 mt-1">{metrics.verificationRate}% {t('admin.challengeVerification.ofTotal')}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Check className="h-8 w-8 text-green-600" />
              </div>
            </div>
          </div>

          {/* Unverified Challenges */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('admin.challengeVerification.unverifiedChallenges')}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.unverifiedChallenges}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <Clock className="h-8 w-8 text-orange-600" />
              </div>
            </div>
          </div>

          {/* Business Challenges */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('admin.challengeVerification.businessChallenges')}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.businessChallenges}</p>
                <p className="text-sm text-purple-600 mt-1">{t('admin.dashboard.autoVerified')}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Award className="h-8 w-8 text-purple-600" />
              </div>
            </div>
          </div>

          {/* Recent Verifications */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-indigo-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{t('admin.dashboard.last30Days')}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.recentVerifications}</p>
                <p className="text-sm text-indigo-600 mt-1">{t('admin.dashboard.recentlyVerified')}</p>
              </div>
              <div className="p-3 bg-indigo-100 rounded-full">
                <TrendingUp className="h-8 w-8 text-indigo-600" />
              </div>
            </div>
          </div>

          {/* Verification Rate Progress */}
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-cyan-500">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('admin.dashboard.verificationRate')}</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{metrics.verificationRate}%</p>
              <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-cyan-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${metrics.verificationRate}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Verification Interface */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">{t('admin.challengeVerification.bulkVerification')}</h2>
          <div className="flex items-center gap-4">
            {/* Filter */}
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-gray-600" />
              <select
                value={filterVerified}
                onChange={(e) => setFilterVerified(e.target.value as typeof filterVerified)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="unverified">{t('admin.challengeVerification.unverifiedOnly')}</option>
                <option value="verified">{t('admin.challengeVerification.verifiedOnly')}</option>
                <option value="all">{t('admin.challengeVerification.allChallenges')}</option>
              </select>
            </div>

            {/* Bulk Actions */}
            <Button
              variant="primary"
              size="sm"
              onClick={handleBulkVerify}
              loading={isVerifying}
              disabled={selectedChallenges.size === 0}
            >
              <Check className="h-4 w-4 mr-2" />
              {t('admin.challengeVerification.verifySelected')} ({selectedChallenges.size})
            </Button>
          </div>
        </div>

        {/* Challenges Table */}
        {challenges.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg">{t('admin.challengeVerification.noChallengesFound')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedChallenges.size === challenges.length && challenges.length > 0}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('admin.challengeVerification.challenge')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('admin.challengeVerification.restaurant')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('admin.challengeVerification.location')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('admin.challengeVerification.creator')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('admin.challengeVerification.status')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('admin.challengeVerification.created')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {challenges.map((challenge) => (
                  <tr key={challenge.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedChallenges.has(challenge.id)}
                        onChange={() => handleSelectChallenge(challenge.id)}
                        disabled={challenge.verified}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{challenge.title}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{challenge.restaurant}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{challenge.city}, {challenge.country}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{challenge.creator?.name}</div>
                      <div className="text-xs text-gray-500">{challenge.creator?.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      {challenge.verified ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <Check className="h-3 w-3 mr-1" />
                          {t('admin.challengeVerification.verified')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          <Clock className="h-3 w-3 mr-1" />
                          {t('admin.challengeVerification.unverified')}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-500">
                        {new Date(challenge.created_at).toLocaleDateString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
