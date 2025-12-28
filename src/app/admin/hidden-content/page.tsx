import { getModerationQueue } from '@/app/actions/moderation'
import HiddenContentPageClient from '@/components/admin/HiddenContentPageClient'

export default async function HiddenContentPage() {
  const result = await getModerationQueue()

  if (!result.success || !result.data) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Failed to load hidden content</p>
        </div>
      </div>
    )
  }

  const { hiddenChallenges, hiddenReviews, hiddenAttempts } = result.data

  return (
    <HiddenContentPageClient
      hiddenChallenges={hiddenChallenges}
      hiddenReviews={hiddenReviews}
      hiddenAttempts={hiddenAttempts}
    />
  )
}
