'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

import mockChallengesData from '@/data/mockContests.json'

// Server Action: Get all contests (challenges)
export async function getContests(category?: string) {
  try {
    let filteredData = [...mockChallengesData] as any[];
    if (category) {
      filteredData = filteredData.filter(c => c.category === category);
    }
    return { success: true, data: filteredData }
  } catch (error) {
    console.error('Error fetching contests:', error)
    return { success: false, error: 'Failed to fetch contests' }
  }
}

// Server Action: Get a single contest by ID
export async function getContestById(id: string) {
  try {
    const challenge = mockChallengesData.find(c => c.id === id);

    if (!challenge) {
      return { success: false, error: 'Contest not found' }
    }

    // Enriched mock data for single view
    const data = {
      ...challenge,
      rules: challenge.tags.map((tag, i) => ({ id: `${id}-rule-${i}`, rule: `Follow the ${tag} rule.`, order: i })),
      requirements: [{ min_age: 18, waiver: true, reservation_required: false }],
      nutrition: [{ estimated_calories: 2000, weight: '1.5kg', allergens: ['Gluten', 'Spices'] }],
      contact: [{ phone: '+123456789', website: 'https://example.com' }],
      creator: { id: 'mock-admin', name: 'Mock Admin', email: 'admin@duelicious.com' },
      reviews: [],
      attempts: []
    };

    return {
      success: true,
      data
    }
  } catch (error) {
    console.error('Error fetching contest:', error)
    return { success: false, error: 'Failed to fetch contest' }
  }
}

// Server Action: Create a new contest
export async function createContest(contestData: {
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
}) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()

    if (authError || !authUser) {
      return { success: false, error: 'Not authenticated' }
    }

    // Create the contest (challenge) with pending approval status
    const { data: contest, error: contestError } = await supabase
      .from('challenges')
      .insert({
        title: contestData.title,
        restaurant: contestData.location,
        description: contestData.description || '',
        city: contestData.location, // You might want to parse this better
        country: 'USA', // Default, you might want to get this from location
        latitude: contestData.latitude,
        longitude: contestData.longitude,
        difficulty: 'Intermediate', // Default difficulty
        category: contestData.category || 'Quantity',
        prize: contestData.prizeAmount ? `$${contestData.prizeAmount}` : 'Free meal',
        image: contestData.imageUrl || '',
        tags: [],
        creator_id: authUser.id,
        approval_status: 'pending', // New contests need admin approval
      })
      .select()
      .single()

    if (contestError) throw contestError

    revalidatePath('/contests')
    return { success: true, data: contest }
  } catch (error) {
    console.error('Error creating contest:', error)
    return { success: false, error: 'Failed to create contest' }
  }
}

// Server Action: Update a contest
export async function updateContest(
  id: string,
  contestData: Partial<{
    title: string
    description: string
    location: string
    latitude: number
    longitude: number
    date: Date
    prizeAmount: number
    category: string
    imageUrl: string
  }>
) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()

    if (authError || !authUser) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user owns this contest or is admin
    const { data: challenge } = await supabase
      .from('challenges')
      .select('creator_id')
      .eq('id', id)
      .single()

    if (!challenge) {
      return { success: false, error: 'Contest not found' }
    }

    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', authUser.id)
      .single()

    if (challenge.creator_id !== authUser.id && currentUser?.role !== 'ADMIN') {
      return { success: false, error: 'Unauthorized' }
    }

    // Update the contest
    const updateData: Record<string, unknown> = {}
    if (contestData.title !== undefined) updateData.title = contestData.title
    if (contestData.description !== undefined) updateData.description = contestData.description
    if (contestData.location !== undefined) updateData.restaurant = contestData.location
    if (contestData.latitude !== undefined) updateData.latitude = contestData.latitude
    if (contestData.longitude !== undefined) updateData.longitude = contestData.longitude
    if (contestData.category !== undefined) updateData.category = contestData.category
    if (contestData.prizeAmount !== undefined) updateData.prize = `$${contestData.prizeAmount}`
    if (contestData.imageUrl !== undefined) updateData.image = contestData.imageUrl

    const { data: updatedContest, error } = await supabase
      .from('challenges')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    revalidatePath('/contests')
    revalidatePath(`/contests/${id}`)
    return { success: true, data: updatedContest }
  } catch (error) {
    console.error('Error updating contest:', error)
    return { success: false, error: 'Failed to update contest' }
  }
}

// Server Action: Delete a contest
export async function deleteContest(id: string) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()

    if (authError || !authUser) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user owns this contest or is admin
    const { data: challenge } = await supabase
      .from('challenges')
      .select('creator_id')
      .eq('id', id)
      .single()

    if (!challenge) {
      return { success: false, error: 'Contest not found' }
    }

    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', authUser.id)
      .single()

    if (challenge.creator_id !== authUser.id && currentUser?.role !== 'ADMIN') {
      return { success: false, error: 'Unauthorized' }
    }

    // Delete the contest (cascades to related tables)
    const { error } = await supabase
      .from('challenges')
      .delete()
      .eq('id', id)

    if (error) throw error

    revalidatePath('/contests')
    return { success: true, message: 'Contest deleted successfully' }
  } catch (error) {
    console.error('Error deleting contest:', error)
    return { success: false, error: 'Failed to delete contest' }
  }
}
