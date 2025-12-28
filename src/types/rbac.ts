/**
 * Role-Based Access Control (RBAC) Types
 */

// User roles
export type UserRole = 'USER' | 'BUSINESS' | 'MODERATOR' | 'ADMIN'

// Business verification status
export type BusinessVerificationStatus = 'pending' | 'approved' | 'rejected' | 'info_requested'

// Permissions
export type Permission =
  // User permissions
  | 'challenge.create'
  | 'challenge.update_own'
  | 'challenge.delete_own'
  | 'review.create'
  | 'attempt.create'
  | 'report.submit'
  | 'appeal.submit'
  // Business permissions
  | 'challenge.featured'
  | 'analytics.view'
  | 'business.manage'
  // Moderator permissions
  | 'moderation.view'
  | 'challenge.moderate'
  | 'review.moderate'
  | 'report.review'
  | 'appeal.review'
  | 'user.view'
  // Admin permissions
  | 'user.manage'
  | 'role.assign'
  | 'business.verify'
  | 'analytics.view_all'
  | 'system.configure'

// User with role information
export interface UserWithRole {
  id: string
  email: string
  name: string
  avatar?: string
  bio?: string
  role: UserRole
  business_name?: string
  business_verified: boolean
  business_verification_date?: string
  business_website?: string
  business_phone?: string
  business_address?: string
  created_at: string
  updated_at: string
}

// Business verification request
export interface BusinessVerificationRequest {
  id: string
  user_id: string
  business_name: string
  business_website?: string
  business_phone?: string
  business_address: string
  business_description?: string
  business_license?: string
  tax_id_document?: string
  proof_of_ownership?: string[]
  reason: string
  status: BusinessVerificationStatus
  reviewed_by?: string
  reviewed_at?: string
  admin_notes?: string
  rejection_reason?: string
  created_at: string
  updated_at: string
}

// Business verification submission data
export interface BusinessVerificationSubmission {
  businessName: string
  businessWebsite?: string
  businessPhone?: string
  businessAddress: string
  businessDescription?: string
  businessLicense?: string
  taxIdDocument?: string
  proofOfOwnership?: string[]
  reason: string
}

// Role permission
export interface RolePermission {
  id: string
  role: UserRole
  permission: Permission
  description?: string
  created_at: string
}

// Admin user overview
export interface AdminUserOverview extends UserWithRole {
  challenges_created: number
  reviews_created: number
  attempts_created: number
  reports_submitted: number
}

// Role display names
export const ROLE_DISPLAY_NAMES: Record<UserRole, string> = {
  USER: 'Contestant',
  BUSINESS: 'Verified Business',
  MODERATOR: 'Moderator',
  ADMIN: 'Administrator',
}

// Role descriptions
export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  USER: 'Regular user who can participate in challenges and create content',
  BUSINESS: 'Verified restaurant/business owner with special privileges',
  MODERATOR: 'Can review reports and moderate content',
  ADMIN: 'Full system access and user management',
}

// Role colors for UI
export const ROLE_COLORS: Record<UserRole, string> = {
  USER: 'blue',
  BUSINESS: 'green',
  MODERATOR: 'purple',
  ADMIN: 'red',
}

// Check if role has access to admin areas
export function isAdminRole(role: UserRole): boolean {
  return role === 'ADMIN' || role === 'MODERATOR'
}

// Check if role has business features
export function isBusinessRole(role: UserRole): boolean {
  return role === 'BUSINESS' || role === 'ADMIN'
}

// Role hierarchy (higher number = more permissions)
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  USER: 1,
  BUSINESS: 2,
  MODERATOR: 3,
  ADMIN: 4,
}

// Check if role1 can manage role2
export function canManageRole(managerRole: UserRole, targetRole: UserRole): boolean {
  return ROLE_HIERARCHY[managerRole] > ROLE_HIERARCHY[targetRole]
}

// Business verification with user details
export interface BusinessVerificationWithDetails extends BusinessVerificationRequest {
  user?: {
    id: string
    name: string
    email: string
    avatar?: string
  }
}
