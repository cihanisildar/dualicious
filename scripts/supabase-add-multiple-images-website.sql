-- ============================================
-- ADD MULTIPLE IMAGES AND WEBSITE SUPPORT
-- ============================================
-- This script adds support for multiple images and website links
-- Run this in your Supabase SQL Editor
-- ============================================

-- Add images array column to challenges table
ALTER TABLE public.challenges 
ADD COLUMN IF NOT EXISTS images TEXT[] NOT NULL DEFAULT '{}';

-- Add index for images array
CREATE INDEX IF NOT EXISTS challenges_images_idx ON public.challenges USING GIN (images);

-- Update existing challenges to move single image to images array
UPDATE public.challenges 
SET images = ARRAY[image] 
WHERE images = '{}' AND image IS NOT NULL AND image != '';

-- Add website column to contact_info table if it doesn't exist
-- (This should already exist based on the migration script, but adding for safety)
ALTER TABLE public.contact_info 
ADD COLUMN IF NOT EXISTS website TEXT;

-- Create index for website field
CREATE INDEX IF NOT EXISTS contact_info_website_idx ON public.contact_info(website) WHERE website IS NOT NULL;

-- ============================================
-- COMPLETED!
-- ============================================
-- The database now supports:
-- 1. Multiple images per challenge (up to 5)
-- 2. Website links in contact info
-- ============================================
