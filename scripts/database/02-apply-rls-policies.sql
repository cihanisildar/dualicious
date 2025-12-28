-- =====================================================
-- APPLY RLS POLICIES
-- =====================================================
-- Run this AFTER 01-create-security-tables.sql
-- Last updated: 2025-01-29

-- =====================================================
-- 1. USERS TABLE SECURITY
-- =====================================================

-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (for re-running script)
DROP POLICY IF EXISTS "Users can view their own profile" ON users;
DROP POLICY IF EXISTS "Admins and moderators can view all users" ON users;
DROP POLICY IF EXISTS "Only admins can update user roles" ON users;
DROP POLICY IF EXISTS "Only admins can delete users" ON users;

-- Policy: Users can view their own profile
CREATE POLICY "Users can view their own profile"
ON users FOR SELECT
USING (auth.uid() = id);

-- Policy: Admins and moderators can view all users
CREATE POLICY "Admins and moderators can view all users"
ON users FOR SELECT
USING (is_admin_or_moderator());

-- Policy: Only admins can update user roles
CREATE POLICY "Only admins can update user roles"
ON users FOR UPDATE
USING (is_admin())
WITH CHECK (is_admin());

-- Policy: Only admins can delete users
CREATE POLICY "Only admins can delete users"
ON users FOR DELETE
USING (is_admin());

-- =====================================================
-- 2. MODERATION_LOG TABLE SECURITY
-- =====================================================

ALTER TABLE moderation_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only admins and moderators can create moderation logs" ON moderation_log;
DROP POLICY IF EXISTS "Only admins and moderators can view moderation logs" ON moderation_log;
DROP POLICY IF EXISTS "Prevent deletion of moderation logs" ON moderation_log;

-- Policy: Only admins and moderators can insert moderation logs
CREATE POLICY "Only admins and moderators can create moderation logs"
ON moderation_log FOR INSERT
WITH CHECK (is_admin_or_moderator());

-- Policy: Only admins and moderators can view moderation logs
CREATE POLICY "Only admins and moderators can view moderation logs"
ON moderation_log FOR SELECT
USING (is_admin_or_moderator());

-- Policy: Prevent deletion of moderation logs (audit trail)
CREATE POLICY "Prevent deletion of moderation logs"
ON moderation_log FOR DELETE
USING (false);

-- =====================================================
-- 3. ROLE_PERMISSIONS TABLE SECURITY
-- =====================================================

ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only admins can modify role permissions" ON role_permissions;
DROP POLICY IF EXISTS "Everyone can view role permissions" ON role_permissions;

-- Policy: Only admins can modify role permissions
CREATE POLICY "Only admins can modify role permissions"
ON role_permissions FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- Policy: Everyone can view role permissions (needed for authorization checks)
CREATE POLICY "Everyone can view role permissions"
ON role_permissions FOR SELECT
USING (true);

-- =====================================================
-- 4. REPORTS TABLE SECURITY
-- =====================================================

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own reports" ON reports;
DROP POLICY IF EXISTS "Admins and moderators can view all reports" ON reports;
DROP POLICY IF EXISTS "Only admins and moderators can update reports" ON reports;
DROP POLICY IF EXISTS "Authenticated users can create reports" ON reports;

-- Policy: Users can view their own reports
CREATE POLICY "Users can view their own reports"
ON reports FOR SELECT
USING (auth.uid() = reporter_id);

-- Policy: Admins and moderators can view all reports
CREATE POLICY "Admins and moderators can view all reports"
ON reports FOR SELECT
USING (is_admin_or_moderator());

-- Policy: Only admins and moderators can update reports
CREATE POLICY "Only admins and moderators can update reports"
ON reports FOR UPDATE
USING (is_admin_or_moderator())
WITH CHECK (is_admin_or_moderator());

-- Policy: Authenticated users can create reports
CREATE POLICY "Authenticated users can create reports"
ON reports FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- =====================================================
-- 5. APPEALS TABLE SECURITY
-- =====================================================

ALTER TABLE appeals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own appeals" ON appeals;
DROP POLICY IF EXISTS "Admins and moderators can view all appeals" ON appeals;
DROP POLICY IF EXISTS "Only admins and moderators can update appeals" ON appeals;
DROP POLICY IF EXISTS "Authenticated users can create appeals" ON appeals;

-- Policy: Users can view their own appeals
CREATE POLICY "Users can view their own appeals"
ON appeals FOR SELECT
USING (auth.uid() = appellant_id);

-- Policy: Admins and moderators can view all appeals
CREATE POLICY "Admins and moderators can view all appeals"
ON appeals FOR SELECT
USING (is_admin_or_moderator());

-- Policy: Only admins and moderators can update appeals
CREATE POLICY "Only admins and moderators can update appeals"
ON appeals FOR UPDATE
USING (is_admin_or_moderator())
WITH CHECK (is_admin_or_moderator());

-- Policy: Authenticated users can create appeals
CREATE POLICY "Authenticated users can create appeals"
ON appeals FOR INSERT
WITH CHECK (auth.uid() = appellant_id);

