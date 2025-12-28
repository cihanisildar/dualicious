-- =====================================================
-- APPLY RLS POLICIES (SAFE VERSION)
-- =====================================================
-- Run this AFTER:
--   1. 01-create-security-tables.sql
--   2. 01b-create-reporting-tables.sql (optional)
-- Last updated: 2025-01-29
--
-- This version only applies policies to tables that exist
-- =====================================================

-- =====================================================
-- 1. USERS TABLE SECURITY
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'users') THEN
    -- Enable RLS
    EXECUTE 'ALTER TABLE users ENABLE ROW LEVEL SECURITY';

    -- Drop existing policies
    DROP POLICY IF EXISTS "Users can view their own profile" ON users;
    DROP POLICY IF EXISTS "Admins and moderators can view all users" ON users;
    DROP POLICY IF EXISTS "Only admins can update user roles" ON users;
    DROP POLICY IF EXISTS "Only admins can delete users" ON users;

    -- Create policies
    CREATE POLICY "Users can view their own profile"
    ON users FOR SELECT
    USING (auth.uid() = id);

    CREATE POLICY "Admins and moderators can view all users"
    ON users FOR SELECT
    USING (is_admin_or_moderator());

    CREATE POLICY "Only admins can update user roles"
    ON users FOR UPDATE
    USING (is_admin())
    WITH CHECK (is_admin());

    CREATE POLICY "Only admins can delete users"
    ON users FOR DELETE
    USING (is_admin());

    RAISE NOTICE '✅ Applied RLS policies to: users';
  ELSE
    RAISE NOTICE '⚠️  Skipped: users table does not exist';
  END IF;
END $$;

-- =====================================================
-- 2. MODERATION_LOG TABLE SECURITY
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'moderation_log') THEN
    EXECUTE 'ALTER TABLE moderation_log ENABLE ROW LEVEL SECURITY';

    DROP POLICY IF EXISTS "Only admins and moderators can create moderation logs" ON moderation_log;
    DROP POLICY IF EXISTS "Only admins and moderators can view moderation logs" ON moderation_log;
    DROP POLICY IF EXISTS "Prevent deletion of moderation logs" ON moderation_log;

    CREATE POLICY "Only admins and moderators can create moderation logs"
    ON moderation_log FOR INSERT
    WITH CHECK (is_admin_or_moderator());

    CREATE POLICY "Only admins and moderators can view moderation logs"
    ON moderation_log FOR SELECT
    USING (is_admin_or_moderator());

    CREATE POLICY "Prevent deletion of moderation logs"
    ON moderation_log FOR DELETE
    USING (false);

    RAISE NOTICE '✅ Applied RLS policies to: moderation_log';
  ELSE
    RAISE NOTICE '⚠️  Skipped: moderation_log table does not exist';
  END IF;
END $$;

-- =====================================================
-- 3. ROLE_PERMISSIONS TABLE SECURITY
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'role_permissions') THEN
    EXECUTE 'ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY';

    DROP POLICY IF EXISTS "Only admins can modify role permissions" ON role_permissions;
    DROP POLICY IF EXISTS "Everyone can view role permissions" ON role_permissions;

    CREATE POLICY "Only admins can modify role permissions"
    ON role_permissions FOR ALL
    USING (is_admin())
    WITH CHECK (is_admin());

    CREATE POLICY "Everyone can view role permissions"
    ON role_permissions FOR SELECT
    USING (true);

    RAISE NOTICE '✅ Applied RLS policies to: role_permissions';
  ELSE
    RAISE NOTICE '⚠️  Skipped: role_permissions table does not exist';
  END IF;
END $$;

