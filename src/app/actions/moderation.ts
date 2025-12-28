'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { ModerationAction } from '@/types/reporting'

/**
 * Server Action: Moderate a challenge (approve, remove, restore)
 * Admin/Moderator only
 */
export async function moderateChallenge(data: {
  challengeId: string
  action: 'approve' | 'remove' | 'restore'
  reason?: string
  reportIds?: string[]
}) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user is admin/moderator
    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MODERATOR') {
      return { success: false, error: 'Unauthorized. Admin or Moderator role required.' }
    }

    // Get current challenge state
    const { data: challenge } = await supabase
      .from('challenges')
      .select('*')
      .eq('id', data.challengeId)
      .single()

    if (!challenge) {
      return { success: false, error: 'Challenge not found' }
    }

    // Save previous state for rollback
    const previousState = {
      moderation_status: challenge.moderation_status,
      active: challenge.active,
      report_count: challenge.report_count,
    }

    let updateData: { moderation_status: string; active: boolean; report_count?: number } = {
      moderation_status: 'active',
      active: true,
    }
    let moderationAction: ModerationAction
    let actionReason = data.reason || ''

    switch (data.action) {
      case 'approve':
        // Approve: Mark as active, reset report count, mark reports as rejected
        updateData = {
          moderation_status: 'active',
          active: true,
          report_count: 0,
        }
        moderationAction = 'admin_approved'
        actionReason = actionReason || 'Approved by moderator - content is legitimate'
        break

      case 'remove':
        // Remove: Mark as removed, keep hidden
        updateData = {
          moderation_status: 'removed',
          active: false,
        }
        moderationAction = 'admin_removed'
        actionReason = actionReason || 'Removed by moderator - violates guidelines'
        break

      case 'restore':
        // Restore: Reactivate previously removed content
        updateData = {
          moderation_status: 'active',
          active: true,
          report_count: 0,
        }
        moderationAction = 'admin_approved'
        actionReason = actionReason || 'Restored by moderator after appeal'
        break

      default:
        return { success: false, error: 'Invalid action' }
    }

    // Update the challenge
    const { error: updateError } = await supabase
      .from('challenges')
      .update(updateData)
      .eq('id', data.challengeId)

    if (updateError) throw updateError

    // Log the moderation action
    const { error: logError } = await supabase
      .from('moderation_log')
      .insert({
        challenge_id: data.challengeId,
        action: moderationAction,
        moderator_id: user.id,
        reason: actionReason,
        previous_state: previousState,
      })

    if (logError) throw logError

    // Update related reports if provided
    if (data.reportIds && data.reportIds.length > 0) {
      const reportStatus = data.action === 'approve' ? 'rejected' : 'approved'
      const adminNotes =
        data.action === 'approve'
          ? 'Content reviewed and approved - reports are invalid'
          : 'Content removed based on reports'

      await supabase
        .from('reports')
        .update({
          status: reportStatus,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          admin_notes: adminNotes,
        })
        .in('id', data.reportIds)
    }

    revalidatePath('/contests')
    revalidatePath(`/contests/${data.challengeId}`)
    revalidatePath('/admin/moderation')

    return {
      success: true,
      message: `Challenge ${data.action}d successfully`,
    }
  } catch (error) {
    console.error('Error moderating challenge:', error)
    return { success: false, error: 'Failed to moderate challenge' }
  }
}

/**
 * Server Action: Moderate a review (approve, remove, restore)
 * Admin/Moderator only
 */
