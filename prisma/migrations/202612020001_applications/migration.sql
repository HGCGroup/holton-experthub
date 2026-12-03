CREATE TABLE IF NOT EXISTS consultant_applications (
  id uuid PRIMARY KEY,
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  phone text NOT NULL,
  country text NOT NULL,
  years_experience integer NOT NULL CHECK (years_experience BETWEEN 6 AND 80),
  practice_areas text[] NOT NULL CHECK (cardinality(practice_areas) > 0),
  languages text NOT NULL,
  profile text NOT NULL,
  cv_url text NOT NULL,
  consented_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE consultant_applications ENABLE ROW LEVEL SECURITY;