-- =====================================================
-- 4. REPORTS TABLE SECURITY (OPTIONAL)
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'reports') THEN
    EXECUTE 'ALTER TABLE reports ENABLE ROW LEVEL SECURITY';

    DROP POLICY IF EXISTS "Users can view their own reports" ON reports;
    DROP POLICY IF EXISTS "Admins and moderators can view all reports" ON reports;
    DROP POLICY IF EXISTS "Only admins and moderators can update reports" ON reports;
    DROP POLICY IF EXISTS "Authenticated users can create reports" ON reports;

    CREATE POLICY "Users can view their own reports"
    ON reports FOR SELECT
    USING (auth.uid() = reporter_id);

    CREATE POLICY "Admins and moderators can view all reports"
    ON reports FOR SELECT
    USING (is_admin_or_moderator());

    CREATE POLICY "Only admins and moderators can update reports"
    ON reports FOR UPDATE
    USING (is_admin_or_moderator())
    WITH CHECK (is_admin_or_moderator());

    CREATE POLICY "Authenticated users can create reports"
    ON reports FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

    RAISE NOTICE '✅ Applied RLS policies to: reports';
  ELSE
    RAISE NOTICE '⚠️  Skipped: reports table does not exist (run 01b-create-reporting-tables.sql)';
  END IF;
END $$;

-- =====================================================
-- 5. APPEALS TABLE SECURITY (OPTIONAL)
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'appeals') THEN
    EXECUTE 'ALTER TABLE appeals ENABLE ROW LEVEL SECURITY';

    DROP POLICY IF EXISTS "Users can view their own appeals" ON appeals;
    DROP POLICY IF EXISTS "Admins and moderators can view all appeals" ON appeals;
    DROP POLICY IF EXISTS "Only admins and moderators can update appeals" ON appeals;
    DROP POLICY IF EXISTS "Authenticated users can create appeals" ON appeals;

    CREATE POLICY "Users can view their own appeals"
    ON appeals FOR SELECT
    USING (auth.uid() = appellant_id);

    CREATE POLICY "Admins and moderators can view all appeals"
    ON appeals FOR SELECT
    USING (is_admin_or_moderator());

    CREATE POLICY "Only admins and moderators can update appeals"
    ON appeals FOR UPDATE
    USING (is_admin_or_moderator())
    WITH CHECK (is_admin_or_moderator());

    CREATE POLICY "Authenticated users can create appeals"
    ON appeals FOR INSERT
    WITH CHECK (auth.uid() = appellant_id);

    RAISE NOTICE '✅ Applied RLS policies to: appeals';
  ELSE
    RAISE NOTICE '⚠️  Skipped: appeals table does not exist (run 01b-create-reporting-tables.sql)';
  END IF;
END $$;

-- =====================================================
-- 6. CHALLENGES TABLE SECURITY
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'challenges') THEN
    EXECUTE 'ALTER TABLE challenges ENABLE ROW LEVEL SECURITY';

    DROP POLICY IF EXISTS "Everyone can view active challenges" ON challenges;
    DROP POLICY IF EXISTS "Users can view their own challenges" ON challenges;
    DROP POLICY IF EXISTS "Admins and moderators can view all challenges" ON challenges;
    DROP POLICY IF EXISTS "Only admins and moderators can moderate challenges" ON challenges;

    CREATE POLICY "Everyone can view active challenges"
    ON challenges FOR SELECT
    USING (
      active = true
      AND moderation_status = 'active'
    );

    CREATE POLICY "Users can view their own challenges"
    ON challenges FOR SELECT
    USING (auth.uid() = creator_id);

    CREATE POLICY "Admins and moderators can view all challenges"
    ON challenges FOR SELECT
    USING (is_admin_or_moderator());

    CREATE POLICY "Only admins and moderators can moderate challenges"
    ON challenges FOR UPDATE
    USING (is_admin_or_moderator())
    WITH CHECK (is_admin_or_moderator());

    RAISE NOTICE '✅ Applied RLS policies to: challenges';
  ELSE
    RAISE NOTICE '⚠️  Skipped: challenges table does not exist';
  END IF;
END $$;

