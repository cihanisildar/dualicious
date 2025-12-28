'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { ReportType, ReportSubmission, AppealSubmission, ReportAbuseCheck } from '@/types/reporting'
import { checkRateLimit, RATE_LIMITS } from '@/lib/rate-limit'

/**
 * Server Action: Submit a report for a challenge, review, or attempt
 */
export async function submitReport(data: {
  challengeId?: string
  reviewId?: string
  attemptId?: string
  reportType: ReportType
  reason: string
}) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Rate limit report submissions
    const rateLimit = await checkRateLimit(`report:submit:${user.id}`, RATE_LIMITS.REPORT_SUBMIT)
    if (!rateLimit.allowed) {
      return { success: false, error: rateLimit.error }
    }

    // Validate input
    if (!data.challengeId && !data.reviewId && !data.attemptId) {
      return { success: false, error: 'Either challengeId, reviewId, or attemptId is required' }
    }

    // Count how many IDs are provided
    const idCount = [data.challengeId, data.reviewId, data.attemptId].filter(Boolean).length
    if (idCount > 1) {
      return { success: false, error: 'Cannot report multiple items at once' }
    }

    if (!data.reason || data.reason.trim().length < 10) {
      return { success: false, error: 'Please provide a detailed reason (at least 10 characters)' }
    }

    // Check for report abuse
    const abuseCheck = await checkReportAbuse(user.id)
    if (abuseCheck.isAbuse) {
      return {
        success: false,
        error: 'You have submitted too many reports recently. Please wait before submitting more.',
      }
    }

    // Check if user already reported this item
    let existingReport
    if (data.challengeId) {
      const { data: existing } = await supabase
        .from('reports')
        .select('id')
        .eq('reporter_id', user.id)
        .eq('challenge_id', data.challengeId)
        .single()
      existingReport = existing
    } else if (data.reviewId) {
      const { data: existing } = await supabase
        .from('reports')
        .select('id')
        .eq('reporter_id', user.id)
        .eq('review_id', data.reviewId)
        .single()
      existingReport = existing
    } else if (data.attemptId) {
      const { data: existing } = await supabase
        .from('reports')
        .select('id')
        .eq('reporter_id', user.id)
        .eq('attempt_id', data.attemptId)
        .single()
      existingReport = existing
    }

    if (existingReport) {
      return { success: false, error: 'You have already reported this item' }
    }

    // Prevent users from reporting their own content
    if (data.challengeId) {
      const { data: challenge } = await supabase
        .from('challenges')
        .select('creator_id')
        .eq('id', data.challengeId)
        .single()

      if (challenge?.creator_id === user.id) {
        return { success: false, error: 'You cannot report your own challenge' }
      }
    } else if (data.reviewId) {
      const { data: review } = await supabase
        .from('reviews')
        .select('user_id')
        .eq('id', data.reviewId)
        .single()

      if (review?.user_id === user.id) {
        return { success: false, error: 'You cannot report your own review' }
      }
    } else if (data.attemptId) {
      const { data: attempt } = await supabase
        .from('attempts')
        .select('user_id')
        .eq('id', data.attemptId)
        .single()

      if (attempt?.user_id === user.id) {
        return { success: false, error: 'You cannot report your own attempt' }
      }
    }

    // Create the report
    const { data: report, error: reportError } = await supabase
      .from('reports')
      .insert({
        challenge_id: data.challengeId,
        review_id: data.reviewId,
        attempt_id: data.attemptId,
        reporter_id: user.id,
        report_type: data.reportType,
        reason: data.reason.trim(),
        status: 'pending',
      })
      .select()
      .single()

    if (reportError) throw reportError

    // Note: The database trigger will automatically:
    // 1. Increment report_count
    // 2. Auto-hide if >= 5 reports
    // 3. Log the action in moderation_log

    revalidatePath('/contests')
    if (data.challengeId) {
      revalidatePath(`/contests/${data.challengeId}`)
    } else if (data.attemptId) {
      // Get challenge ID from attempt to revalidate the contest page
      const { data: attempt } = await supabase
        .from('attempts')
        .select('challenge_id')
        .eq('id', data.attemptId)
        .single()
      if (attempt?.challenge_id) {
        revalidatePath(`/contests/${attempt.challenge_id}`)
      }
    }

    return {
      success: true,
      message: 'Report submitted successfully. Our team will review it shortly.',
      data: report,
    }
  } catch (error) {
    console.error('Error submitting report:', error)
    return { success: false, error: 'Failed to submit report' }
  }
}

