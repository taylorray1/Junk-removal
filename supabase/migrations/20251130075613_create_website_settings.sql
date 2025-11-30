/*
  # Create Website Settings

  1. New Tables
    - `website_settings`
      - `id` (uuid, primary key)
      - `setting_key` (text, unique) - identifier for the setting
      - `setting_value` (jsonb) - flexible JSON storage for any setting
      - `updated_at` (timestamptz)
      - `updated_by` (uuid, references auth.users)
    
    - `monthly_specials`
      - `id` (uuid, primary key)
      - `title` (text)
      - `subtitle` (text)
      - `discount_text` (text) - e.g., "10% OFF"
      - `discount_subtext` (text) - e.g., "All Haul Offs"
      - `valid_dates` (text) - e.g., "Valid All Month Long - December 2024"
      - `description` (text)
      - `terms` (text)
      - `is_active` (boolean)
      - `start_date` (date)
      - `end_date` (date)
      - `background_color` (text) - hex color for gradient
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      - `created_by` (uuid, references auth.users)

  2. Security
    - Enable RLS on all tables
    - Public can read active monthly specials
    - Authenticated users can manage all settings
    
  3. Initial Data
    - Insert current December special as default
*/

-- Create website_settings table
CREATE TABLE IF NOT EXISTS website_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value jsonb NOT NULL,
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view website settings"
  ON website_settings FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage website settings"
  ON website_settings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create monthly_specials table
CREATE TABLE IF NOT EXISTS monthly_specials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  discount_text text NOT NULL,
  discount_subtext text,
  valid_dates text NOT NULL,
  description text,
  terms text,
  is_active boolean DEFAULT false,
  start_date date,
  end_date date,
  background_color text DEFAULT '#dc2626',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

ALTER TABLE monthly_specials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active monthly specials"
  ON monthly_specials FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can view all monthly specials"
  ON monthly_specials FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create monthly specials"
  ON monthly_specials FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update monthly specials"
  ON monthly_specials FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete monthly specials"
  ON monthly_specials FOR DELETE
  TO authenticated
  USING (true);

-- Create trigger for updated_at
CREATE TRIGGER update_monthly_specials_updated_at
  BEFORE UPDATE ON monthly_specials
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert default December special
INSERT INTO monthly_specials (
  title,
  subtitle,
  discount_text,
  discount_subtext,
  valid_dates,
  description,
  terms,
  is_active,
  start_date,
  end_date,
  background_color
) VALUES (
  'End of Year Clean Up!',
  'December Special',
  '10% OFF',
  'All Haul Offs',
  'Valid All Month Long - December 2024',
  'Start the new year fresh! Get rid of unwanted junk, old furniture, appliances, and clutter. Perfect for holiday cleanup, garage cleanouts, and year-end organization.',
  'Mention this special when booking • Cannot be combined with other offers',
  true,
  '2024-12-01',
  '2024-12-31',
  '#dc2626'
);

-- Create index
CREATE INDEX IF NOT EXISTS idx_monthly_specials_active ON monthly_specials(is_active);
CREATE INDEX IF NOT EXISTS idx_monthly_specials_dates ON monthly_specials(start_date, end_date);
