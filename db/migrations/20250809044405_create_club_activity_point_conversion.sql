-- Create club_activity_point_conversion table for club-specific point rates
CREATE TABLE IF NOT EXISTS club_activity_point_conversion (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  unit TEXT NOT NULL,
  rate DECIMAL(10,2) NOT NULL DEFAULT 1.0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure unique combination per club
  UNIQUE(club_id, activity_type, unit)
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_club_activity_point_conversion_club_id 
ON club_activity_point_conversion(club_id);

CREATE INDEX IF NOT EXISTS idx_club_activity_point_conversion_activity_type 
ON club_activity_point_conversion(activity_type);

-- Security is enforced at the API route level via NextAuth session validation

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_club_activity_point_conversion_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_club_activity_point_conversion_updated_at
  BEFORE UPDATE ON club_activity_point_conversion
  FOR EACH ROW
  EXECUTE FUNCTION update_club_activity_point_conversion_updated_at();

-- Create challenge_activity_point_conversion table for challenge-specific point rates
CREATE TABLE IF NOT EXISTS challenge_activity_point_conversion (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  challenge_id UUID NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  unit TEXT NOT NULL,
  rate DECIMAL(10,2) NOT NULL DEFAULT 1.0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure unique combination per challenge
  UNIQUE(challenge_id, activity_type, unit)
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_challenge_activity_point_conversion_challenge_id 
ON challenge_activity_point_conversion(challenge_id);

CREATE INDEX IF NOT EXISTS idx_challenge_activity_point_conversion_activity_type 
ON challenge_activity_point_conversion(activity_type);

-- Security is enforced at the API route level via NextAuth session validation

-- Add trigger to update updated_at timestamp
CREATE TRIGGER update_challenge_activity_point_conversion_updated_at
  BEFORE UPDATE ON challenge_activity_point_conversion
  FOR EACH ROW
  EXECUTE FUNCTION update_club_activity_point_conversion_updated_at();
