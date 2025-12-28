/**
 * Audit Log Monitoring Utility
 *
 * Provides helpers to monitor and alert on suspicious admin activities
 * Use these functions to track security events and detect potential threats
 */

import { createClient } from '@/lib/supabase/server'

export interface SecurityAlert {
  severity: 'low' | 'medium' | 'high' | 'critical'
  type: string
  message: string
  userId?: string
  metadata?: Record<string, unknown>
  timestamp: Date
}

export interface AuditLogEntry {
  id: string
  user_id: string | null
  action: string
  table_name: string
  record_id: string | null
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  ip_address: string | null
  user_agent: string | null
  created_at: string
}

/**
 * Log security-related events for monitoring
 */
export async function logSecurityEvent(event: {
  userId?: string
  action: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  details: string
  metadata?: Record<string, unknown>
}): Promise<void> {
  try {
    const supabase = await createClient()

    await supabase.from('moderation_log').insert({
      moderator_id: event.userId || null,
      action: event.action,
      reason: `[${event.severity.toUpperCase()}] ${event.details}`,
    })

    // In production, you might want to:
    // 1. Send to external logging service (e.g., Sentry, LogRocket)
    // 2. Send email/SMS alerts for critical events
    // 3. Trigger incident response workflows

    if (event.severity === 'critical') {
      console.error('🚨 CRITICAL SECURITY EVENT:', event)
      // TODO: Send alert to admin team
    } else if (event.severity === 'high') {
      console.warn('⚠️ HIGH SEVERITY SECURITY EVENT:', event)
    }
  } catch (error) {
    console.error('Failed to log security event:', error)
  }
}

/**
 * Detect suspicious patterns in recent admin activity
 */
export async function detectSuspiciousActivity(): Promise<SecurityAlert[]> {
  try {
    const supabase = await createClient()
    const alerts: SecurityAlert[] = []
    const now = new Date()
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)

    // 1. Check for rapid role changes
    const { data: recentRoleChanges } = await supabase
      .from('moderation_log')
      .select('*')
      .gte('created_at', oneHourAgo.toISOString())
      .like('reason', '%Role changed%')

    if (recentRoleChanges && recentRoleChanges.length > 5) {
      alerts.push({
        severity: 'high',
        type: 'rapid_role_changes',
        message: `${recentRoleChanges.length} role changes in the last hour`,
        metadata: { count: recentRoleChanges.length },
        timestamp: now,
      })
    }

    // 2. Check for unauthorized access attempts
    const { data: unauthorizedAttempts } = await supabase
      .from('moderation_log')
      .select('*')
      .gte('created_at', oneHourAgo.toISOString())
      .eq('action', 'unauthorized_access_attempt')

    if (unauthorizedAttempts && unauthorizedAttempts.length > 3) {
      alerts.push({
        severity: 'critical',
        type: 'brute_force_attempt',
        message: `${unauthorizedAttempts.length} unauthorized access attempts in the last hour`,
        metadata: { count: unauthorizedAttempts.length },
        timestamp: now,
      })
    }

    // 3. Check for mass deletions
    const { data: deletions } = await supabase
      .from('moderation_log')
      .select('*')
      .gte('created_at', oneHourAgo.toISOString())
      .eq('action', 'admin_removed')

    if (deletions && deletions.length > 20) {
      alerts.push({
        severity: 'high',
        type: 'mass_deletion',
        message: `${deletions.length} items removed in the last hour`,
        metadata: { count: deletions.length },
        timestamp: now,
      })
    }

    // 4. Check for after-hours activity (optional - configure your business hours)
    const hour = now.getHours()
    const isAfterHours = hour < 6 || hour > 22 // Outside 6 AM - 10 PM

    if (isAfterHours) {
      const { data: afterHoursActivity } = await supabase
        .from('moderation_log')
        .select('*')
        .gte('created_at', oneHourAgo.toISOString())

      if (afterHoursActivity && afterHoursActivity.length > 5) {
        alerts.push({
          severity: 'medium',
          type: 'after_hours_activity',
          message: `${afterHoursActivity.length} admin actions during after-hours`,
          metadata: { count: afterHoursActivity.length, hour },
          timestamp: now,
        })
      }
    }

    return alerts
  } catch (error) {
    console.error('Error detecting suspicious activity:', error)
    return []
  }
}

