# Database Schema: Scaffold Your Shape

Neon Postgres, accessed with plain SQL from `src/features/*/server/repo.ts` through `src/lib/db.ts`.
This page describes the schema after **all** files in `db/migrations/` have been applied, in filename order.
Change it only through a new migration, and update this page and the affected `repo.ts` in the same PR.

Conventions:

- Primary keys are `uuid` (`uuid_generate_v4()` / `gen_random_uuid()`), except `profiles.id` (text, the NextAuth user id), `maps.id` (text) and `segmentations.id` (bigint, Strava's id).
- Every user reference (`user_id`, `creator_id`) is `text` and points at `profiles.id`.
- Timestamps are `timestamptz`; `created_at`/`updated_at` default to `now()`.
- Row Level Security is **not** used (disabled or never enabled). Authorization happens in each domain's `server/policy.ts`.
- Activity types and units are stored in their canonical spelling (keys of `features/activities/vocabulary.ts` and `lib/units.ts`): `activities.type`/`unit` (with `value` in the type's primary unit when convertible), the three point-rate tables' `activity_type`/`unit`, and `challenges.activity_type` (NULL = any type) / `unit` (a unit key or `points`). The app normalizes on write; `20261205000600` normalized older rows, so reads compare and use stored values as they are.
- Derived data is not stored: leaderboards, challenge progress, completion, ranks, participant counts and club member counts are computed on read (from `activities` × point rates, `challenge_participants` and `club_members`; see `src/features/points`, `src/features/challenges/server/progress.ts`). There are no stored counters and no triggers that maintain them.

## profiles

One row per signed-in user, created on first sign-in (`ensureProfile`).

| Column                    | Type        | Notes                                        |
| ------------------------- | ----------- | -------------------------------------------- |
| id                        | text, PK    | NextAuth user id                             |
| email                     | text        | NOT NULL, UNIQUE                             |
| name                      | text        |                                              |
| avatar_url                | text        | R2 key or external URL                       |
| bio                       | text        |                                              |
| strava_id                 | text        | Strava athlete id; UNIQUE when not null      |
| strava_access_token       | text        |                                              |
| strava_refresh_token      | text        |                                              |
| strava_token_expires_at   | bigint      | Unix seconds                                 |
| created_at / updated_at   | timestamptz |                                              |

Indexes: `profiles_email_key`, partial unique `profiles_strava_id_key (strava_id) WHERE strava_id IS NOT NULL` (one profile per Strava athlete).

## activities

| Column                  | Type             | Notes                                                                  |
| ----------------------- | ---------------- | ---------------------------------------------------------------------- |
| id                      | uuid, PK         |                                                                        |
| user_id                 | text, NOT NULL   | FK → profiles.id                                                       |
| type                    | text, NOT NULL   | Activity type key from `features/activities/vocabulary.ts`             |
| name                    | text, NOT NULL   |                                                                        |
| date                    | timestamptz      | NOT NULL                                                               |
| value                   | double precision | NOT NULL, amount in `unit`                                             |
| unit                    | text, NOT NULL   | Unit key from `lib/units.ts`                                           |
| location, notes         | text             | `notes` is the user's; Strava imports write `description` instead       |
| source                  | text             | e.g. `strava` for imports                                              |
| url                     | text             |                                                                        |
| strava_id               | text             | Upsert key for Strava imports                                          |
| created_at / updated_at | timestamptz      |                                                                        |

Strava detail columns (all nullable, copied on import): `distance`, `moving_time`, `elapsed_time`, `total_elevation_gain`, `sport_type`, `activity_type`, `start_date`, `timezone`, `start_latlng`/`end_latlng` (arrays), `average_speed`, `max_speed`, `average_cadence`, `average_temp`, `average_watts`, `weighted_average_watts`, `max_watts`, `kilojoules`, `device_watts`, `has_power_meter`, `average_heartrate`, `max_heartrate`, `has_heartrate`, `heartrate_opt_out`, `display_hide_heartrate_option`, `elev_high`, `elev_low`, `workout_type`, `description`, `calories`, `suffer_score`, `perceived_exertion`, `prefer_perceived_exertion`, `achievement_count`, `kudos_count`, `comment_count`, `athlete_count`, `photo_count`, `total_photo_count`, `pr_count`, `has_kudoed`, `map` (jsonb), `trainer`, `commute`, `manual`, `private`, `flagged`, `upload_id`, `strava_gear_id`, `device_name`, `segment_leaderboard_opt_out`.

## maps

Legacy route polylines for older Strava imports (newer ones use `activities.map`).

| Column           | Type     | Notes                                      |
| ---------------- | -------- | ------------------------------------------ |
| id               | text, PK |                                            |
| activity_id      | uuid     | FK → activities.id ON DELETE CASCADE       |
| polyline         | text     |                                            |
| summary_polyline | text     |                                            |

## segmentations

Strava segment efforts of an activity.

| Column                                                                     | Type             | Notes                                |
| -------------------------------------------------------------------------- | ---------------- | ------------------------------------ |
| id                                                                         | bigint, PK       | Strava segment effort id             |
| activity_id                                                                | uuid             | FK → activities.id ON DELETE CASCADE |
| name                                                                       | text             |                                      |
| elapsed_time, moving_time, distance, average_cadence, average_watts        | double precision |                                      |
| start_date, start_date_local                                               | timestamptz      |                                      |
| segment                                                                    | jsonb            | Raw Strava segment                   |

## activity_reactions

| Column                  | Type           | Notes                                                                    |
| ----------------------- | -------------- | ------------------------------------------------------------------------ |
| id                      | uuid, PK       |                                                                          |
| activity_id             | uuid, NOT NULL | FK → activities.id ON DELETE CASCADE                                     |
| user_id                 | text, NOT NULL | FK → profiles.id ON DELETE CASCADE                                       |
| reaction_type           | varchar        | CHECK in (`like`, `love`, `laugh`, `celebrate`, `fire`, `muscle`)        |
| created_at / updated_at | timestamptz    |                                                                          |

**UNIQUE (activity_id, user_id)** — one reaction per user per activity; the reaction toggle upserts on this key.
Indexes on `activity_id`, `user_id`, `reaction_type`.

## activity_comments

| Column                  | Type           | Notes                                       |
| ----------------------- | -------------- | ------------------------------------------- |
| id                      | uuid, PK       |                                             |
| activity_id             | uuid, NOT NULL | FK → activities.id ON DELETE CASCADE        |
| user_id                 | text, NOT NULL | FK → profiles.id ON DELETE CASCADE          |
| content                 | text, NOT NULL | CHECK length 1–500                          |
| parent_comment_id       | uuid           | FK → activity_comments.id ON DELETE CASCADE |
| created_at / updated_at | timestamptz    |                                             |

Indexes on `activity_id`, `user_id`, `parent_comment_id`, `created_at DESC`.

## activity_shares

| Column      | Type           | Notes                                    |
| ----------- | -------------- | ---------------------------------------- |
| id          | uuid, PK       |                                          |
| activity_id | uuid, NOT NULL | FK → activities.id ON DELETE CASCADE     |
| user_id     | text, NOT NULL | FK → profiles.id ON DELETE CASCADE       |
| share_type  | varchar        | NOT NULL, CHECK in (`internal`, `external`) |
| platform    | varchar        |                                          |
| created_at  | timestamptz    |                                          |

Indexes on `activity_id`, `user_id`, `created_at DESC`.

## clubs

| Column                  | Type        | Notes                                                |
| ----------------------- | ----------- | ---------------------------------------------------- |
| id                      | uuid, PK    |                                                      |
| name                    | text        | NOT NULL                                             |
| description             | text        |                                                      |
| creator_id              | text        | FK → profiles.id                                     |
| image_url               | text        | R2 key or URL                                        |
| background_image_url    | text        | R2 key or URL                                        |
| is_private              | boolean     | Default false                                        |
| created_at / updated_at | timestamptz |                                                      |

## club_members

| Column    | Type           | Notes                                       |
| --------- | -------------- | ------------------------------------------- |
| id        | uuid, PK       |                                             |
| club_id   | uuid, NOT NULL | FK → clubs.id ON DELETE CASCADE             |
| user_id   | text, NOT NULL | FK → profiles.id                            |
| role      | text           | Default `member`; CHECK in (`admin`, `member`) |
| joined_at | timestamptz    |                                             |

**UNIQUE (club_id, user_id)** (`club_members_club_user_key`) — one membership per user per club.
Member counts are computed from this table on read (`clubs.member_count` and its trigger were dropped in `20261205000400_drop_club_member_count.sql`).

## challenges

| Column                  | Type        | Notes                                                                       |
| ----------------------- | ----------- | --------------------------------------------------------------------------- |
| id                      | uuid, PK    |                                                                             |
| title                   | text        | NOT NULL                                                                    |
| description, rules      | text        |                                                                             |
| creator_id              | text        | FK → profiles.id                                                            |
| club_id                 | uuid        | FK → clubs.id ON DELETE SET NULL                                            |
| exercise_id             | text        | Legacy                                                                      |
| activity_type           | text        | Activity type counted; null = any                                           |
| target_value            | integer     |                                                                             |
| unit                    | text        |                                                                             |
| start_date / end_date   | timestamptz |                                                                             |
| is_public               | boolean     | Default true                                                                |
| status                  | text        | NOT NULL, default `active`; CHECK in (`draft`, `active`, `cancelled`)       |
| challenge_type          | text        | NOT NULL, default `individual`; CHECK in (`individual`, `team`, `club`)     |
| difficulty_level        | text        | NOT NULL, default `beginner`; CHECK in (`beginner`, `intermediate`, `advanced`) |
| reward_type             | text        | NOT NULL, default `badge`; CHECK in (`badge`, `points`, `certificate`, `custom`) |
| reward_value            | integer     | Default 0                                                                   |
| max_participants        | integer     | null = unlimited                                                            |
| auto_join, featured     | boolean     | Default false                                                               |
| tags                    | text[]      |                                                                             |
| background_image_url    | text        | R2 key or URL                                                               |
| created_at / updated_at | timestamptz |                                                                             |

`status` is the lifecycle the creator controls; "upcoming"/"ended" are derived from the dates (`challengeStatus` in `features/challenges/model.ts`). Legacy `completed` rows became `active` in `20261205000500`.
`participant_count` was dropped — participant counts are computed from `challenge_participants`.
Indexes on `start_date`, `end_date`, `status`, `featured`, `club_id`, `activity_type`, `challenge_type`.

## challenge_participants

| Column       | Type           | Notes                 |
| ------------ | -------------- | --------------------- |
| id           | uuid, PK       |                       |
| challenge_id | uuid, NOT NULL | FK → challenges.id    |
| user_id      | text, NOT NULL | FK → profiles.id      |
| joined_at    | timestamptz    |                       |

**UNIQUE (challenge_id, user_id)** (`challenge_participants_challenge_user_key`).
Progress, completion and rank are no longer stored (`current_value`, `progress_percentage`, `completed`, `completed_at`, `last_activity_date`, `rank`, `notes` were dropped); they are computed from the participant's activities inside the challenge window.

## Point rates

Points for an activity = `value × rate` for its `(activity_type, unit)`. Rates are looked up most specific first: the club's or challenge's overrides, then the global table, then the defaults in `features/activities/vocabulary.ts` (`features/points/scoring.ts`, `features/points/server/rates.ts`).

| Table                                 | Scope column                 | Unique key                               |
| ------------------------------------- | ---------------------------- | ---------------------------------------- |
| activity_point_conversion             | — (global)                   | (activity_type, unit)                    |
| club_activity_point_conversion        | club_id → clubs ON DELETE CASCADE      | (club_id, activity_type, unit)           |
| challenge_activity_point_conversion   | challenge_id → challenges ON DELETE CASCADE | (challenge_id, activity_type, unit) |

All three have `id uuid PK`, `activity_type text`, `unit text`, `rate double precision NOT NULL DEFAULT 1.0` (was `DECIMAL(10,2)`, which rounded small rates such as 0.003 points/meter to 0), `created_at`, `updated_at`.
Club and challenge tables have an `updated_at` trigger and indexes on the scope column and `activity_type`. Overrides are replaced as a whole in one transaction (`replaceRates`).

## exercises

Public exercise library (read-only from the app, apart from `view_count`).

| Column                                                                     | Type        | Notes                                                       |
| -------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------- |
| id                                                                         | uuid, PK    |                                                             |
| name                                                                       | text        | NOT NULL                                                    |
| slug                                                                       | text        | NOT NULL, UNIQUE                                            |
| type                                                                       | text        | NOT NULL, CHECK in (`cardio`, `strength`, `flexibility`)    |
| category                                                                   | text        | NOT NULL                                                    |
| difficulty                                                                 | text        | NOT NULL, CHECK in (`beginner`, `intermediate`, `advanced`) |
| muscle_groups, equipment_required, instructions                            | text[]      | NOT NULL, default `{}`                                      |
| benefits, tips, common_mistakes, variations                                | text[]      | default `{}`                                                |
| description                                                                | text        |                                                             |
| image_url, video_url, animation_url, youtube_url                           | text        |                                                             |
| default_sets, default_reps, default_duration                               | integer     |                                                             |
| calories_per_minute                                                        | numeric     |                                                             |
| is_featured                                                                | boolean     | Default false                                               |
| is_published                                                               | boolean     | Default true                                                |
| view_count                                                                 | integer     | Default 0                                                   |
| created_at / updated_at                                                    | timestamptz |                                                             |

Trigger `exercises_updated_at_trigger` (BEFORE UPDATE) bumps `updated_at` **only when `view_count` is unchanged** — counting a view is not an edit.
Indexes on `slug`, `type`, `category`, `difficulty`, `is_featured`.

## Functions, triggers and views

| Object                                                                                      | Purpose                                             |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `update_club_activity_point_conversion_updated_at()`                                        | `updated_at` trigger on club and challenge rate tables |
| `update_exercises_updated_at()` + `exercises_updated_at_trigger`                            | `updated_at` on exercises (skips view-count-only updates) |

There are no views. The challenge leaderboard/stats views, `get_challenge_leaderboard()` and the progress, participant-count and cache-invalidation triggers were dropped in `20261205000200_drop_challenge_progress_state.sql`; `clubs.member_count`, `club_member_count_trigger` and the `update_club_member_count_trigger` / `increment_` / `decrement_` / `recalculate_club_member_count` functions were dropped in `20261205000400_drop_club_member_count.sql`.
Extensions: `uuid-ossp`, `pgcrypto`.