export async function moderateReview(data: {
  reviewId: string
  action: 'approve' | 'remove' | 'restore'
  reason?: string
  reportIds?: string[]
}) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user is admin/moderator
    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MODERATOR') {
      return { success: false, error: 'Unauthorized. Admin or Moderator role required.' }
    }

    // Get current review state
    const { data: review } = await supabase
      .from('reviews')
      .select('*')
      .eq('id', data.reviewId)
      .single()

    if (!review) {
      return { success: false, error: 'Review not found' }
    }

    // Save previous state for rollback
    const previousState = {
      moderation_status: review.moderation_status,
      report_count: review.report_count,
    }

    let updateData: { moderation_status: string; report_count?: number } = {
      moderation_status: 'active',
    }
    let moderationAction: ModerationAction
    let actionReason = data.reason || ''

    switch (data.action) {
      case 'approve':
        updateData = {
          moderation_status: 'active',
          report_count: 0,
        }
        moderationAction = 'admin_approved'
        actionReason = actionReason || 'Approved by moderator - review is legitimate'
        break

      case 'remove':
        updateData = {
          moderation_status: 'removed',
        }
        moderationAction = 'admin_removed'
        actionReason = actionReason || 'Removed by moderator - violates guidelines'
        break

      case 'restore':
        updateData = {
          moderation_status: 'active',
          report_count: 0,
        }
        moderationAction = 'admin_approved'
        actionReason = actionReason || 'Restored by moderator after appeal'
        break

      default:
        return { success: false, error: 'Invalid action' }
    }

    // Update the review
    const { error: updateError } = await supabase
      .from('reviews')
      .update(updateData)
      .eq('id', data.reviewId)

    if (updateError) throw updateError

    // Log the moderation action
    const { error: logError } = await supabase
      .from('moderation_log')
      .insert({
        review_id: data.reviewId,
        action: moderationAction,
        moderator_id: user.id,
        reason: actionReason,
        previous_state: previousState,
      })

    if (logError) throw logError

    // Update related reports if provided
    if (data.reportIds && data.reportIds.length > 0) {
      const reportStatus = data.action === 'approve' ? 'rejected' : 'approved'
      const adminNotes =
        data.action === 'approve'
          ? 'Review approved - reports are invalid'
          : 'Review removed based on reports'

      await supabase
        .from('reports')
        .update({
          status: reportStatus,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          admin_notes: adminNotes,
        })
        .in('id', data.reportIds)
    }

    revalidatePath('/contests')
    revalidatePath('/admin/moderation')

    return {
      success: true,
      message: `Review ${data.action}d successfully`,
    }
  } catch (error) {
    console.error('Error moderating review:', error)
    return { success: false, error: 'Failed to moderate review' }
  }
}

/**
 * Server Action: Process an appeal (approve or reject)
 * Admin/Moderator only
 */
export async function processAppeal(data: {
  appealId: string
  action: 'approve' | 'reject'
  adminResponse?: string
}) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user is admin/moderator
    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MODERATOR') {
      return { success: false, error: 'Unauthorized. Admin or Moderator role required.' }
    }

    // Get the appeal
    const { data: appeal } = await supabase
      .from('appeals')
      .select('*')
      .eq('id', data.appealId)
      .single()

    if (!appeal) {
      return { success: false, error: 'Appeal not found' }
    }

    // Update appeal status
    const { error: updateError } = await supabase
      .from('appeals')
      .update({
        status: data.action === 'approve' ? 'approved' : 'rejected',
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
        admin_response: data.adminResponse || '',
      })
      .eq('id', data.appealId)

    if (updateError) throw updateError

    // If appeal approved, restore the content
    if (data.action === 'approve') {
      if (appeal.challenge_id) {
        await moderateChallenge({
          challengeId: appeal.challenge_id,
          action: 'restore',
          reason: `Appeal approved: ${data.adminResponse || 'Content restored after review'}`,
        })

        // Log in moderation log
        await supabase.from('moderation_log').insert({
          challenge_id: appeal.challenge_id,
          action: 'appeal_approved',
          moderator_id: user.id,
          reason: data.adminResponse || 'Appeal approved - content restored',
        })
      } else if (appeal.review_id) {
        await moderateReview({
          reviewId: appeal.review_id,
          action: 'restore',
          reason: `Appeal approved: ${data.adminResponse || 'Review restored after review'}`,
        })

        // Log in moderation log
        await supabase.from('moderation_log').insert({
          review_id: appeal.review_id,
          action: 'appeal_approved',
          moderator_id: user.id,
          reason: data.adminResponse || 'Appeal approved - review restored',
        })
      }
    } else {
      // Log appeal rejection
      if (appeal.challenge_id) {
        await supabase.from('moderation_log').insert({
          challenge_id: appeal.challenge_id,
          action: 'appeal_rejected',
          moderator_id: user.id,
          reason: data.adminResponse || 'Appeal rejected',
        })
      } else if (appeal.review_id) {
        await supabase.from('moderation_log').insert({
          review_id: appeal.review_id,
          action: 'appeal_rejected',
          moderator_id: user.id,
          reason: data.adminResponse || 'Appeal rejected',
        })
      }
    }

    revalidatePath('/admin/moderation')
    revalidatePath('/contests')

    return {
      success: true,
      message: `Appeal ${data.action}d successfully`,
    }
  } catch (error) {
    console.error('Error processing appeal:', error)
    return { success: false, error: 'Failed to process appeal' }
  }
}

/**
 * Server Action: Moderate an attempt (approve, remove, restore)
 * Admin/Moderator only
 */