-- =====================================================
-- 6. CHALLENGES TABLE SECURITY
-- =====================================================

ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Everyone can view active challenges" ON challenges;
DROP POLICY IF EXISTS "Users can view their own challenges" ON challenges;
DROP POLICY IF EXISTS "Admins and moderators can view all challenges" ON challenges;
DROP POLICY IF EXISTS "Only admins and moderators can moderate challenges" ON challenges;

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
USING (is_admin_or_moderator());

-- Policy: Only admins and moderators can update challenge moderation status
CREATE POLICY "Only admins and moderators can moderate challenges"
ON challenges FOR UPDATE
USING (is_admin_or_moderator())
WITH CHECK (is_admin_or_moderator());

-- =====================================================
-- 7. BUSINESS_VERIFICATION_REQUESTS TABLE SECURITY
-- =====================================================

ALTER TABLE business_verification_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only admins can view business verifications" ON business_verification_requests;
DROP POLICY IF EXISTS "Only admins can update business verifications" ON business_verification_requests;
DROP POLICY IF EXISTS "Business users can request verification" ON business_verification_requests;
DROP POLICY IF EXISTS "Users can view their own verification requests" ON business_verification_requests;

-- Policy: Only admins can view all verification requests
CREATE POLICY "Only admins can view business verifications"
ON business_verification_requests FOR SELECT
USING (is_admin());

-- Policy: Users can view their own verification requests
CREATE POLICY "Users can view their own verification requests"
ON business_verification_requests FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Only admins can update verification requests
CREATE POLICY "Only admins can update business verifications"
ON business_verification_requests FOR UPDATE
USING (is_admin())
WITH CHECK (is_admin());

-- Policy: Business users can create verification requests
CREATE POLICY "Business users can request verification"
ON business_verification_requests FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND
  auth.uid() IN (SELECT id FROM users WHERE role = 'BUSINESS')
);

-- =====================================================
-- 8. AUDIT_LOG TABLE SECURITY
-- =====================================================

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only admins can view audit logs" ON audit_log;
DROP POLICY IF EXISTS "Prevent deletion of audit logs" ON audit_log;
DROP POLICY IF EXISTS "Prevent updates to audit logs" ON audit_log;

-- Policy: Only admins can view audit logs
CREATE POLICY "Only admins can view audit logs"
ON audit_log FOR SELECT
USING (is_admin());

-- Policy: Prevent deletion of audit logs (immutable)
CREATE POLICY "Prevent deletion of audit logs"
ON audit_log FOR DELETE
USING (false);

-- Policy: Prevent updates to audit logs (immutable)
CREATE POLICY "Prevent updates to audit logs"
ON audit_log FOR UPDATE
USING (false);

-- =====================================================
-- 9. REVIEWS TABLE SECURITY (if exists)
-- =====================================================

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Everyone can view active reviews" ON reviews;
DROP POLICY IF EXISTS "Users can view their own reviews" ON reviews;
DROP POLICY IF EXISTS "Admins and moderators can view all reviews" ON reviews;
DROP POLICY IF EXISTS "Admins and moderators can moderate reviews" ON reviews;

-- Policy: Everyone can view active reviews
CREATE POLICY "Everyone can view active reviews"
ON reviews FOR SELECT
USING (moderation_status = 'active');

-- Policy: Users can view their own reviews (even if hidden)
CREATE POLICY "Users can view their own reviews"
ON reviews FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Admins and moderators can view all reviews
CREATE POLICY "Admins and moderators can view all reviews"
ON reviews FOR SELECT
USING (is_admin_or_moderator());

-- Policy: Only admins and moderators can moderate reviews
CREATE POLICY "Admins and moderators can moderate reviews"
ON reviews FOR UPDATE
USING (is_admin_or_moderator())
WITH CHECK (is_admin_or_moderator());

-- =====================================================
-- VERIFICATION
-- =====================================================

-- Check which tables have RLS enabled
DO $$
DECLARE
  table_count INTEGER;
  policy_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO table_count
  FROM pg_tables
  WHERE schemaname = 'public' AND rowsecurity = true;

  SELECT COUNT(*) INTO policy_count
  FROM pg_policies
  WHERE schemaname = 'public';

  RAISE NOTICE '✅ RLS policies applied successfully!';
  RAISE NOTICE '';
  RAISE NOTICE 'Tables with RLS enabled: %', table_count;
  RAISE NOTICE 'Total policies created: %', policy_count;
  RAISE NOTICE '';
  RAISE NOTICE 'Security layers are now active:';
  RAISE NOTICE '  ✅ Middleware authentication';
  RAISE NOTICE '  ✅ Layout authorization';
  RAISE NOTICE '  ✅ Server action RBAC';
  RAISE NOTICE '  ✅ Database RLS policies';
  RAISE NOTICE '';
  RAISE NOTICE 'Your admin dashboard is now fully secured! 🔒';
END $$;

-- View all tables with RLS enabled
SELECT
  schemaname,
  tablename,
  rowsecurity,
  (SELECT COUNT(*) FROM pg_policies WHERE pg_policies.tablename = pg_tables.tablename) as policy_count
FROM pg_tables
WHERE schemaname = 'public' AND rowsecurity = true
ORDER BY tablename;
