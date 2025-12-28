-- ============================================
-- SUPABASE MIGRATION SCRIPT
-- ============================================
-- This script creates all tables for the Chompetition app
-- Run this in your Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE user_role AS ENUM ('USER', 'ADMIN', 'MODERATOR');
CREATE TYPE difficulty AS ENUM ('Beginner', 'Intermediate', 'Advanced', 'Expert', 'Legendary');
CREATE TYPE category AS ENUM ('Quantity', 'Spicy', 'Speed', 'Unique', 'Team', 'Sweet');

-- ============================================
-- USER TABLE (extends Supabase auth.users)
-- ============================================
-- Note: Supabase handles authentication, but we create a public profile table
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  avatar TEXT,
  bio TEXT,
  role user_role NOT NULL DEFAULT 'USER',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Users can read all profiles
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.users FOR SELECT
  USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- Create index for email lookups
CREATE INDEX users_email_idx ON public.users(email);

-- ============================================
-- CHALLENGE TABLE (Main food challenge)
-- ============================================

CREATE TABLE public.challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  restaurant TEXT NOT NULL,
  description TEXT NOT NULL,
  
  -- Location
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  
  -- Challenge Details
  difficulty difficulty NOT NULL,
  category category NOT NULL,
  time_limit TEXT,
  prize TEXT NOT NULL,
  
  -- Stats
  success_rate INTEGER NOT NULL DEFAULT 0,
  total_attempts INTEGER NOT NULL DEFAULT 0,
  average_rating DOUBLE PRECISION NOT NULL DEFAULT 0,
  
  -- Media
  image TEXT NOT NULL,
  images TEXT[] NOT NULL DEFAULT '{}',
  tags TEXT[] NOT NULL DEFAULT '{}',
  google_maps_link TEXT,
  
  -- Status
  verified BOOLEAN NOT NULL DEFAULT false,
  featured BOOLEAN NOT NULL DEFAULT false,
  featured_until TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT true,
  
  -- Relationships
  creator_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;

-- Anyone can read active challenges
CREATE POLICY "Active challenges are viewable by everyone"
  ON public.challenges FOR SELECT
  USING (active = true OR auth.uid() = creator_id);

-- Authenticated users can create challenges
CREATE POLICY "Authenticated users can create challenges"
  ON public.challenges FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

-- Users can update their own challenges
CREATE POLICY "Users can update their own challenges"
  ON public.challenges FOR UPDATE
  USING (auth.uid() = creator_id);

-- Users can delete their own challenges
CREATE POLICY "Users can delete their own challenges"
  ON public.challenges FOR DELETE
  USING (auth.uid() = creator_id);

-- Create indexes for better query performance
CREATE INDEX challenges_creator_id_idx ON public.challenges(creator_id);
CREATE INDEX challenges_difficulty_idx ON public.challenges(difficulty);
CREATE INDEX challenges_category_idx ON public.challenges(category);
CREATE INDEX challenges_city_idx ON public.challenges(city);
CREATE INDEX challenges_country_idx ON public.challenges(country);
CREATE INDEX challenges_verified_idx ON public.challenges(verified);
CREATE INDEX challenges_featured_idx ON public.challenges(featured);
CREATE INDEX challenges_created_at_idx ON public.challenges(created_at);
CREATE INDEX challenges_google_maps_link_idx ON public.challenges(google_maps_link) WHERE google_maps_link IS NOT NULL;

-- ============================================
-- CHALLENGE RULES (One-to-Many)
-- ============================================

CREATE TABLE public.challenge_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rule TEXT NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE
);

-- Enable Row Level Security
ALTER TABLE public.challenge_rules ENABLE ROW LEVEL SECURITY;

-- Anyone can read rules for active challenges
CREATE POLICY "Challenge rules are viewable with challenges"
  ON public.challenge_rules FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.challenges 
      WHERE challenges.id = challenge_rules.challenge_id 
      AND (challenges.active = true OR challenges.creator_id = auth.uid())
    )
  );

-- Challenge creators can manage rules
CREATE POLICY "Challenge creators can manage rules"
  ON public.challenge_rules FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.challenges 
      WHERE challenges.id = challenge_rules.challenge_id 
      AND challenges.creator_id = auth.uid()
    )
  );

CREATE INDEX challenge_rules_challenge_id_idx ON public.challenge_rules(challenge_id);

-- ============================================
-- CHALLENGE REQUIREMENTS (One-to-One)
-- ============================================

