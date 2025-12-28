'use client'

import { useQuery } from '@tanstack/react-query'
import { getUserAttempts } from '@/app/actions/attempts'

interface AttemptFilters {
  result?: 'all' | 'won' | 'lost'
  type?: string
  country?: string
  search?: string
}

export function useAttempts(filters?: AttemptFilters) {
  return useQuery({
    queryKey: ['user-attempts', filters],
    queryFn: () => getUserAttempts(filters),
    staleTime: 30000, // 30 seconds
  })
}

