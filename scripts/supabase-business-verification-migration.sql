-- Migration: Add business verification system
-- This migration creates the business verification requests table and related functionality

-- Create business verification status enum
CREATE TYPE business_verification_status AS ENUM ('pending', 'approved', 'rejected', 'info_requested');

-- Create business verification requests table
CREATE TABLE public.business_verification_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  business_website TEXT,
  business_phone TEXT,
  business_address TEXT NOT NULL,
  business_description TEXT,
  business_license TEXT,
  tax_id_document TEXT,
  proof_of_ownership TEXT[],
  reason TEXT NOT NULL,
  status business_verification_status NOT NULL DEFAULT 'pending',
  reviewed_by UUID REFERENCES public.users(id),
  reviewed_at TIMESTAMPTZ,
  admin_notes TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.business_verification_requests ENABLE ROW LEVEL SECURITY;

-- Users can read their own verification requests
CREATE POLICY "Users can read their own verification requests"
  ON public.business_verification_requests FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own verification requests
CREATE POLICY "Users can insert their own verification requests"
  ON public.business_verification_requests FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Admins and moderators can read all verification requests
CREATE POLICY "Admins can read all verification requests"
  ON public.business_verification_requests FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND role IN ('ADMIN', 'MODERATOR')
    )
  );

-- Admins and moderators can update verification requests
CREATE POLICY "Admins can update verification requests"
  ON public.business_verification_requests FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() 
      AND role IN ('ADMIN', 'MODERATOR')
    )
  );

-- Create indexes for better performance
CREATE INDEX business_verification_requests_user_id_idx ON public.business_verification_requests(user_id);
CREATE INDEX business_verification_requests_status_idx ON public.business_verification_requests(status);
CREATE INDEX business_verification_requests_created_at_idx ON public.business_verification_requests(created_at);
CREATE INDEX business_verification_requests_reviewed_by_idx ON public.business_verification_requests(reviewed_by);

-- Add business verification fields to users table
ALTER TABLE public.users 
ADD COLUMN business_verified BOOLEAN DEFAULT false,
ADD COLUMN business_name TEXT,
ADD COLUMN business_website TEXT,
ADD COLUMN business_phone TEXT,
ADD COLUMN business_address TEXT,
ADD COLUMN business_description TEXT;

-- Create function to automatically update user when business verification is approved
CREATE OR REPLACE FUNCTION handle_business_verification_approval()
RETURNS TRIGGER AS $$
BEGIN
  -- Only proceed if status changed to 'approved'
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    -- Update user role to BUSINESS and set business_verified to true
    UPDATE public.users 
    SET 
      role = 'BUSINESS',
      business_verified = true,
      business_name = NEW.business_name,
      business_website = NEW.business_website,
      business_phone = NEW.business_phone,
      business_address = NEW.business_address,
      business_description = NEW.business_description,
      updated_at = NOW()
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically handle business verification approval
CREATE TRIGGER business_verification_approval_trigger
  AFTER UPDATE ON public.business_verification_requests
  FOR EACH ROW
  EXECUTE FUNCTION handle_business_verification_approval();

-- Add comment explaining the business verification system
COMMENT ON TABLE public.business_verification_requests IS 'Stores business verification requests from users who want to become verified businesses';
COMMENT ON COLUMN public.business_verification_requests.status IS 'Current status of the verification request: pending, approved, rejected, info_requested';
COMMENT ON COLUMN public.business_verification_requests.proof_of_ownership IS 'Array of file URLs proving business ownership';
COMMENT ON COLUMN public.users.business_verified IS 'Whether the user is a verified business';
COMMENT ON COLUMN public.users.business_name IS 'Name of the business (populated when verification is approved)';
