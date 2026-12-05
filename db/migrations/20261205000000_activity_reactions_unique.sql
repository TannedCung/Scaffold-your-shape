-- One reaction per user per activity (the reaction toggle upserts on this key).
-- Keep each user's most recent reaction, then replace the per-type unique key.
DELETE FROM activity_reactions r
USING activity_reactions newer
WHERE r.activity_id = newer.activity_id
  AND r.user_id = newer.user_id
  AND (COALESCE(r.created_at, 'epoch'), r.id) < (COALESCE(newer.created_at, 'epoch'), newer.id);

ALTER TABLE activity_reactions
  DROP CONSTRAINT IF EXISTS activity_reactions_activity_id_user_id_reaction_type_key;

ALTER TABLE activity_reactions
  ADD CONSTRAINT activity_reactions_activity_id_user_id_key UNIQUE (activity_id, user_id);
