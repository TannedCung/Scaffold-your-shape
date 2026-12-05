-- DECIMAL(10,2) rounded the default rates (e.g. 0.003 points per meter) to 0.00.
ALTER TABLE activity_point_conversion ALTER COLUMN rate TYPE double precision;
ALTER TABLE club_activity_point_conversion ALTER COLUMN rate TYPE double precision;
ALTER TABLE challenge_activity_point_conversion ALTER COLUMN rate TYPE double precision;
