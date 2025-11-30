/*
  # Create Job Scheduling System

  1. New Tables
    - `team_members`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text)
      - `email` (text)
      - `phone` (text)
      - `role` (text) - driver, helper, manager, etc.
      - `color` (text) - for calendar display
      - `is_active` (boolean)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `jobs`
      - `id` (uuid, primary key)
      - `job_number` (text, unique)
      - `customer_id` (uuid, references customers)
      - `customer_name` (text)
      - `customer_email` (text)
      - `customer_phone` (text)
      - `service_address` (text)
      - `service_city` (text)
      - `service_state` (text)
      - `service_zip` (text)
      - `title` (text)
      - `description` (text)
      - `status` (text) - unscheduled, scheduled, in_progress, completed, cancelled
      - `priority` (text) - low, normal, high, urgent
      - `scheduled_start` (timestamptz)
      - `scheduled_end` (timestamptz)
      - `actual_start` (timestamptz)
      - `actual_end` (timestamptz)
      - `duration_minutes` (integer)
      - `assigned_team_members` (uuid[])
      - `notes` (text)
      - `internal_notes` (text)
      - `quote_id` (uuid, references quotes)
      - `contract_id` (uuid, references contracts)
      - `invoice_id` (uuid, references invoices)
      - `is_recurring` (boolean)
      - `recurrence_pattern` (text) - daily, weekly, biweekly, monthly, etc.
      - `recurrence_end_date` (date)
      - `parent_job_id` (uuid, references jobs)
      - `created_by` (uuid, references auth.users)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `job_photos`
      - `id` (uuid, primary key)
      - `job_id` (uuid, references jobs)
      - `photo_url` (text)
      - `photo_type` (text) - before, after, progress
      - `caption` (text)
      - `uploaded_by` (uuid, references auth.users)
      - `created_at` (timestamptz)
    
    - `job_checklist_items`
      - `id` (uuid, primary key)
      - `job_id` (uuid, references jobs)
      - `item_text` (text)
      - `is_completed` (boolean)
      - `completed_at` (timestamptz)
      - `completed_by` (uuid, references auth.users)
      - `sort_order` (integer)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Authenticated users can manage all job-related data
    - Job numbers auto-increment with a sequence
*/

-- Create team_members table
CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text,
  phone text,
  role text DEFAULT 'driver',
  color text DEFAULT '#3b82f6',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view team members"
  ON team_members FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create team members"
  ON team_members FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update team members"
  ON team_members FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete team members"
  ON team_members FOR DELETE
  TO authenticated
  USING (true);

-- Create jobs table
CREATE SEQUENCE IF NOT EXISTS job_number_seq START 1000;

CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_number text UNIQUE DEFAULT 'JOB-' || nextval('job_number_seq'),
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_email text,
  customer_phone text,
  service_address text NOT NULL,
  service_city text,
  service_state text,
  service_zip text,
  title text NOT NULL,
  description text,
  status text DEFAULT 'unscheduled',
  priority text DEFAULT 'normal',
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  actual_start timestamptz,
  actual_end timestamptz,
  duration_minutes integer DEFAULT 60,
  assigned_team_members uuid[],
  notes text,
  internal_notes text,
  quote_id uuid REFERENCES quotes(id) ON DELETE SET NULL,
  contract_id uuid REFERENCES contracts(id) ON DELETE SET NULL,
  invoice_id uuid REFERENCES invoices(id) ON DELETE SET NULL,
  is_recurring boolean DEFAULT false,
  recurrence_pattern text,
  recurrence_end_date date,
  parent_job_id uuid REFERENCES jobs(id) ON DELETE SET NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all jobs"
  ON jobs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create jobs"
  ON jobs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update jobs"
  ON jobs FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete jobs"
  ON jobs FOR DELETE
  TO authenticated
  USING (true);

-- Create job_photos table
CREATE TABLE IF NOT EXISTS job_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid REFERENCES jobs(id) ON DELETE CASCADE NOT NULL,
  photo_url text NOT NULL,
  photo_type text DEFAULT 'progress',
  caption text,
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE job_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view job photos"
  ON job_photos FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create job photos"
  ON job_photos FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete job photos"
  ON job_photos FOR DELETE
  TO authenticated
  USING (true);

-- Create job_checklist_items table
CREATE TABLE IF NOT EXISTS job_checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid REFERENCES jobs(id) ON DELETE CASCADE NOT NULL,
  item_text text NOT NULL,
  is_completed boolean DEFAULT false,
  completed_at timestamptz,
  completed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE job_checklist_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view job checklist items"
  ON job_checklist_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create job checklist items"
  ON job_checklist_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update job checklist items"
  ON job_checklist_items FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete job checklist items"
  ON job_checklist_items FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_scheduled_start ON jobs(scheduled_start);
CREATE INDEX IF NOT EXISTS idx_jobs_customer_id ON jobs(customer_id);
CREATE INDEX IF NOT EXISTS idx_jobs_assigned_team_members ON jobs USING gin(assigned_team_members);
CREATE INDEX IF NOT EXISTS idx_job_photos_job_id ON job_photos(job_id);
CREATE INDEX IF NOT EXISTS idx_job_checklist_items_job_id ON job_checklist_items(job_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_team_members_updated_at
  BEFORE UPDATE ON team_members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at
  BEFORE UPDATE ON jobs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
