import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SMSRequest {
  to: string;
  message: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { to, message }: SMSRequest = await req.json();

    console.log(`Sending SMS to: ${to}`);
    console.log(`Message: ${message}`);

    const accountSidRaw = Deno.env.get('TWILIO_ACCOUNT_SID');
    const authTokenRaw = Deno.env.get('TWILIO_AUTH_TOKEN');
    const twilioPhoneRaw = Deno.env.get('TWILIO_PHONE_NUMBER');

    const accountSid = accountSidRaw?.trim();
    const authToken = authTokenRaw?.trim();
    const twilioPhone = twilioPhoneRaw?.trim();

    if (!accountSid || !authToken || !twilioPhone) {
      console.error('Missing Twilio credentials', {
        hasAccountSid: !!accountSid,
        hasAuthToken: !!authToken,
        hasFrom: !!twilioPhone,
      });
      return new Response(
        JSON.stringify({ error: 'Missing Twilio credentials' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Helpful validation: Account SID should start with AC. If it starts with SK, that is an API Key SID.
    if (!accountSid.startsWith('AC')) {
      console.error('Invalid TWILIO_ACCOUNT_SID format. Expected Account SID starting with AC.', {
        accountSidPrefix: accountSid.slice(0, 2),
        accountSidLength: accountSid.length,
      });
      return new Response(
        JSON.stringify({
          error: 'Invalid Twilio credentials: TWILIO_ACCOUNT_SID must be your Account SID (starts with AC).',
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Twilio API call
    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;

    const response = await fetch(twilioUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`${accountSid}:${authToken}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        To: to.trim(),
        From: twilioPhone,
        Body: message,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Twilio error:', { status: response.status, result });

      const hint = response.status === 401
        ? 'تحقق من TWILIO_AUTH_TOKEN أو أن TWILIO_ACCOUNT_SID صحيح (Account SID يبدأ بـ AC).'
        : undefined;

      return new Response(
        JSON.stringify({ error: result.message || 'Failed to send SMS', hint }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('SMS sent successfully:', result.sid);

    return new Response(
      JSON.stringify({ success: true, sid: result.sid }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error sending SMS:', errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
