-- ============================================
-- ADD GOOGLE MAPS LINK COLUMN TO CHALLENGES
-- ============================================
-- This script adds the missing google_maps_link column to the challenges table
-- Run this in your Supabase SQL Editor
-- ============================================

-- Add google_maps_link column to challenges table
ALTER TABLE public.challenges 
ADD COLUMN google_maps_link TEXT;

-- Add comment for documentation
COMMENT ON COLUMN public.challenges.google_maps_link IS 'Google Maps URL for the restaurant location';

-- Create index for better query performance (optional)
CREATE INDEX challenges_google_maps_link_idx ON public.challenges(google_maps_link) WHERE google_maps_link IS NOT NULL;

-- ============================================
-- COMPLETED!
-- ============================================
-- The google_maps_link column has been added to the challenges table.
-- This will fix the "Could not find the 'google_maps_link' column" error.
-- ============================================
