/*
  # Fix Function Security - Search Path Issues

  1. Security Fixes
    - Add immutable search_path to all functions to prevent search path injection attacks
    - Explicitly qualify all object references with schema names
    - This prevents malicious users from creating objects that could hijack function behavior

  2. Functions Updated
    - generate_quote_number
    - set_quote_number
    - convert_quote_to_contract
    - generate_invoice_number
    - set_invoice_number
    - convert_quote_to_invoice
    - convert_contract_to_invoice
    - update_invoice_balance

  3. Security Best Practice
    - Functions now use `SET search_path = ''` to ensure only fully qualified names are used
    - All table references explicitly include schema (public.table_name)
    - Prevents search path attacks where malicious schemas could be injected
*/

-- Fix generate_quote_number function
CREATE OR REPLACE FUNCTION public.generate_quote_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  new_number text;
  year_part text;
  sequence_part integer;
BEGIN
  year_part := TO_CHAR(NOW(), 'YYYY');
  
  SELECT COALESCE(MAX(CAST(SUBSTRING(quote_number FROM 'QTE-\d{4}-(\d+)') AS integer)), 0) + 1
  INTO sequence_part
  FROM public.quotes
  WHERE quote_number LIKE 'QTE-' || year_part || '-%';
  
  new_number := 'QTE-' || year_part || '-' || LPAD(sequence_part::text, 4, '0');
  
  RETURN new_number;
END;
$$;

-- Fix set_quote_number function
CREATE OR REPLACE FUNCTION public.set_quote_number()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.quote_number IS NULL OR NEW.quote_number = '' THEN
    NEW.quote_number := public.generate_quote_number();
  END IF;
  RETURN NEW;
END;
$$;

-- Fix convert_quote_to_contract function
CREATE OR REPLACE FUNCTION public.convert_quote_to_contract(quote_id_param uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  new_contract_id uuid;
  quote_record RECORD;
BEGIN
  SELECT * INTO quote_record FROM public.quotes WHERE id = quote_id_param;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quote not found';
  END IF;
  
  INSERT INTO public.contracts (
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
    deposit_paid,
    balance_due,
    admin_notes,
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
    false,
    quote_record.total_amount,
    quote_record.admin_notes,
    quote_id_param,
    quote_record.created_by,
    'draft'
  ) RETURNING id INTO new_contract_id;
  
  INSERT INTO public.contract_line_items (contract_id, description, quantity, unit_price, total_price, sort_order)
  SELECT new_contract_id, description, quantity, unit_price, total_price, sort_order
  FROM public.quote_line_items
  WHERE quote_id = quote_id_param;
  
  UPDATE public.quotes
  SET converted_to_contract_id = new_contract_id,
      updated_at = NOW()
  WHERE id = quote_id_param;
  
  RETURN new_contract_id;
END;
$$;

-- Fix generate_invoice_number function
CREATE OR REPLACE FUNCTION public.generate_invoice_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  new_number text;
  year_part text;
  sequence_part integer;
BEGIN
  year_part := TO_CHAR(NOW(), 'YYYY');
  
  SELECT COALESCE(MAX(CAST(SUBSTRING(invoice_number FROM 'INV-\d{4}-(\d+)') AS integer)), 0) + 1
  INTO sequence_part
  FROM public.invoices
  WHERE invoice_number LIKE 'INV-' || year_part || '-%';
  
  new_number := 'INV-' || year_part || '-' || LPAD(sequence_part::text, 4, '0');
  
  RETURN new_number;
END;
$$;

-- Fix set_invoice_number function
CREATE OR REPLACE FUNCTION public.set_invoice_number()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.invoice_number IS NULL OR NEW.invoice_number = '' THEN
    NEW.invoice_number := public.generate_invoice_number();
  END IF;
  RETURN NEW;
END;
$$;

-- Fix convert_quote_to_invoice function
CREATE OR REPLACE FUNCTION public.convert_quote_to_invoice(quote_id_param uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  new_invoice_id uuid;
  quote_record RECORD;
BEGIN
  SELECT * INTO quote_record FROM public.quotes WHERE id = quote_id_param;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quote not found';
  END IF;
  
  INSERT INTO public.invoices (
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
  
  INSERT INTO public.invoice_line_items (invoice_id, description, quantity, unit_price, total_price, sort_order)
  SELECT new_invoice_id, description, quantity, unit_price, total_price, sort_order
  FROM public.quote_line_items
  WHERE quote_id = quote_id_param;
  
  UPDATE public.quotes
  SET converted_to_invoice_id = new_invoice_id,
      updated_at = NOW()
  WHERE id = quote_id_param;
  
  RETURN new_invoice_id;
END;
$$;

-- Fix convert_contract_to_invoice function
CREATE OR REPLACE FUNCTION public.convert_contract_to_invoice(contract_id_param uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  new_invoice_id uuid;
  contract_record RECORD;
BEGIN
  SELECT * INTO contract_record FROM public.contracts WHERE id = contract_id_param;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Contract not found';
  END IF;
  
  INSERT INTO public.invoices (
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
  
  INSERT INTO public.invoice_line_items (invoice_id, description, quantity, unit_price, total_price, sort_order)
  SELECT new_invoice_id, description, quantity, unit_price, total_price, sort_order
  FROM public.contract_line_items
  WHERE contract_id = contract_id_param;
  
  RETURN new_invoice_id;
END;
$$;

-- Fix update_invoice_balance function
CREATE OR REPLACE FUNCTION public.update_invoice_balance()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  total_paid numeric;
  invoice_total numeric;
  new_balance numeric;
  new_status text;
BEGIN
  SELECT COALESCE(SUM(amount), 0) INTO total_paid
  FROM public.invoice_payments
  WHERE invoice_id = NEW.invoice_id;
  
  SELECT total_amount INTO invoice_total
  FROM public.invoices
  WHERE id = NEW.invoice_id;
  
  new_balance := invoice_total - total_paid;
  
  IF new_balance <= 0 THEN
    new_status := 'paid';
  ELSIF total_paid > 0 THEN
    new_status := 'partial_paid';
  ELSE
    new_status := 'sent';
  END IF;
  
  UPDATE public.invoices
  SET amount_paid = total_paid,
      balance_due = new_balance,
      status = new_status,
      paid_at = CASE WHEN new_balance <= 0 THEN NOW() ELSE NULL END,
      updated_at = NOW()
  WHERE id = NEW.invoice_id;
  
  RETURN NEW;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.generate_quote_number() TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_invoice_number() TO authenticated;
GRANT EXECUTE ON FUNCTION public.convert_quote_to_contract(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.convert_quote_to_invoice(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.convert_contract_to_invoice(uuid) TO authenticated;
