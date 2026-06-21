/*
  # Create profiles table

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key, references auth.users)
      - `name` (text)
      - `email` (text)
      - `age` (integer)
      - `gender` (text: 'male' | 'female' | 'other')
      - `height_cm` (integer)
      - `weight_kg` (numeric)
      - `country` (text, default '')
      - `diet` (text: 'veg' | 'non-veg' | 'vegan' | 'keto', default 'non-veg')
      - `fitness_goal` (text, default 'maintain')
      - `workout` (text, default 'none')
      - `activity_level` (text, default 'moderate')
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())

  2. Security
    - Enable RLS on `profiles` table
    - SELECT policy: users can read only their own profile
    - INSERT policy: users can insert only their own profile
    - UPDATE policy: users can update only their own profile
    - DELETE policy: users can delete only their own profile

  3. Notes
    - The `id` column uses the auth user's UUID as its primary key
    - Email is stored for convenience but is not editable by the user
    - All profile fields match the frontend UserProfile interface
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  age integer NOT NULL DEFAULT 0,
  gender text NOT NULL DEFAULT 'other',
  height_cm integer NOT NULL DEFAULT 0,
  weight_kg numeric NOT NULL DEFAULT 0,
  country text NOT NULL DEFAULT '',
  diet text NOT NULL DEFAULT 'non-veg',
  fitness_goal text NOT NULL DEFAULT 'maintain',
  workout text NOT NULL DEFAULT 'none',
  activity_level text NOT NULL DEFAULT 'moderate',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can delete own profile"
  ON profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = id);

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
