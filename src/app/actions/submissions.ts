'use server'

import { createClient } from '@/lib/supabase/server'

type SubmissionStatus = 'pending' | 'approved' | 'rejected';

// Server Action: Get user's submissions
export async function getUserSubmissions() {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const { data: challenges, error } = await supabase
      .from('challenges')
      .select('*')
      .eq('creator_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw error

    // Map database fields to include submission_status
    // verified = approved, active=false = rejected, otherwise pending
    const mappedData = (challenges || []).map(item => ({
      ...item,
      submission_status: (
        item.verified ? 'approved' : 
        item.active === false ? 'rejected' : 
        'pending'
      ) as SubmissionStatus,
      rejection_reason: item.active === false ? 'Did not meet our quality standards' : undefined
    }))

    return { success: true, data: mappedData }
  } catch (error) {
    console.error('Error fetching user submissions:', error)
    return { success: false, error: 'Failed to fetch submissions' }
  }
}

