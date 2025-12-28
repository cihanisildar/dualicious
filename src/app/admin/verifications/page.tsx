import { getPendingBusinessVerifications } from '@/app/actions/rbac'
import VerificationsPageClient from '@/components/admin/VerificationsPageClient'

export default async function VerificationsPage() {
  const result = await getPendingBusinessVerifications()

  if (!result.success) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Failed to load verification requests</p>
        </div>
      </div>
    )
  }

  const verifications = result.data || []

  return <VerificationsPageClient verifications={verifications} />
}
