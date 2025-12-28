'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getUsers, createUser, updateUser, deleteUser } from '@/app/actions/users'

// Type definitions
interface User {
  id: string
  email: string
  name: string | null
  createdAt: Date
}

// ============================================
// SERVER ACTIONS
// ============================================

// Hook: Fetch all users
export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const result = await getUsers()
      if (!result.success) {
        throw new Error(result.error)
      }
      return result.data
    },
  })
}

// Hook: Create user
export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userData: {
      email: string
      name: string
      password: string
    }) => {
      const result = await createUser({
        email: userData.email,
        name: userData.name,
        avatar: '',
        bio: ''
      })
      if (!result.success) {
        throw new Error(result.error)
      }
      return result.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

// Hook: Update user
export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      ...userData
    }: {
      id: string
    } & Partial<{
      email: string
      name: string
    }>) => {
      const result = await updateUser(userData)
      if (!result.success) {
        throw new Error(result.error)
      }
      return result.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

// Hook: Delete user
export function useDeleteUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteUser(id)
      if (!result.success) {
        throw new Error(result.error)
      }
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

