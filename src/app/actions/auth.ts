'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { checkRateLimit, RATE_LIMITS } from '@/lib/rate-limit'

export async function signIn(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Email and password are required' }
  }

  // Rate limit by email
  const rateLimit = await checkRateLimit(`auth:signin:${email}`, RATE_LIMITS.AUTH)
  if (!rateLimit.allowed) {
    return { error: rateLimit.error }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/contests')
}

export async function signInWithCredentials(email: string, password: string) {
  if (!email || !password) {
    return { error: 'Email and password are required' }
  }

  // Rate limit by email
  const rateLimit = await checkRateLimit(`auth:signin:${email}`, RATE_LIMITS.AUTH)
  if (!rateLimit.allowed) {
    return { error: rateLimit.error }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/contests')
}

export async function signUp(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const name = formData.get('name') as string

  if (!email || !password || !name) {
    return { error: 'All fields are required' }
  }

  // Rate limit by email
  const rateLimit = await checkRateLimit(`auth:signup:${email}`, RATE_LIMITS.AUTH)
  if (!rateLimit.allowed) {
    return { error: rateLimit.error }
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  if (data.user?.identities?.length === 0) {
    return { error: 'An account with this email already exists' }
  }

  // Check if email confirmation is required
  if (data.user && !data.session) {
    return {
      success: true,
      message: 'Please check your email to confirm your account before signing in.'
    }
  }

  revalidatePath('/', 'layout')
  redirect('/contests')
}

export async function signOut() {
  const supabase = await createClient()

  const { error } = await supabase.auth.signOut()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/auth/signin')
}

export async function signInWithGoogle() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  if (data.url) {
    redirect(data.url)
  }
}

export async function getSession() {
  const supabase = await createClient()

  const { data: { session }, error } = await supabase.auth.getSession()

  if (error) {
    return { session: null, error: error.message }
  }

  return { session, error: null }
}

import mockChallengesData from '@/data/mockContests.json'

export async function getCurrentUser() {
  // Mocked user for development without server requests
  const mockUser = {
    id: 'mock-admin',
    email: 'admin@duelicious.com',
    name: 'Mock Admin',
  };

  const mockProfile = {
    id: 'mock-admin',
    name: 'Mock Admin',
    role: 'ADMIN',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return { user: mockUser, profile: mockProfile };
}

