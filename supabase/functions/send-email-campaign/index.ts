import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface EmailRequest {
  campaignId: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase environment variables");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { campaignId }: EmailRequest = await req.json();

    if (!campaignId) {
      return new Response(
        JSON.stringify({ error: "Campaign ID is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { data: campaign, error: campaignError } = await supabase
      .from("email_campaigns")
      .select("*")
      .eq("id", campaignId)
      .single();

    if (campaignError || !campaign) {
      throw new Error("Campaign not found");
    }

    if (campaign.status === "sent") {
      return new Response(
        JSON.stringify({ error: "Campaign already sent" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    let customersQuery = supabase
      .from("customers")
      .select("email, name, tags")
      .eq("marketing_consent", true);

    if (campaign.target_tags && campaign.target_tags.length > 0) {
      customersQuery = customersQuery.contains("tags", campaign.target_tags);
    }

    const [customersRes, subscribersRes] = await Promise.all([
      customersQuery,
      supabase.from("email_subscribers").select("email").is("unsubscribed_at", null)
    ]);

    if (customersRes.error) throw customersRes.error;
    if (subscribersRes.error) throw subscribersRes.error;

    const customerEmails = new Set((customersRes.data || []).map(c => c.email));
    const uniqueSubscribers = (subscribersRes.data || [])
      .filter(s => !customerEmails.has(s.email))
      .map(s => ({ email: s.email, name: null, tags: [] }));

    const customers = [...(customersRes.data || []), ...uniqueSubscribers];

    if (!customers || customers.length === 0) {
      return new Response(
        JSON.stringify({ error: "No recipients found matching criteria" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    let successCount = 0;
    let failureCount = 0;

    for (const customer of customers) {
      try {
        const personalizedContent = campaign.content.replace(
          /\{name\}/g,
          customer.name || "Customer"
        );

        const emailPayload = {
          from: "Parker County Junk Pros <noreply@parkercountyjunkpros.co>",
          to: customer.email,
          subject: campaign.subject,
          html: personalizedContent.replace(/\n/g, "<br>"),
        };

        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(emailPayload),
        });

        if (response.ok) {
          successCount++;
        } else {
          console.error(`Failed to send to ${customer.email}:`, await response.text());
          failureCount++;
        }

        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Error sending to ${customer.email}:`, error);
        failureCount++;
      }
    }

    await supabase
      .from("email_campaigns")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
        recipient_count: successCount,
      })
      .eq("id", campaignId);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Campaign sent successfully`,
        successCount,
        failureCount,
        totalRecipients: customers.length,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error sending campaign:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});