CREATE TABLE public.challenge_requirements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  min_age INTEGER,
  waiver BOOLEAN NOT NULL DEFAULT false,
  reservation_required BOOLEAN NOT NULL DEFAULT false,
  team_size_min INTEGER,
  team_size_max INTEGER,
  challenge_id UUID NOT NULL UNIQUE REFERENCES public.challenges(id) ON DELETE CASCADE
);

-- Enable Row Level Security
ALTER TABLE public.challenge_requirements ENABLE ROW LEVEL SECURITY;

-- Same policies as challenge_rules
CREATE POLICY "Challenge requirements are viewable with challenges"
  ON public.challenge_requirements FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.challenges 
      WHERE challenges.id = challenge_requirements.challenge_id 
      AND (challenges.active = true OR challenges.creator_id = auth.uid())
    )
  );

CREATE POLICY "Challenge creators can manage requirements"
  ON public.challenge_requirements FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.challenges 
      WHERE challenges.id = challenge_requirements.challenge_id 
      AND challenges.creator_id = auth.uid()
    )
  );

-- ============================================
-- NUTRITION INFO (One-to-One)
-- ============================================

CREATE TABLE public.nutrition_info (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  estimated_calories INTEGER NOT NULL,
  weight TEXT NOT NULL,
  allergens TEXT[] NOT NULL DEFAULT '{}',
  challenge_id UUID NOT NULL UNIQUE REFERENCES public.challenges(id) ON DELETE CASCADE
);

-- Enable Row Level Security
ALTER TABLE public.nutrition_info ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Nutrition info is viewable with challenges"
  ON public.nutrition_info FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.challenges 
      WHERE challenges.id = nutrition_info.challenge_id 
      AND (challenges.active = true OR challenges.creator_id = auth.uid())
    )
  );

CREATE POLICY "Challenge creators can manage nutrition info"
  ON public.nutrition_info FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.challenges 
      WHERE challenges.id = nutrition_info.challenge_id 
      AND challenges.creator_id = auth.uid()
    )
  );

-- ============================================
-- CONTACT INFO (One-to-One)
-- ============================================

CREATE TABLE public.contact_info (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone TEXT,
  website TEXT,
  instagram TEXT,
  tiktok TEXT,
  youtube TEXT,
  challenge_id UUID NOT NULL UNIQUE REFERENCES public.challenges(id) ON DELETE CASCADE
);

-- Enable Row Level Security
ALTER TABLE public.contact_info ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Contact info is viewable with challenges"
  ON public.contact_info FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.challenges 
      WHERE challenges.id = contact_info.challenge_id 
      AND (challenges.active = true OR challenges.creator_id = auth.uid())
    )
  );

CREATE POLICY "Challenge creators can manage contact info"
  ON public.contact_info FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.challenges 
      WHERE challenges.id = contact_info.challenge_id 
      AND challenges.creator_id = auth.uid()
    )
  );

-- ============================================
-- REVIEW MODEL
-- ============================================

CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  completion_time TEXT,
  difficulty INTEGER NOT NULL CHECK (difficulty >= 1 AND difficulty <= 10),
  tips TEXT,
  photos TEXT[] NOT NULL DEFAULT '{}',
  helpful_votes INTEGER NOT NULL DEFAULT 0,
  
  -- Relationships
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can read reviews
CREATE POLICY "Reviews are viewable by everyone"
  ON public.reviews FOR SELECT
  USING (true);

-- Authenticated users can create reviews
CREATE POLICY "Authenticated users can create reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own reviews
CREATE POLICY "Users can update their own reviews"
  ON public.reviews FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own reviews
CREATE POLICY "Users can delete their own reviews"
  ON public.reviews FOR DELETE
  USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX reviews_user_id_idx ON public.reviews(user_id);
CREATE INDEX reviews_challenge_id_idx ON public.reviews(challenge_id);
CREATE INDEX reviews_rating_idx ON public.reviews(rating);
CREATE INDEX reviews_created_at_idx ON public.reviews(created_at);

-- ============================================
-- ATTEMPT MODEL (Track who attempted challenges)
-- ============================================

CREATE TABLE public.attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  success BOOLEAN NOT NULL,
  completion_time TEXT,
  notes TEXT,
  video_url TEXT,
  photo_urls TEXT[] NOT NULL DEFAULT '{}',
  
  -- Relationships
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  
  -- Timestamps
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;

