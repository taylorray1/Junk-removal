/*
  # Fix convert_quote_to_contract Function

  1. Changes
    - Update function to use correct contract table columns
    - Remove non-existent fields (deposit_paid, balance_due)
    - Add missing fields (terms_conditions, job_time)
    - Set contract status to 'sent' instead of 'draft' so customer can sign immediately
*/

CREATE OR REPLACE FUNCTION public.convert_quote_to_contract(quote_id_param uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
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
    job_time,
    subtotal,
    tax_rate,
    tax_amount,
    total_amount,
    deposit_amount,
    terms_conditions,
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
    NULL,
    quote_record.subtotal,
    quote_record.tax_rate,
    quote_record.tax_amount,
    quote_record.total_amount,
    quote_record.deposit_amount,
    'Standard terms and conditions apply. Payment due upon completion. Customer agrees to provide clear access to all items. Cancellation must be made 24 hours in advance.',
    quote_record.admin_notes,
    quote_id_param,
    quote_record.created_by,
    'sent'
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
$function$;
