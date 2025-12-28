-- Add prize images support to challenges table
-- Maximum 3 images allowed

-- Add prize_images column as JSON array of image URLs
ALTER TABLE challenges ADD COLUMN IF NOT EXISTS prize_images TEXT[] DEFAULT '{}';

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_challenges_prize_images ON challenges USING GIN (prize_images);

-- Add constraint to limit maximum 3 images
ALTER TABLE challenges ADD CONSTRAINT check_prize_images_limit 
CHECK (array_length(prize_images, 1) IS NULL OR array_length(prize_images, 1) <= 3);

-- Add comment for documentation
COMMENT ON COLUMN challenges.prize_images IS 'Array of image URLs for prize display (max 3 images)';
