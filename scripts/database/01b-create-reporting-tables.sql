-- =====================================================
-- CREATE REPORTING TABLES
-- =====================================================
-- Run this AFTER 01-create-security-tables.sql
-- and BEFORE 02-apply-rls-policies.sql
-- Last updated: 2025-01-29

-- =====================================================
-- 1. CREATE REPORTS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES users(id) ON DELETE SET NULL,
  challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL CHECK (report_type IN ('spam', 'inappropriate', 'dangerous', 'fake', 'duplicate', 'other')),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'resolved', 'rejected')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Ensure either challenge_id or review_id is set, but not both
  CHECK (
    (challenge_id IS NOT NULL AND review_id IS NULL) OR
    (challenge_id IS NULL AND review_id IS NOT NULL)
  )
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_reports_reporter ON reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_challenge ON reports(challenge_id);
CREATE INDEX IF NOT EXISTS idx_reports_review ON reports(review_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);

COMMENT ON TABLE reports IS 'User-submitted reports for inappropriate challenges or reviews';

-- =====================================================
-- 2. CREATE APPEALS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS appeals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appellant_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  evidence TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  admin_response TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Ensure either challenge_id or review_id is set, but not both
  CHECK (
    (challenge_id IS NOT NULL AND review_id IS NULL) OR
    (challenge_id IS NULL AND review_id IS NOT NULL)
  )
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_appeals_appellant ON appeals(appellant_id);
CREATE INDEX IF NOT EXISTS idx_appeals_challenge ON appeals(challenge_id);
CREATE INDEX IF NOT EXISTS idx_appeals_review ON appeals(review_id);
CREATE INDEX IF NOT EXISTS idx_appeals_status ON appeals(status);
CREATE INDEX IF NOT EXISTS idx_appeals_created_at ON appeals(created_at DESC);

COMMENT ON TABLE appeals IS 'User appeals for removed or hidden content';

-- =====================================================
-- 3. ADD TRIGGERS FOR UPDATED_AT
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for reports table
DROP TRIGGER IF EXISTS update_reports_updated_at ON reports;
CREATE TRIGGER update_reports_updated_at
BEFORE UPDATE ON reports
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Trigger for appeals table
DROP TRIGGER IF EXISTS update_appeals_updated_at ON appeals;
CREATE TRIGGER update_appeals_updated_at
BEFORE UPDATE ON appeals
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- VERIFICATION
-- =====================================================

DO $$
BEGIN
  RAISE NOTICE '✅ Reporting tables created successfully!';
  RAISE NOTICE '';
  RAISE NOTICE 'Created tables:';
  RAISE NOTICE '  - reports';
  RAISE NOTICE '  - appeals';
  RAISE NOTICE '';
  RAISE NOTICE 'Added triggers:';
  RAISE NOTICE '  - Auto-update updated_at on changes';
  RAISE NOTICE '';
  RAISE NOTICE 'Next step: Run 02-apply-rls-policies.sql';
END $$;
