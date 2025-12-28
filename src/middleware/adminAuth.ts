import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { rateLimiter, RATE_LIMITS, getClientIdentifier } from '@/lib/rate-limit'

/**
 * Admin authentication middleware
 * Provides an additional layer of protection for admin routes
 * Includes rate limiting and optional IP whitelisting
 */
export async function adminAuthMiddleware(request: NextRequest) {
  try {
    // 1. RATE LIMITING - Prevent brute force attacks
    const clientIp = getClientIdentifier(request.headers)
    const rateLimitKey = `admin:${clientIp}`
    const rateLimit = rateLimiter.check(
      rateLimitKey,
      RATE_LIMITS.ADMIN_GENERAL.limit,
      RATE_LIMITS.ADMIN_GENERAL.windowMs
    )

    if (!rateLimit.success) {
      const resetIn = Math.ceil((rateLimit.resetAt - Date.now()) / 1000)
      console.warn(`Rate limit exceeded for admin route: ${clientIp}`)

      const url = new URL('/contests', request.url)
      url.searchParams.set('error', 'rate_limit')
      return NextResponse.redirect(url)
    }

    // 2. OPTIONAL IP WHITELISTING (disabled by default)
    // Uncomment and configure if you want to restrict admin access to specific IPs
    /*
    const ADMIN_ALLOWED_IPS = process.env.ADMIN_ALLOWED_IPS?.split(',') || []
    if (ADMIN_ALLOWED_IPS.length > 0 && !ADMIN_ALLOWED_IPS.includes(clientIp)) {
      console.warn(`Blocked admin access from unauthorized IP: ${clientIp}`)
      return NextResponse.redirect(new URL('/contests', request.url))
    }
    */

    // 3. AUTHENTICATION CHECK
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      return NextResponse.redirect(new URL('/auth/signin', request.url))
    }

    // 4. ROLE AUTHORIZATION CHECK
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    // Only allow ADMIN and MODERATOR roles
    if (!profile || (profile.role !== 'ADMIN' && profile.role !== 'MODERATOR')) {
      console.warn(`Unauthorized admin access attempt by user: ${user.id}`)

      // Log suspicious activity
      try {
        await supabase.from('moderation_log').insert({
          moderator_id: user.id,
          action: 'unauthorized_access_attempt',
          reason: `User with role ${profile?.role || 'unknown'} attempted to access admin panel`,
        })
      } catch (err) {
        console.error('Failed to log unauthorized access:', err)
      }

      const url = new URL('/contests', request.url)
      url.searchParams.set('error', 'unauthorized')
      return NextResponse.redirect(url)
    }

    // 5. ADD SECURITY HEADERS
    const response = NextResponse.next()
    response.headers.set('X-Content-Type-Options', 'nosniff')
    response.headers.set('X-Frame-Options', 'DENY')
    response.headers.set('X-XSS-Protection', '1; mode=block')
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

    return response
  } catch (error) {
    console.error('Admin auth middleware error:', error)
    return NextResponse.redirect(new URL('/auth/signin', request.url))
  }
}