export async function moderateAttempt(data: {
  attemptId: string
  action: 'approve' | 'remove' | 'restore'
  reason?: string
  reportIds?: string[]
}) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user is admin/moderator
    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MODERATOR') {
      return { success: false, error: 'Unauthorized. Admin or Moderator role required.' }
    }

    // Get current attempt state
    const { data: attempt } = await supabase
      .from('attempts')
      .select('*')
      .eq('id', data.attemptId)
      .single()

    if (!attempt) {
      return { success: false, error: 'Attempt not found' }
    }

    // Save previous state for rollback
    const previousState = {
      moderation_status: attempt.moderation_status,
      report_count: attempt.report_count,
    }

    let updateData: { moderation_status: string; report_count?: number } = {
      moderation_status: 'active',
    }
    let moderationAction: ModerationAction
    let actionReason = data.reason || ''

    switch (data.action) {
      case 'approve':
        updateData = {
          moderation_status: 'active',
          report_count: 0,
        }
        moderationAction = 'admin_approved'
        actionReason = actionReason || 'Approved by moderator - attempt is legitimate'
        break

      case 'remove':
        updateData = {
          moderation_status: 'removed',
        }
        moderationAction = 'admin_removed'
        actionReason = actionReason || 'Removed by moderator - violates guidelines'
        break

      case 'restore':
        updateData = {
          moderation_status: 'active',
          report_count: 0,
        }
        moderationAction = 'admin_approved'
        actionReason = actionReason || 'Restored by moderator after review'
        break

      default:
        return { success: false, error: 'Invalid action' }
    }

    // Update the attempt
    const { error: updateError } = await supabase
      .from('attempts')
      .update(updateData)
      .eq('id', data.attemptId)

    if (updateError) throw updateError

    // Log the moderation action (attempt_id support needed in moderation_log)
    const { error: logError } = await supabase
      .from('moderation_log')
      .insert({
        action: moderationAction,
        moderator_id: user.id,
        reason: actionReason,
        previous_state: previousState,
      })

    if (logError) {
      // Log error but don't fail - moderation_log might not have attempt_id yet
      console.warn('Could not log attempt moderation:', logError)
    }

    // Update related reports if provided
    if (data.reportIds && data.reportIds.length > 0) {
      const reportStatus = data.action === 'approve' ? 'rejected' : 'resolved'
      const { error: reportUpdateError } = await supabase
        .from('reports')
        .update({ status: reportStatus, reviewed_by: user.id, reviewed_at: new Date().toISOString() })
        .in('id', data.reportIds)

      if (reportUpdateError) {
        console.warn('Could not update reports:', reportUpdateError)
      }
    }

    // Revalidate relevant paths
    if (attempt.challenge_id) {
      revalidatePath(`/contests/${attempt.challenge_id}`)
    }
    revalidatePath('/admin')

    return { success: true, message: `Attempt ${data.action === 'approve' ? 'approved' : data.action === 'restore' ? 'restored' : 'removed'} successfully` }
  } catch (error) {
    console.error('Error moderating attempt:', error)
    return { success: false, error: 'Failed to moderate attempt' }
  }
}

/**
 * Server Action: Get moderation queue (hidden content, pending reports)
 * Admin/Moderator only
 */
export async function getModerationQueue() {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user is admin/moderator
    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MODERATOR') {
      return { success: false, error: 'Unauthorized' }
    }

    // Get hidden challenges
    const { data: hiddenChallenges } = await supabase
      .from('challenges')
      .select(`
        *,
        creator:users!challenges_creator_id_fkey(id, name, email, avatar)
      `)
      .eq('moderation_status', 'hidden')
      .order('updated_at', { ascending: false })

    // Get hidden reviews
    const { data: hiddenReviews } = await supabase
      .from('reviews')
      .select(`
        *,
        user:users(id, name, email, avatar),
        challenge:challenges(id, title, restaurant)
      `)
      .eq('moderation_status', 'hidden')
      .order('updated_at', { ascending: false })

    // Get hidden attempts
    const { data: hiddenAttempts } = await supabase
      .from('attempts')
      .select(`
        *,
        user:users(id, name, email, avatar),
        challenge:challenges(id, title, restaurant)
      `)
      .eq('moderation_status', 'hidden')
      .order('updated_at', { ascending: false })

    // Get pending appeals
    const { data: pendingAppeals } = await supabase
      .from('appeals')
      .select(`
        *,
        appellant:users!appeals_appellant_id_fkey(id, name, email, avatar),
        challenge:challenges(id, title, restaurant),
        review:reviews(id, comment)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: true })

    // Get pending reports
    const { data: pendingReports } = await supabase
      .from('reports')
      .select(`
        *,
        reporter:users!reports_reporter_id_fkey(id, name, email, avatar),
        challenge:challenges(id, title, restaurant, report_count),
        review:reviews(id, comment, report_count)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: true })

    // Get pending contests (awaiting approval)
    const { data: pendingContests } = await supabase
      .from('challenges')
      .select(`
        *,
        creator:users!challenges_creator_id_fkey(id, name, email, avatar)
      `)
      .eq('approval_status', 'pending')
      .order('created_at', { ascending: true })

    return {
      success: true,
      data: {
        hiddenChallenges: hiddenChallenges || [],
        hiddenReviews: hiddenReviews || [],
        hiddenAttempts: hiddenAttempts || [],
        pendingAppeals: pendingAppeals || [],
        pendingReports: pendingReports || [],
        pendingContests: pendingContests || [],
      },
    }
  } catch (error) {
    console.error('Error fetching moderation queue:', error)
    return { success: false, error: 'Failed to fetch moderation queue' }
  }
}

