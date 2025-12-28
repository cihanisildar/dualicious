import { z } from 'zod';
import type { Difficulty, Category } from '@/types';

export const challengeFormSchema = z.object({
  // Step 1: Basic Info
  title: z.string()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be less than 100 characters'),
  
  description: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be less than 1000 characters'),
  
  category: z.string()
    .min(1, 'Category is required'),
  
  // Step 2: Challenge Details
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Legendary'] as const),
  
  timeLimit: z.string()
    .min(1, 'Time limit is required'),
  
  rules: z.string()
    .min(10, 'Rules must be at least 10 characters')
    .max(2000, 'Rules must be less than 2000 characters'),
  
  // Step 3: Location
  location: z.string()
    .min(3, 'Location must be at least 3 characters')
    .regex(/^[^,]+,\s*[^,]+$/, 'Please use format: City, Country'),
  
  restaurant: z.string()
    .min(2, 'Restaurant name must be at least 2 characters')
    .max(100, 'Restaurant name must be less than 100 characters'),
  
  // Coordinates (set by map component)
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }).optional(),
  
  // Google Maps link (optional)
  googleMapsLink: z.string().url('Please enter a valid Google Maps URL').optional().or(z.literal('')),
  
  // Step 4: Final Details
  prize: z.string()
    .max(200, 'Prize description must be less than 200 characters')
    .optional(),
  
  prizeImages: z.union([
    z.array(z.string().url('Please enter a valid image URL')).max(3, 'Maximum 3 prize images allowed'),
    z.array(z.string()).length(0)
  ]).default([]),
  
  imageUrls: z.union([
    z.array(z.string().url('Please enter a valid image URL')).max(5, 'Maximum 5 images allowed'),
    z.array(z.string()).length(0)
  ]).default([]),
  
  tags: z.string()
    .max(500, 'Tags must be less than 500 characters')
    .optional(),
  
  // Website link (optional)
  website: z.string()
    .url('Please enter a valid website URL')
    .optional()
    .or(z.literal('')),
});

export type ChallengeFormData = z.infer<typeof challengeFormSchema>;

// Step-by-step validation schemas
export const step1Schema = challengeFormSchema.pick({
  title: true,
  description: true,
  category: true,
  difficulty: true,
  timeLimit: true,
});

export const step2Schema = z.object({
  rules: z.string()
    .min(10, 'Rules must be at least 10 characters')
    .max(2000, 'Rules must be less than 2000 characters'),
  prize: z.string()
    .max(200, 'Prize description must be less than 200 characters')
    .optional(),
  prizeImages: z.array(z.string()),
  imageUrls: z.array(z.string()),
  tags: z.string()
    .max(500, 'Tags must be less than 500 characters')
    .optional(),
});

export const step3Schema = challengeFormSchema.pick({
  location: true,
  restaurant: true,
  coordinates: true,
  googleMapsLink: true,
});

export const step4Schema = challengeFormSchema.pick({
  prize: true,
  prizeImages: true,
  imageUrls: true,
  tags: true,
  website: true,
});
