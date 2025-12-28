// This file will be auto-generated from your Supabase schema
// Run: npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/supabase.ts
// Or use the Supabase CLI: supabase gen types typescript --local > src/types/supabase.ts

// For now, we define basic types manually, but you should replace this with generated types
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          avatar: string | null
          bio: string | null
          role: 'USER' | 'ADMIN' | 'MODERATOR'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          avatar?: string | null
          bio?: string | null
          role?: 'USER' | 'ADMIN' | 'MODERATOR'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          avatar?: string | null
          bio?: string | null
          role?: 'USER' | 'ADMIN' | 'MODERATOR'
          created_at?: string
          updated_at?: string
        }
      }
      challenges: {
        Row: {
          id: string
          title: string
          restaurant: string
          description: string
          city: string
          country: string
          latitude: number
          longitude: number
          difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Legendary'
          category: 'Quantity' | 'Spicy' | 'Speed' | 'Unique' | 'Team' | 'Sweet'
          time_limit: string | null
          prize: string
          success_rate: number
          total_attempts: number
          average_rating: number
          image: string
          images: string[]
          prize_images: string[]
          google_maps_link: string | null
          tags: string[]
          verified: boolean
          featured: boolean
          featured_until: string | null
          active: boolean
          creator_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          restaurant: string
          description: string
          city: string
          country: string
          latitude: number
          longitude: number
          difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Legendary'
          category: 'Quantity' | 'Spicy' | 'Speed' | 'Unique' | 'Team' | 'Sweet'
          time_limit?: string | null
          prize: string
          success_rate?: number
          total_attempts?: number
          average_rating?: number
          image: string
          images?: string[]
          prize_images?: string[]
          google_maps_link?: string | null
          tags?: string[]
          verified?: boolean
          featured?: boolean
          featured_until?: string | null
          active?: boolean
          creator_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          restaurant?: string
          description?: string
          city?: string
          country?: string
          latitude?: number
          longitude?: number
          difficulty?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Legendary'
          category?: 'Quantity' | 'Spicy' | 'Speed' | 'Unique' | 'Team' | 'Sweet'
          time_limit?: string | null
          prize?: string
          success_rate?: number
          total_attempts?: number
          average_rating?: number
          image?: string
          images?: string[]
          prize_images?: string[]
          google_maps_link?: string | null
          tags?: string[]
          verified?: boolean
          featured?: boolean
          featured_until?: string | null
          active?: boolean
          creator_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      // Add other tables as needed
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'USER' | 'ADMIN' | 'MODERATOR'
      difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Legendary'
      category: 'Quantity' | 'Spicy' | 'Speed' | 'Unique' | 'Team' | 'Sweet'
    }
  }
}

