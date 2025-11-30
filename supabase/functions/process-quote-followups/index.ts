import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface QuoteNeedingFollowup {
  quote_id: string;
  quote_number: string;
  customer_name: string;
  customer_email: string;
  total_amount: number;
  sent_at: string;
  quote_token: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendApiKey = Deno.env.get('RESEND_API_KEY');

    if (!resendApiKey) {
      throw new Error('RESEND_API_KEY is not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get all active follow-up rules
    const { data: rules, error: rulesError } = await supabase
      .from('quote_follow_up_rules')
      .select('*')
      .eq('is_active', true)
      .order('priority');

    if (rulesError) throw rulesError;
    if (!rules || rules.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No active follow-up rules' }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    let totalSent = 0;
    let totalFailed = 0;
    const results = [];

    // Process each rule
    for (const rule of rules) {
      // Get quotes needing this follow-up
      const { data: quotes, error: quotesError } = await supabase
        .rpc('get_quotes_needing_followup', { rule_id_param: rule.id });

      if (quotesError) {
        console.error(`Error getting quotes for rule ${rule.id}:`, quotesError);
        continue;
      }

      if (!quotes || quotes.length === 0) {
        results.push({ rule: rule.name, sent: 0, failed: 0 });
        continue;
      }

      let ruleSent = 0;
      let ruleFailed = 0;

      // Send follow-up email for each quote
      for (const quote of quotes as QuoteNeedingFollowup[]) {
        try {
          const quoteLink = `${supabaseUrl.replace('.supabase.co', '')}/quote/${quote.quote_token}`;

          // Replace template variables
          let emailContent = rule.email_content
            .replace(/\{customer_name\}/g, quote.customer_name)
            .replace(/\{quote_number\}/g, quote.quote_number)
            .replace(/\{total_amount\}/g, quote.total_amount.toFixed(2))
            .replace(/\{quote_link\}/g, quoteLink);

          let emailSubject = rule.email_subject
            .replace(/\{customer_name\}/g, quote.customer_name)
            .replace(/\{quote_number\}/g, quote.quote_number)
            .replace(/\{total_amount\}/g, quote.total_amount.toFixed(2));

          // Send email via Resend
          const emailResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: 'Parker County Junk Pros <noreply@parkercountyjunkpros.co>',
              to: [quote.customer_email],
              subject: emailSubject,
              html: emailContent,
            }),
          });

          if (!emailResponse.ok) {
            const errorText = await emailResponse.text();
            console.error(`Failed to send email to ${quote.customer_email}:`, errorText);
            
            // Record failed follow-up
            await supabase.from('quote_follow_ups').insert({
              quote_id: quote.quote_id,
              rule_id: rule.id,
              email_status: 'failed',
            });
            
            ruleFailed++;
            continue;
          }

          // Record successful follow-up
          await supabase.from('quote_follow_ups').insert({
            quote_id: quote.quote_id,
            rule_id: rule.id,
            email_status: 'delivered',
          });

          ruleSent++;
        } catch (error) {
          console.error(`Error processing quote ${quote.quote_id}:`, error);
          
          // Record failed follow-up
          await supabase.from('quote_follow_ups').insert({
            quote_id: quote.quote_id,
            rule_id: rule.id,
            email_status: 'failed',
          });
          
          ruleFailed++;
        }
      }

      totalSent += ruleSent;
      totalFailed += ruleFailed;
      results.push({ rule: rule.name, sent: ruleSent, failed: ruleFailed });
    }

    return new Response(
      JSON.stringify({
        message: 'Follow-ups processed',
        totalSent,
        totalFailed,
        results,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error processing follow-ups:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
