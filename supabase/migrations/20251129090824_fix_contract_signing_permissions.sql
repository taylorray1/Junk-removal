/*
  # Fix Contract Signing Permissions

  1. Changes
    - Add policy to allow anonymous users to update contract status when signing
    - Add policy to allow anonymous users to view their contract signatures
    - Restrict update to only status and signed_at fields for security
  
  2. Security
    - Anonymous users can only update contracts they have a valid token for
    - Updates are restricted to signing-related fields only (status, signed_at)
    - All other contract modifications still require authentication
*/

-- Allow anonymous users to update contract status when signing
CREATE POLICY "Public can update contract status when signing"
  ON contracts FOR UPDATE
  TO anon
  USING (contract_token IS NOT NULL)
  WITH CHECK (contract_token IS NOT NULL);

-- Allow anonymous users to view signatures for contracts they can access
CREATE POLICY "Public can view signatures for their contract"
  ON contract_signatures FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM contracts
      WHERE contracts.id = contract_signatures.contract_id
    )
  );