/**
 * Server Action: Check if current user has reported specific attempts
 */
export async function getUserAttemptReports(attemptIds: string[]) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: true, data: {} } // Return empty if not authenticated
    }

    if (!attemptIds || attemptIds.length === 0) {
      return { success: true, data: {} }
    }

    // Fetch reports for these attempts by current user
    const { data: reports, error } = await supabase
      .from('reports')
      .select('attempt_id, report_type, status, created_at')
      .eq('reporter_id', user.id)
      .in('attempt_id', attemptIds)

    if (error) throw error

    // Create a map of attempt_id -> report info
    const reportMap: Record<string, { report_type: string; status: string; created_at: string }> = {}
    
    if (reports) {
      reports.forEach((report) => {
        if (report.attempt_id) {
          reportMap[report.attempt_id] = {
            report_type: report.report_type,
            status: report.status,
            created_at: report.created_at,
          }
        }
      })
    }

    return { success: true, data: reportMap }
  } catch (error) {
    console.error('Error fetching user attempt reports:', error)
    return { success: false, error: 'Failed to fetch report status', data: {} }
  }
}

/**
 * Server Action: Check if a user is abusing the report system
 */
export async function checkReportAbuse(userId: string): Promise<ReportAbuseCheck> {
  try {
    const supabase = await createClient()

    // Try target_user_id first (secure version), then fallback to user_id (older version)
    let result = await supabase.rpc('check_report_abuse', { target_user_id: userId })
    
    // If that fails, try the older parameter name
    if (result.error && result.error.code === 'PGRST202') {
      result = await supabase.rpc('check_report_abuse', { user_id: userId })
    }
    
    const { data, error } = result

    if (error) throw error

    return data?.[0] || { isAbuse: false, reportCount24h: 0, reportCount7d: 0 }
  } catch (error) {
    console.error('Error checking report abuse:', error)
    return { isAbuse: false, reportCount24h: 0, reportCount7d: 0 }
  }
}

/**
 * Server Action: Get reports for a specific item
 */
export async function getReports(params: { challengeId?: string; reviewId?: string; attemptId?: string }) {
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

    let query = supabase
      .from('reports')
      .select(`
        *,
        reporter:users!reports_reporter_id_fkey(id, name, email, avatar),
        reviewer:users!reports_reviewed_by_fkey(id, name, email, avatar)
      `)
      .order('created_at', { ascending: false })

    if (params.challengeId) {
      query = query.eq('challenge_id', params.challengeId)
    }

    if (params.reviewId) {
      query = query.eq('review_id', params.reviewId)
    }

    if (params.attemptId) {
      query = query.eq('attempt_id', params.attemptId)
    }

    const { data: reports, error } = await query

    if (error) throw error

    return { success: true, data: reports }
  } catch (error) {
    console.error('Error fetching reports:', error)
    return { success: false, error: 'Failed to fetch reports' }
  }
}

/**
 * Server Action: Get all pending reports (admin only)
 */
