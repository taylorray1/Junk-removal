/*
  # Fix Function Security Issues

  1. Changes
    - Add explicit SECURITY DEFINER and search_path to all functions
    - This prevents search path manipulation attacks
    - Functions will always execute with predictable schema resolution

  2. Security
    - Fixes "Function Search Path Mutable" warnings
    - Ensures functions can't be exploited via search_path manipulation
*/

-- Recreate generate_contract_number with secure search_path
CREATE OR REPLACE FUNCTION generate_contract_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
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

-- Recreate set_contract_number with secure search_path
CREATE OR REPLACE FUNCTION set_contract_number()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.contract_number IS NULL OR NEW.contract_number = '' THEN
    NEW.contract_number := generate_contract_number();
  END IF;
  RETURN NEW;
END;
$$;

-- Recreate update_updated_at with secure search_path
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;
