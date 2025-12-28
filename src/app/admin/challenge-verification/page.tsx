import { Suspense } from 'react'
import ChallengeVerificationClient from '@/components/admin/ChallengeVerificationClient'

export const metadata = {
  title: 'Challenge Verification - Admin Dashboard',
  description: 'Bulk verify challenges and view verification metrics',
}

export default function ChallengeVerificationPage() {
  return (
    <Suspense fallback={<div className="text-center py-12">Loading...</div>}>
      <ChallengeVerificationClient />
    </Suspense>
  )
}
