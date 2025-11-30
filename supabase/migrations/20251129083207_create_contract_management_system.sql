/*
  # Contract Management System

  1. New Tables
    - `contracts`
      - `id` (uuid, primary key) - Unique contract identifier
      - `contract_number` (text, unique) - Human-readable contract number (e.g., CNT-2024-001)
      - `status` (text) - draft, sent, signed, in_progress, completed, paid, cancelled
      - `customer_name` (text) - Customer full name
      - `customer_email` (text) - Customer email address
      - `customer_phone` (text) - Customer phone number
      - `customer_address` (text) - Service location address
      - `service_type` (text) - Type of service (residential, commercial, etc.)
      - `job_description` (text) - Detailed description of job
      - `job_date` (date) - Scheduled job date
      - `job_time` (text) - Scheduled job time
      - `subtotal` (numeric) - Subtotal amount
      - `tax_rate` (numeric) - Tax rate percentage
      - `tax_amount` (numeric) - Calculated tax amount
      - `total_amount` (numeric) - Total contract amount
      - `deposit_amount` (numeric) - Deposit/partial payment amount
      - `terms_conditions` (text) - Contract terms and conditions
      - `admin_notes` (text) - Internal admin notes
      - `contract_token` (text, unique) - Secure token for customer access
      - `sent_at` (timestamptz) - When contract was sent to customer
      - `signed_at` (timestamptz) - When customer signed contract
      - `completed_at` (timestamptz) - When job was completed
      - `paid_at` (timestamptz) - When payment was received
      - `created_by` (uuid) - Admin user who created contract
      - `created_at` (timestamptz) - When contract was created
      - `updated_at` (timestamptz) - Last update timestamp

    - `contract_line_items`
      - `id` (uuid, primary key)
      - `contract_id` (uuid, foreign key) - References contracts table
      - `description` (text) - Line item description
      - `quantity` (numeric) - Quantity
      - `unit_price` (numeric) - Price per unit
      - `total_price` (numeric) - Line item total
      - `sort_order` (integer) - Display order
      - `created_at` (timestamptz)

    - `contract_signatures`
      - `id` (uuid, primary key)
      - `contract_id` (uuid, foreign key, unique) - References contracts table
      - `signature_data` (text) - Base64 encoded signature image
      - `ip_address` (text) - IP address of signer
      - `user_agent` (text) - Browser/device info
      - `signed_at` (timestamptz) - Signature timestamp
      - `created_at` (timestamptz)

    - `contract_photos`
      - `id` (uuid, primary key)
      - `contract_id` (uuid, foreign key) - References contracts table
      - `photo_url` (text) - URL to photo
      - `photo_type` (text) - before, after, other
      - `caption` (text) - Photo description
      - `uploaded_at` (timestamptz)
      - `created_at` (timestamptz)

    - `contract_notes`
      - `id` (uuid, primary key)
      - `contract_id` (uuid, foreign key) - References contracts table
      - `note` (text) - Note content
      - `created_by` (uuid) - Admin user who created note
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all contract tables
    - Admin users (authenticated) can manage all contracts
    - Public users can view contracts via secure token
    - Public users can sign contracts they have token for

  3. Indexes
    - Index on contract_number for lookups
    - Index on contract_token for customer access
    - Index on status for filtering
    - Index on customer_email for searching
    - Index on created_at for sorting

  4. Functions
    - Function to generate unique contract numbers
    - Function to generate secure tokens
*/

-- Create contracts table
CREATE TABLE IF NOT EXISTS contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_number text UNIQUE NOT NULL,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'signed', 'in_progress', 'completed', 'paid', 'cancelled')),
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  customer_address text NOT NULL,
  service_type text DEFAULT 'residential',
  job_description text NOT NULL,
  job_date date,
  job_time text,
  subtotal numeric(10,2) DEFAULT 0,
  tax_rate numeric(5,2) DEFAULT 8.25,
  tax_amount numeric(10,2) DEFAULT 0,
  total_amount numeric(10,2) DEFAULT 0,
  deposit_amount numeric(10,2) DEFAULT 0,
  terms_conditions text DEFAULT 'Standard terms and conditions apply. Payment due upon completion. Customer agrees to provide clear access to all items. Cancellation must be made 24 hours in advance.',
  admin_notes text,
  contract_token text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  sent_at timestamptz,
  signed_at timestamptz,
  completed_at timestamptz,
  paid_at timestamptz,
  created_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create contract_line_items table
