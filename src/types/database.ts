/**
 * API response types
 * These types match the actual database schema and API responses
 */

export interface ChallengeResponse {
  id: string;
  title: string;
  restaurant: string;
  description: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  google_maps_link?: string;
  difficulty: number; // 1-10 scale
  category: string;
  time_limit?: string;
  prize: string;
  prize_images?: string[];
  image: string;
  tags: string[];
  successRate: number;
  totalAttempts: number;
  averageRating?: number;
  verified: boolean;
  featured: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
  creator_id: string;
  partnership_status?: 'community' | 'verified' | 'official' | 'removed';
  verified_by_restaurant?: boolean;
  difficulty_scale?: number;
  _count?: {
    reviews: number;
    attempts: number;
  };
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  bio?: string;
  role: 'USER' | 'ADMIN' | 'MODERATOR';
  created_at: string;
  updated_at: string;
}

export interface ReviewResponse {
  id: string;
  user_id: string;
  challenge_id: string;
  rating: number;
  comment: string;
  completed: boolean;
  completion_time?: string;
  difficulty: number;
  tips?: string;
  photos: string[];
  helpful_votes: number;
  created_at: string;
  updated_at: string;
}

export interface AttemptResponse {
  id: string;
  user_id: string;
  challenge_id: string;
  success: boolean;
  completion_time?: string;
  notes?: string;
  video_url?: string;
  photo_urls: string[];
  attempted_at: string;
  created_at: string;
}

/**
 * UI/Display types
 * These types are used for displaying data in components
 */

export interface Contest {
  id: string;
  title: string;
  restaurant: string;
  description: string;
  difficulty: number; // 1-10 scale
  category: string;
  timeLimit?: string;
  prize: string;
  prizeImages?: string[];
  successRate: number;
  totalAttempts: number;
  averageRating?: number;
  image: string;
  tags: string[];
  location: {
    city: string;
    country: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  detailedRules: string[];
  verified: boolean;
  requirements: {
    minAge?: number;
    waiver?: boolean;
    reservationRequired?: boolean;
    teamSize?: {
      min: number;
      max: number;
    };
  };
  nutrition?: {
    estimatedCalories: number;
    weight: string;
    allergens: string[];
  };
  contact: {
    website?: string;
    phone?: string;
  };
  partnershipStatus?: 'community' | 'verified' | 'official' | 'removed';
  verifiedByRestaurant?: boolean;
}
