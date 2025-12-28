'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// Server Action: Create a new user
export async function createUser(formData: {
  name: string
  email: string
  avatar?: string
  bio?: string
}) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !authUser) {
      return { success: false, error: 'Not authenticated' }
    }

    // Create user profile
    const { data: user, error } = await supabase
      .from('users')
      .insert({
        id: authUser.id,
        name: formData.name,
        email: formData.email,
        avatar: formData.avatar || '',
        bio: formData.bio || '',
        role: 'USER'
      })
      .select()
      .single()

    if (error) throw error

    revalidatePath('/users')
    return { success: true, data: user }
  } catch (error) {
    console.error('Error creating user:', error)
    return { success: false, error: 'Failed to create user' }
  }
}

// Server Action: Get all users
export async function getUsers() {
  try {
    const supabase = await createClient()
    
    const { data: users, error } = await supabase
      .from('users')
      .select(`
        id,
        email,
        name,
        avatar,
        bio,
        role,
        created_at
      `)
      .order('created_at', { ascending: false })

    if (error) throw error

    return { success: true, data: users }
  } catch (error) {
    console.error('Error fetching users:', error)
    return { success: false, error: 'Failed to fetch users' }
  }
}

// Server Action: Get a single user by ID
export async function getUserById(id: string) {
  try {
    const supabase = await createClient()
    
    const { data: user, error } = await supabase
      .from('users')
      .select(`
        id,
        email,
        name,
        avatar,
        bio,
        role,
        created_at
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    if (!user) {
      return { success: false, error: 'User not found' }
    }

    // Get user's challenges
    const { data: challenges } = await supabase
      .from('challenges')
      .select('id, title, city, country, created_at')
      .eq('creator_id', id)

    return { 
      success: true, 
      data: {
        ...user,
        challenges: challenges || []
      }
    }
  } catch (error) {
    console.error('Error fetching user:', error)
    return { success: false, error: 'Failed to fetch user' }
  }
}

// Server Action: Get current user profile
export async function getCurrentUser() {
  try {
    const supabase = await createClient()
    
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !authUser) {
      return { success: false, error: 'Not authenticated' }
    }

    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .single()

    if (profileError) throw profileError

    return { success: true, data: profile }
  } catch (error) {
    console.error('Error fetching current user:', error)
    return { success: false, error: 'Failed to fetch current user' }
  }
}

// Server Action: Update a user profile
export async function updateUser(
  formData: Partial<{
    name: string
    avatar: string
    bio: string
  }>
) {
  try {
    const supabase = await createClient()
    
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !authUser) {
      return { success: false, error: 'Not authenticated' }
    }

    const { data: user, error } = await supabase
      .from('users')
      .update(formData)
      .eq('id', authUser.id)
      .select()
      .single()

    if (error) throw error

    revalidatePath('/profile')
    return { success: true, data: user }
  } catch (error) {
    console.error('Error updating user:', error)
    return { success: false, error: 'Failed to update user' }
  }
}

// Server Action: Delete a user (admin only or self)
export async function deleteUser(id: string) {
  try {
    const supabase = await createClient()
    
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !authUser) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user is admin or deleting their own account
    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', authUser.id)
      .single()

    if (currentUser?.role !== 'ADMIN' && authUser.id !== id) {
      return { success: false, error: 'Unauthorized' }
    }

    // Delete from auth.users (this will cascade to public.users)
    const { error } = await supabase.auth.admin.deleteUser(id)

    if (error) throw error

    revalidatePath('/users')
    return { success: true, message: 'User deleted successfully' }
  } catch (error) {
    console.error('Error deleting user:', error)
    return { success: false, error: 'Failed to delete user' }
  }
}

