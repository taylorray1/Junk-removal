/*
  # Recreate convert_contract_to_invoice to return token

  1. Changes
    - Drop existing function
    - Recreate function to return both invoice ID and token as JSON
    - This avoids the need for a separate query that might fail due to RLS
*/

DROP FUNCTION IF EXISTS public.convert_contract_to_invoice(uuid);

CREATE OR REPLACE FUNCTION public.convert_contract_to_invoice(contract_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  new_invoice_id uuid;
  new_invoice_token text;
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
    due_date,
    subtotal,
    tax_rate,
    tax_amount,
    total_amount,
    amount_paid,
    balance_due,
    notes,
    admin_notes,
    converted_from_contract_id,
    converted_from_quote_id,
    created_by,
    status
  ) VALUES (
    contract_record.customer_name,
    contract_record.customer_email,
    contract_record.customer_phone,
    contract_record.customer_address,
    contract_record.service_type,
    contract_record.job_description,
    contract_record.job_date,
    CURRENT_DATE + INTERVAL '30 days',
    contract_record.subtotal,
    contract_record.tax_rate,
    contract_record.tax_amount,
    contract_record.total_amount,
    0,
    contract_record.total_amount,
    NULL,
    contract_record.admin_notes,
    contract_id_param,
    contract_record.converted_from_quote_id,
    contract_record.created_by,
    'sent'
  ) RETURNING id, invoice_token INTO new_invoice_id, new_invoice_token;

  INSERT INTO public.invoice_line_items (invoice_id, description, quantity, unit_price, total_price, sort_order)
  SELECT new_invoice_id, description, quantity, unit_price, total_price, sort_order
  FROM public.contract_line_items
  WHERE contract_id = contract_id_param;

  UPDATE public.contracts
  SET invoice_number = (SELECT invoice_number FROM public.invoices WHERE id = new_invoice_id),
      updated_at = NOW()
  WHERE id = contract_id_param;

  RETURN jsonb_build_object(
    'invoice_id', new_invoice_id,
    'invoice_token', new_invoice_token
  );
END;
$function$;
