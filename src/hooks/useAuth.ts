'use client'

import { useQuery } from '@tanstack/react-query'
import { getCurrentUser } from '@/app/actions/auth'

// Hook: Get current user and profile
export function useCurrentUser() {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      // Mocked user for development without server requests
      return {
        user: {
          id: 'mock-admin',
          email: 'admin@duelicious.com',
          name: 'Mock Admin',
        },
        profile: {
          id: 'mock-admin',
          name: 'Mock Admin',
          role: 'ADMIN',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      }
    },
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })
}

