-- Rewrites stored activity types and units to the canonical spellings of the vocabulary
-- (src/features/activities/vocabulary.ts, src/lib/units.ts) so reads can trust stored values.
-- Writes have normalized since the refactor; this fixes older rows once. The spelling tables
-- below were generated from the vocabulary and units tables; a later vocabulary change does not
-- need a new migration because the app normalizes on write.
--   activities:  type → canonical (unknown → 'workout'); unit → canonical; value converted to the
--                type's primary unit when the dimensions match.
--   rate tables: activity_type and unit → canonical. Rows whose type or unit is unknown are
--                deleted (scoring could never match them); rows that collide after normalization
--                keep the most recently updated one.
--   challenges:  activity_type → canonical, with 'overall', '' and unknown spellings → NULL
--                ("any type"); unit → canonical, 'points' kept, unknown spellings left as they are.

CREATE TEMP TABLE _activity_type_spelling (spelling text PRIMARY KEY, type text NOT NULL);
CREATE TEMP TABLE _activity_type (type text PRIMARY KEY, primary_unit text NOT NULL);
CREATE TEMP TABLE _unit (unit text PRIMARY KEY, dimension text NOT NULL, to_base float8 NOT NULL);
CREATE TEMP TABLE _unit_spelling (spelling text PRIMARY KEY, unit text NOT NULL);

INSERT INTO _activity_type_spelling (spelling, type) VALUES
  ('run', 'run'),
  ('trailrun', 'run'),
  ('virtualrun', 'run'),
  ('track', 'run'),
  ('treadmill', 'run'),
  ('running', 'run'),
  ('walk', 'walk'),
  ('walking', 'walk'),
  ('cycle', 'cycle'),
  ('ride', 'cycle'),
  ('mountainbikeride', 'cycle'),
  ('gravelride', 'cycle'),
  ('virtualride', 'cycle'),
  ('ebikeride', 'cycle'),
  ('velomobile', 'cycle'),
  ('handcycle', 'cycle'),
  ('wheelchair', 'cycle'),
  ('bike', 'cycle'),
  ('cycling', 'cycle'),
  ('hike', 'hike'),
  ('hiking', 'hike'),
  ('swim', 'swim'),
  ('openwaterswim', 'swim'),
  ('swimming', 'swim'),
  ('workout', 'workout'),
  ('weighttraining', 'workout'),
  ('crossfit', 'workout'),
  ('elliptical', 'workout'),
  ('stairstepper', 'workout'),
  ('parallelbars', 'workout'),
  ('yoga', 'yoga'),
  ('pushup', 'pushup'),
  ('push-ups', 'pushup'),
  ('situp', 'situp'),
  ('sit-ups', 'situp'),
  ('pullup', 'pullup'),
  ('pull-ups', 'pullup'),
  ('ski', 'ski'),
  ('alpineski', 'ski'),
  ('backcountryski', 'ski'),
  ('nordicski', 'ski'),
  ('rollerski', 'ski'),
  ('snowboard', 'snowboard'),
  ('skate', 'skate'),
  ('iceskate', 'skate'),
  ('inlineskate', 'skate'),
  ('skateboard', 'skate'),
  ('snowshoe', 'snowshoe'),
  ('kayak', 'kayak'),
  ('kayaking', 'kayak'),
  ('row', 'row'),
  ('rowing', 'row'),
  ('paddle', 'paddle'),
  ('standuppaddling', 'paddle'),
  ('surf', 'surf'),
  ('surfing', 'surf'),
  ('windsurf', 'windsurf'),
  ('sail', 'sail'),
  ('climb', 'climb'),
  ('rockclimbing', 'climb'),
  ('golf', 'golf');

INSERT INTO _activity_type (type, primary_unit) VALUES
  ('run', 'kilometers'),
  ('walk', 'kilometers'),
  ('cycle', 'kilometers'),
  ('hike', 'kilometers'),
  ('swim', 'meters'),
  ('workout', 'minutes'),
  ('yoga', 'minutes'),
  ('pushup', 'reps'),
  ('situp', 'reps'),
  ('pullup', 'reps'),
  ('ski', 'kilometers'),
  ('snowboard', 'kilometers'),
  ('skate', 'kilometers'),
  ('snowshoe', 'kilometers'),
  ('kayak', 'kilometers'),
  ('row', 'meters'),
  ('paddle', 'kilometers'),
  ('surf', 'minutes'),
  ('windsurf', 'kilometers'),
  ('sail', 'kilometers'),
  ('climb', 'minutes'),
  ('golf', 'minutes');

INSERT INTO _unit (unit, dimension, to_base) VALUES
  ('kilometers', 'distance', 1000),
  ('meters', 'distance', 1),
  ('miles', 'distance', 1609.34),
  ('feet', 'distance', 0.3048),
  ('yards', 'distance', 0.9144),
  ('minutes', 'time', 1),
  ('hours', 'time', 60),
  ('seconds', 'time', 0.016666666666666666),
  ('reps', 'count', 1),
  ('calories', 'energy', 1);

