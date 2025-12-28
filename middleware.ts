import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import { adminAuthMiddleware } from '@/middleware/adminAuth'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Handle admin routes with dedicated admin authentication
  if (pathname.startsWith('/admin')) {
    return adminAuthMiddleware(request)
  }

  // Handle regular authentication for other routes
  const authResponse = await updateSession(request)

  // If auth middleware returns a redirect, use that, otherwise continue
  if (authResponse && authResponse.status !== 200) {
    return authResponse
  }

  // Return a simple next response
  return NextResponse.next()
}

export const config = {
  matcher: [
    // Match all routes except static files
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

