-- =====================================================
-- AUTO-HIDE TRIGGER FOR 5 REPORTS
-- =====================================================
-- This trigger automatically hides contests/reviews when they reach 5 reports
-- Last updated: 2025-01-29
-- =====================================================

-- =====================================================
-- STEP 1: CREATE AUTO-HIDE FUNCTION
-- =====================================================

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
    SET report_count = report_count + 1
    WHERE id = target_id;
  ELSE
    UPDATE reviews
    SET report_count = report_count + 1
    WHERE id = target_id;
  END IF;

  -- Check if we've reached the threshold (5 reports)
  IF (current_report_count + 1) >= 5 THEN
    -- Auto-hide the content
    IF target_table = 'challenges' THEN
      UPDATE challenges
      SET moderation_status = 'hidden'
      WHERE id = target_id;
      
      -- Log the auto-hide action
      INSERT INTO moderation_log (
        challenge_id,
        action,
        moderator_id,
        reason,
        report_id
      ) VALUES (
        target_id,
        'auto_hide',
        NULL, -- System action, no moderator
        'Content automatically hidden after 5 reports',
        NEW.id
      );
    ELSE
      UPDATE reviews
      SET moderation_status = 'hidden'
      WHERE id = target_id;
      
      -- Log the auto-hide action
      INSERT INTO moderation_log (
        review_id,
        action,
        moderator_id,
        reason,
        report_id
      ) VALUES (
        target_id,
        'auto_hide',
        NULL, -- System action, no moderator
        'Content automatically hidden after 5 reports',
        NEW.id
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- STEP 2: CREATE THE TRIGGER
-- =====================================================

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS trigger_auto_hide_on_reports ON reports;

-- Create the trigger
CREATE TRIGGER trigger_auto_hide_on_reports
  AFTER INSERT ON reports
  FOR EACH ROW
  EXECUTE FUNCTION handle_report_submission();

-- =====================================================
-- STEP 3: CREATE HELPER FUNCTION FOR MANUAL OVERRIDE
-- =====================================================

-- Function to manually hide content (for admin use)
CREATE OR REPLACE FUNCTION manual_hide_content(
  p_table_name TEXT,
  p_id UUID,
  p_moderator_id UUID,
  p_reason TEXT DEFAULT 'Manually hidden by moderator'
)
RETURNS BOOLEAN AS $$
BEGIN
  IF p_table_name = 'challenges' THEN
    UPDATE challenges
    SET moderation_status = 'hidden'
    WHERE id = p_id;
    
    INSERT INTO moderation_log (
      challenge_id,
      action,
      moderator_id,
      reason
    ) VALUES (
      p_id,
      'manual_hide',
      p_moderator_id,
      p_reason
    );
  ELSIF p_table_name = 'reviews' THEN
    UPDATE reviews
    SET moderation_status = 'hidden'
    WHERE id = p_id;
    
    INSERT INTO moderation_log (
      review_id,
      action,
      moderator_id,
      reason
    ) VALUES (
      p_id,
      'manual_hide',
      p_moderator_id,
      p_reason
    );
  ELSE
    RAISE EXCEPTION 'Invalid table name: %', p_table_name;
  END IF;
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- STEP 4: CREATE FUNCTION TO RESTORE CONTENT
-- =====================================================

-- Function to restore hidden content
CREATE OR REPLACE FUNCTION restore_content(
  p_table_name TEXT,
  p_id UUID,
  p_moderator_id UUID,
  p_reason TEXT DEFAULT 'Content restored by moderator'
)
RETURNS BOOLEAN AS $$
BEGIN
  IF p_table_name = 'challenges' THEN
    UPDATE challenges
    SET moderation_status = 'active'
    WHERE id = p_id;
    
    INSERT INTO moderation_log (
      challenge_id,
      action,
      moderator_id,
      reason
    ) VALUES (
      p_id,
      'restore',
      p_moderator_id,
      p_reason
    );
  ELSIF p_table_name = 'reviews' THEN
    UPDATE reviews
    SET moderation_status = 'active'
    WHERE id = p_id;
    
    INSERT INTO moderation_log (
      review_id,
      action,
      moderator_id,
      reason
    ) VALUES (
      p_id,
      'restore',
      p_moderator_id,
      p_reason
    );
  ELSE
    RAISE EXCEPTION 'Invalid table name: %', p_table_name;
  END IF;
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- STEP 5: ADD COMMENTS FOR DOCUMENTATION
-- =====================================================

COMMENT ON FUNCTION handle_report_submission() IS 'Automatically hides content when it reaches 5 reports';
COMMENT ON FUNCTION manual_hide_content(TEXT, UUID, UUID, TEXT) IS 'Manually hide content with moderator tracking';
COMMENT ON FUNCTION restore_content(TEXT, UUID, UUID, TEXT) IS 'Restore hidden content with moderator tracking';

-- =====================================================
-- COMPLETION MESSAGE
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ AUTO-HIDE TRIGGER SETUP COMPLETE!';
  RAISE NOTICE '========================================';
  RAISE NOTICE '';
  RAISE NOTICE 'What was added:';
  RAISE NOTICE '  • Auto-hide trigger after 5 reports';
  RAISE NOTICE '  • Manual hide/restore functions';
  RAISE NOTICE '  • Complete audit logging';
  RAISE NOTICE '';
  RAISE NOTICE 'How it works:';
  RAISE NOTICE '  1. User reports content';
  RAISE NOTICE '  2. Report count increments';
  RAISE NOTICE '  3. At 5 reports: content auto-hides';
  RAISE NOTICE '  4. Admin can review and restore';
  RAISE NOTICE '';
END $$;















