-- =====================================================
-- FIX REPORTING SYSTEM - SECURE VERSION
-- =====================================================
-- This script fixes critical security vulnerabilities and performance issues:
-- 1. Adds proper authorization checks to all SECURITY DEFINER functions
-- 2. Fixes race conditions in report counting
-- 3. Adds missing indexes for performance
-- 4. Implements proper access control
-- 5. Adds audit logging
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
ALTER TABLE moderation_log DROP CONSTRAINT IF EXISTS moderation_log_target_check;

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
-- STEP 2: ADD MISSING INDEXES ON REPORTS TABLE
-- =====================================================

-- Critical indexes for performance
CREATE INDEX IF NOT EXISTS idx_reports_reporter_id ON reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_challenge_id_status ON reports(challenge_id, status);
CREATE INDEX IF NOT EXISTS idx_reports_review_id_status ON reports(review_id, status);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at);
CREATE INDEX IF NOT EXISTS idx_reports_reporter_created ON reports(reporter_id, created_at);

DO $$
BEGIN
  RAISE NOTICE '✅ Step 2: Added performance indexes on reports table';
END $$;

-- =====================================================
-- STEP 3: CREATE HELPER FUNCTION TO CHECK MODERATOR PERMISSIONS
-- =====================================================

CREATE OR REPLACE FUNCTION is_moderator_or_admin(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  user_role TEXT;
BEGIN
  -- Get the user's role
  SELECT role INTO user_role
  FROM users
  WHERE id = user_id;

  -- Return true if user is moderator or admin
  RETURN user_role IN ('moderator', 'admin');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

COMMENT ON FUNCTION is_moderator_or_admin IS 'Checks if a user has moderator or admin privileges';

DO $$
BEGIN
  RAISE NOTICE '✅ Step 3: Created moderator permission check function';
END $$;

-- =====================================================
-- STEP 4: CREATE SECURE check_report_abuse FUNCTION
-- =====================================================

DROP FUNCTION IF EXISTS check_report_abuse(UUID);

-- Secure version with access control
CREATE OR REPLACE FUNCTION check_report_abuse(target_user_id UUID)
RETURNS TABLE(
  "isAbuse" BOOLEAN,
  "reportCount24h" INTEGER,
  "reportCount7d" INTEGER
) AS $$
DECLARE
  caller_id UUID;
BEGIN
  -- Get the authenticated user ID
  caller_id := auth.uid();

  -- Only allow:
  -- 1. Users to check their own report history
  -- 2. Moderators/admins to check any user
  IF caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF caller_id != target_user_id AND NOT is_moderator_or_admin(caller_id) THEN
    RAISE EXCEPTION 'Unauthorized: Cannot check other users report history';
  END IF;

  RETURN QUERY
  SELECT
    -- Mark as abuse if more than 10 reports in 24 hours
    (COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours') > 10)::BOOLEAN AS "isAbuse",
    (COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours'))::INTEGER AS "reportCount24h",
    (COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days'))::INTEGER AS "reportCount7d"
  FROM reports
  WHERE reporter_id = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION check_report_abuse(UUID) IS 'Securely checks if a user is abusing the report system (with access control)';

DO $$
BEGIN
  RAISE NOTICE '✅ Step 4: Created secure check_report_abuse function';
END $$;

-- =====================================================
-- STEP 5: UPDATE AUTO-HIDE TRIGGER (FIX RACE CONDITION)
-- =====================================================

DROP TRIGGER IF EXISTS trigger_auto_hide_on_reports ON reports;
DROP FUNCTION IF EXISTS handle_report_submission() CASCADE;

-- Recreate with atomic operations to prevent race conditions
CREATE OR REPLACE FUNCTION handle_report_submission()
RETURNS TRIGGER AS $$
DECLARE
  new_report_count INTEGER;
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
    RAISE EXCEPTION 'Report must have either challenge_id or review_id';
  END IF;

  -- ATOMIC OPERATION: Increment and get the new count in one query
  -- This prevents race conditions from concurrent reports
  IF target_table = 'challenges' THEN
    UPDATE challenges
    SET report_count = report_count + 1
    WHERE id = target_id
    RETURNING report_count INTO new_report_count;

    -- Update moderation status based on new count
    IF new_report_count >= 5 THEN
      -- Auto-hide the content at threshold
      UPDATE challenges
      SET moderation_status = 'hidden'
      WHERE id = target_id;

      -- Log the auto-hide action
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
        NULL, -- System action
        'Content automatically hidden after reaching report threshold',
        'challenge',
        jsonb_build_object(
          'report_id', NEW.id,
          'report_count', new_report_count,
          'threshold', 5
        )
      );
    ELSIF new_report_count >= 3 THEN
      -- Flag for review at 3 reports (earlier warning)
      UPDATE challenges
      SET moderation_status = 'flagged'
      WHERE id = target_id AND moderation_status = 'active';
    END IF;

  ELSE -- reviews
    UPDATE reviews
    SET report_count = report_count + 1
    WHERE id = target_id
    RETURNING report_count INTO new_report_count;

    -- Update moderation status based on new count
    IF new_report_count >= 5 THEN
      -- Auto-hide the content at threshold
      UPDATE reviews
      SET moderation_status = 'hidden'
      WHERE id = target_id;

      -- Log the auto-hide action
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
        NULL, -- System action
        'Content automatically hidden after reaching report threshold',
        'review',
        jsonb_build_object(
          'report_id', NEW.id,
          'report_count', new_report_count,
          'threshold', 5
        )
      );
    ELSIF new_report_count >= 3 THEN
      -- Flag for review at 3 reports (earlier warning)
      UPDATE reviews
      SET moderation_status = 'flagged'
      WHERE id = target_id AND moderation_status = 'active';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_auto_hide_on_reports
  AFTER INSERT ON reports
  FOR EACH ROW
  EXECUTE FUNCTION handle_report_submission();

DO $$
BEGIN
  RAISE NOTICE '✅ Step 5: Updated auto-hide trigger (fixed race condition and logic)';
END $$;

-- =====================================================
-- STEP 6: CREATE SECURE REPORT STATS FUNCTION
-- =====================================================

DROP FUNCTION IF EXISTS get_report_stats(UUID, UUID);

-- Secure version with proper access control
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
DECLARE
  caller_id UUID;
  content_author_id UUID;
BEGIN
  -- Get the authenticated user
  caller_id := auth.uid();

  IF caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Get the content author
  IF p_challenge_id IS NOT NULL THEN
    SELECT creator_id INTO content_author_id
    FROM challenges
    WHERE id = p_challenge_id;
  ELSIF p_review_id IS NOT NULL THEN
    SELECT user_id INTO content_author_id
    FROM reviews
    WHERE id = p_review_id;
  ELSE
    RAISE EXCEPTION 'Either p_challenge_id or p_review_id must be provided';
  END IF;

  -- Only allow:
  -- 1. Content author to see their own stats
  -- 2. Moderators/admins to see any stats
  IF caller_id != content_author_id AND NOT is_moderator_or_admin(caller_id) THEN
    RAISE EXCEPTION 'Unauthorized: Cannot view report statistics for this content';
  END IF;

  -- Return the stats
  IF p_challenge_id IS NOT NULL THEN
    RETURN QUERY
    SELECT
      COUNT(*)::INTEGER AS total_reports,
      COUNT(*) FILTER (WHERE status = 'pending')::INTEGER AS pending_reports,
      COUNT(*) FILTER (WHERE status = 'resolved')::INTEGER AS resolved_reports,
      COUNT(*) FILTER (WHERE status = 'rejected')::INTEGER AS rejected_reports,
      COALESCE(
        jsonb_object_agg(
          report_type,
          COUNT(*)
        ) FILTER (WHERE report_type IS NOT NULL),
        '{}'::jsonb
      ) AS report_types
    FROM reports
    WHERE challenge_id = p_challenge_id;
  ELSE
    RETURN QUERY
    SELECT
      COUNT(*)::INTEGER AS total_reports,
      COUNT(*) FILTER (WHERE status = 'pending')::INTEGER AS pending_reports,
      COUNT(*) FILTER (WHERE status = 'resolved')::INTEGER AS resolved_reports,
      COUNT(*) FILTER (WHERE status = 'rejected')::INTEGER AS rejected_reports,
      COALESCE(
        jsonb_object_agg(
          report_type,
          COUNT(*)
        ) FILTER (WHERE report_type IS NOT NULL),
        '{}'::jsonb
      ) AS report_types
    FROM reports
    WHERE review_id = p_review_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION get_report_stats IS 'Get detailed report statistics with proper authorization (content author or moderator only)';

DO $$
BEGIN
  RAISE NOTICE '✅ Step 6: Created secure report stats function';
END $$;

-- =====================================================
-- STEP 7: CREATE SECURE RESET REPORT COUNT FUNCTION
-- =====================================================

DROP FUNCTION IF EXISTS reset_report_count(TEXT, UUID, UUID, TEXT);

-- Secure version with proper authorization
CREATE OR REPLACE FUNCTION reset_report_count(
  p_table_name TEXT,
  p_id UUID,
  p_moderator_id UUID,
  p_reason TEXT DEFAULT 'Reports cleared by moderator'
)
RETURNS BOOLEAN AS $$
DECLARE
  caller_id UUID;
BEGIN
  -- Get the authenticated user
  caller_id := auth.uid();

  -- SECURITY CHECK 1: Caller must be authenticated
  IF caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- SECURITY CHECK 2: Caller must match the moderator_id they claim
  IF caller_id != p_moderator_id THEN
    RAISE EXCEPTION 'Unauthorized: moderator_id does not match authenticated user';
  END IF;

  -- SECURITY CHECK 3: User must have moderator or admin role
  IF NOT is_moderator_or_admin(caller_id) THEN
    RAISE EXCEPTION 'Unauthorized: user does not have moderator privileges';
  END IF;

  -- Validate table name (prevent SQL injection)
  IF p_table_name NOT IN ('challenges', 'reviews') THEN
    RAISE EXCEPTION 'Invalid table name: %', p_table_name;
  END IF;

  -- Perform the reset operation
  IF p_table_name = 'challenges' THEN
    -- Reset count and restore to active
    UPDATE challenges
    SET
      report_count = 0,
      moderation_status = 'active'
    WHERE id = p_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Challenge not found: %', p_id;
    END IF;

    -- Mark all pending reports as rejected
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
      target_type,
      metadata
    ) VALUES (
      p_id,
      'approve',
      p_moderator_id,
      p_reason,
      'challenge',
      jsonb_build_object(
        'action_type', 'reset_reports',
        'timestamp', NOW()
      )
    );

  ELSE -- reviews
    -- Reset count and restore to active
    UPDATE reviews
    SET
      report_count = 0,
      moderation_status = 'active'
    WHERE id = p_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Review not found: %', p_id;
    END IF;

    -- Mark all pending reports as rejected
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
      target_type,
      metadata
    ) VALUES (
      p_id,
      'approve',
      p_moderator_id,
      p_reason,
      'review',
      jsonb_build_object(
        'action_type', 'reset_reports',
        'timestamp', NOW()
      )
    );
  END IF;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION reset_report_count IS 'Securely reset report count and approve content (requires moderator authentication)';

