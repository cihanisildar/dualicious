import { getModerationQueue } from '@/app/actions/moderation'
import ModerationPageClient from '@/components/admin/ModerationPageClient'

export default async function ModerationPage() {
  const result = await getModerationQueue()

  if (!result.success || !result.data) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Failed to load moderation queue</p>
        </div>
      </div>
    )
  }

  const { pendingReports, pendingAppeals, pendingContests } = result.data

  return (
    <ModerationPageClient
      pendingReports={pendingReports}
      pendingAppeals={pendingAppeals}
      pendingContests={pendingContests}
    />
  )
}
