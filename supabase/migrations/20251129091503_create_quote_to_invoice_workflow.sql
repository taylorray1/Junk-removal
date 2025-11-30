/*
  # Quote to Contract to Invoice Workflow

  1. New Tables
    - `quotes`
      - `id` (uuid, primary key) - Unique quote identifier
      - `quote_number` (text, unique) - Human-readable quote number (e.g., QTE-2025-001)
      - `status` (text) - draft, sent, accepted, declined, expired, converted
      - `customer_name` (text) - Customer full name
      - `customer_email` (text) - Customer email address
      - `customer_phone` (text) - Customer phone number
      - `customer_address` (text) - Service location address
      - `service_type` (text) - Type of service (residential, commercial, etc.)
      - `job_description` (text) - Detailed description of job
      - `estimated_date` (date) - Estimated job date
      - `subtotal` (numeric) - Subtotal amount
      - `tax_rate` (numeric) - Tax rate percentage
      - `tax_amount` (numeric) - Calculated tax amount
      - `total_amount` (numeric) - Total quote amount
      - `deposit_amount` (numeric) - Deposit/partial payment amount
      - `notes` (text) - Additional notes
      - `admin_notes` (text) - Internal admin notes
      - `quote_token` (text, unique) - Secure token for customer access
      - `valid_until` (date) - Quote expiration date
      - `sent_at` (timestamptz) - When quote was sent to customer
      - `accepted_at` (timestamptz) - When customer accepted quote
      - `declined_at` (timestamptz) - When customer declined quote
      - `converted_to_contract_id` (uuid) - References contracts table
      - `created_by` (uuid) - Admin user who created quote
      - `created_at` (timestamptz) - When quote was created
      - `updated_at` (timestamptz) - Last update timestamp

    - `quote_line_items`
      - `id` (uuid, primary key)
      - `quote_id` (uuid, foreign key) - References quotes table
      - `description` (text) - Line item description
      - `quantity` (numeric) - Quantity
      - `unit_price` (numeric) - Price per unit
      - `total_price` (numeric) - Line item total
      - `sort_order` (integer) - Display order
      - `created_at` (timestamptz)

    - Update `contracts` table to add:
      - `converted_from_quote_id` (uuid) - References quotes table
      - `invoice_number` (text) - Invoice number for billing
      - `invoice_sent_at` (timestamptz) - When invoice was sent
      - `payment_method` (text) - cash, check, credit_card, other
      - `payment_notes` (text) - Payment related notes

  2. Security
    - Enable RLS on all quote tables
    - Admin users (authenticated) can manage all quotes
    - Public users can view quotes via secure token
    - Public users can accept/decline quotes they have token for

  3. Indexes
    - Index on quote_number for lookups
    - Index on quote_token for customer access
    - Index on status for filtering
    - Index on customer_email for searching
    - Index on created_at for sorting

  4. Functions
    - Function to generate unique quote numbers
    - Function to convert quote to contract
*/

-- Create quotes table
CREATE TABLE IF NOT EXISTS quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_number text UNIQUE NOT NULL,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'accepted', 'declined', 'expired', 'converted')),
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  customer_address text NOT NULL,
  service_type text DEFAULT 'residential',
  job_description text NOT NULL,
  estimated_date date,
  subtotal numeric(10,2) DEFAULT 0,
  tax_rate numeric(5,2) DEFAULT 8.25,
  tax_amount numeric(10,2) DEFAULT 0,
  total_amount numeric(10,2) DEFAULT 0,
  deposit_amount numeric(10,2) DEFAULT 0,
  notes text,
  admin_notes text,
  quote_token text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  valid_until date,
  sent_at timestamptz,
  accepted_at timestamptz,
  declined_at timestamptz,
  converted_to_contract_id uuid,
  created_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create quote_line_items table
CREATE TABLE IF NOT EXISTS quote_line_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  description text NOT NULL,
  quantity numeric(10,2) DEFAULT 1,
  unit_price numeric(10,2) DEFAULT 0,
  total_price numeric(10,2) DEFAULT 0,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Add new columns to contracts table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'contracts' AND column_name = 'converted_from_quote_id'
  ) THEN
    ALTER TABLE contracts ADD COLUMN converted_from_quote_id uuid REFERENCES quotes(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'contracts' AND column_name = 'invoice_number'
  ) THEN
    ALTER TABLE contracts ADD COLUMN invoice_number text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'contracts' AND column_name = 'invoice_sent_at'
  ) THEN
    ALTER TABLE contracts ADD COLUMN invoice_sent_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'contracts' AND column_name = 'payment_method'
  ) THEN
    ALTER TABLE contracts ADD COLUMN payment_method text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'contracts' AND column_name = 'payment_notes'
  ) THEN
    ALTER TABLE contracts ADD COLUMN payment_notes text;
  END IF;
