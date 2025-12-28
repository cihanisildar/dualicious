'use client'

import { useState } from 'react'
import {
  useContests,
  useCreateContest,
  useUpdateContest,
  useDeleteContest,
} from '@/hooks/useContests'

/**
 * Example component showing how to use TanStack Query + Server Actions
 * for fetching and mutating data directly from the server
 */
export default function ContestExampleServerAction() {
  const [category, setCategory] = useState<string>()

  // Fetch contests using Server Action
  const { data: contests, isLoading, error } = useContests(category)

  // Mutations using Server Actions
  const createMutation = useCreateContest()
  const updateMutation = useUpdateContest()
  const deleteMutation = useDeleteContest()

  const handleCreateContest = () => {
    createMutation.mutate({
      title: 'New Contest (Server Action)',
      description: 'Created using Server Action',
      location: 'San Francisco, CA',
      latitude: 37.7749,
      longitude: -122.4194,
      date: new Date(),
      prizeAmount: 2000,
      category: 'Food',
      userId: 'user-id-here', // Replace with actual user ID
    })
  }

  const handleUpdateContest = (id: string) => {
    updateMutation.mutate({
      id,
      title: 'Updated via Server Action',
    })
  }

  const handleDeleteContest = (id: string) => {
    if (confirm('Are you sure you want to delete this contest?')) {
      deleteMutation.mutate(id)
    }
  }

  if (isLoading) return <div>Loading contests...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Contests (Using Server Actions)</h2>

      <div className="mb-4">
        <button
          onClick={handleCreateContest}
          disabled={createMutation.isPending}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
        >
          {createMutation.isPending ? 'Creating...' : 'Create Contest'}
        </button>
      </div>

      <div className="space-y-4">
        {contests?.map((contest) => (
          <div key={contest.id} className="border p-4 rounded">
            <h3 className="text-xl font-semibold">{contest.title}</h3>
            <p className="text-gray-600">{contest.city}, {contest.country}</p>
            <p className="text-sm text-gray-500">{contest.description}</p>
            <div className="mt-2 space-x-2">
              <button
                onClick={() => handleUpdateContest(contest.id)}
                disabled={updateMutation.isPending}
                className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600"
              >
                Update
              </button>
              <button
                onClick={() => handleDeleteContest(contest.id)}
                disabled={deleteMutation.isPending}
                className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

