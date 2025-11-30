/*
  # Automated Quote Follow-up System

  ## Overview
  This migration creates a comprehensive system for automatically following up with customers
  who received quotes but haven't yet accepted them. This helps convert more leads into customers.

  ## New Tables

  ### `quote_follow_up_rules`
  Defines when and how to follow up on unconverted quotes
  - `id` (uuid, primary key)
  - `name` (text) - Rule name (e.g., "24 Hour Follow-up", "72 Hour Follow-up")
  - `description` (text) - What this rule does
  - `trigger_hours` (integer) - Hours after quote sent to trigger follow-up
  - `email_subject` (text) - Subject line for follow-up email
  - `email_content` (text) - HTML email content (supports {customer_name}, {quote_number}, {total_amount}, {quote_link})
  - `is_active` (boolean) - Whether this rule is currently active
  - `priority` (integer) - Order in which rules are processed
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `quote_follow_ups`
  Tracks which follow-ups have been sent for each quote
  - `id` (uuid, primary key)
  - `quote_id` (uuid, foreign key) - References quotes table
  - `rule_id` (uuid, foreign key) - References quote_follow_up_rules table
  - `sent_at` (timestamptz) - When the follow-up was sent
  - `email_status` (text) - delivered, bounced, failed
  - `opened_at` (timestamptz) - When customer opened the email
  - `clicked_at` (timestamptz) - When customer clicked link
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Only authenticated users (admins) can manage follow-up rules
  - System can insert follow-up records

  ## Indexes
  - Index on trigger_hours for efficient scheduling
  - Index on quote_id for tracking
  - Index on sent_at for reporting

  ## Seed Data
  - Create default follow-up rules:
    - 24 Hour Follow-up
    - 72 Hour Follow-up (3 days)
    - 7 Day Final Reminder
*/

-- Create quote_follow_up_rules table
CREATE TABLE IF NOT EXISTS quote_follow_up_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  trigger_hours integer NOT NULL CHECK (trigger_hours > 0),
  email_subject text NOT NULL,
  email_content text NOT NULL,
  is_active boolean DEFAULT true,
  priority integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create quote_follow_ups table
CREATE TABLE IF NOT EXISTS quote_follow_ups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  rule_id uuid NOT NULL REFERENCES quote_follow_up_rules(id) ON DELETE CASCADE,
  sent_at timestamptz DEFAULT now(),
  email_status text DEFAULT 'delivered' CHECK (email_status IN ('delivered', 'bounced', 'failed')),
  opened_at timestamptz,
  clicked_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(quote_id, rule_id)
);

-- Enable RLS
ALTER TABLE quote_follow_up_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_follow_ups ENABLE ROW LEVEL SECURITY;

-- RLS Policies for quote_follow_up_rules
CREATE POLICY "Authenticated users can view follow-up rules"
  ON quote_follow_up_rules FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create follow-up rules"
  ON quote_follow_up_rules FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update follow-up rules"
  ON quote_follow_up_rules FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can delete follow-up rules"
  ON quote_follow_up_rules FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for quote_follow_ups
CREATE POLICY "Authenticated users can view follow-ups"
  ON quote_follow_ups FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert follow-ups"
  ON quote_follow_ups FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update follow-ups"
  ON quote_follow_ups FOR UPDATE
  TO authenticated
  USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_follow_up_rules_trigger ON quote_follow_up_rules(trigger_hours) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_follow_up_rules_priority ON quote_follow_up_rules(priority);
CREATE INDEX IF NOT EXISTS idx_quote_follow_ups_quote ON quote_follow_ups(quote_id);
CREATE INDEX IF NOT EXISTS idx_quote_follow_ups_sent ON quote_follow_ups(sent_at);
CREATE INDEX IF NOT EXISTS idx_quotes_sent_status ON quotes(sent_at, status) WHERE status IN ('sent', 'draft');

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_follow_up_rules_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_follow_up_rules_updated_at
  BEFORE UPDATE ON quote_follow_up_rules
  FOR EACH ROW
  EXECUTE FUNCTION update_follow_up_rules_updated_at();

