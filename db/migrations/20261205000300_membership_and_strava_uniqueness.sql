-- One membership per (club, user): keep the earliest row, then enforce it.
DELETE FROM club_members cm
USING club_members older
WHERE cm.club_id = older.club_id
  AND cm.user_id = older.user_id
  AND (older.joined_at, older.id) < (cm.joined_at, cm.id);

ALTER TABLE club_members
  ADD CONSTRAINT club_members_club_user_key UNIQUE (club_id, user_id);

-- A Strava athlete can be linked to one profile only.
CREATE UNIQUE INDEX IF NOT EXISTS profiles_strava_id_key
  ON profiles (strava_id)
  WHERE strava_id IS NOT NULL;

-- Counting a view is not an edit: don't bump updated_at when only view_count changes.
DROP TRIGGER IF EXISTS exercises_updated_at_trigger ON exercises;
CREATE TRIGGER exercises_updated_at_trigger
  BEFORE UPDATE ON exercises
  FOR EACH ROW
  WHEN (OLD.view_count IS NOT DISTINCT FROM NEW.view_count)
  EXECUTE FUNCTION update_exercises_updated_at();
