-- Strava imports used to copy the Strava description into both `notes` and `description`.
-- Imports now write only `description`; `notes` belongs to the user. Clear the copies that were
-- never edited so the detail page doesn't show the same text twice.
UPDATE activities
SET notes = NULL
WHERE strava_id IS NOT NULL
  AND notes = description;