INSERT INTO _unit_spelling (spelling, unit) VALUES
  ('kilometers', 'kilometers'),
  ('km', 'kilometers'),
  ('kilometer', 'kilometers'),
  ('kms', 'kilometers'),
  ('meters', 'meters'),
  ('m', 'meters'),
  ('meter', 'meters'),
  ('metres', 'meters'),
  ('metre', 'meters'),
  ('miles', 'miles'),
  ('mi', 'miles'),
  ('mile', 'miles'),
  ('feet', 'feet'),
  ('ft', 'feet'),
  ('foot', 'feet'),
  ('yards', 'yards'),
  ('yd', 'yards'),
  ('yard', 'yards'),
  ('minutes', 'minutes'),
  ('min', 'minutes'),
  ('mins', 'minutes'),
  ('minute', 'minutes'),
  ('hours', 'hours'),
  ('h', 'hours'),
  ('hr', 'hours'),
  ('hrs', 'hours'),
  ('hour', 'hours'),
  ('seconds', 'seconds'),
  ('s', 'seconds'),
  ('sec', 'seconds'),
  ('secs', 'seconds'),
  ('second', 'seconds'),
  ('reps', 'reps'),
  ('rep', 'reps'),
  ('repetitions', 'reps'),
  ('times', 'reps'),
  ('count', 'reps'),
  ('calories', 'calories'),
  ('cal', 'calories'),
  ('kcal', 'calories'),
  ('calorie', 'calories'),
  ('kilocalories', 'calories');

UPDATE activities a
SET type = COALESCE(
  (SELECT s.type FROM _activity_type_spelling s WHERE s.spelling = lower(btrim(a.type))),
  'workout'
)
WHERE a.type NOT IN (SELECT type FROM _activity_type);

UPDATE activities a
SET unit = s.unit
FROM _unit_spelling s
WHERE s.spelling = lower(btrim(a.unit)) AND a.unit <> s.unit;

UPDATE activities a
SET value = a.value * fu.to_base / pu.to_base, unit = t.primary_unit
FROM _activity_type t, _unit fu, _unit pu
WHERE t.type = a.type
  AND fu.unit = a.unit
  AND pu.unit = t.primary_unit
  AND fu.dimension = pu.dimension
  AND a.unit <> t.primary_unit;

CREATE TEMP TABLE _rate_norm AS
SELECT 'global'::text AS tbl, r.id, NULL::uuid AS scope_id, ts.type, us.unit,
       COALESCE(r.updated_at, r.created_at) AS changed_at
FROM activity_point_conversion r
LEFT JOIN _activity_type_spelling ts ON ts.spelling = lower(btrim(r.activity_type))
LEFT JOIN _unit_spelling us ON us.spelling = lower(btrim(r.unit))
UNION ALL
SELECT 'club', r.id, r.club_id, ts.type, us.unit, COALESCE(r.updated_at, r.created_at)
FROM club_activity_point_conversion r
LEFT JOIN _activity_type_spelling ts ON ts.spelling = lower(btrim(r.activity_type))
LEFT JOIN _unit_spelling us ON us.spelling = lower(btrim(r.unit))
UNION ALL
SELECT 'challenge', r.id, r.challenge_id, ts.type, us.unit, COALESCE(r.updated_at, r.created_at)
FROM challenge_activity_point_conversion r
LEFT JOIN _activity_type_spelling ts ON ts.spelling = lower(btrim(r.activity_type))
LEFT JOIN _unit_spelling us ON us.spelling = lower(btrim(r.unit));

-- Rows that collide after normalization: keep the most recently updated one. Rows with an
-- unknown type or unit are left as they are (scoring never matches them).
CREATE TEMP TABLE _rate_drop AS
SELECT tbl, id FROM (
  SELECT tbl, id, type, unit,
         row_number() OVER (
           PARTITION BY tbl, scope_id, type, unit
           ORDER BY changed_at DESC NULLS LAST, id
         ) AS rn
  FROM _rate_norm
) ranked
WHERE type IS NOT NULL AND unit IS NOT NULL AND rn > 1;

DELETE FROM activity_point_conversion
WHERE id IN (SELECT id FROM _rate_drop WHERE tbl = 'global');
DELETE FROM club_activity_point_conversion
WHERE id IN (SELECT id FROM _rate_drop WHERE tbl = 'club');
DELETE FROM challenge_activity_point_conversion
WHERE id IN (SELECT id FROM _rate_drop WHERE tbl = 'challenge');

UPDATE activity_point_conversion r
SET activity_type = n.type, unit = n.unit
FROM _rate_norm n
WHERE n.tbl = 'global' AND n.id = r.id AND n.type IS NOT NULL AND n.unit IS NOT NULL
  AND (r.activity_type, r.unit) <> (n.type, n.unit);
UPDATE club_activity_point_conversion r
SET activity_type = n.type, unit = n.unit
FROM _rate_norm n
WHERE n.tbl = 'club' AND n.id = r.id AND n.type IS NOT NULL AND n.unit IS NOT NULL
  AND (r.activity_type, r.unit) <> (n.type, n.unit);
UPDATE challenge_activity_point_conversion r
SET activity_type = n.type, unit = n.unit
FROM _rate_norm n
WHERE n.tbl = 'challenge' AND n.id = r.id AND n.type IS NOT NULL AND n.unit IS NOT NULL
  AND (r.activity_type, r.unit) <> (n.type, n.unit);

UPDATE challenges c
SET activity_type =
  (SELECT s.type FROM _activity_type_spelling s WHERE s.spelling = lower(btrim(c.activity_type)))
WHERE c.activity_type IS NOT NULL AND c.activity_type NOT IN (SELECT type FROM _activity_type);

UPDATE challenges c
SET unit = 'points'
WHERE lower(btrim(c.unit)) = 'points' AND c.unit <> 'points';

UPDATE challenges c
SET unit = s.unit
FROM _unit_spelling s
WHERE s.spelling = lower(btrim(c.unit)) AND c.unit <> s.unit;

DROP TABLE _rate_drop, _rate_norm, _unit_spelling, _unit, _activity_type, _activity_type_spelling;
