-- Enable standard PostgreSQL UUID extensions for Neon
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Global activity point conversion table
CREATE TABLE IF NOT EXISTS activity_point_conversion (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  activity_type TEXT NOT NULL,
  unit TEXT NOT NULL,
  rate DECIMAL(10,2) NOT NULL DEFAULT 1.0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(activity_type, unit)
);