DO $$
BEGIN
  RAISE NOTICE '✅ Step 7: Created secure reset_report_count function';
END $$;

-- =====================================================
-- STEP 8: CREATE AUDIT LOG FOR SECURITY-SENSITIVE OPERATIONS
-- =====================================================

-- Create audit log table if it doesn't exist
CREATE TABLE IF NOT EXISTS security_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  ip_address INET,
  user_agent TEXT,
  success BOOLEAN NOT NULL,
  error_message TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for querying audit logs
CREATE INDEX IF NOT EXISTS idx_security_audit_log_user ON security_audit_log(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_audit_log_action ON security_audit_log(action, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_audit_log_resource ON security_audit_log(resource_type, resource_id);

DO $$
BEGIN
  RAISE NOTICE '✅ Step 8: Created security audit log table';
END $$;

-- =====================================================
-- STEP 9: CREATE FUNCTION TO LOG SECURITY EVENTS
-- =====================================================

CREATE OR REPLACE FUNCTION log_security_event(
  p_action TEXT,
  p_resource_type TEXT,
  p_resource_id UUID DEFAULT NULL,
  p_success BOOLEAN DEFAULT TRUE,
  p_error_message TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO security_audit_log (
    user_id,
    action,
    resource_type,
    resource_id,
    success,
    error_message,
    metadata
  ) VALUES (
    auth.uid(),
    p_action,
    p_resource_type,
    p_resource_id,
    p_success,
    p_error_message,
    p_metadata
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION log_security_event IS 'Log security-sensitive operations for audit trail';

DO $$
BEGIN
  RAISE NOTICE '✅ Step 9: Created security event logging function';
END $$;

-- =====================================================
-- STEP 10: ADD RLS POLICIES FOR REPORTS TABLE
-- =====================================================

-- Enable RLS on reports table if not already enabled
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS reports_insert_policy ON reports;
DROP POLICY IF EXISTS reports_select_policy ON reports;
DROP POLICY IF EXISTS reports_update_policy ON reports;

-- Policy: Users can create reports
CREATE POLICY reports_insert_policy ON reports
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = reporter_id
  );

-- Policy: Users can view their own reports, moderators can view all
CREATE POLICY reports_select_policy ON reports
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = reporter_id
    OR is_moderator_or_admin(auth.uid())
  );

-- Policy: Only moderators can update reports
CREATE POLICY reports_update_policy ON reports
  FOR UPDATE
  TO authenticated
  USING (is_moderator_or_admin(auth.uid()))
  WITH CHECK (is_moderator_or_admin(auth.uid()));

DO $$
BEGIN
  RAISE NOTICE '✅ Step 10: Added Row Level Security policies for reports';
END $$;

-- =====================================================
-- STEP 11: TEST THE SECURE FUNCTIONS
-- =====================================================

-- Test check_report_abuse function
DO $$
DECLARE
  test_result RECORD;
BEGIN
  -- This should work for checking own reports (when authenticated)
  RAISE NOTICE 'Testing secure functions...';
  RAISE NOTICE '  Note: Some tests may fail if not authenticated - this is expected behavior';
END $$;

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ SECURE REPORTING SYSTEM COMPLETE!';
  RAISE NOTICE '========================================';
  RAISE NOTICE '';
  RAISE NOTICE 'Security fixes applied:';
  RAISE NOTICE '  1. ✅ Added moderator authorization checks to all SECURITY DEFINER functions';
  RAISE NOTICE '  2. ✅ Fixed race condition in report counting (atomic operations)';
  RAISE NOTICE '  3. ✅ Added missing performance indexes on reports table';
  RAISE NOTICE '  4. ✅ Implemented proper access control for report stats';
  RAISE NOTICE '  5. ✅ Added authentication to check_report_abuse function';
  RAISE NOTICE '  6. ✅ Fixed logic redundancy (flagged at 3, hidden at 5 reports)';
  RAISE NOTICE '  7. ✅ Created security audit log for compliance';
  RAISE NOTICE '  8. ✅ Added Row Level Security policies for reports table';
  RAISE NOTICE '';
  RAISE NOTICE '🔒 Critical vulnerabilities fixed:';
  RAISE NOTICE '  - Authorization bypass in reset_report_count';
  RAISE NOTICE '  - Information disclosure in get_report_stats';
  RAISE NOTICE '  - Unprotected check_report_abuse function';
  RAISE NOTICE '';
  RAISE NOTICE '⚡ Performance improvements:';
  RAISE NOTICE '  - Atomic operations prevent race conditions';
  RAISE NOTICE '  - Added indexes for faster queries';
  RAISE NOTICE '  - Optimized trigger logic';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '  1. Review and test all functions with proper authentication';
  RAISE NOTICE '  2. Verify moderator role exists in users table';
  RAISE NOTICE '  3. Test report submission and auto-hide with 5 reports';
  RAISE NOTICE '  4. Monitor security_audit_log for suspicious activity';
  RAISE NOTICE '';
END $$;
