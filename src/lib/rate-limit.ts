/**
 * In-memory rate limiting utility
 * Tracks requests by identifier (IP, user ID, etc.)
 */

interface RateLimitEntry {
  count: number
  resetAt: number
}

class RateLimiter {
  private requests: Map<string, RateLimitEntry> = new Map()
  private cleanupInterval: NodeJS.Timeout | null = null

  constructor() {
    // Clean up expired entries every 60 seconds
    this.cleanupInterval = setInterval(() => {
      this.cleanup()
    }, 60000)
  }

  private cleanup() {
    const now = Date.now()
    const keysToDelete: string[] = []

    this.requests.forEach((entry, key) => {
      if (now > entry.resetAt) {
        keysToDelete.push(key)
      }
    })

    keysToDelete.forEach(key => this.requests.delete(key))
  }

  /**
   * Check if a request should be rate limited
   * @param identifier - Unique identifier (IP, user ID, email, etc.)
   * @param limit - Maximum number of requests allowed
   * @param windowMs - Time window in milliseconds
   * @returns Object with success status and remaining requests
   */
  check(
    identifier: string,
    limit: number,
    windowMs: number
  ): { success: boolean; remaining: number; resetAt: number } {
    const now = Date.now()
    const entry = this.requests.get(identifier)

    // No entry or expired entry - create new
    if (!entry || now > entry.resetAt) {
      const resetAt = now + windowMs
      this.requests.set(identifier, { count: 1, resetAt })
      return { success: true, remaining: limit - 1, resetAt }
    }

    // Entry exists and not expired
    if (entry.count >= limit) {
      return { success: false, remaining: 0, resetAt: entry.resetAt }
    }

    // Increment count
    entry.count++
    this.requests.set(identifier, entry)
    return { success: true, remaining: limit - entry.count, resetAt: entry.resetAt }
  }

  /**
   * Reset rate limit for a specific identifier
   */
  reset(identifier: string) {
    this.requests.delete(identifier)
  }

  /**
   * Get current stats for an identifier
   */
  getStats(identifier: string): { count: number; resetAt: number } | null {
    return this.requests.get(identifier) || null
  }

  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
    }
    this.requests.clear()
  }
}

// Singleton instance
const rateLimiter = new RateLimiter()

// Preset rate limit configurations
export const RATE_LIMITS = {
  // Authentication: 10 attempts per 15 minutes (reasonable for typos/password resets)
  AUTH: { limit: 10, windowMs: 15 * 60 * 1000 },

  // Upload: 10 uploads per day (generous for image uploads)
  UPLOAD: { limit: 10, windowMs: 24 * 60 * 60 * 1000 },

  // Challenge creation: 3 per day (prevents spam, allows legitimate users)
  CHALLENGE_CREATE: { limit: 3, windowMs: 24 * 60 * 60 * 1000 },

  // Challenge update: 20 per day (users need flexibility to edit)
  CHALLENGE_UPDATE: { limit: 20, windowMs: 24 * 60 * 60 * 1000 },

  // Review creation: 10 per day (users visit multiple restaurants)
  REVIEW_CREATE: { limit: 10, windowMs: 24 * 60 * 60 * 1000 },

  // Attempt creation: 3 per day (realistic eating challenge attempts)
  ATTEMPT_CREATE: { limit: 3, windowMs: 24 * 60 * 60 * 1000 },

  // Report submission: 10 per day
  REPORT_SUBMIT: { limit: 10, windowMs: 24 * 60 * 60 * 1000 },

  // Appeal submission: 2 per day
  APPEAL_SUBMIT: { limit: 2, windowMs: 24 * 60 * 60 * 1000 },

  // Business verification: 1 per day
  BUSINESS_VERIFICATION: { limit: 1, windowMs: 24 * 60 * 60 * 1000 },

  // General API: 100 requests per minute
  API_GENERAL: { limit: 100, windowMs: 60 * 1000 },

  // Admin routes: 60 requests per minute (prevents brute force/DoS)
  ADMIN_GENERAL: { limit: 60, windowMs: 60 * 1000 },

  // Admin login attempts: 5 per 15 minutes (stricter than regular auth)
  ADMIN_LOGIN: { limit: 5, windowMs: 15 * 60 * 1000 },

  // Admin moderation actions: 100 per minute (allows bulk operations)
  ADMIN_MODERATION: { limit: 100, windowMs: 60 * 1000 },

  // Admin role changes: 10 per 5 minutes (prevents accidental bulk changes)
  ADMIN_ROLE_CHANGE: { limit: 10, windowMs: 5 * 60 * 1000 },
}

/**
 * Rate limit helper for server actions
 * @param identifier - Unique identifier (IP, user ID, email)
 * @param config - Rate limit configuration
 * @returns Object with allowed status and error message if blocked
 */
export async function checkRateLimit(
  identifier: string,
  config: { limit: number; windowMs: number }
): Promise<{ allowed: boolean; error?: string; remaining?: number }> {
  if (!identifier) {
    return { allowed: false, error: 'Rate limit identifier required' }
  }

  const result = rateLimiter.check(identifier, config.limit, config.windowMs)

  if (!result.success) {
    const resetIn = Math.ceil((result.resetAt - Date.now()) / 1000)
    return {
      allowed: false,
      error: `Rate limit exceeded. Please try again in ${resetIn} seconds.`,
    }
  }

  return { allowed: true, remaining: result.remaining }
}

/**
 * Get client identifier from headers (for IP-based rate limiting)
 */
export function getClientIdentifier(headers: Headers): string {
  // Try to get real IP from various headers (proxies, load balancers)
  const forwarded = headers.get('x-forwarded-for')
  const real = headers.get('x-real-ip')
  const cfConnecting = headers.get('cf-connecting-ip')

  const ip = cfConnecting || real || forwarded?.split(',')[0] || 'unknown'
  return ip.trim()
}

export { rateLimiter }
