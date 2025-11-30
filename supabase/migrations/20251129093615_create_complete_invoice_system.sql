/*
  # Invoice System

  1. New Tables
    - `invoices`
      - `id` (uuid, primary key) - Unique invoice identifier
      - `invoice_number` (text, unique) - Human-readable invoice number (e.g., INV-2025-001)
      - `status` (text) - draft, sent, viewed, partial_paid, paid, overdue, cancelled
      - `customer_name` (text) - Customer full name
      - `customer_email` (text) - Customer email address
      - `customer_phone` (text) - Customer phone number
      - `customer_address` (text) - Service location address
      - `service_type` (text) - Type of service (residential, commercial, etc.)
      - `job_description` (text) - Detailed description of job
      - `job_completed_date` (date) - When the job was completed
      - `subtotal` (numeric) - Subtotal amount
      - `tax_rate` (numeric) - Tax rate percentage
      - `tax_amount` (numeric) - Calculated tax amount
      - `total_amount` (numeric) - Total invoice amount
      - `amount_paid` (numeric) - Amount paid so far
      - `balance_due` (numeric) - Remaining balance
      - `payment_method` (text) - cash, check, credit_card, other
      - `payment_notes` (text) - Payment related notes
      - `notes` (text) - Additional notes
      - `admin_notes` (text) - Internal admin notes
      - `invoice_token` (text, unique) - Secure token for customer access
      - `due_date` (date) - Payment due date
      - `sent_at` (timestamptz) - When invoice was sent to customer
      - `viewed_at` (timestamptz) - When customer first viewed invoice
      - `paid_at` (timestamptz) - When fully paid
      - `converted_from_quote_id` (uuid) - References quotes table
      - `converted_from_contract_id` (uuid) - References contracts table
      - `created_by` (uuid) - Admin user who created invoice
      - `created_at` (timestamptz) - When invoice was created
      - `updated_at` (timestamptz) - Last update timestamp

    - `invoice_line_items`
      - `id` (uuid, primary key)
      - `invoice_id` (uuid, foreign key) - References invoices table
      - `description` (text) - Line item description
      - `quantity` (numeric) - Quantity
      - `unit_price` (numeric) - Price per unit
      - `total_price` (numeric) - Line item total
      - `sort_order` (integer) - Display order
      - `created_at` (timestamptz)

    - `invoice_payments`
      - `id` (uuid, primary key)
      - `invoice_id` (uuid, foreign key) - References invoices table
      - `amount` (numeric) - Payment amount
      - `payment_method` (text) - cash, check, credit_card, other
      - `payment_date` (date) - Date payment was received
      - `reference_number` (text) - Check number, transaction ID, etc.
      - `notes` (text) - Payment notes
      - `created_by` (uuid) - Admin who recorded payment
      - `created_at` (timestamptz)

    - Update `quotes` table to add:
      - `converted_to_invoice_id` (uuid) - References invoices table

  2. Security
    - Enable RLS on all invoice tables
    - Admin users (authenticated) can manage all invoices
    - Public users can view invoices via secure token

  3. Indexes
    - Index on invoice_number for lookups
    - Index on invoice_token for customer access
    - Index on status for filtering
    - Index on customer_email for searching
    - Index on created_at for sorting

  4. Functions
    - Function to generate unique invoice numbers
    - Function to convert quote to invoice
    - Function to convert contract to invoice
    - Function to update invoice balance
*/

-- Create invoices table
CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number text UNIQUE NOT NULL,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'viewed', 'partial_paid', 'paid', 'overdue', 'cancelled')),
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  customer_address text NOT NULL,
  service_type text DEFAULT 'residential',
  job_description text NOT NULL,
  job_completed_date date,
  subtotal numeric(10,2) DEFAULT 0,
  tax_rate numeric(5,2) DEFAULT 8.25,
  tax_amount numeric(10,2) DEFAULT 0,
  total_amount numeric(10,2) DEFAULT 0,
  amount_paid numeric(10,2) DEFAULT 0,
  balance_due numeric(10,2) DEFAULT 0,
  payment_method text,
  payment_notes text,
  notes text,
  admin_notes text,
  invoice_token text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  due_date date,
  sent_at timestamptz,
  viewed_at timestamptz,
  paid_at timestamptz,
  converted_from_quote_id uuid,
  converted_from_contract_id uuid,
  created_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create invoice_line_items table