export async function getPendingReports() {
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

    const { data: reports, error } = await supabase
      .from('reports')
      .select(`
        *,
        reporter:users!reports_reporter_id_fkey(id, name, email, avatar),
        challenge:challenges(id, title, restaurant, creator_id, report_count, moderation_status),
        review:reviews(id, comment, user_id, report_count, moderation_status),
        attempt:attempts(id, comment, user_id, report_count, moderation_status)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (error) throw error

    return { success: true, data: reports }
  } catch (error) {
    console.error('Error fetching pending reports:', error)
    return { success: false, error: 'Failed to fetch pending reports' }
  }
}

/**
 * Server Action: Submit an appeal
 */
export async function submitAppeal(data: {
  challengeId?: string
  reviewId?: string
  attemptId?: string
  reason: string
  evidence?: string
}) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Rate limit appeal submissions
    const rateLimit = await checkRateLimit(`appeal:submit:${user.id}`, RATE_LIMITS.APPEAL_SUBMIT)
    if (!rateLimit.allowed) {
      return { success: false, error: rateLimit.error }
    }

    // Validate input
    if (!data.challengeId && !data.reviewId && !data.attemptId) {
      return { success: false, error: 'Either challengeId, reviewId, or attemptId is required' }
    }

    // Count how many IDs are provided
    const idCount = [data.challengeId, data.reviewId, data.attemptId].filter(Boolean).length
    if (idCount > 1) {
      return { success: false, error: 'Cannot appeal multiple items at once' }
    }

    if (!data.reason || data.reason.trim().length < 20) {
      return { success: false, error: 'Please provide a detailed explanation (at least 20 characters)' }
    }

    // Verify user owns the content
    if (data.challengeId) {
      const { data: challenge } = await supabase
        .from('challenges')
        .select('creator_id, moderation_status')
        .eq('id', data.challengeId)
        .single()

      if (!challenge) {
        return { success: false, error: 'Challenge not found' }
      }

      if (challenge.creator_id !== user.id) {
        return { success: false, error: 'You can only appeal your own content' }
      }

      if (challenge.moderation_status !== 'hidden' && challenge.moderation_status !== 'removed') {
        return { success: false, error: 'This challenge is not hidden or removed' }
      }
    } else if (data.reviewId) {
      const { data: review } = await supabase
        .from('reviews')
        .select('user_id, moderation_status')
        .eq('id', data.reviewId)
        .single()

      if (!review) {
        return { success: false, error: 'Review not found' }
      }

      if (review.user_id !== user.id) {
        return { success: false, error: 'You can only appeal your own content' }
      }

      if (review.moderation_status !== 'hidden' && review.moderation_status !== 'removed') {
        return { success: false, error: 'This review is not hidden or removed' }
      }
    } else if (data.attemptId) {
      const { data: attempt } = await supabase
        .from('attempts')
        .select('user_id, moderation_status')
        .eq('id', data.attemptId)
        .single()

      if (!attempt) {
        return { success: false, error: 'Attempt not found' }
      }

      if (attempt.user_id !== user.id) {
        return { success: false, error: 'You can only appeal your own content' }
      }

      if (attempt.moderation_status !== 'hidden' && attempt.moderation_status !== 'removed') {
        return { success: false, error: 'This attempt is not hidden or removed' }
      }
    }

    // Check if appeal already exists
    let existingAppeal
    if (data.challengeId) {
      const { data: existing } = await supabase
        .from('appeals')
        .select('id, status')
        .eq('appellant_id', user.id)
        .eq('challenge_id', data.challengeId)
        .eq('status', 'pending')
        .single()
      existingAppeal = existing
    } else if (data.reviewId) {
      const { data: existing } = await supabase
        .from('appeals')
        .select('id, status')
        .eq('appellant_id', user.id)
        .eq('review_id', data.reviewId)
        .eq('status', 'pending')
        .single()
      existingAppeal = existing
    } else if (data.attemptId) {
      const { data: existing } = await supabase
        .from('appeals')
        .select('id, status')
        .eq('appellant_id', user.id)
        .eq('attempt_id', data.attemptId)
        .eq('status', 'pending')
        .single()
      existingAppeal = existing
    }

    if (existingAppeal) {
      return { success: false, error: 'You already have a pending appeal for this item' }
    }

    // Create the appeal
    const { data: appeal, error: appealError } = await supabase
      .from('appeals')
      .insert({
        challenge_id: data.challengeId,
        review_id: data.reviewId,
        attempt_id: data.attemptId,
        appellant_id: user.id,
        reason: data.reason.trim(),
        evidence: data.evidence?.trim(),
        status: 'pending',
      })
      .select()
      .single()

    if (appealError) throw appealError

    // Log the appeal in moderation log
    await supabase.from('moderation_log').insert({
      challenge_id: data.challengeId,
      review_id: data.reviewId,
      action: 'appealed',
      moderator_id: user.id,
      reason: 'User submitted an appeal',
    })

    return {
      success: true,
      message: 'Appeal submitted successfully. Our team will review it shortly.',
      data: appeal,
    }
  } catch (error) {
    console.error('Error submitting appeal:', error)
    return { success: false, error: 'Failed to submit appeal' }
  }
}
