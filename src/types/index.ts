// Re-export commonly used types
export type { Database } from './supabase'
import type { Database } from './supabase'

// Utility types for easier access
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']

export type Enums<T extends keyof Database['public']['Enums']> =
  Database['public']['Enums'][T]

// Export specific types for convenience
export type User = Tables<'users'>
export type Challenge = Tables<'challenges'>
export type UserRole = Enums<'user_role'>
export type Difficulty = Enums<'difficulty'>
export type Category = Enums<'category'>

