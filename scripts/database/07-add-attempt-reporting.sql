-- =====================================================
-- ADD ATTEMPT REPORTING SUPPORT
-- =====================================================
-- This migration adds support for reporting attempts (comments on attempts)
-- Run this AFTER the reporting system is set up
-- Last updated: 2025-01-29

-- =====================================================
-- 1. ADD attempt_id COLUMN TO reports TABLE
-- =====================================================

-- Add attempt_id column
ALTER TABLE public.reports 
ADD COLUMN IF NOT EXISTS attempt_id UUID REFERENCES public.attempts(id) ON DELETE CASCADE;

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_reports_attempt ON public.reports(attempt_id);

-- =====================================================
-- 2. UPDATE CHECK CONSTRAINT
-- =====================================================

-- Drop existing check constraints (may have different names)
ALTER TABLE public.reports 
DROP CONSTRAINT IF EXISTS reports_challenge_id_check;

ALTER TABLE public.reports 
DROP CONSTRAINT IF EXISTS reports_check;

-- Add new check constraint that allows only ONE of challenge_id, review_id, or attempt_id
ALTER TABLE public.reports 
ADD CONSTRAINT reports_target_check CHECK (
  (
    (challenge_id IS NOT NULL AND review_id IS NULL AND attempt_id IS NULL) OR
    (challenge_id IS NULL AND review_id IS NOT NULL AND attempt_id IS NULL) OR
    (challenge_id IS NULL AND review_id IS NULL AND attempt_id IS NOT NULL)
  )
);

-- =====================================================
-- 3. ADD attempt_id TO appeals TABLE (for consistency)
-- =====================================================

-- Add attempt_id column to appeals
ALTER TABLE public.appeals 
ADD COLUMN IF NOT EXISTS attempt_id UUID REFERENCES public.attempts(id) ON DELETE CASCADE;

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_appeals_attempt ON public.appeals(attempt_id);

-- Update appeals check constraint
ALTER TABLE public.appeals 
DROP CONSTRAINT IF EXISTS appeals_challenge_id_check;

ALTER TABLE public.appeals 
DROP CONSTRAINT IF EXISTS appeals_check;

-- Add new check constraint for appeals
ALTER TABLE public.appeals 
ADD CONSTRAINT appeals_target_check CHECK (
  (
    (challenge_id IS NOT NULL AND review_id IS NULL AND attempt_id IS NULL) OR
    (challenge_id IS NULL AND review_id IS NOT NULL AND attempt_id IS NULL) OR
    (challenge_id IS NULL AND review_id IS NULL AND attempt_id IS NOT NULL)
  )
);

-- =====================================================
-- 4. ADD report_count TO attempts TABLE
-- =====================================================

-- Add report_count column
ALTER TABLE public.attempts 
ADD COLUMN IF NOT EXISTS report_count INTEGER NOT NULL DEFAULT 0;

-- Add moderation_status column
ALTER TABLE public.attempts 
ADD COLUMN IF NOT EXISTS moderation_status TEXT NOT NULL DEFAULT 'active' 
CHECK (moderation_status IN ('active', 'flagged', 'hidden', 'removed'));

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_attempts_report_count ON public.attempts(report_count);
CREATE INDEX IF NOT EXISTS idx_attempts_moderation_status ON public.attempts(moderation_status);

-- =====================================================
-- 5. UPDATE AUTO-HIDE TRIGGER FOR ATTEMPTS
-- =====================================================

-- Update the handle_report_submission function to support attempts
CREATE OR REPLACE FUNCTION handle_report_submission()
RETURNS TRIGGER AS $$
DECLARE
  target_report_count INTEGER;
BEGIN
  -- Handle challenge reports
  IF NEW.challenge_id IS NOT NULL THEN
    UPDATE public.challenges
    SET report_count = report_count + 1
    WHERE id = NEW.challenge_id;
    
    SELECT report_count INTO target_report_count
    FROM public.challenges
    WHERE id = NEW.challenge_id;
    
    -- Auto-hide if >= 5 reports
    IF target_report_count >= 5 THEN
      UPDATE public.challenges
      SET moderation_status = 'hidden'
      WHERE id = NEW.challenge_id AND moderation_status = 'active';
      
      -- Log the action
      INSERT INTO public.moderation_log (
        challenge_id,
        action,
        reason,
        report_id
      ) VALUES (
        NEW.challenge_id,
        'auto_hidden',
        'Automatically hidden after receiving 5 reports',
        NEW.id
      );
    END IF;
  END IF;
  
  -- Handle review reports
  IF NEW.review_id IS NOT NULL THEN
    UPDATE public.reviews
    SET report_count = report_count + 1
    WHERE id = NEW.review_id;
    
    SELECT report_count INTO target_report_count
    FROM public.reviews
    WHERE id = NEW.review_id;
    
    -- Auto-hide if >= 5 reports
    IF target_report_count >= 5 THEN
      UPDATE public.reviews
      SET moderation_status = 'hidden'
      WHERE id = NEW.review_id AND moderation_status = 'active';
      
      -- Log the action
      INSERT INTO public.moderation_log (
        review_id,
        action,
        reason,
        report_id
      ) VALUES (
        NEW.review_id,
        'auto_hidden',
        'Automatically hidden after receiving 5 reports',
        NEW.id
      );
    END IF;
  END IF;
  
  -- Handle attempt reports
  IF NEW.attempt_id IS NOT NULL THEN
    UPDATE public.attempts
    SET report_count = report_count + 1
    WHERE id = NEW.attempt_id;
    
    SELECT report_count INTO target_report_count
    FROM public.attempts
    WHERE id = NEW.attempt_id;
    
    -- Auto-hide if >= 5 reports
    IF target_report_count >= 5 THEN
      UPDATE public.attempts
      SET moderation_status = 'hidden'
      WHERE id = NEW.attempt_id AND moderation_status = 'active';
      
      -- Log the action (add attempt_id support to moderation_log if needed)
      -- Note: You may need to add attempt_id to moderation_log if it doesn't exist
      INSERT INTO public.moderation_log (
        action,
        reason,
        report_id
      ) VALUES (
        'auto_hidden',
        'Automatically hidden attempt after receiving 5 reports',
        NEW.id
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 6. UPDATE COMMENT
-- =====================================================

COMMENT ON COLUMN public.reports.attempt_id IS 'ID of the reported attempt (comment)';
COMMENT ON COLUMN public.attempts.report_count IS 'Number of reports submitted for this attempt';
COMMENT ON COLUMN public.attempts.moderation_status IS 'Moderation status: active, flagged, hidden, or removed';

-- =====================================================
-- VERIFICATION
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '✅ Attempt reporting support added successfully!';
  RAISE NOTICE '';
  RAISE NOTICE 'Added support for:';
  RAISE NOTICE '  - Reporting attempts (comments)';
  RAISE NOTICE '  - Auto-hide attempts with 5+ reports';
  RAISE NOTICE '  - Appeals for attempts';
  RAISE NOTICE '';
  RAISE NOTICE 'Next step: Update your application code to use attemptId in reporting';
END $$;

