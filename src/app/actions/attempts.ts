'use server'

import { createClient } from '@/lib/supabase/server'

// Server Action: Get user's attempts
export async function getUserAttempts(filters?: {
  result?: 'all' | 'won' | 'lost'
  type?: string
  country?: string
  search?: string
}) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    let query = supabase
      .from('attempts')
      .select(`
        *,
        challenges(
          id,
          title,
          restaurant,
          city,
          country,
          category,
          difficulty,
          image,
          prize,
          time_limit,
          nutrition:nutrition_info(
            weight,
            estimated_calories
          )
        )
      `)
      .eq('user_id', user.id)
      .order('attempted_at', { ascending: false })

    // Apply result filter
    if (filters?.result === 'won') {
      query = query.eq('success', true)
    } else if (filters?.result === 'lost') {
      query = query.eq('success', false)
    }

    const { data: attempts, error } = await query

    if (error) {
      console.error('Supabase query error:', error)
      throw error
    }

    // Apply filters in memory (since we can't filter nested fields easily in Supabase)
    // Handle the relationship - Supabase might return it as 'challenges' (plural) or as an array
    let filteredAttempts = (attempts || []).map((attempt: any) => {
      // The relationship might be returned as 'challenges' (plural) or 'challenge'
      let challenge = attempt.challenges || attempt.challenge;
      
      // If it's an array, take the first one
      if (Array.isArray(challenge)) {
        challenge = challenge[0] || null;
      }
      
      return {
        ...attempt,
        challenge: challenge
      };
    }).filter((attempt: any) => attempt.challenge !== null);
    
    // Apply search filter
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase()
      filteredAttempts = filteredAttempts.filter((attempt: any) => {
        const challenge = attempt.challenge
        if (!challenge) return false
        
        return (
          challenge.title?.toLowerCase().includes(searchLower) ||
          challenge.restaurant?.toLowerCase().includes(searchLower) ||
          challenge.city?.toLowerCase().includes(searchLower) ||
          challenge.country?.toLowerCase().includes(searchLower)
        )
      })
    }

    // Apply type filter (category)
    if (filters?.type && filters.type !== 'All Types') {
      filteredAttempts = filteredAttempts.filter((attempt: any) => 
        attempt.challenge?.category === filters.type
      )
    }

    // Apply country filter
    if (filters?.country) {
      filteredAttempts = filteredAttempts.filter((attempt: any) => 
        attempt.challenge?.country === filters.country
      )
    }

    return { success: true, data: filteredAttempts }
  } catch (error) {
    console.error('Error fetching user attempts:', error)
    return { success: false, error: 'Failed to fetch attempts' }
  }
}

