import { getModerationQueue } from '@/app/actions/moderation'
import { getPendingBusinessVerifications } from '@/app/actions/rbac'
import { getVerificationMetrics } from '@/app/actions/challenges'
import AdminDashboardClient from '@/components/admin/AdminDashboardClient'

export default async function AdminDashboard() {
  // Fetch data in parallel
  const [queueResult, verificationsResult, metricsResult] = await Promise.all([
    getModerationQueue(),
    getPendingBusinessVerifications(),
    getVerificationMetrics(),
  ])

  const queue = queueResult.success ? queueResult.data : null
  const verifications = verificationsResult.success ? verificationsResult.data : []
  const verificationMetrics = (metricsResult.success && metricsResult.data) ? metricsResult.data : null

  // Calculate stats
  const stats = {
    hiddenChallenges: queue?.hiddenChallenges?.length || 0,
    hiddenReviews: queue?.hiddenReviews?.length || 0,
    pendingReports: queue?.pendingReports?.length || 0,
    pendingAppeals: queue?.pendingAppeals?.length || 0,
    pendingContests: queue?.pendingContests?.length || 0,
    pendingVerifications: verifications?.length || 0,
  }

  return <AdminDashboardClient stats={stats} verificationMetrics={verificationMetrics} />
}
