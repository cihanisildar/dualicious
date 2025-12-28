export interface Challenge {
  id: string;
  title: string;
  restaurant: string;
  location: {
    city: string;
    country: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  description: string;
  detailedRules: string[];
  difficulty: number; // 1-10 scale
  category: 'Quantity' | 'Spicy' | 'Speed' | 'Unique' | 'Team' | 'Sweet';
  timeLimit?: string;
  prize: string;
  successRate: number;
  totalAttempts: number;
  image: string;
  tags: string[];
  submittedBy: {
    name: string;
    avatar?: string;
    id: string;
  };
  submittedAt: Date;
  verified: boolean;
  featuredUntil?: Date;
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
    phone?: string;
    website?: string;
    socialMedia?: {
      instagram?: string;
      tiktok?: string;
      youtube?: string;
    };
  };
  reviews: Review[];
  averageRating: number;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  completed: boolean;
  completionTime?: string;
  difficulty: number;
  tips?: string;
  photos?: string[];
  createdAt: Date;
  helpfulVotes: number;
}

export interface ChallengeSubmission {
  title: string;
  restaurant: string;
  city: string;
  country: string;
  description: string;
  rules: string[];
  difficulty: Challenge['difficulty'];
  category: Challenge['category'];
  timeLimit?: string;
  prize: string;
  image?: File;
  tags: string[];
  requirements: Partial<Challenge['requirements']>;
  nutrition?: Partial<Challenge['nutrition']>;
  contact: Partial<Challenge['contact']>;
}

export interface AttemptSubmission {
  success: boolean;
  rating: number; // 1-5 stars
  comment: string;
  completionTime?: string;
  photos?: string[];
  videoUrl?: string;
  personalDifficulty: number; // 1-10 scale
}

export const DIFFICULTY_SCALE = {
  getColor: (difficulty: number) => {
    if (difficulty <= 2) return 'green';
    if (difficulty <= 4) return 'blue';
    if (difficulty <= 6) return 'orange';
    if (difficulty <= 8) return 'red';
    return 'purple';
  },
  getDescription: (difficulty: number) => {
    if (difficulty <= 2) return 'Perfect for first-time challengers';
    if (difficulty <= 4) return 'Some eating experience recommended';
    if (difficulty <= 6) return 'For experienced competitive eaters';
    if (difficulty <= 8) return 'Serious challengers only';
    return 'Nearly impossible to complete';
  },
  getIcon: (difficulty: number) => {
    if (difficulty <= 2) return '🌱';
    if (difficulty <= 4) return '🚀';
    if (difficulty <= 6) return '🔥';
    if (difficulty <= 8) return '💀';
    return '👑';
  }
} as const;

export const CHALLENGE_CATEGORIES = {
  Quantity: {
    icon: '📏',
    description: 'Large portion challenges'
  },
  Spicy: {
    icon: '🌶️',
    description: 'Heat tolerance tests'
  },
  Speed: {
    icon: '⚡',
    description: 'Fast eating competitions'
  },
  Unique: {
    icon: '🦄',
    description: 'Unusual food combinations'
  },
  Team: {
    icon: '👥',
    description: 'Group challenges'
  },
  Sweet: {
    icon: '🍰',
    description: 'Dessert challenges'
  }
} as const;