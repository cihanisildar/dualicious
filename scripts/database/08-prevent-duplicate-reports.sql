-- =====================================================
-- PREVENT DUPLICATE REPORTS
-- =====================================================
-- This migration prevents users from submitting multiple reports
-- for the same challenge, review, or attempt
-- Last updated: 2025-01-29

-- =====================================================
-- 1. DROP EXISTING UNIQUE CONSTRAINTS (IF ANY)
-- =====================================================

-- Drop any existing unique constraints on reports
DO $$ 
DECLARE
    r RECORD;
BEGIN
    -- Find and drop all unique constraints on reports table
    FOR r IN 
        SELECT conname 
        FROM pg_constraint 
        WHERE conrelid = 'public.reports'::regclass 
        AND contype = 'u'
    LOOP
        EXECUTE 'ALTER TABLE public.reports DROP CONSTRAINT IF EXISTS ' || quote_ident(r.conname);
        RAISE NOTICE 'Dropped unique constraint: %', r.conname;
    END LOOP;
END $$;

-- =====================================================
-- 2. ADD UNIQUE CONSTRAINTS TO PREVENT DUPLICATES
-- =====================================================

-- Prevent duplicate reports for challenges
-- A user can only report a challenge once
CREATE UNIQUE INDEX IF NOT EXISTS idx_reports_unique_challenge 
ON public.reports(reporter_id, challenge_id) 
WHERE challenge_id IS NOT NULL;

-- Prevent duplicate reports for reviews
-- A user can only report a review once
CREATE UNIQUE INDEX IF NOT EXISTS idx_reports_unique_review 
ON public.reports(reporter_id, review_id) 
WHERE review_id IS NOT NULL;

-- Prevent duplicate reports for attempts
-- A user can only report an attempt once
CREATE UNIQUE INDEX IF NOT EXISTS idx_reports_unique_attempt 
ON public.reports(reporter_id, attempt_id) 
WHERE attempt_id IS NOT NULL;

-- =====================================================
-- VERIFICATION
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '✅ Duplicate report prevention added successfully!';
  RAISE NOTICE '';
  RAISE NOTICE 'Users can now only report each:';
  RAISE NOTICE '  - Challenge once';
  RAISE NOTICE '  - Review once';
  RAISE NOTICE '  - Attempt once';
  RAISE NOTICE '';
  RAISE NOTICE 'Unique indexes created:';
  RAISE NOTICE '  - idx_reports_unique_challenge';
  RAISE NOTICE '  - idx_reports_unique_review';
  RAISE NOTICE '  - idx_reports_unique_attempt';
END $$;