/**
 * Server Action: Get moderation history
 * Admin/Moderator only
 */
export async function getModerationHistory(limit: number = 50) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user is admin/moderator
    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MODERATOR') {
      return { success: false, error: 'Unauthorized' }
    }

    const { data: history, error } = await supabase
      .from('moderation_log')
      .select(`
        *,
        moderator:users(id, name, email),
        challenge:challenges(id, title, restaurant),
        review:reviews(id, comment)
      `)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error

    return { success: true, data: history || [] }
  } catch (error) {
    console.error('Error fetching moderation history:', error)
    return { success: false, error: 'Failed to fetch moderation history' }
  }
}

/**
 * Server Action: Get pending contests (approval_status = 'pending')
 * Admin/Moderator only
 */
export async function getPendingContests() {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user is admin/moderator
    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MODERATOR') {
      return { success: false, error: 'Unauthorized. Admin or Moderator role required.' }
    }

    // Get pending contests
    const { data: pendingContests, error } = await supabase
      .from('challenges')
      .select(`
        *,
        creator:users!challenges_creator_id_fkey(id, name, email, avatar)
      `)
      .eq('approval_status', 'pending')
      .order('created_at', { ascending: true })

    if (error) throw error

    return { success: true, data: pendingContests || [] }
  } catch (error) {
    console.error('Error fetching pending contests:', error)
    return { success: false, error: 'Failed to fetch pending contests' }
  }
}

/**
 * Server Action: Approve a contest
 * Admin/Moderator only
 */
export async function approveContest(contestId: string, reviewNotes?: string) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user is admin/moderator
    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MODERATOR') {
      return { success: false, error: 'Unauthorized. Admin or Moderator role required.' }
    }

    // Update the contest
    const { error: updateError } = await supabase
      .from('challenges')
      .update({
        approval_status: 'approved',
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', contestId)

    if (updateError) throw updateError

    // Log the approval action
    const { error: logError } = await supabase
      .from('moderation_log')
      .insert({
        challenge_id: contestId,
        action: 'contest_approved',
        moderator_id: user.id,
        reason: reviewNotes || 'Contest approved for publication',
      })

    if (logError) throw logError

    revalidatePath('/contests')
    revalidatePath(`/contests/${contestId}`)
    revalidatePath('/admin/moderation')

    return {
      success: true,
      message: 'Contest approved successfully',
    }
  } catch (error) {
    console.error('Error approving contest:', error)
    return { success: false, error: 'Failed to approve contest' }
  }
}

/**
 * Server Action: Reject a contest
 * Admin/Moderator only
 */
export async function rejectContest(contestId: string, rejectionReason?: string) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Check if user is admin/moderator
    const { data: currentUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MODERATOR') {
      return { success: false, error: 'Unauthorized. Admin or Moderator role required.' }
    }

    // Update the contest
    const { error: updateError } = await supabase
      .from('challenges')
      .update({
        approval_status: 'rejected',
        rejection_reason: rejectionReason || 'Contest does not meet guidelines',
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', contestId)

    if (updateError) throw updateError

    // Log the rejection action
    const { error: logError } = await supabase
      .from('moderation_log')
      .insert({
        challenge_id: contestId,
        action: 'contest_rejected',
        moderator_id: user.id,
        reason: rejectionReason || 'Contest rejected - does not meet guidelines',
      })

    if (logError) throw logError

    revalidatePath('/admin/moderation')

    return {
      success: true,
      message: 'Contest rejected',
    }
  } catch (error) {
    console.error('Error rejecting contest:', error)
    return { success: false, error: 'Failed to reject contest' }
  }
}