-- Function to get quotes needing follow-up
CREATE OR REPLACE FUNCTION get_quotes_needing_followup(rule_id_param uuid)
RETURNS TABLE (
  quote_id uuid,
  quote_number text,
  customer_name text,
  customer_email text,
  total_amount numeric,
  sent_at timestamptz,
  quote_token text
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  rule_hours integer;
BEGIN
  -- Get the trigger hours for this rule
  SELECT trigger_hours INTO rule_hours
  FROM quote_follow_up_rules
  WHERE id = rule_id_param AND is_active = true;

  IF rule_hours IS NULL THEN
    RETURN;
  END IF;

  -- Find quotes that:
  -- 1. Were sent (status = 'sent')
  -- 2. Haven't been accepted, declined, expired, or converted
  -- 3. Were sent exactly trigger_hours ago (within 1 hour window)
  -- 4. Haven't had this specific follow-up sent yet
  RETURN QUERY
  SELECT 
    q.id,
    q.quote_number,
    q.customer_name,
    q.customer_email,
    q.total_amount,
    q.sent_at,
    q.quote_token
  FROM quotes q
  WHERE q.status = 'sent'
    AND q.sent_at IS NOT NULL
    AND q.sent_at <= (now() - (rule_hours || ' hours')::interval)
    AND q.sent_at >= (now() - ((rule_hours + 1) || ' hours')::interval)
    AND NOT EXISTS (
      SELECT 1 FROM quote_follow_ups qf
      WHERE qf.quote_id = q.id AND qf.rule_id = rule_id_param
    );
END;
$$;

-- Seed default follow-up rules
INSERT INTO quote_follow_up_rules (name, description, trigger_hours, email_subject, email_content, priority) VALUES
(
  '24 Hour Follow-up',
  'First follow-up sent 24 hours after quote is sent',
  24,
  'Following up on your quote from Parker County Junk Pros',
  '<p>Hi {customer_name},</p>

<p>I wanted to follow up on the quote we sent you yesterday for junk removal services.</p>

<p><strong>Quote #{quote_number}</strong><br>
Total: <strong>${total_amount}</strong></p>

<p>Do you have any questions about the quote? We''d be happy to clarify any details or adjust the services to better fit your needs.</p>

<p><a href="{quote_link}" style="display: inline-block; padding: 12px 24px; background-color: #dc2626; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">View Your Quote</a></p>

<p>You can accept your quote online by clicking the link above, or give us a call at (682) 393-7838.</p>

<p>Looking forward to helping you clear out that junk!</p>

<p>Best regards,<br>
Parker County Junk Pros Team</p>',
  1
),
(
  '72 Hour Follow-up',
  'Second follow-up sent 72 hours (3 days) after quote is sent',
  72,
  'Last chance - Your Parker County Junk Pros quote expires soon',
  '<p>Hi {customer_name},</p>

<p>Just a quick reminder that your quote for junk removal services is still available, but it won''t last forever.</p>

<p><strong>Quote #{quote_number}</strong><br>
Total: <strong>${total_amount}</strong></p>

<p>We know you''re busy, so we wanted to make sure you didn''t miss this opportunity to reclaim your space. Our team is ready to help!</p>

<p><a href="{quote_link}" style="display: inline-block; padding: 12px 24px; background-color: #dc2626; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">Accept Quote Now</a></p>

<p><strong>Why choose us?</strong></p>
<ul>
  <li>✓ Same-day and next-day service available</li>
  <li>✓ Professional and courteous team</li>
  <li>✓ We handle all the heavy lifting</li>
  <li>✓ Eco-friendly disposal</li>
</ul>

<p>Questions? Call us at (682) 393-7838 or simply reply to this email.</p>

<p>Best regards,<br>
Parker County Junk Pros Team</p>',
  2
),
(
  '7 Day Final Reminder',
  'Final follow-up sent 7 days after quote is sent',
  168,
  'Final reminder: Your Parker County Junk Pros quote',
  '<p>Hi {customer_name},</p>

<p>This is our final reminder about your quote for junk removal services. We understand if the timing isn''t right, but we wanted to give you one last chance to take advantage of this quote.</p>

<p><strong>Quote #{quote_number}</strong><br>
Total: <strong>${total_amount}</strong></p>

<p>After this week, we''ll need to reassess pricing based on current availability and demand. If you''d like to move forward, now is the time to act.</p>

<p><a href="{quote_link}" style="display: inline-block; padding: 12px 24px; background-color: #dc2626; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">Accept Quote Now</a></p>

<p><strong>What happens next?</strong><br>
If we don''t hear from you, we''ll mark this quote as expired. But don''t worry - you can always reach out for a new quote anytime!</p>

<p>Need to adjust the quote? Have questions? Give us a call at (682) 393-7838.</p>

<p>Thank you for considering Parker County Junk Pros!</p>

<p>Best regards,<br>
Parker County Junk Pros Team</p>',
  3
)
ON CONFLICT DO NOTHING;
