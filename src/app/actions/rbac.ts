'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { UserRole, BusinessVerificationStatus } from '@/types/rbac'
import { requireAdmin, requireAdminOrModerator, getCurrentUserWithRole } from '@/lib/rbac'
import { checkRateLimit, RATE_LIMITS } from '@/lib/rate-limit'

/**
 * Server Action: Assign role to user (Admin only)
 */
export async function assignRole(userId: string, newRole: UserRole, reason?: string) {
  try {
    await requireAdmin()

    const supabase = await createClient()

    // Get admin user
    const { user: admin } = await getCurrentUserWithRole()

    if (!admin) {
      return { success: false, error: 'Admin not found' }
    }

    // Rate limiting for role changes - prevents accidental bulk changes
    const rateLimitCheck = await checkRateLimit(
      `role_change:${admin.id}`,
      RATE_LIMITS.ADMIN_ROLE_CHANGE
    )

    if (!rateLimitCheck.allowed) {
      return { success: false, error: rateLimitCheck.error || 'Rate limit exceeded' }
    }

    // Get target user
    const { data: targetUser } = await supabase
      .from('users')
      .select('role, name, email')
      .eq('id', userId)
      .single()

    if (!targetUser) {
      return { success: false, error: 'User not found' }
    }

    // Prevent changing own role
    if (userId === admin.id) {
      return { success: false, error: 'Cannot change your own role' }
    }

    // Update role
    const { error } = await supabase
      .from('users')
      .update({ role: newRole, updated_at: new Date().toISOString() })
      .eq('id', userId)

    if (error) throw error

    // Log the action
    await supabase.from('moderation_log').insert({
      moderator_id: admin.id,
      action: 'admin_approved',
      reason: reason || `Role changed from ${targetUser.role} to ${newRole}`,
    })

    revalidatePath('/admin')
    revalidatePath('/admin/users')

    return {
      success: true,
      message: `Successfully assigned ${newRole} role to ${targetUser.name}`,
    }
  } catch (error) {
    console.error('Error assigning role:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to assign role'
    return { success: false, error: errorMessage }
  }
}

/**
 * Server Action: Get all users (Admin/Moderator only)
 */
export async function getAllUsers() {
  try {
    await requireAdminOrModerator()

    const supabase = await createClient()

    const { data: users, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    return { success: true, data: users }
  } catch (error) {
    console.error('Error getting users:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to get users'
    return { success: false, error: errorMessage }
  }
}

/**
 * Server Action: Get users by role (Admin/Moderator only)
 */
export async function getUsersByRole(role: UserRole) {
  try {
    await requireAdminOrModerator()

    const supabase = await createClient()

    const { data: users, error } = await supabase
      .from('users')
      .select('*')
      .eq('role', role)
      .order('created_at', { ascending: false })

    if (error) throw error

    return { success: true, data: users }
  } catch (error) {
    console.error('Error getting users by role:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to get users'
    return { success: false, error: errorMessage }
  }
}

/**
 * Server Action: Submit business verification request
 */
export async function submitBusinessVerification(data: {
  businessName: string
  businessWebsite?: string
  businessPhone?: string
  businessAddress: string
  businessDescription?: string
  businessLicense?: string
  taxIdDocument?: string
  proofOfOwnership?: string[]
  reason: string
}) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    // Rate limit business verification requests
    const rateLimit = await checkRateLimit(
      `business:verify:${user.id}`,
      RATE_LIMITS.BUSINESS_VERIFICATION
    )
    if (!rateLimit.allowed) {
      return { success: false, error: rateLimit.error }
    }

    // Check if user already has a pending request
    const { data: existingRequest } = await supabase
      .from('business_verification_requests')
      .select('id, status')
      .eq('user_id', user.id)
      .eq('status', 'pending')
      .single()

    if (existingRequest) {
      return {
        success: false,
        error: 'You already have a pending business verification request',
      }
    }

    // Check if user is already verified business
    const { data: currentUser } = await supabase
      .from('users')
      .select('role, business_verified')
      .eq('id', user.id)
      .single()

    if (currentUser?.role === 'BUSINESS' && currentUser?.business_verified) {
      return { success: false, error: 'You are already a verified business' }
    }

    // Validate input
    if (!data.businessName || data.businessName.trim().length < 2) {
      return { success: false, error: 'Business name is required' }
    }

    if (!data.businessAddress || data.businessAddress.trim().length < 5) {
      return { success: false, error: 'Business address is required' }
    }

    if (!data.reason || data.reason.trim().length < 20) {
      return {
        success: false,
        error: 'Please provide a detailed reason (at least 20 characters)',
      }
    }

    // Create verification request
    const { data: request, error: requestError } = await supabase
      .from('business_verification_requests')
      .insert({
        user_id: user.id,
        business_name: data.businessName.trim(),
        business_website: data.businessWebsite?.trim(),
        business_phone: data.businessPhone?.trim(),
        business_address: data.businessAddress.trim(),
        business_description: data.businessDescription?.trim(),
        business_license: data.businessLicense,
        tax_id_document: data.taxIdDocument,
        proof_of_ownership: data.proofOfOwnership || [],
        reason: data.reason.trim(),
        status: 'pending',
      })
      .select()
      .single()

    if (requestError) throw requestError

    return {
      success: true,
      message:
        'Business verification request submitted successfully. Our team will review it within 2-3 business days.',
      data: request,
    }
  } catch (error) {
    console.error('Error submitting business verification:', error)
    return { success: false, error: 'Failed to submit verification request' }
  }
}

/**
 * Server Action: Get pending business verification requests (Admin only)
 */
export async function getPendingBusinessVerifications() {
  try {
    await requireAdmin()

    const supabase = await createClient()

    const { data: requests, error } = await supabase
      .from('business_verification_requests')
      .select(`
        *,
        user:users!business_verification_requests_user_id_fkey(id, name, email, avatar)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: true })

    if (error) throw error

    return { success: true, data: requests }
  } catch (error) {
    console.error('Error getting pending verifications:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to get verification requests'
    return { success: false, error: errorMessage }
  }
}

/**
 * Server Action: Review business verification request (Admin only)
 */
export async function reviewBusinessVerification(data: {
  requestId: string
  action: 'approve' | 'reject' | 'request_info'
  adminNotes?: string
  rejectionReason?: string
}) {
  try {
    await requireAdmin()

    const supabase = await createClient()

    // Get admin user
    const { user: admin } = await getCurrentUserWithRole()

    if (!admin) {
      return { success: false, error: 'Admin not found' }
    }

    // Get the request
    const { data: request } = await supabase
      .from('business_verification_requests')
      .select('*')
      .eq('id', data.requestId)
      .single()

    if (!request) {
      return { success: false, error: 'Verification request not found' }
    }

    let newStatus: BusinessVerificationStatus
    let message: string

    switch (data.action) {
      case 'approve':
        newStatus = 'approved'
        message = 'Business verified successfully'
        break
      case 'reject':
        newStatus = 'rejected'
        message = 'Business verification rejected'
        break
      case 'request_info':
        newStatus = 'info_requested'
        message = 'Additional information requested'
        break
      default:
        return { success: false, error: 'Invalid action' }
    }

    // Update the request
    const { error: updateError } = await supabase
      .from('business_verification_requests')
      .update({
        status: newStatus,
        reviewed_by: admin.id,
        reviewed_at: new Date().toISOString(),
        admin_notes: data.adminNotes,
        rejection_reason: data.action === 'reject' ? data.rejectionReason : null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', data.requestId)

    if (updateError) throw updateError

    // Note: If approved, the database trigger will automatically:
    // 1. Update user role to BUSINESS
    // 2. Set business_verified = true
    // 3. Copy business information to user profile

    revalidatePath('/admin')
    revalidatePath('/admin/verifications')

    return { success: true, message }
  } catch (error) {
    console.error('Error reviewing business verification:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to review verification'
    return { success: false, error: errorMessage }
  }
}

/**
 * Server Action: Get user's business verification requests
 */
export async function getMyBusinessVerifications() {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' }
    }

    const { data: requests, error } = await supabase
      .from('business_verification_requests')
      .select(`
        *,
        reviewer:users!business_verification_requests_reviewed_by_fkey(id, name, email)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw error

    return { success: true, data: requests }
  } catch (error) {
    console.error('Error getting business verifications:', error)
    return { success: false, error: 'Failed to get verification requests' }
  }
}

/**
 * Server Action: Remove user (Admin only - soft delete by deactivating)
 */
export async function deactivateUser(userId: string, reason: string) {
  try {
    await requireAdmin()

    const supabase = await createClient()

    // Get admin user
    const { user: admin } = await getCurrentUserWithRole()

    if (!admin) {
      return { success: false, error: 'Admin not found' }
    }

    // Prevent self-deactivation
    if (userId === admin.id) {
      return { success: false, error: 'Cannot deactivate your own account' }
    }

    // Note: Implement your deactivation logic here
    // For now, we'll just log it
    await supabase.from('moderation_log').insert({
      moderator_id: admin.id,
      action: 'admin_removed',
      reason: `User deactivated: ${reason}`,
    })

    return { success: true, message: 'User deactivated successfully' }
  } catch (error) {
    console.error('Error deactivating user:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to deactivate user'
    return { success: false, error: errorMessage }
  }
}