/**
 * Get recent admin activity summary
 */
export async function getAdminActivitySummary(hours: number = 24): Promise<{
  totalActions: number
  actionsByType: Record<string, number>
  actionsByUser: Record<string, number>
  recentAlerts: SecurityAlert[]
}> {
  try {
    const supabase = await createClient()
    const since = new Date(Date.now() - hours * 60 * 60 * 1000)

    const { data: logs } = await supabase
      .from('moderation_log')
      .select('*')
      .gte('created_at', since.toISOString())
      .order('created_at', { ascending: false })

    if (!logs) {
      return {
        totalActions: 0,
        actionsByType: {},
        actionsByUser: {},
        recentAlerts: [],
      }
    }

    // Aggregate by action type
    const actionsByType: Record<string, number> = {}
    const actionsByUser: Record<string, number> = {}

    logs.forEach((log) => {
      // Count by action type
      actionsByType[log.action] = (actionsByType[log.action] || 0) + 1

      // Count by user
      if (log.moderator_id) {
        actionsByUser[log.moderator_id] = (actionsByUser[log.moderator_id] || 0) + 1
      }
    })

    const alerts = await detectSuspiciousActivity()

    return {
      totalActions: logs.length,
      actionsByType,
      actionsByUser,
      recentAlerts: alerts,
    }
  } catch (error) {
    console.error('Error getting admin activity summary:', error)
    return {
      totalActions: 0,
      actionsByType: {},
      actionsByUser: {},
      recentAlerts: [],
    }
  }
}

/**
 * Get audit trail for a specific user
 */
export async function getUserAuditTrail(
  userId: string,
  limit: number = 50
): Promise<AuditLogEntry[]> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('audit_log')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error

    return (data || []) as AuditLogEntry[]
  } catch (error) {
    console.error('Error getting user audit trail:', error)
    return []
  }
}

/**
 * Check if an IP address should be blocked based on suspicious activity
 */
export async function shouldBlockIP(ipAddress: string): Promise<{
  shouldBlock: boolean
  reason?: string
}> {
  try {
    const supabase = await createClient()
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)

    // Check for failed login attempts from this IP
    const { data: failedAttempts } = await supabase
      .from('moderation_log')
      .select('*')
      .gte('created_at', oneHourAgo.toISOString())
      .eq('action', 'unauthorized_access_attempt')
      .like('reason', `%${ipAddress}%`)

    if (failedAttempts && failedAttempts.length >= 10) {
      return {
        shouldBlock: true,
        reason: `${failedAttempts.length} failed access attempts in the last hour`,
      }
    }

    return { shouldBlock: false }
  } catch (error) {
    console.error('Error checking IP block status:', error)
    return { shouldBlock: false }
  }
}

/**
 * Export audit logs for compliance/analysis
 */
export async function exportAuditLogs(
  startDate: Date,
  endDate: Date
): Promise<AuditLogEntry[]> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('audit_log')
      .select('*')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString())
      .order('created_at', { ascending: true })

    if (error) throw error

    return (data || []) as AuditLogEntry[]
  } catch (error) {
    console.error('Error exporting audit logs:', error)
    return []
  }
}

/**
 * Alert severity levels and recommended actions
 */
export const ALERT_ACTIONS = {
  low: {
    description: 'Monitor but no immediate action required',
    actions: ['Log the event', 'Include in weekly security report'],
  },
  medium: {
    description: 'Review within 24 hours',
    actions: [
      'Review the logs',
      'Verify user identity',
      'Check if activity is legitimate',
    ],
  },
  high: {
    description: 'Review within 1 hour',
    actions: [
      'Immediately review logs',
      'Contact the user/admin',
      'Temporarily restrict access if needed',
      'Escalate to security team',
    ],
  },
  critical: {
    description: 'Immediate action required',
    actions: [
      'Immediately freeze affected accounts',
      'Alert security team',
      'Begin incident response protocol',
      'Preserve evidence for investigation',
      'Consider system-wide lockdown if breach suspected',
    ],
  },
}
