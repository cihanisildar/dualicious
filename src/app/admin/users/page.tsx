import { getAllUsers } from '@/app/actions/rbac'
import UsersPageClient from '@/components/admin/UsersPageClient'

export default async function UsersPage() {
  const result = await getAllUsers()

  if (!result.success) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Failed to load users</p>
        </div>
      </div>
    )
  }

  const users = result.data || []

  return <UsersPageClient users={users} />
}
