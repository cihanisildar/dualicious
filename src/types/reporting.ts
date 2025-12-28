/**
 * Reporting and Moderation System Types
 */

// Report types
export type ReportType = 'spam' | 'inappropriate' | 'dangerous' | 'fake' | 'duplicate' | 'other'

// Report status
export type ReportStatus = 'pending' | 'reviewing' | 'approved' | 'rejected' | 'resolved'

// Moderation actions
export type ModerationAction =
  | 'auto_hidden'
  | 'admin_hidden'
  | 'admin_approved'
  | 'admin_removed'
  | 'appealed'
  | 'appeal_approved'
  | 'appeal_rejected'

// Moderation status
export type ModerationStatus = 'active' | 'flagged' | 'hidden' | 'removed'

// Report interface
export interface Report {
  id: string
  challenge_id?: string
  review_id?: string
  attempt_id?: string
  reporter_id: string
  report_type: ReportType
  reason: string
  status: ReportStatus
  reviewed_by?: string
  reviewed_at?: string
  admin_notes?: string
  created_at: string
  updated_at: string
}

// Moderation log interface
export interface ModerationLog {
  id: string
  challenge_id?: string
  review_id?: string
  action: ModerationAction
  moderator_id?: string
  reason?: string
  report_id?: string
  previous_state?: Record<string, unknown>
  created_at: string
}

// Appeal interface
export interface Appeal {
  id: string
  challenge_id?: string
  review_id?: string
  attempt_id?: string
  appellant_id: string
  reason: string
  evidence?: string
  status: ReportStatus
  reviewed_by?: string
  reviewed_at?: string
  admin_response?: string
  created_at: string
  updated_at: string
}

// Report submission data
export interface ReportSubmission {
  challengeId?: string
  reviewId?: string
  attemptId?: string
  reportType: ReportType
  reason: string
}

// Appeal submission data
export interface AppealSubmission {
  challengeId?: string
  reviewId?: string
  attemptId?: string
  reason: string
  evidence?: string
}

// Admin moderation action data
export interface ModerationActionData {
  challengeId?: string
  reviewId?: string
  attemptId?: string
  action: 'approve' | 'reject' | 'remove' | 'restore'
  reason?: string
  reportIds?: string[] // Reports to resolve
}

// Report with related data
export interface ReportWithDetails extends Report {
  reporter?: {
    id: string
    name: string
    email: string
    avatar?: string
  }
  challenge?: {
    id: string
    title: string
    restaurant: string
    creator_id: string
    report_count: number
  }
  review?: {
    id: string
    comment: string
    user_id: string
    report_count: number
  }
  attempt?: {
    id: string
    comment?: string
    user_id: string
    report_count: number
  }
  reviewer?: {
    id: string
    name: string
    email: string
    avatar?: string
  }
}

// Report abuse check result
export interface ReportAbuseCheck {
  isAbuse: boolean
  reportCount24h: number
  reportCount7d: number
}

// Hidden challenge with details
export interface HiddenChallenge {
  id: string
  title: string
  description: string
  restaurant: string
  city: string
  country: string
  difficulty: string
  category: string
  prize: string
  time_limit?: string
  report_count: number
  moderation_status: string
  created_at: string
  creator?: {
    id: string
    name: string
    email: string
    avatar?: string
  }
}

// Hidden review with details
export interface HiddenReview {
  id: string
  comment: string
  rating: number
  report_count: number
  moderation_status: string
  created_at: string
  user?: {
    id: string
    name: string
    email: string
    avatar?: string
  }
  challenge?: {
    id: string
    title: string
  }
}

// Hidden attempt with details
export interface HiddenAttempt {
  id: string
  comment?: string
  success: boolean
  report_count: number
  moderation_status: string
  created_at: string
  user?: {
    id: string
    name: string
    email: string
    avatar?: string
  }
  challenge?: {
    id: string
    title: string
  }
}

// Appeal with full details
export interface AppealWithDetails extends Appeal {
  appellant?: {
    id: string
    name: string
    email: string
    avatar?: string
  }
  challenge?: {
    id: string
    title: string
  }
  review?: {
    id: string
    comment: string
  }
  reviewer?: {
    id: string
    name: string
    email: string
    avatar?: string
  }
}
