/*
  # Fix Quote Deletion Foreign Key Constraint

  1. Changes
    - Drop the existing foreign key constraint on contracts table
    - Recreate it with ON DELETE SET NULL
    - This allows quotes to be deleted even if they were converted to contracts
    - The contract will retain its data, just losing the reference to the original quote
    
  2. Security
    - No security changes, just modifying referential integrity behavior
*/

-- Drop the existing constraint
ALTER TABLE contracts 
DROP CONSTRAINT IF EXISTS contracts_converted_from_quote_id_fkey;

-- Recreate with ON DELETE SET NULL
ALTER TABLE contracts
ADD CONSTRAINT contracts_converted_from_quote_id_fkey
FOREIGN KEY (converted_from_quote_id)
REFERENCES quotes(id)
ON DELETE SET NULL;
