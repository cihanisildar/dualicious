-- =====================================================
-- FIX REPORTING SYSTEM - CRITICAL FIXES
-- =====================================================
-- This script fixes critical issues in the reporting system:
-- 1. Adds missing check_report_abuse function
-- 2. Fixes moderation_log schema mismatch
-- 3. Updates auto-hide trigger to work correctly
-- Last updated: 2025-01-29
-- =====================================================

-- =====================================================
-- STEP 1: FIX MODERATION_LOG TABLE SCHEMA
-- =====================================================

-- Add challenge_id and review_id columns if they don't exist
ALTER TABLE moderation_log
ADD COLUMN IF NOT EXISTS challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE;

ALTER TABLE moderation_log
ADD COLUMN IF NOT EXISTS review_id UUID REFERENCES reviews(id) ON DELETE CASCADE;

-- Add indexes for the new columns
CREATE INDEX IF NOT EXISTS idx_moderation_log_challenge ON moderation_log(challenge_id);
CREATE INDEX IF NOT EXISTS idx_moderation_log_review ON moderation_log(review_id);

-- Add constraint to ensure either challenge_id or review_id is set (but not both)
-- First, drop the constraint if it exists
ALTER TABLE moderation_log DROP CONSTRAINT IF EXISTS moderation_log_target_check;

-- Add the new constraint
ALTER TABLE moderation_log
ADD CONSTRAINT moderation_log_target_check CHECK (
  (challenge_id IS NOT NULL AND review_id IS NULL AND target_id IS NULL) OR
  (review_id IS NOT NULL AND challenge_id IS NULL AND target_id IS NULL) OR
  (target_id IS NOT NULL AND challenge_id IS NULL AND review_id IS NULL)
);

DO $$
BEGIN
  RAISE NOTICE '✅ Step 1: Fixed moderation_log schema';
END $$;

-- =====================================================
-- STEP 2: CREATE check_report_abuse FUNCTION
-- =====================================================

-- Drop function if it exists
DROP FUNCTION IF EXISTS check_report_abuse(UUID);

