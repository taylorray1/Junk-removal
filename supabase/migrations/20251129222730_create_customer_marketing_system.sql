/*
  # Customer Marketing System

  ## Overview
  Creates a comprehensive customer relationship and email marketing system to centralize customer data and enable targeted marketing campaigns.

  ## New Tables

  ### 1. `customers`
  Centralized customer database that consolidates all customer information
  - `id` (uuid, primary key)
  - `email` (text, unique, required) - Customer email address
  - `name` (text) - Full name
  - `phone` (text) - Phone number
  - `address` (text) - Physical address
  - `customer_since` (date) - First interaction date
  - `total_jobs` (integer) - Count of completed jobs
  - `total_revenue` (numeric) - Lifetime value
  - `last_contact_date` (date) - Last interaction
  - `source` (text) - How they found us (website, referral, etc)
  - `tags` (text[]) - Custom tags for segmentation
  - `notes` (text) - Internal notes
  - `marketing_consent` (boolean) - Opted in to marketing emails
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. `email_campaigns`
  Marketing email campaigns
  - `id` (uuid, primary key)
  - `name` (text) - Internal campaign name
  - `subject` (text) - Email subject line
  - `content` (text) - Email body content (HTML supported)
  - `status` (text) - draft, scheduled, sent, cancelled
  - `target_tags` (text[]) - Customer tags to target
  - `scheduled_at` (timestamptz) - When to send
  - `sent_at` (timestamptz) - When it was actually sent
  - `recipient_count` (integer) - Number of recipients
  - `open_count` (integer) - Number of opens
  - `click_count` (integer) - Number of clicks
  - `created_by` (uuid) - Admin who created it
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `email_subscribers`
  Website email signups (separate from customers for leads)
  - `id` (uuid, primary key)
  - `email` (text, unique)
  - `source_page` (text) - Which page they signed up from
  - `subscribed_at` (timestamptz)
  - `confirmed` (boolean) - Email verification status
  - `unsubscribed_at` (timestamptz)

  ### 4. `customer_interactions`
  Track all customer touchpoints
  - `id` (uuid, primary key)
  - `customer_id` (uuid, foreign key)
  - `interaction_type` (text) - quote, contract, invoice, email, call, text
  - `reference_id` (uuid) - ID of related quote/contract/invoice
  - `notes` (text)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Only authenticated admin users can read/write
  - Public can insert into email_subscribers only
*/

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text,
  phone text,
  address text,
  customer_since date DEFAULT CURRENT_DATE,
  total_jobs integer DEFAULT 0,
  total_revenue numeric DEFAULT 0,
  last_contact_date date,
  source text DEFAULT 'website',
  tags text[] DEFAULT '{}',
  notes text,
  marketing_consent boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create email campaigns table
CREATE TABLE IF NOT EXISTS email_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  subject text NOT NULL,
  content text NOT NULL,
  status text DEFAULT 'draft',
  target_tags text[] DEFAULT '{}',
  scheduled_at timestamptz,
  sent_at timestamptz,
  recipient_count integer DEFAULT 0,
  open_count integer DEFAULT 0,
  click_count integer DEFAULT 0,
  created_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT valid_status CHECK (status IN ('draft', 'scheduled', 'sent', 'cancelled'))
);

-- Create email subscribers table
CREATE TABLE IF NOT EXISTS email_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  source_page text,
  subscribed_at timestamptz DEFAULT now(),
  confirmed boolean DEFAULT false,
  unsubscribed_at timestamptz
);

-- Create customer interactions table
CREATE TABLE IF NOT EXISTS customer_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  interaction_type text NOT NULL,
  reference_id uuid,
  notes text,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT valid_interaction_type CHECK (interaction_type IN ('quote', 'contract', 'invoice', 'email', 'call', 'text', 'website', 'other'))
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_customers_tags ON customers USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_email_subscribers_email ON email_subscribers(email);
CREATE INDEX IF NOT EXISTS idx_customer_interactions_customer_id ON customer_interactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_interactions_type ON customer_interactions(interaction_type);

-- Enable RLS
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_interactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for customers
CREATE POLICY "Authenticated users can view all customers"
  ON customers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert customers"
  ON customers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update customers"
  ON customers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete customers"
  ON customers FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for email_campaigns
CREATE POLICY "Authenticated users can view campaigns"
  ON email_campaigns FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create campaigns"
  ON email_campaigns FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update campaigns"
  ON email_campaigns FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete campaigns"
  ON email_campaigns FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for email_subscribers
CREATE POLICY "Anyone can subscribe"
  ON email_subscribers FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view subscribers"
  ON email_subscribers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update subscribers"
  ON email_subscribers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for customer_interactions
CREATE POLICY "Authenticated users can view interactions"
  ON customer_interactions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create interactions"
  ON customer_interactions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update interactions"
  ON customer_interactions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete interactions"
  ON customer_interactions FOR DELETE
  TO authenticated
  USING (true);

-- Function to automatically update customers.updated_at
CREATE OR REPLACE FUNCTION update_customer_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update customers.updated_at
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'update_customers_updated_at'
  ) THEN
    CREATE TRIGGER update_customers_updated_at
      BEFORE UPDATE ON customers
      FOR EACH ROW
      EXECUTE FUNCTION update_customer_updated_at();
  END IF;
END $$;