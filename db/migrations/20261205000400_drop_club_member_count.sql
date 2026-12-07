-- Member counts are computed from club_members on read; drop the stored counter and its upkeep.
DROP TRIGGER IF EXISTS club_member_count_trigger ON club_members;
DROP FUNCTION IF EXISTS update_club_member_count_trigger();
DROP FUNCTION IF EXISTS increment_club_member_count(UUID);
DROP FUNCTION IF EXISTS decrement_club_member_count(UUID);
DROP FUNCTION IF EXISTS recalculate_club_member_count(UUID);
ALTER TABLE clubs DROP COLUMN IF EXISTS member_count;