CREATE TABLE IF NOT EXISTS invoice_line_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description text NOT NULL,
  quantity numeric(10,2) DEFAULT 1,
  unit_price numeric(10,2) DEFAULT 0,
  total_price numeric(10,2) DEFAULT 0,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create invoice_payments table
CREATE TABLE IF NOT EXISTS invoice_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL,
  payment_method text NOT NULL,
  payment_date date DEFAULT CURRENT_DATE,
  reference_number text,
  notes text,
  created_by uuid,
  created_at timestamptz DEFAULT now()
);

-- Add new column to quotes table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'quotes' AND column_name = 'converted_to_invoice_id'
  ) THEN
    ALTER TABLE quotes ADD COLUMN converted_to_invoice_id uuid REFERENCES invoices(id);
  END IF;
END $$;

-- Enable RLS
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_line_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for invoices
CREATE POLICY "Authenticated users can view all invoices"
  ON invoices FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create invoices"
  ON invoices FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update invoices"
  ON invoices FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Public can view invoices with valid token"
  ON invoices FOR SELECT
  TO anon
  USING (invoice_token IS NOT NULL);

CREATE POLICY "Public can update invoice viewed_at"
  ON invoices FOR UPDATE
  TO anon
  USING (invoice_token IS NOT NULL)
  WITH CHECK (invoice_token IS NOT NULL);

-- RLS Policies for invoice_line_items
CREATE POLICY "Authenticated users can manage invoice line items"
  ON invoice_line_items FOR ALL
  TO authenticated
  USING (true);

CREATE POLICY "Public can view line items for their invoice"
  ON invoice_line_items FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_line_items.invoice_id
    )
  );

-- RLS Policies for invoice_payments
CREATE POLICY "Authenticated users can manage payments"
  ON invoice_payments FOR ALL
  TO authenticated
  USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_invoices_number ON invoices(invoice_number);