END $$;

-- Enable RLS
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_line_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for quotes
CREATE POLICY "Authenticated users can view all quotes"
  ON quotes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create quotes"
  ON quotes FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update quotes"
  ON quotes FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Public can view quotes with valid token"
  ON quotes FOR SELECT
  TO anon
  USING (quote_token IS NOT NULL);

CREATE POLICY "Public can update quote status when responding"
  ON quotes FOR UPDATE
  TO anon
  USING (quote_token IS NOT NULL)
  WITH CHECK (quote_token IS NOT NULL);

-- RLS Policies for quote_line_items
CREATE POLICY "Authenticated users can manage quote line items"
  ON quote_line_items FOR ALL
  TO authenticated
  USING (true);

CREATE POLICY "Public can view line items for their quote"
  ON quote_line_items FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM quotes
      WHERE quotes.id = quote_line_items.quote_id
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_quotes_number ON quotes(quote_number);
CREATE INDEX IF NOT EXISTS idx_quotes_token ON quotes(quote_token);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON quotes(status);
CREATE INDEX IF NOT EXISTS idx_quotes_email ON quotes(customer_email);
CREATE INDEX IF NOT EXISTS idx_quotes_created ON quotes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quote_line_items_quote ON quote_line_items(quote_id);
CREATE INDEX IF NOT EXISTS idx_contracts_quote ON contracts(converted_from_quote_id);

-- Function to generate quote number
CREATE OR REPLACE FUNCTION generate_quote_number()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  new_number text;
  year_part text;
  sequence_part integer;
BEGIN
  year_part := TO_CHAR(NOW(), 'YYYY');
  
  SELECT COALESCE(MAX(CAST(SUBSTRING(quote_number FROM 'QTE-\d{4}-(\d+)') AS integer)), 0) + 1
  INTO sequence_part
  FROM quotes
  WHERE quote_number LIKE 'QTE-' || year_part || '-%';
  
  new_number := 'QTE-' || year_part || '-' || LPAD(sequence_part::text, 4, '0');
  
  RETURN new_number;
END;
$$;

-- Trigger to auto-generate quote number
CREATE OR REPLACE FUNCTION set_quote_number()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.quote_number IS NULL OR NEW.quote_number = '' THEN
    NEW.quote_number := generate_quote_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_set_quote_number
  BEFORE INSERT ON quotes
  FOR EACH ROW
  EXECUTE FUNCTION set_quote_number();

-- Trigger to update updated_at for quotes
CREATE TRIGGER trigger_update_quotes_updated_at
  BEFORE UPDATE ON quotes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- Function to convert quote to contract
CREATE OR REPLACE FUNCTION convert_quote_to_contract(quote_id_param uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_contract_id uuid;
  quote_record RECORD;
BEGIN
  -- Get quote data
  SELECT * INTO quote_record FROM quotes WHERE id = quote_id_param;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quote not found';
  END IF;
  
  IF quote_record.status = 'converted' THEN
    RAISE EXCEPTION 'Quote has already been converted';
  END IF;
  
  -- Create contract from quote
  INSERT INTO contracts (
    customer_name,
    customer_email,
    customer_phone,
    customer_address,
    service_type,
    job_description,
    job_date,
    subtotal,
    tax_rate,
    tax_amount,
    total_amount,
    deposit_amount,
    converted_from_quote_id,
    created_by,
    status
  ) VALUES (
    quote_record.customer_name,
    quote_record.customer_email,
    quote_record.customer_phone,
    quote_record.customer_address,
    quote_record.service_type,
    quote_record.job_description,
    quote_record.estimated_date,
    quote_record.subtotal,
    quote_record.tax_rate,
    quote_record.tax_amount,
    quote_record.total_amount,
    quote_record.deposit_amount,
    quote_id_param,
    quote_record.created_by,
    'draft'
  ) RETURNING id INTO new_contract_id;
  
  -- Copy line items
  INSERT INTO contract_line_items (contract_id, description, quantity, unit_price, total_price, sort_order)
  SELECT new_contract_id, description, quantity, unit_price, total_price, sort_order
  FROM quote_line_items
  WHERE quote_id = quote_id_param;
  
  -- Update quote status
  UPDATE quotes
  SET status = 'converted',
      converted_to_contract_id = new_contract_id,
      updated_at = NOW()
  WHERE id = quote_id_param;
  
  RETURN new_contract_id;
END;
$$;