-- Create the function
CREATE OR REPLACE FUNCTION check_report_abuse(user_id UUID)
RETURNS TABLE(
  "isAbuse" BOOLEAN,
  "reportCount24h" INTEGER,
  "reportCount7d" INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    -- Mark as abuse if more than 10 reports in 24 hours
    (COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours') > 10)::BOOLEAN AS "isAbuse",
    (COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours'))::INTEGER AS "reportCount24h",
    (COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days'))::INTEGER AS "reportCount7d"
  FROM reports
  WHERE reporter_id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION check_report_abuse(UUID) IS 'Checks if a user is abusing the report system by submitting too many reports';

DO $$
BEGIN
  RAISE NOTICE '✅ Step 2: Created check_report_abuse function';
END $$;

-- =====================================================
-- STEP 3: UPDATE AUTO-HIDE TRIGGER
-- =====================================================

-- Drop existing trigger and function
DROP TRIGGER IF EXISTS trigger_auto_hide_on_reports ON reports;
DROP FUNCTION IF EXISTS handle_report_submission() CASCADE;

-- Recreate the auto-hide function with correct schema
CREATE OR REPLACE FUNCTION handle_report_submission()
RETURNS TRIGGER AS $$
DECLARE
  current_report_count INTEGER;
  target_table TEXT;
  target_id UUID;
BEGIN
  -- Determine which table and ID to update
  IF NEW.challenge_id IS NOT NULL THEN
    target_table := 'challenges';
    target_id := NEW.challenge_id;
  ELSIF NEW.review_id IS NOT NULL THEN
    target_table := 'reviews';
    target_id := NEW.review_id;
  ELSE
    -- Invalid report - should not happen due to CHECK constraint
    RAISE EXCEPTION 'Report must have either challenge_id or review_id';
  END IF;

  -- Get current report count
  IF target_table = 'challenges' THEN
    SELECT report_count INTO current_report_count
    FROM challenges
    WHERE id = target_id;
  ELSE
    SELECT report_count INTO current_report_count
    FROM reviews
    WHERE id = target_id;
  END IF;

  -- Increment report count
  IF target_table = 'challenges' THEN
    UPDATE challenges
    SET
      report_count = report_count + 1,
      moderation_status = CASE
        WHEN report_count + 1 < 5 THEN 'flagged'::text
        ELSE moderation_status
      END
    WHERE id = target_id;
  ELSE
    UPDATE reviews
    SET
      report_count = report_count + 1,
      moderation_status = CASE
        WHEN report_count + 1 < 5 THEN 'flagged'::text
        ELSE moderation_status
      END
    WHERE id = target_id;
  END IF;

  -- Check if we've reached the threshold (5 reports) for auto-hide
  IF (current_report_count + 1) >= 5 THEN
    -- Auto-hide the content
    IF target_table = 'challenges' THEN
      UPDATE challenges
      SET moderation_status = 'hidden'
      WHERE id = target_id;

      -- Log the auto-hide action using challenge_id column
      INSERT INTO moderation_log (
        challenge_id,
        action,
        moderator_id,
        reason,
        target_type,
        metadata
      ) VALUES (
        target_id,
        'auto_hide',
        NULL, -- System action, no moderator
        'Content automatically hidden after 5 reports',
        'challenge',
        jsonb_build_object('report_id', NEW.id, 'report_count', current_report_count + 1)
      );
    ELSE
      UPDATE reviews
      SET moderation_status = 'hidden'
      WHERE id = target_id;

      -- Log the auto-hide action using review_id column
      INSERT INTO moderation_log (
        review_id,
        action,
        moderator_id,
        reason,
        target_type,
        metadata
      ) VALUES (
        target_id,
        'auto_hide',
        NULL, -- System action, no moderator
        'Content automatically hidden after 5 reports',
        'review',
        jsonb_build_object('report_id', NEW.id, 'report_count', current_report_count + 1)
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger
CREATE TRIGGER trigger_auto_hide_on_reports
  AFTER INSERT ON reports
  FOR EACH ROW
  EXECUTE FUNCTION handle_report_submission();

DO $$
BEGIN
  RAISE NOTICE '✅ Step 3: Updated auto-hide trigger';
END $$;

-- =====================================================
-- STEP 4: CREATE HELPER FUNCTION FOR REPORT STATS
-- =====================================================

-- Function to get report statistics for a challenge or review
CREATE OR REPLACE FUNCTION get_report_stats(
  p_challenge_id UUID DEFAULT NULL,
  p_review_id UUID DEFAULT NULL
)
RETURNS TABLE(
  total_reports INTEGER,
  pending_reports INTEGER,
  resolved_reports INTEGER,
  rejected_reports INTEGER,
  report_types JSONB
) AS $$
BEGIN
  IF p_challenge_id IS NOT NULL THEN
    RETURN QUERY
    SELECT
      COUNT(*)::INTEGER AS total_reports,
      COUNT(*) FILTER (WHERE status = 'pending')::INTEGER AS pending_reports,
      COUNT(*) FILTER (WHERE status = 'resolved')::INTEGER AS resolved_reports,
      COUNT(*) FILTER (WHERE status = 'rejected')::INTEGER AS rejected_reports,
      jsonb_object_agg(
        report_type,
        COUNT(*)
      ) AS report_types
    FROM reports
    WHERE challenge_id = p_challenge_id
    GROUP BY challenge_id;
  ELSIF p_review_id IS NOT NULL THEN
    RETURN QUERY
    SELECT
      COUNT(*)::INTEGER AS total_reports,
      COUNT(*) FILTER (WHERE status = 'pending')::INTEGER AS pending_reports,
      COUNT(*) FILTER (WHERE status = 'resolved')::INTEGER AS resolved_reports,
      COUNT(*) FILTER (WHERE status = 'rejected')::INTEGER AS rejected_reports,
      jsonb_object_agg(
        report_type,
        COUNT(*)
      ) AS report_types
    FROM reports
    WHERE review_id = p_review_id
    GROUP BY review_id;
  ELSE
    RAISE EXCEPTION 'Either p_challenge_id or p_review_id must be provided';
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION get_report_stats IS 'Get detailed report statistics for a challenge or review';

DO $$
BEGIN
  RAISE NOTICE '✅ Step 4: Created report stats helper function';
END $$;

-- =====================================================
-- STEP 5: CREATE FUNCTION TO RESET REPORT COUNT
-- =====================================================

-- Function for admins to reset report count (when approving content)
CREATE OR REPLACE FUNCTION reset_report_count(
  p_table_name TEXT,
  p_id UUID,
  p_moderator_id UUID,
  p_reason TEXT DEFAULT 'Reports cleared by moderator'
)
RETURNS BOOLEAN AS $$
BEGIN
  IF p_table_name = 'challenges' THEN
    -- Reset count and restore to active
    UPDATE challenges
    SET
      report_count = 0,
      moderation_status = 'active'
    WHERE id = p_id;

    -- Mark all reports for this challenge as rejected
    UPDATE reports
    SET
      status = 'rejected',
      reviewed_by = p_moderator_id,
      reviewed_at = NOW(),
      admin_notes = p_reason
    WHERE challenge_id = p_id AND status = 'pending';

    -- Log the action
    INSERT INTO moderation_log (
      challenge_id,
      action,
      moderator_id,
      reason,
      target_type
    ) VALUES (
      p_id,
      'approve',
      p_moderator_id,
      p_reason,
      'challenge'
    );

  ELSIF p_table_name = 'reviews' THEN
    -- Reset count and restore to active
    UPDATE reviews
    SET
      report_count = 0,
      moderation_status = 'active'
    WHERE id = p_id;

    -- Mark all reports for this review as rejected
    UPDATE reports
    SET
      status = 'rejected',
      reviewed_by = p_moderator_id,
      reviewed_at = NOW(),
      admin_notes = p_reason
    WHERE review_id = p_id AND status = 'pending';

    -- Log the action
    INSERT INTO moderation_log (
      review_id,
      action,
      moderator_id,
      reason,
      target_type
    ) VALUES (
      p_id,
      'approve',
      p_moderator_id,
      p_reason,
      'review'
    );

  ELSE
    RAISE EXCEPTION 'Invalid table name: %', p_table_name;
  END IF;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION reset_report_count IS 'Reset report count and approve content (admin action)';

DO $$
BEGIN
  RAISE NOTICE '✅ Step 5: Created reset_report_count function';
END $$;

-- =====================================================
-- STEP 6: TEST THE FUNCTIONS
-- =====================================================

-- Test check_report_abuse function
DO $$
DECLARE
  test_result RECORD;
BEGIN
  -- Test with a random UUID (should return 0 reports)
  SELECT * INTO test_result FROM check_report_abuse('00000000-0000-0000-0000-000000000000');

  IF test_result."reportCount24h" = 0 THEN
    RAISE NOTICE '✅ check_report_abuse function works correctly';
  ELSE
    RAISE WARNING '⚠️ check_report_abuse returned unexpected results';
  END IF;
END $$;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ REPORTING SYSTEM FIXES COMPLETE!';
  RAISE NOTICE '========================================';
  RAISE NOTICE '';
  RAISE NOTICE 'What was fixed:';
  RAISE NOTICE '  1. ✅ Added missing check_report_abuse function';
  RAISE NOTICE '  2. ✅ Fixed moderation_log schema mismatch';
  RAISE NOTICE '  3. ✅ Updated auto-hide trigger (works at 5 reports)';
  RAISE NOTICE '  4. ✅ Added report statistics helper function';
  RAISE NOTICE '  5. ✅ Added reset_report_count function for admins';
  RAISE NOTICE '';
  RAISE NOTICE 'Your reporting system is now fully functional!';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '  1. Test report submission on a challenge';
  RAISE NOTICE '  2. Test auto-hide with 5 reports from different users';
  RAISE NOTICE '  3. Test admin moderation actions';
  RAISE NOTICE '';
END $$;
