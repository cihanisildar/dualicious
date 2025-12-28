-- Migration: Add moderation_status and report_count fields to challenges and reviews tables
-- This migration adds the moderation system fields needed for content approval

-- Add moderation_status field to challenges table
ALTER TABLE public.challenges 
ADD COLUMN IF NOT EXISTS moderation_status TEXT DEFAULT 'active' 
CHECK (moderation_status IN ('active', 'flagged', 'hidden', 'removed'));

-- Add report_count field to challenges table
ALTER TABLE public.challenges 
ADD COLUMN IF NOT EXISTS report_count INTEGER DEFAULT 0;

-- Add moderation_status field to reviews table
ALTER TABLE public.reviews 
ADD COLUMN IF NOT EXISTS moderation_status TEXT DEFAULT 'active' 
CHECK (moderation_status IN ('active', 'flagged', 'hidden', 'removed'));

-- Add report_count field to reviews table
ALTER TABLE public.reviews 
ADD COLUMN IF NOT EXISTS report_count INTEGER DEFAULT 0;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS challenges_moderation_status_idx ON public.challenges(moderation_status);
CREATE INDEX IF NOT EXISTS challenges_report_count_idx ON public.challenges(report_count);
CREATE INDEX IF NOT EXISTS reviews_moderation_status_idx ON public.reviews(moderation_status);
CREATE INDEX IF NOT EXISTS reviews_report_count_idx ON public.reviews(report_count);

-- Add comments to explain the fields
COMMENT ON COLUMN public.challenges.moderation_status IS 'Content moderation status: active (approved), flagged (marked), hidden (auto-hidden), removed (admin removed)';
COMMENT ON COLUMN public.challenges.report_count IS 'Number of reports submitted for this challenge';
COMMENT ON COLUMN public.reviews.moderation_status IS 'Content moderation status: active (approved), flagged (marked), hidden (auto-hidden), removed (admin removed)';
COMMENT ON COLUMN public.reviews.report_count IS 'Number of reports submitted for this review';

-- Update existing challenges to have 'active' moderation status
UPDATE public.challenges 
SET moderation_status = 'active' 
WHERE moderation_status IS NULL;

-- Update existing reviews to have 'active' moderation status
UPDATE public.reviews 
SET moderation_status = 'active' 
WHERE moderation_status IS NULL;

-- Verification
DO $$
BEGIN
  RAISE NOTICE '✅ Moderation status fields added successfully!';
  RAISE NOTICE '';
  RAISE NOTICE 'Added fields:';
  RAISE NOTICE '  - challenges.moderation_status (active, flagged, hidden, removed)';
  RAISE NOTICE '  - challenges.report_count (integer)';
  RAISE NOTICE '  - reviews.moderation_status (active, flagged, hidden, removed)';
  RAISE NOTICE '  - reviews.report_count (integer)';
  RAISE NOTICE '';
  RAISE NOTICE 'Created indexes for performance';
  RAISE NOTICE 'Updated existing records to active status';
END $$;