-- Anyone can read attempts
CREATE POLICY "Attempts are viewable by everyone"
  ON public.attempts FOR SELECT
  USING (true);

-- Authenticated users can create attempts
CREATE POLICY "Authenticated users can create attempts"
  ON public.attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own attempts
CREATE POLICY "Users can update their own attempts"
  ON public.attempts FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own attempts
CREATE POLICY "Users can delete their own attempts"
  ON public.attempts FOR DELETE
  USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX attempts_user_id_idx ON public.attempts(user_id);
CREATE INDEX attempts_challenge_id_idx ON public.attempts(challenge_id);
CREATE INDEX attempts_success_idx ON public.attempts(success);
CREATE INDEX attempts_attempted_at_idx ON public.attempts(attempted_at);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_challenges_updated_at BEFORE UPDATE ON public.challenges
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- FUNCTION TO SYNC AUTH.USERS TO PUBLIC.USERS
-- ============================================

-- This function automatically creates a public.users row when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function when a new user is created
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- HELPFUL FUNCTIONS
-- ============================================

-- Function to update challenge statistics after new attempt
CREATE OR REPLACE FUNCTION update_challenge_stats_after_attempt()
RETURNS TRIGGER AS $$
DECLARE
  total_count INTEGER;
  success_count INTEGER;
  new_success_rate INTEGER;
BEGIN
  -- Count total attempts and successes
  SELECT COUNT(*), COUNT(*) FILTER (WHERE success = true)
  INTO total_count, success_count
  FROM public.attempts
  WHERE challenge_id = NEW.challenge_id;
  
  -- Calculate success rate
  IF total_count > 0 THEN
    new_success_rate := ROUND((success_count::DECIMAL / total_count) * 100);
  ELSE
    new_success_rate := 0;
  END IF;
  
  -- Update challenge
  UPDATE public.challenges
  SET 
    total_attempts = total_count,
    success_rate = new_success_rate
  WHERE id = NEW.challenge_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for attempt statistics
CREATE TRIGGER update_challenge_stats_trigger
  AFTER INSERT OR UPDATE ON public.attempts
  FOR EACH ROW EXECUTE FUNCTION update_challenge_stats_after_attempt();

-- Function to update challenge average rating after new review
CREATE OR REPLACE FUNCTION update_challenge_rating_after_review()
RETURNS TRIGGER AS $$
DECLARE
  avg_rating DOUBLE PRECISION;
BEGIN
  -- Calculate average rating
  SELECT AVG(rating)
  INTO avg_rating
  FROM public.reviews
  WHERE challenge_id = NEW.challenge_id;
  
  -- Update challenge
  UPDATE public.challenges
  SET average_rating = COALESCE(avg_rating, 0)
  WHERE id = NEW.challenge_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for review ratings
CREATE TRIGGER update_challenge_rating_trigger
  AFTER INSERT OR UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION update_challenge_rating_after_review();

-- ============================================
-- STORAGE BUCKETS (for images/videos)
-- ============================================

-- Create storage buckets (run these in Supabase Storage dashboard or via SQL)
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('challenge-images', 'challenge-images', true),
  ('user-avatars', 'user-avatars', true),
  ('review-photos', 'review-photos', true),
  ('attempt-photos', 'attempt-photos', true),
  ('attempt-videos', 'attempt-videos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Public challenge images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'challenge-images');

CREATE POLICY "Authenticated users can upload challenge images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'challenge-images' AND auth.role() = 'authenticated');

CREATE POLICY "Public user avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'user-avatars');

CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'user-avatars' AND auth.role() = 'authenticated');

CREATE POLICY "Public review photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'review-photos');

CREATE POLICY "Authenticated users can upload review photos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'review-photos' AND auth.role() = 'authenticated');

CREATE POLICY "Public attempt photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'attempt-photos');

CREATE POLICY "Authenticated users can upload attempt photos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'attempt-photos' AND auth.role() = 'authenticated');

CREATE POLICY "Public attempt videos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'attempt-videos');

CREATE POLICY "Authenticated users can upload attempt videos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'attempt-videos' AND auth.role() = 'authenticated');

-- ============================================
-- COMPLETED!
-- ============================================
-- All tables, policies, and triggers are now set up.
-- Next steps:
-- 1. Add your Supabase URL and anon key to .env.local
-- 2. Enable email auth in Supabase dashboard
-- 3. Configure any OAuth providers you want to use
-- ============================================

