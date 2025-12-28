-- =====================================================
-- ADD APPROVAL WORKFLOW TO CHALLENGES
-- =====================================================
-- This script adds an approval workflow so admins/moderators
-- can review contests before they appear on the site
-- Last updated: 2025-01-29
-- =====================================================

-- =====================================================
-- STEP 1: ADD APPROVAL_STATUS COLUMN
-- =====================================================

-- Add approval_status column to challenges table
DO $$
BEGIN
  -- Add the column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'challenges'
    AND column_name = 'approval_status'
  ) THEN
    ALTER TABLE public.challenges
    ADD COLUMN approval_status TEXT DEFAULT 'pending'
    CHECK (approval_status IN ('pending', 'approved', 'rejected'));

    RAISE NOTICE '✅ Added approval_status column to challenges table';
  ELSE
    RAISE NOTICE '⚠️  approval_status column already exists';
  END IF;
END $$;

-- Add index for performance
CREATE INDEX IF NOT EXISTS challenges_approval_status_idx ON public.challenges(approval_status);

-- =====================================================
-- STEP 2: ADD REJECTION REASON COLUMN (OPTIONAL)
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'challenges'
    AND column_name = 'rejection_reason'
  ) THEN
    ALTER TABLE public.challenges
    ADD COLUMN rejection_reason TEXT;

    RAISE NOTICE '✅ Added rejection_reason column to challenges table';
  ELSE
    RAISE NOTICE '⚠️  rejection_reason column already exists';
  END IF;
END $$;

-- =====================================================
-- STEP 3: ADD REVIEWED METADATA
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'challenges'
    AND column_name = 'reviewed_by'
  ) THEN
    ALTER TABLE public.challenges
    ADD COLUMN reviewed_by UUID REFERENCES public.users(id);

    RAISE NOTICE '✅ Added reviewed_by column to challenges table';
  ELSE
    RAISE NOTICE '⚠️  reviewed_by column already exists';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'challenges'
    AND column_name = 'reviewed_at'
  ) THEN
    ALTER TABLE public.challenges
    ADD COLUMN reviewed_at TIMESTAMPTZ;

    RAISE NOTICE '✅ Added reviewed_at column to challenges table';
  ELSE
    RAISE NOTICE '⚠️  reviewed_at column already exists';
  END IF;
END $$;

-- =====================================================
-- STEP 4: UPDATE EXISTING RECORDS
-- =====================================================

-- Set existing active challenges as 'approved'
UPDATE public.challenges
SET approval_status = 'approved'
WHERE approval_status IS NULL OR approval_status = 'pending';

-- =====================================================
-- STEP 5: CREATE HELPER FUNCTION
-- =====================================================

-- Function to check if user can view a challenge based on approval status
CREATE OR REPLACE FUNCTION can_view_challenge(challenge_row public.challenges)
RETURNS BOOLEAN AS $$
DECLARE
  current_user_id UUID;
  user_role TEXT;
BEGIN
  current_user_id := auth.uid();

  -- Not logged in - can only see approved challenges
  IF current_user_id IS NULL THEN
    RETURN challenge_row.approval_status = 'approved'
      AND challenge_row.active = true
      AND challenge_row.moderation_status = 'active';
  END IF;

  -- Get user role
  SELECT role INTO user_role
  FROM public.users
  WHERE id = current_user_id;

  -- Admins and moderators can see everything
  IF user_role IN ('ADMIN', 'MODERATOR') THEN
    RETURN true;
  END IF;

  -- Creator can see their own challenges regardless of status
  IF challenge_row.creator_id = current_user_id THEN
    RETURN true;
  END IF;

  -- Regular users can only see approved, active challenges
  RETURN challenge_row.approval_status = 'approved'
    AND challenge_row.active = true
    AND challenge_row.moderation_status = 'active';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- STEP 6: UPDATE RLS POLICIES
-- =====================================================

-- Drop old policy
DROP POLICY IF EXISTS "Active challenges are viewable by everyone" ON public.challenges;
DROP POLICY IF EXISTS "Approved challenges are viewable by everyone" ON public.challenges;

-- Create new policy that respects approval status
CREATE POLICY "Approved challenges are viewable by everyone"
ON public.challenges FOR SELECT
USING (
  -- Admins and moderators can see all
  is_admin_or_moderator()
  OR
  -- Creators can see their own
  auth.uid() = creator_id
  OR
  -- Everyone else can only see approved, active challenges
  (approval_status = 'approved' AND active = true AND moderation_status = 'active')
);

-- Policy for creators to insert (will be pending by default)
DROP POLICY IF EXISTS "Users can create challenges" ON public.challenges;

CREATE POLICY "Users can create challenges"
ON public.challenges FOR INSERT
WITH CHECK (auth.uid() = creator_id);

-- Policy for updating - creators can update their own pending challenges
DROP POLICY IF EXISTS "Creators can update their challenges" ON public.challenges;

CREATE POLICY "Creators can update their challenges"
ON public.challenges FOR UPDATE
USING (
  auth.uid() = creator_id
  AND (approval_status = 'pending' OR is_admin_or_moderator())
)
WITH CHECK (
  auth.uid() = creator_id
  AND (approval_status = 'pending' OR is_admin_or_moderator())
);

-- Policy for admins/moderators to approve/reject
DROP POLICY IF EXISTS "Admins and moderators can manage approval status" ON public.challenges;

CREATE POLICY "Admins and moderators can manage approval status"
ON public.challenges FOR UPDATE
USING (is_admin_or_moderator())
WITH CHECK (is_admin_or_moderator());

-- Policy for deleting
DROP POLICY IF EXISTS "Creators and admins can delete challenges" ON public.challenges;

CREATE POLICY "Creators and admins can delete challenges"
ON public.challenges FOR DELETE
USING (auth.uid() = creator_id OR is_admin());

-- =====================================================
-- COMPLETE!
-- =====================================================
-- 
-- Approval workflow setup completed successfully!
-- 
-- What was added:
--   • approval_status column (pending/approved/rejected)
--   • rejection_reason column
--   • reviewed_by and reviewed_at columns
--   • Updated RLS policies
--   • Helper function: can_view_challenge()
-- 
-- Next steps:
--   1. Update your app code to handle pending status
--   2. Create admin UI to approve/reject contests
--   3. Test the workflow!