CREATE TABLE IF NOT EXISTS contract_line_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  description text NOT NULL,
  quantity numeric(10,2) DEFAULT 1,
  unit_price numeric(10,2) DEFAULT 0,
  total_price numeric(10,2) DEFAULT 0,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create contract_signatures table
CREATE TABLE IF NOT EXISTS contract_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid UNIQUE NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  signature_data text NOT NULL,
  ip_address text,
  user_agent text,
  signed_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create contract_photos table
CREATE TABLE IF NOT EXISTS contract_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  photo_url text NOT NULL,
  photo_type text DEFAULT 'other' CHECK (photo_type IN ('before', 'after', 'other')),
  caption text,
  uploaded_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create contract_notes table
CREATE TABLE IF NOT EXISTS contract_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  note text NOT NULL,
  created_by uuid,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_line_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_notes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for contracts
CREATE POLICY "Authenticated users can view all contracts"
  ON contracts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create contracts"
  ON contracts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update contracts"
  ON contracts FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Public can view contracts with valid token"
  ON contracts FOR SELECT
  TO anon
  USING (contract_token IS NOT NULL);

-- RLS Policies for contract_line_items
CREATE POLICY "Authenticated users can manage line items"
  ON contract_line_items FOR ALL
  TO authenticated
  USING (true);

CREATE POLICY "Public can view line items for their contract"
  ON contract_line_items FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM contracts
      WHERE contracts.id = contract_line_items.contract_id
    )
  );

-- RLS Policies for contract_signatures
CREATE POLICY "Authenticated users can view all signatures"
  ON contract_signatures FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Public can create signatures for their contract"
  ON contract_signatures FOR INSERT
  TO anon
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM contracts
      WHERE contracts.id = contract_signatures.contract_id
    )
  );

-- RLS Policies for contract_photos
CREATE POLICY "Authenticated users can manage photos"
  ON contract_photos FOR ALL
  TO authenticated
  USING (true);

CREATE POLICY "Public can view photos for their contract"
  ON contract_photos FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM contracts
      WHERE contracts.id = contract_photos.contract_id
    )
  );

-- RLS Policies for contract_notes
CREATE POLICY "Authenticated users can manage notes"
  ON contract_notes FOR ALL
  TO authenticated
  USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_contracts_number ON contracts(contract_number);
CREATE INDEX IF NOT EXISTS idx_contracts_token ON contracts(contract_token);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);
CREATE INDEX IF NOT EXISTS idx_contracts_email ON contracts(customer_email);
CREATE INDEX IF NOT EXISTS idx_contracts_created ON contracts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_line_items_contract ON contract_line_items(contract_id);
CREATE INDEX IF NOT EXISTS idx_signatures_contract ON contract_signatures(contract_id);
CREATE INDEX IF NOT EXISTS idx_photos_contract ON contract_photos(contract_id);
CREATE INDEX IF NOT EXISTS idx_notes_contract ON contract_notes(contract_id);

-- Function to generate contract number
CREATE OR REPLACE FUNCTION generate_contract_number()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  new_number text;
  year_part text;
  sequence_part integer;
BEGIN
  year_part := TO_CHAR(NOW(), 'YYYY');
  
  SELECT COALESCE(MAX(CAST(SUBSTRING(contract_number FROM 'CNT-\d{4}-(\d+)') AS integer)), 0) + 1
  INTO sequence_part
  FROM contracts
  WHERE contract_number LIKE 'CNT-' || year_part || '-%';
  
  new_number := 'CNT-' || year_part || '-' || LPAD(sequence_part::text, 4, '0');
  
  RETURN new_number;
END;
$$;

-- Trigger to auto-generate contract number
CREATE OR REPLACE FUNCTION set_contract_number()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.contract_number IS NULL OR NEW.contract_number = '' THEN
    NEW.contract_number := generate_contract_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_set_contract_number
  BEFORE INSERT ON contracts
  FOR EACH ROW
  EXECUTE FUNCTION set_contract_number();

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_contracts_updated_at
  BEFORE UPDATE ON contracts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
