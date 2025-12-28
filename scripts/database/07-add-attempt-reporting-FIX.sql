-- =====================================================
-- FIX ATTEMPT REPORTING CONSTRAINT ISSUE
-- =====================================================
-- This script forcefully removes old constraints and adds the new one
-- Run this if you're getting "reports_check" constraint violation errors

-- =====================================================
-- 1. FORCE DROP ALL POSSIBLE CONSTRAINT NAMES
-- =====================================================

-- Drop constraints with all possible names
DO $$ 
DECLARE
    r RECORD;
BEGIN
    -- Find and drop all check constraints on reports table
    FOR r IN 
        SELECT conname 
        FROM pg_constraint 
        WHERE conrelid = 'public.reports'::regclass 
        AND contype = 'c'
    LOOP
        EXECUTE 'ALTER TABLE public.reports DROP CONSTRAINT IF EXISTS ' || quote_ident(r.conname);
        RAISE NOTICE 'Dropped constraint: %', r.conname;
    END LOOP;
END $$;

-- =====================================================
-- 2. ENSURE attempt_id COLUMN EXISTS
-- =====================================================

ALTER TABLE public.reports 
ADD COLUMN IF NOT EXISTS attempt_id UUID REFERENCES public.attempts(id) ON DELETE CASCADE;

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_reports_attempt ON public.reports(attempt_id);

-- =====================================================
-- 3. ADD NEW CONSTRAINT
-- =====================================================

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
-- VERIFICATION
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '✅ Constraint fixed successfully!';
  RAISE NOTICE '';
  RAISE NOTICE 'The reports table now supports attempt_id reporting.';
END $$;













