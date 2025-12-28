-- =====================================================
-- ADD MISSING STATS COLUMNS
-- =====================================================
-- Simple migration to add rating and stats columns
-- =====================================================

-- Add missing columns if they don't exist
DO $$
BEGIN
  -- Add total_attempts column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'challenges'
    AND column_name = 'total_attempts'
  ) THEN
    ALTER TABLE public.challenges
    ADD COLUMN total_attempts INTEGER DEFAULT 0;
  END IF;

  -- Add success_rate column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'challenges'
    AND column_name = 'success_rate'
  ) THEN
    ALTER TABLE public.challenges
    ADD COLUMN success_rate NUMERIC DEFAULT 0;
  END IF;

  -- Add average_rating column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'challenges'
    AND column_name = 'average_rating'
  ) THEN
    ALTER TABLE public.challenges
    ADD COLUMN average_rating NUMERIC DEFAULT 0;
  END IF;
END $$;

-- Update existing challenges with current stats
UPDATE challenges
SET 
  total_attempts = (
    SELECT COUNT(*) 
    FROM attempts 
    WHERE attempts.challenge_id = challenges.id
  ),
  success_rate = (
    SELECT CASE 
      WHEN COUNT(*) > 0 THEN 
        ROUND((COUNT(*) FILTER (WHERE success = true)::NUMERIC / COUNT(*)::NUMERIC) * 100, 2)
      ELSE 0 
    END
    FROM attempts 
    WHERE attempts.challenge_id = challenges.id
  ),
  average_rating = (
    SELECT ROUND(AVG(rating), 2)
    FROM attempts 
    WHERE attempts.challenge_id = challenges.id 
    AND rating IS NOT NULL
  )
WHERE id IN (
  SELECT DISTINCT challenge_id 
  FROM attempts
);














