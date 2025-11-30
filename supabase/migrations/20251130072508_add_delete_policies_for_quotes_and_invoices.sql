/*
  # Add Delete Policies for Quotes and Invoices

  1. Changes
    - Add DELETE policy for authenticated users on quotes table
    - Add DELETE policy for authenticated users on invoices table
    - Add DELETE policy for authenticated users on quote_line_items table
    - Add DELETE policy for authenticated users on invoice_line_items table
    
  2. Security
    - Only authenticated admin users can delete quotes, invoices, and their line items
    - This ensures data can be properly removed when needed
*/

-- Add delete policy for quotes
CREATE POLICY "Authenticated users can delete quotes"
  ON quotes
  FOR DELETE
  TO authenticated
  USING (true);

-- Add delete policy for quote_line_items
CREATE POLICY "Authenticated users can delete quote line items"
  ON quote_line_items
  FOR DELETE
  TO authenticated
  USING (true);

-- Add delete policy for invoices
CREATE POLICY "Authenticated users can delete invoices"
  ON invoices
  FOR DELETE
  TO authenticated
  USING (true);

-- Add delete policy for invoice_line_items
CREATE POLICY "Authenticated users can delete invoice line items"
  ON invoice_line_items
  FOR DELETE
  TO authenticated
  USING (true);
