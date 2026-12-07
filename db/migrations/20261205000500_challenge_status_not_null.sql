-- `status` holds only the lifecycle the creator controls (draft | active | cancelled); whether a
-- challenge has ended comes from its dates. Legacy 'completed' rows and NULLs become 'active'.
-- The enum columns get their defaults where NULL so every column the app reads is non-null.
UPDATE challenges SET status = 'active' WHERE status IS NULL OR status = 'completed';
UPDATE challenges SET challenge_type = 'individual' WHERE challenge_type IS NULL;
UPDATE challenges SET difficulty_level = 'beginner' WHERE difficulty_level IS NULL;
UPDATE challenges SET reward_type = 'badge' WHERE reward_type IS NULL;

ALTER TABLE challenges DROP CONSTRAINT IF EXISTS challenges_status_check;
ALTER TABLE challenges
  ALTER COLUMN status SET DEFAULT 'active',
  ALTER COLUMN status SET NOT NULL,
  ADD CONSTRAINT challenges_status_check CHECK (status IN ('draft', 'active', 'cancelled')),
  ALTER COLUMN challenge_type SET NOT NULL,
  ALTER COLUMN difficulty_level SET NOT NULL,
  ALTER COLUMN reward_type SET NOT NULL;
