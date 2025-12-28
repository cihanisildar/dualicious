-- =====================================================
-- ⚠️ DEPRECATED - USE NEW SPLIT SCRIPTS INSTEAD
-- =====================================================
-- This file has been split into two scripts for easier setup:
--
-- 1. Run FIRST:  01-create-security-tables.sql
--    Creates missing tables and helper functions
--
-- 2. Run SECOND: 02-apply-rls-policies.sql
--    Applies Row Level Security policies
--
-- See README.md in this folder for full setup guide
--
-- Last updated: 2025-01-29
-- =====================================================

-- The content below is kept for reference but should NOT be run
-- Use the numbered scripts instead!

/*

-- =====================================================
-- ADMIN SECURITY: Row Level Security (RLS) Policies
-- =====================================================
-- This file contains RLS policies to secure admin operations at the database level
-- Run this in your Supabase SQL Editor
-- Last updated: 2025-01-29

-- =====================================================
-- 1. USERS TABLE SECURITY
-- =====================================================

-- Enable RLS on users table (if not already enabled)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: Only admins can update user roles
CREATE POLICY "Only admins can update user roles"
ON users FOR UPDATE
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role = 'ADMIN'
  )
)
WITH CHECK (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role = 'ADMIN'
  )
);

-- Policy: Users can view their own profile
CREATE POLICY "Users can view their own profile"
ON users FOR SELECT
USING (auth.uid() = id);

-- Policy: Admins and moderators can view all users
CREATE POLICY "Admins and moderators can view all users"
ON users FOR SELECT
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
);

-- Policy: Admins can delete users (soft delete recommended)
CREATE POLICY "Only admins can delete users"
ON users FOR DELETE
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role = 'ADMIN'
  )
);

-- =====================================================
-- 2. MODERATION_LOG TABLE SECURITY
-- =====================================================

-- Enable RLS on moderation_log table
ALTER TABLE moderation_log ENABLE ROW LEVEL SECURITY;

-- Policy: Only admins and moderators can insert moderation logs
CREATE POLICY "Only admins and moderators can create moderation logs"
ON moderation_log FOR INSERT
WITH CHECK (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
);

-- Policy: Only admins and moderators can view moderation logs
CREATE POLICY "Only admins and moderators can view moderation logs"
ON moderation_log FOR SELECT
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
);

-- Policy: Prevent deletion of moderation logs (audit trail)
CREATE POLICY "Prevent deletion of moderation logs"
ON moderation_log FOR DELETE
USING (false);

-- =====================================================
-- 3. ROLE_PERMISSIONS TABLE SECURITY
-- =====================================================

-- Enable RLS on role_permissions table
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;

-- Policy: Only admins can modify role permissions
CREATE POLICY "Only admins can modify role permissions"
ON role_permissions FOR ALL
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role = 'ADMIN'
  )
)
WITH CHECK (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role = 'ADMIN'
  )
);

-- Policy: Everyone can view role permissions (needed for authorization checks)
CREATE POLICY "Everyone can view role permissions"
ON role_permissions FOR SELECT
USING (true);

-- =====================================================
-- 4. REPORTS TABLE SECURITY
-- =====================================================

-- Enable RLS on reports table
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own reports
CREATE POLICY "Users can view their own reports"
ON reports FOR SELECT
USING (auth.uid() = reporter_id);

-- Policy: Admins and moderators can view all reports
CREATE POLICY "Admins and moderators can view all reports"
ON reports FOR SELECT
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
);

-- Policy: Only admins and moderators can update reports
CREATE POLICY "Only admins and moderators can update reports"
ON reports FOR UPDATE
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
)
WITH CHECK (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
);

-- Policy: Authenticated users can create reports
CREATE POLICY "Authenticated users can create reports"
ON reports FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- =====================================================
-- 5. APPEALS TABLE SECURITY
-- =====================================================

-- Enable RLS on appeals table
ALTER TABLE appeals ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own appeals
CREATE POLICY "Users can view their own appeals"
ON appeals FOR SELECT
USING (auth.uid() = appellant_id);

-- Policy: Admins and moderators can view all appeals
CREATE POLICY "Admins and moderators can view all appeals"
ON appeals FOR SELECT
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
);

-- Policy: Only admins and moderators can update appeals
CREATE POLICY "Only admins and moderators can update appeals"
ON appeals FOR UPDATE
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
)
WITH CHECK (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
);

-- Policy: Authenticated users can create appeals
CREATE POLICY "Authenticated users can create appeals"
ON appeals FOR INSERT
WITH CHECK (auth.uid() = appellant_id);

-- =====================================================
-- 6. CHALLENGES TABLE SECURITY
-- =====================================================

-- Enable RLS on challenges table
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can view active challenges
CREATE POLICY "Everyone can view active challenges"
ON challenges FOR SELECT
USING (
  active = true
  AND moderation_status = 'active'
);

-- Policy: Users can view their own challenges (even if hidden)
CREATE POLICY "Users can view their own challenges"
ON challenges FOR SELECT
USING (auth.uid() = creator_id);

-- Policy: Admins and moderators can view all challenges
CREATE POLICY "Admins and moderators can view all challenges"
ON challenges FOR SELECT
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
);

-- Policy: Only admins and moderators can update challenge moderation status
CREATE POLICY "Only admins and moderators can moderate challenges"
ON challenges FOR UPDATE
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
)
WITH CHECK (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role IN ('ADMIN', 'MODERATOR')
  )
);

-- =====================================================
-- 7. BUSINESS_VERIFICATIONS TABLE SECURITY
-- =====================================================

-- Enable RLS on business_verifications table (if exists)
ALTER TABLE business_verifications ENABLE ROW LEVEL SECURITY;

-- Policy: Only admins can view verification requests
CREATE POLICY "Only admins can view business verifications"
ON business_verifications FOR SELECT
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role = 'ADMIN'
  )
);

-- Policy: Only admins can update verification requests
CREATE POLICY "Only admins can update business verifications"
ON business_verifications FOR UPDATE
USING (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role = 'ADMIN'
  )
)
WITH CHECK (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role = 'ADMIN'
  )
);

-- Policy: Business users can create verification requests
CREATE POLICY "Business users can request verification"
ON business_verifications FOR INSERT
WITH CHECK (
  auth.uid() IN (
    SELECT id FROM users
    WHERE role = 'BUSINESS'
  )
);

-- =====================================================
-- 8. CREATE HELPER FUNCTIONS
-- =====================================================

-- Function: Check if current user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Check if current user is admin or moderator
CREATE OR REPLACE FUNCTION is_admin_or_moderator()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid() AND role IN ('ADMIN', 'MODERATOR')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
BEGIN
  RETURN (
    SELECT role FROM users
    WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 9. CREATE AUDIT TRIGGERS (Optional but Recommended)
-- =====================================================

-- Create audit log table for sensitive operations
CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on audit_log
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Policy: Only admins can view audit logs
CREATE POLICY "Only admins can view audit logs"
ON audit_log FOR SELECT
USING (is_admin());

-- Function: Audit user role changes
CREATE OR REPLACE FUNCTION audit_user_role_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    INSERT INTO audit_log (
      user_id,
      action,
      table_name,
      record_id,
      old_values,
      new_values
    ) VALUES (
      auth.uid(),
      'role_change',
      'users',
      NEW.id,
      jsonb_build_object('role', OLD.role),
      jsonb_build_object('role', NEW.role)
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for user role changes
DROP TRIGGER IF EXISTS audit_user_role_change_trigger ON users;
CREATE TRIGGER audit_user_role_change_trigger
AFTER UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION audit_user_role_change();

-- =====================================================
-- 10. VERIFICATION QUERIES
-- =====================================================

-- Check which tables have RLS enabled
-- Run this to verify RLS is working:
/*
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
*/

-- View all policies for a specific table
-- Run this to see policies:
/*
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
*/

-- =====================================================
-- NOTES:
-- =====================================================
-- 1. These policies create a defense-in-depth security model
-- 2. Even if application code has bugs, database will enforce security
-- 3. Audit logs cannot be deleted (immutable audit trail)
-- 4. Helper functions make it easier to check permissions
-- 5. Run verification queries after applying to ensure policies are active
--
-- IMPORTANT: Test these policies in a development environment first!
-- Some policies may need adjustment based on your specific use case.

*/

-- =====================================================
-- END OF DEPRECATED FILE
-- =====================================================
-- Again, please use:
--   1. 01-create-security-tables.sql (run first)
--   2. 02-apply-rls-policies.sql (run second)
--
-- See README.md for instructions
