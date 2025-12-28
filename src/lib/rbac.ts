/**
 * Role-Based Access Control (RBAC) Utilities
 */

import { createClient } from '@/lib/supabase/server'
import type { UserRole, Permission } from '@/types/rbac'

/**
 * Get current user with role information
 */
export async function getCurrentUserWithRole() {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { user: null, error: 'Not authenticated' }
    }

    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError) {
      return { user: null, error: 'Profile not found' }
    }

    return { user: profile, error: null }
  } catch (error) {
    console.error('Error getting current user with role:', error)
    return { user: null, error: 'Failed to get user' }
  }
}

/**
 * Check if current user has a specific role
 */
export async function hasRole(requiredRole: UserRole | UserRole[]): Promise<boolean> {
  const { user } = await getCurrentUserWithRole()

  if (!user) return false

  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
  return roles.includes(user.role)
}

/**
 * Check if current user is admin or moderator
 */
export async function isAdminOrModerator(): Promise<boolean> {
  return hasRole(['ADMIN', 'MODERATOR'])
}

/**
 * Check if current user is verified business
 */
export async function isVerifiedBusiness(): Promise<boolean> {
  const { user } = await getCurrentUserWithRole()
  return user?.role === 'BUSINESS' && user?.business_verified === true
}

/**
 * Check if current user has a specific permission
 */
export async function hasPermission(permission: Permission): Promise<boolean> {
  try {
    const { user } = await getCurrentUserWithRole()

    if (!user) return false

    const supabase = await createClient()

    const { data, error } = await supabase
      .from('role_permissions')
      .select('permission')
      .eq('role', user.role)
      .eq('permission', permission)
      .single()

    return !!data && !error
  } catch (error) {
    return false
  }
}

/**
 * Get all permissions for current user
 */
export async function getUserPermissions(): Promise<Permission[]> {
  try {
    const { user } = await getCurrentUserWithRole()

    if (!user) return []

    const supabase = await createClient()

    const { data, error } = await supabase
      .from('role_permissions')
      .select('permission')
      .eq('role', user.role)

    if (error || !data) return []

    return data.map((p) => p.permission as Permission)
  } catch (error) {
    return []
  }
}

/**
 * Require specific role or throw error
 * Use this in server actions
 */
export async function requireRole(requiredRole: UserRole | UserRole[]) {
  const hasRequiredRole = await hasRole(requiredRole)

  if (!hasRequiredRole) {
    throw new Error('Unauthorized: Insufficient permissions')
  }

  return true
}

/**
 * Require admin or moderator role
 */
export async function requireAdminOrModerator() {
  return requireRole(['ADMIN', 'MODERATOR'])
}

/**
 * Require admin role
 */
export async function requireAdmin() {
  return requireRole('ADMIN')
}

/**
 * Require specific permission
 */
export async function requirePermission(permission: Permission) {
  const hasRequiredPermission = await hasPermission(permission)

  if (!hasRequiredPermission) {
    throw new Error(`Unauthorized: Missing permission ${permission}`)
  }

  return true
}

/**
 * Check if user can manage another user (based on role hierarchy)
 */
export async function canManageUser(targetUserId: string): Promise<boolean> {
  try {
    const { user: currentUser } = await getCurrentUserWithRole()

    if (!currentUser) return false

    // Admins can manage everyone
    if (currentUser.role === 'ADMIN') return true

    const supabase = await createClient()

    const { data: targetUser } = await supabase
      .from('users')
      .select('role')
      .eq('id', targetUserId)
      .single()

    if (!targetUser) return false

    // Role hierarchy: ADMIN > MODERATOR > BUSINESS > USER
    const roleHierarchy: Record<UserRole, number> = {
      USER: 1,
      BUSINESS: 2,
      MODERATOR: 3,
      ADMIN: 4,
    }

    return roleHierarchy[currentUser.role as keyof typeof roleHierarchy] > roleHierarchy[targetUser.role as keyof typeof roleHierarchy]
  } catch (error) {
    return false
  }
}

/**
 * Get role-based redirect path
 * Use this after login to redirect users based on their role
 */
export function getRoleBasedRedirect(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
    case 'MODERATOR':
      return '/admin/dashboard'
    case 'BUSINESS':
      return '/business/dashboard'
    case 'USER':
    default:
      return '/contests'
  }
}
