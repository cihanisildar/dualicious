-- Migration: Add rating and personal difficulty to attempts table
-- This migration adds new fields to support enhanced attempt tracking

-- Add rating field (1-5 stars)
ALTER TABLE public.attempts 
ADD COLUMN rating INTEGER CHECK (rating >= 1 AND rating <= 5);

-- Add personal difficulty field (1-10 scale)
ALTER TABLE public.attempts 
ADD COLUMN personal_difficulty INTEGER CHECK (personal_difficulty >= 1 AND personal_difficulty <= 10);

-- Add comment field (separate from notes for better organization)
ALTER TABLE public.attempts 
ADD COLUMN comment TEXT;

-- Add indexes for new fields
CREATE INDEX attempts_rating_idx ON public.attempts(rating);
CREATE INDEX attempts_personal_difficulty_idx ON public.attempts(personal_difficulty);

-- Add comments to explain the fields
COMMENT ON COLUMN public.attempts.rating IS 'User rating of the challenge (1-5 stars)';
COMMENT ON COLUMN public.attempts.personal_difficulty IS 'Personal difficulty rating (1-10 scale)';
COMMENT ON COLUMN public.attempts.comment IS 'User comment about their attempt experience';