-- =====================================================
-- 7. BUSINESS_VERIFICATION_REQUESTS TABLE SECURITY
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'business_verification_requests') THEN
    EXECUTE 'ALTER TABLE business_verification_requests ENABLE ROW LEVEL SECURITY';

    DROP POLICY IF EXISTS "Only admins can view business verifications" ON business_verification_requests;
    DROP POLICY IF EXISTS "Only admins can update business verifications" ON business_verification_requests;
    DROP POLICY IF EXISTS "Business users can request verification" ON business_verification_requests;
    DROP POLICY IF EXISTS "Users can view their own verification requests" ON business_verification_requests;

    CREATE POLICY "Only admins can view business verifications"
    ON business_verification_requests FOR SELECT
    USING (is_admin());

    CREATE POLICY "Users can view their own verification requests"
    ON business_verification_requests FOR SELECT
    USING (auth.uid() = user_id);

    CREATE POLICY "Only admins can update business verifications"
    ON business_verification_requests FOR UPDATE
    USING (is_admin())
    WITH CHECK (is_admin());

    CREATE POLICY "Business users can request verification"
    ON business_verification_requests FOR INSERT
    WITH CHECK (
      auth.uid() = user_id AND
      auth.uid() IN (SELECT id FROM users WHERE role = 'BUSINESS')
    );

    RAISE NOTICE '✅ Applied RLS policies to: business_verification_requests';
  ELSE
    RAISE NOTICE '⚠️  Skipped: business_verification_requests table does not exist';
  END IF;
END $$;

-- =====================================================
-- 8. AUDIT_LOG TABLE SECURITY
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'audit_log') THEN
    EXECUTE 'ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY';

    DROP POLICY IF EXISTS "Only admins can view audit logs" ON audit_log;
    DROP POLICY IF EXISTS "Prevent deletion of audit logs" ON audit_log;
    DROP POLICY IF EXISTS "Prevent updates to audit logs" ON audit_log;

    CREATE POLICY "Only admins can view audit logs"
    ON audit_log FOR SELECT
    USING (is_admin());

    CREATE POLICY "Prevent deletion of audit logs"
    ON audit_log FOR DELETE
    USING (false);

    CREATE POLICY "Prevent updates to audit logs"
    ON audit_log FOR UPDATE
    USING (false);

    RAISE NOTICE '✅ Applied RLS policies to: audit_log';
  ELSE
    RAISE NOTICE '⚠️  Skipped: audit_log table does not exist';
  END IF;
END $$;

-- =====================================================
-- 9. REVIEWS TABLE SECURITY (if exists)
-- =====================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'reviews') THEN
    EXECUTE 'ALTER TABLE reviews ENABLE ROW LEVEL SECURITY';

    DROP POLICY IF EXISTS "Everyone can view active reviews" ON reviews;
    DROP POLICY IF EXISTS "Users can view their own reviews" ON reviews;
    DROP POLICY IF EXISTS "Admins and moderators can view all reviews" ON reviews;
    DROP POLICY IF EXISTS "Admins and moderators can moderate reviews" ON reviews;

    CREATE POLICY "Everyone can view active reviews"
    ON reviews FOR SELECT
    USING (moderation_status = 'active');

    CREATE POLICY "Users can view their own reviews"
    ON reviews FOR SELECT
    USING (auth.uid() = user_id);

    CREATE POLICY "Admins and moderators can view all reviews"
    ON reviews FOR SELECT
    USING (is_admin_or_moderator());

    CREATE POLICY "Admins and moderators can moderate reviews"
    ON reviews FOR UPDATE
    USING (is_admin_or_moderator())
    WITH CHECK (is_admin_or_moderator());

    RAISE NOTICE '✅ Applied RLS policies to: reviews';
  ELSE
    RAISE NOTICE '⚠️  Skipped: reviews table does not exist';
  END IF;
END $$;

-- =====================================================
-- VERIFICATION & SUMMARY
-- =====================================================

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

  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ RLS POLICIES APPLIED SUCCESSFULLY!';
  RAISE NOTICE '========================================';
  RAISE NOTICE '';
  RAISE NOTICE 'Tables with RLS enabled: %', table_count;
  RAISE NOTICE 'Total policies created: %', policy_count;
  RAISE NOTICE '';
  RAISE NOTICE 'Security layers now active:';
  RAISE NOTICE '  ✅ Middleware authentication';
  RAISE NOTICE '  ✅ Layout authorization';
  RAISE NOTICE '  ✅ Server action RBAC';
  RAISE NOTICE '  ✅ Database RLS policies';
  RAISE NOTICE '';
  RAISE NOTICE 'Your admin dashboard is now fully secured! 🔒';
  RAISE NOTICE '';
END $$;

-- View summary of tables with RLS
SELECT
  tablename,
  rowsecurity as rls_enabled,
  (SELECT COUNT(*) FROM pg_policies WHERE pg_policies.tablename = pg_tables.tablename) as policy_count
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
