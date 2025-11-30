/*
  # Create Contract Templates System

  1. New Tables
    - `contract_templates`
      - `id` (uuid, primary key)
      - `name` (text) - template name for selection
      - `content` (text) - the contract template content with placeholders
      - `is_default` (boolean) - mark one as default
      - `is_active` (boolean) - show/hide from selection
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      - `created_by` (uuid, references auth.users)

  2. Security
    - Enable RLS on contract_templates
    - Authenticated users can manage templates

  3. Initial Data
    - Insert a default contract template
    
  4. Placeholders supported:
    - {customer_name}
    - {customer_email}
    - {customer_phone}
    - {customer_address}
    - {service_address}
    - {service_description}
    - {total_amount}
    - {contract_number}
    - {date}
*/

CREATE TABLE IF NOT EXISTS contract_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  content text NOT NULL,
  is_default boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

ALTER TABLE contract_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view contract templates"
  ON contract_templates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create contract templates"
  ON contract_templates FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update contract templates"
  ON contract_templates FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete contract templates"
  ON contract_templates FOR DELETE
  TO authenticated
  USING (true);

-- Create trigger for updated_at
CREATE TRIGGER update_contract_templates_updated_at
  BEFORE UPDATE ON contract_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add template_id to contracts table if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'contracts' AND column_name = 'template_id'
  ) THEN
    ALTER TABLE contracts ADD COLUMN template_id uuid REFERENCES contract_templates(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Insert default contract template
INSERT INTO contract_templates (name, content, is_default, is_active) 
SELECT 
  'Standard Service Contract',
  'SERVICE CONTRACT

Contract Number: {contract_number}
Date: {date}

AGREEMENT made between:

SERVICE PROVIDER:
Texas Junk Genie LLC
Phone: (682) 393-7838
Email: contact@texasjunkgenie.com

CUSTOMER:
{customer_name}
{customer_address}
Phone: {customer_phone}
Email: {customer_email}

SERVICE LOCATION:
{service_address}

SCOPE OF WORK:
{service_description}

TERMS AND CONDITIONS:

1. SERVICE: The Service Provider agrees to perform junk removal services as described above at the service location.

2. PAYMENT: The total cost for services is $' || '{total_amount}' || '. Payment is due upon completion of services unless otherwise agreed in writing.

3. CANCELLATION: Customer may cancel this contract with 24 hours notice. Cancellations with less than 24 hours notice may be subject to a cancellation fee.

4. LIABILITY: The Service Provider carries appropriate insurance and will exercise reasonable care in providing services. The Service Provider is not liable for pre-existing damage to property.

5. DISPOSAL: All items removed will be disposed of in accordance with local, state, and federal regulations. The Service Provider will make every effort to donate or recycle items when possible.

6. WORK SCHEDULE: Services will be performed on the date and time agreed upon. The Service Provider will notify the Customer of any necessary schedule changes as soon as possible.

7. ACCEPTANCE: By signing below, both parties agree to the terms and conditions outlined in this contract.

SIGNATURES:

Customer Signature: ___________________________ Date: ___________

Service Provider: ___________________________ Date: ___________',
  true,
  true
WHERE NOT EXISTS (SELECT 1 FROM contract_templates WHERE name = 'Standard Service Contract');

CREATE INDEX IF NOT EXISTS idx_contract_templates_active ON contract_templates(is_active);
CREATE INDEX IF NOT EXISTS idx_contract_templates_default ON contract_templates(is_default);
