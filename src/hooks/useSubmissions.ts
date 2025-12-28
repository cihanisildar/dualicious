'use client'

import { useQuery } from '@tanstack/react-query'
import { getUserSubmissions } from '@/app/actions/submissions'

export function useSubmissions() {
  return useQuery({
    queryKey: ['user-submissions'],
    queryFn: () => getUserSubmissions(),
    staleTime: 30000, // 30 seconds
  })
}