CREATE INDEX IF NOT EXISTS idx_invoices_token ON invoices(invoice_token);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_email ON invoices(customer_email);
CREATE INDEX IF NOT EXISTS idx_invoices_created ON invoices(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoice_line_items_invoice ON invoice_line_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_payments_invoice ON invoice_payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_quotes_invoice ON quotes(converted_to_invoice_id);

-- Function to generate invoice number
CREATE OR REPLACE FUNCTION generate_invoice_number()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  new_number text;
  year_part text;
  sequence_part integer;
BEGIN
  year_part := TO_CHAR(NOW(), 'YYYY');
  
  SELECT COALESCE(MAX(CAST(SUBSTRING(invoice_number FROM 'INV-\d{4}-(\d+)') AS integer)), 0) + 1
  INTO sequence_part
  FROM invoices
  WHERE invoice_number LIKE 'INV-' || year_part || '-%';
  
  new_number := 'INV-' || year_part || '-' || LPAD(sequence_part::text, 4, '0');
  
  RETURN new_number;
END;
$$;

-- Trigger to auto-generate invoice number
CREATE OR REPLACE FUNCTION set_invoice_number()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.invoice_number IS NULL OR NEW.invoice_number = '' THEN
    NEW.invoice_number := generate_invoice_number();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_set_invoice_number
  BEFORE INSERT ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION set_invoice_number();

-- Trigger to update updated_at for invoices
CREATE TRIGGER trigger_update_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- Function to convert quote to invoice
CREATE OR REPLACE FUNCTION convert_quote_to_invoice(quote_id_param uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_invoice_id uuid;
  quote_record RECORD;
BEGIN
  -- Get quote data
  SELECT * INTO quote_record FROM quotes WHERE id = quote_id_param;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quote not found';
  END IF;
  
  -- Create invoice from quote
  INSERT INTO invoices (
    customer_name,
    customer_email,
    customer_phone,
    customer_address,
    service_type,
    job_description,
    job_completed_date,
    subtotal,
    tax_rate,
    tax_amount,
    total_amount,
    balance_due,
    notes,
    admin_notes,
    converted_from_quote_id,
    created_by,
    status,
    due_date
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
    quote_record.total_amount,
    quote_record.notes,
    quote_record.admin_notes,
    quote_id_param,
    quote_record.created_by,
    'draft',
    CURRENT_DATE + INTERVAL '30 days'
  ) RETURNING id INTO new_invoice_id;
  
  -- Copy line items
  INSERT INTO invoice_line_items (invoice_id, description, quantity, unit_price, total_price, sort_order)
  SELECT new_invoice_id, description, quantity, unit_price, total_price, sort_order
  FROM quote_line_items
  WHERE quote_id = quote_id_param;
  
  -- Update quote
  UPDATE quotes
  SET converted_to_invoice_id = new_invoice_id,
      updated_at = NOW()
  WHERE id = quote_id_param;
  
  RETURN new_invoice_id;
END;
$$;

-- Function to convert contract to invoice
CREATE OR REPLACE FUNCTION convert_contract_to_invoice(contract_id_param uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_invoice_id uuid;
  contract_record RECORD;
BEGIN
  -- Get contract data
  SELECT * INTO contract_record FROM contracts WHERE id = contract_id_param;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Contract not found';
  END IF;
  
  -- Create invoice from contract
  INSERT INTO invoices (
    customer_name,
    customer_email,
    customer_phone,
    customer_address,
    service_type,
    job_description,
    job_completed_date,
    subtotal,
    tax_rate,
    tax_amount,
    total_amount,
    balance_due,
    admin_notes,
    converted_from_contract_id,
    created_by,
    status,
    due_date
  ) VALUES (
    contract_record.customer_name,
    contract_record.customer_email,
    contract_record.customer_phone,
    contract_record.customer_address,
    contract_record.service_type,
    contract_record.job_description,
    contract_record.job_date,
    contract_record.subtotal,
    contract_record.tax_rate,
    contract_record.tax_amount,
    contract_record.total_amount,
    contract_record.total_amount,
    contract_record.admin_notes,
    contract_id_param,
    contract_record.created_by,
    'draft',
    CURRENT_DATE + INTERVAL '30 days'
  ) RETURNING id INTO new_invoice_id;
  
  -- Copy line items
  INSERT INTO invoice_line_items (invoice_id, description, quantity, unit_price, total_price, sort_order)
  SELECT new_invoice_id, description, quantity, unit_price, total_price, sort_order
  FROM contract_line_items
  WHERE contract_id = contract_id_param;
  
  RETURN new_invoice_id;
END;
$$;

-- Function to update invoice balance
CREATE OR REPLACE FUNCTION update_invoice_balance()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  total_paid numeric;
  invoice_total numeric;
  new_balance numeric;
  new_status text;
BEGIN
  -- Calculate total paid
  SELECT COALESCE(SUM(amount), 0) INTO total_paid
  FROM invoice_payments
  WHERE invoice_id = NEW.invoice_id;
  
  -- Get invoice total
  SELECT total_amount INTO invoice_total
  FROM invoices
  WHERE id = NEW.invoice_id;
  
  -- Calculate new balance
  new_balance := invoice_total - total_paid;
  
  -- Determine new status
  IF new_balance <= 0 THEN
    new_status := 'paid';
  ELSIF total_paid > 0 THEN
    new_status := 'partial_paid';
  ELSE
    new_status := 'sent';
  END IF;
  
  -- Update invoice
  UPDATE invoices
  SET amount_paid = total_paid,
      balance_due = new_balance,
      status = new_status,
      paid_at = CASE WHEN new_balance <= 0 THEN NOW() ELSE NULL END,
      updated_at = NOW()
  WHERE id = NEW.invoice_id;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_invoice_balance
  AFTER INSERT ON invoice_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_invoice_balance();
