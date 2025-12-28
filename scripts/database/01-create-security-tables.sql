-- =====================================================
-- CREATE SECURITY TABLES
-- =====================================================
-- Run this FIRST to create missing tables for security features
-- Last updated: 2025-01-29

-- =====================================================
-- 1. CREATE MODERATION_LOG TABLE
-- =====================================================
-- This table tracks all moderation actions

CREATE TABLE IF NOT EXISTS moderation_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  moderator_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT, -- 'challenge', 'review', 'user', 'appeal', 'report'
  target_id UUID,
  reason TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_moderation_log_moderator ON moderation_log(moderator_id);
CREATE INDEX IF NOT EXISTS idx_moderation_log_created_at ON moderation_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moderation_log_action ON moderation_log(action);
CREATE INDEX IF NOT EXISTS idx_moderation_log_target ON moderation_log(target_type, target_id);

COMMENT ON TABLE moderation_log IS 'Tracks all moderation actions performed by admins and moderators';

-- =====================================================
-- 2. CREATE ROLE_PERMISSIONS TABLE (IF NOT EXISTS)
-- =====================================================
-- This table defines what each role can do

CREATE TABLE IF NOT EXISTS role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role TEXT NOT NULL CHECK (role IN ('USER', 'BUSINESS', 'MODERATOR', 'ADMIN')),
  permission TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(role, permission)
);

-- Add default permissions
INSERT INTO role_permissions (role, permission) VALUES
  -- USER permissions
  ('USER', 'create_challenge'),
  ('USER', 'update_own_challenge'),
  ('USER', 'delete_own_challenge'),
  ('USER', 'create_review'),
  ('USER', 'update_own_review'),
  ('USER', 'delete_own_review'),
  ('USER', 'create_attempt'),
  ('USER', 'create_report'),
  ('USER', 'create_appeal'),

  -- BUSINESS permissions (inherits USER + adds)
  ('BUSINESS', 'create_challenge'),
  ('BUSINESS', 'update_own_challenge'),
  ('BUSINESS', 'delete_own_challenge'),
  ('BUSINESS', 'create_review'),
  ('BUSINESS', 'update_own_review'),
  ('BUSINESS', 'delete_own_review'),
  ('BUSINESS', 'create_attempt'),
  ('BUSINESS', 'create_report'),
  ('BUSINESS', 'create_appeal'),
  ('BUSINESS', 'request_verification'),
  ('BUSINESS', 'manage_business_challenges'),

  -- MODERATOR permissions (inherits USER + adds moderation)
  ('MODERATOR', 'create_challenge'),
  ('MODERATOR', 'update_own_challenge'),
  ('MODERATOR', 'delete_own_challenge'),
  ('MODERATOR', 'create_review'),
  ('MODERATOR', 'update_own_review'),
  ('MODERATOR', 'delete_own_review'),
  ('MODERATOR', 'create_attempt'),
  ('MODERATOR', 'create_report'),
  ('MODERATOR', 'create_appeal'),
  ('MODERATOR', 'moderate_challenges'),
  ('MODERATOR', 'moderate_reviews'),
  ('MODERATOR', 'view_reports'),
  ('MODERATOR', 'moderate_reports'),
  ('MODERATOR', 'view_appeals'),
  ('MODERATOR', 'moderate_appeals'),
  ('MODERATOR', 'view_moderation_queue'),

  -- ADMIN permissions (full access)
  ('ADMIN', 'create_challenge'),
  ('ADMIN', 'update_own_challenge'),
  ('ADMIN', 'delete_own_challenge'),
  ('ADMIN', 'create_review'),
  ('ADMIN', 'update_own_review'),
  ('ADMIN', 'delete_own_review'),
  ('ADMIN', 'create_attempt'),
  ('ADMIN', 'create_report'),
  ('ADMIN', 'create_appeal'),
  ('ADMIN', 'moderate_challenges'),
  ('ADMIN', 'moderate_reviews'),
  ('ADMIN', 'view_reports'),
  ('ADMIN', 'moderate_reports'),
  ('ADMIN', 'view_appeals'),
  ('ADMIN', 'moderate_appeals'),
  ('ADMIN', 'view_moderation_queue'),
  ('ADMIN', 'manage_users'),
  ('ADMIN', 'assign_roles'),
  ('ADMIN', 'view_all_users'),
  ('ADMIN', 'delete_users'),
  ('ADMIN', 'approve_business_verification'),
  ('ADMIN', 'view_audit_logs'),
  ('ADMIN', 'manage_permissions')
ON CONFLICT (role, permission) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_role_permissions_role ON role_permissions(role);
CREATE INDEX IF NOT EXISTS idx_role_permissions_permission ON role_permissions(permission);

COMMENT ON TABLE role_permissions IS 'Defines permissions for each user role';

-- =====================================================
-- 3. CREATE AUDIT_LOG TABLE
-- =====================================================
-- This table provides detailed audit trail for compliance

CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_audit_log_user ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON audit_log(action);
CREATE INDEX IF NOT EXISTS idx_audit_log_table ON audit_log(table_name);

COMMENT ON TABLE audit_log IS 'Detailed audit trail for all sensitive operations (immutable)';

-- =====================================================
-- 4. CREATE BUSINESS_VERIFICATION_REQUESTS TABLE (IF NOT EXISTS)
-- =====================================================

CREATE TABLE IF NOT EXISTS business_verification_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  business_name TEXT NOT NULL,
  business_address TEXT NOT NULL,
  business_phone TEXT,
  business_email TEXT,
  business_website TEXT,
  tax_id TEXT,
  proof_of_ownership_url TEXT, -- Document URL
  additional_documents JSONB DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'under_review')),
  admin_notes TEXT,
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_business_verifications_user ON business_verification_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_business_verifications_status ON business_verification_requests(status);
CREATE INDEX IF NOT EXISTS idx_business_verifications_created ON business_verification_requests(created_at DESC);

COMMENT ON TABLE business_verification_requests IS 'Business verification requests from users wanting verified business status';

-- =====================================================
-- 5. CREATE HELPER FUNCTIONS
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

-- Function: Check if user has specific permission
CREATE OR REPLACE FUNCTION has_permission(required_permission TEXT)
RETURNS BOOLEAN AS $$
DECLARE
  user_role TEXT;
BEGIN
  -- Get current user's role
  SELECT role INTO user_role FROM users WHERE id = auth.uid();

  IF user_role IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Check if role has the permission
  RETURN EXISTS (
    SELECT 1 FROM role_permissions
    WHERE role = user_role AND permission = required_permission
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 6. CREATE TRIGGER FUNCTION FOR AUDIT LOG
-- =====================================================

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
-- VERIFICATION
-- =====================================================

-- Check that tables were created
DO $$
BEGIN
  RAISE NOTICE '✅ Security tables created successfully!';
  RAISE NOTICE '';
  RAISE NOTICE 'Created tables:';
  RAISE NOTICE '  - moderation_log';
  RAISE NOTICE '  - role_permissions';
  RAISE NOTICE '  - audit_log';
  RAISE NOTICE '  - business_verification_requests';
  RAISE NOTICE '';
  RAISE NOTICE 'Created functions:';
  RAISE NOTICE '  - is_admin()';
  RAISE NOTICE '  - is_admin_or_moderator()';
  RAISE NOTICE '  - get_user_role()';
  RAISE NOTICE '  - has_permission(TEXT)';
  RAISE NOTICE '';
  RAISE NOTICE 'Next step: Run 02-apply-rls-policies.sql';
END $$;
