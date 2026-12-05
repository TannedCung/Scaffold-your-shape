-- Challenge progress, completion, ranks and participant counts are now derived from activities on
-- read (src/features/challenges/server/progress.ts), so the stored copies and the triggers/views
-- that maintained them go away.

DROP TRIGGER IF EXISTS trigger_update_progress_percentage ON challenge_participants;
DROP TRIGGER IF EXISTS trigger_invalidate_challenge_leaderboard_cache ON challenge_participants;
DROP TRIGGER IF EXISTS trigger_update_challenge_participant_count ON challenge_participants;

DROP FUNCTION IF EXISTS update_progress_percentage();
DROP FUNCTION IF EXISTS invalidate_challenge_leaderboard_cache();
DROP FUNCTION IF EXISTS update_challenge_participant_count();
DROP FUNCTION IF EXISTS get_challenge_leaderboard(uuid, integer, integer);

DROP VIEW IF EXISTS challenge_leaderboard;
DROP VIEW IF EXISTS challenge_stats;

ALTER TABLE challenge_participants
  DROP COLUMN IF EXISTS current_value,
  DROP COLUMN IF EXISTS progress_percentage,
  DROP COLUMN IF EXISTS completed,
  DROP COLUMN IF EXISTS completed_at,
  DROP COLUMN IF EXISTS last_activity_date,
  DROP COLUMN IF EXISTS rank,
  DROP COLUMN IF EXISTS notes;

ALTER TABLE challenges DROP COLUMN IF EXISTS participant_count;

-- One participation per user per challenge (the join route relies on it under concurrency).
DELETE FROM challenge_participants a
USING challenge_participants b
WHERE a.challenge_id = b.challenge_id
  AND a.user_id = b.user_id
  AND (a.joined_at, a.id) > (b.joined_at, b.id);

ALTER TABLE challenge_participants
  ADD CONSTRAINT challenge_participants_challenge_user_key UNIQUE (challenge_id, user_id);
