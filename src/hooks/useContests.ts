'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import mockChallengesData from '@/data/mockContests.json'
import { ChallengeResponse } from '@/types/database'
import { createContest, updateContest, deleteContest } from '@/app/actions/contests'

// Type definitions
interface Contest {
  id: string
  title: string
  description?: string
  location: string
  latitude: number
  longitude: number
  date: Date
  prizeAmount?: number
  category?: string
  imageUrl?: string
  userId: string
  user: {
    id: string
    name: string | null
    email: string
  }
  createdAt: Date
  updatedAt: Date
}

// ============================================
// SERVER ACTIONS
// ============================================

// Hook: Fetch all contests
export function useContests(category?: string) {
  return useQuery({
    queryKey: ['contests', category],
    queryFn: async () => {
      let filteredData = [...mockChallengesData] as unknown as ChallengeResponse[];
      if (category) {
        filteredData = filteredData.filter(c => c.category === category);
      }
      return filteredData;
    },
    staleTime: Infinity,
  })
}

// Hook: Fetch all challenges
export function useChallenges(filters?: {
  category?: 'Quantity' | 'Spicy' | 'Speed' | 'Unique' | 'Team' | 'Sweet'
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Legendary'
  country?: string
  city?: string
  verified?: boolean
}) {
  return useQuery({
    queryKey: ['challenges', filters],
    queryFn: async () => {
      let filteredData = [...mockChallengesData] as unknown as ChallengeResponse[];

      if (filters) {
        if (filters.category) {
          filteredData = filteredData.filter(c => c.category === filters.category);
        }
        if (filters.country && filters.country !== 'all') {
          filteredData = filteredData.filter(c => c.country.toLowerCase() === filters.country?.toLowerCase());
        }
        if (filters.city) {
          filteredData = filteredData.filter(c => c.city.toLowerCase() === filters.city?.toLowerCase());
        }
        if (filters.verified !== undefined) {
          filteredData = filteredData.filter(c => c.verified === filters.verified);
        }
      }

      return filteredData;
    },
    staleTime: Infinity,
  })
}

// Hook: Create contest
export function useCreateContest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (contestData: {
      title: string
      description?: string
      location: string
      latitude: number
      longitude: number
      date: Date
      prizeAmount?: number
      category?: string
      imageUrl?: string
      userId: string
    }) => {
      const result = await createContest(contestData)
      if (!result.success) {
        throw new Error(result.error)
      }
      return result.data
    },
    onSuccess: () => {
      // Invalidate contests queries
      queryClient.invalidateQueries({ queryKey: ['contests'] })
    },
  })
}

// Hook: Update contest
export function useUpdateContest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      ...contestData
    }: {
      id: string
    } & Partial<{
      title: string
      description: string
      location: string
      latitude: number
      longitude: number
      date: Date
      prizeAmount: number
      category: string
      imageUrl: string
    }>) => {
      const result = await updateContest(id, contestData)
      if (!result.success) {
        throw new Error(result.error)
      }
      return result.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contests'] })
    },
  })
}

// Hook: Delete contest
export function useDeleteContest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteContest(id)
      if (!result.success) {
        throw new Error(result.error)
      }
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contests'] })
    },
  })
}

