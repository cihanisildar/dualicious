-- Migration: Add partnership fields and update difficulty system
-- This migration adds partnership verification fields and prepares for difficulty scale change

-- Add partnership verification fields to challenges table
ALTER TABLE public.challenges 
ADD COLUMN partnership_status VARCHAR(20) DEFAULT 'community',
ADD COLUMN restaurant_contact_email VARCHAR(255),
ADD COLUMN verified_by_restaurant BOOLEAN DEFAULT false;

-- Add comment to explain partnership_status values
COMMENT ON COLUMN public.challenges.partnership_status IS 'Values: community, verified, official, removed';

-- Create index for partnership status queries
CREATE INDEX challenges_partnership_status_idx ON public.challenges(partnership_status);

-- Add new difficulty_scale column (integer 1-10) alongside existing difficulty enum
ALTER TABLE public.challenges 
ADD COLUMN difficulty_scale INTEGER CHECK (difficulty_scale >= 1 AND difficulty_scale <= 10);

-- Add comment to explain difficulty_scale
COMMENT ON COLUMN public.challenges.difficulty_scale IS 'Difficulty scale from 1 (easiest) to 10 (hardest)';

-- Create index for difficulty scale queries
CREATE INDEX challenges_difficulty_scale_idx ON public.challenges(difficulty_scale);

-- Migration script to populate difficulty_scale from existing difficulty enum
-- This will be run after the schema changes
UPDATE public.challenges 
SET difficulty_scale = CASE 
  WHEN difficulty = 'Beginner' THEN 2
  WHEN difficulty = 'Intermediate' THEN 4
  WHEN difficulty = 'Advanced' THEN 6
  WHEN difficulty = 'Expert' THEN 8
  WHEN difficulty = 'Legendary' THEN 10
  ELSE 5 -- Default fallback
END;

-- Add constraint to ensure difficulty_scale is not null after migration
ALTER TABLE public.challenges 
ALTER COLUMN difficulty_scale SET NOT NULL;

-- Add default value for future inserts
ALTER TABLE public.challenges 
ALTER COLUMN difficulty_scale SET DEFAULT 5;
