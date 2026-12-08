// Stripe → Supabase: when a Season Pass checkout is paid (or is $0 thanks to a promo code), unlock that account's pass until the end of the season.
// Two passes: Full SAT ($39, Math + Reading & Writing) and Math-only ($29). The Payment Link's metadata says which:
// kind = "full_sat" or "math_only". A paid checkout without that metadata (the original $29 Season Pass link)
// unlocks Full SAT, so early buyers get Reading & Writing free. Needs supabase/passes-two-tiers.sql.
// Deploy with "Verify JWT" turned OFF (Stripe can't send a Supabase token; the Stripe signature is checked instead).
// Secret needed: STRIPE_WEBHOOK_SECRET (whsec_…). SUPABASE_URL and the service key are provided by Supabase.

// End of the spring SAT season: Sat Jun 5, 2027, 11:59 PM ET. Override with the PASS_UNTIL secret for a later season.
const DEFAULT_PASS_UNTIL = '2027-06-06T03:59:59Z';
// Bought after the season end date: fall back to 3 months from today.
const FALLBACK_MONTHS = 3;
const TOLERANCE_SECONDS = 300;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const encoder = new TextEncoder();

function hex(buffer: ArrayBuffer) {
  return [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// https://docs.stripe.com/webhooks#verify-manually
async function verifySignature(payload: string, header: string, secret: string) {
  const parts = header.split(',').map(part => part.split('='));
  const timestamp = parts.find(([key]) => key === 't')?.[1];
  const signatures = parts.filter(([key]) => key === 'v1').map(([, value]) => value);
  if (!timestamp || !signatures.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > TOLERANCE_SECONDS) return false;
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const expected = hex(await crypto.subtle.sign('HMAC', key, encoder.encode(`${timestamp}.${payload}`)));
  return signatures.some(signature => safeEqual(signature, expected));
}

// Supabase injects the legacy service_role JWT and/or the new secret keys (JSON: {"default": "sb_secret_…"}).
function serviceKey() {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  try { return JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || ''; } catch { return ''; }
}

Deno.serve(async request => {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  if (!secret) return new Response('Webhook secret not configured', { status: 500 });

  const payload = await request.text();
  const valid = await verifySignature(payload, request.headers.get('stripe-signature') || '', secret);
  if (!valid) return new Response('Bad signature', { status: 400 });

  const event = JSON.parse(payload);
  if (event.type !== 'checkout.session.completed' && event.type !== 'checkout.session.async_payment_succeeded') {
    return new Response('Ignored', { status: 200 });
  }
  const session = event.data.object;
  // A 100%-off promotion code (e.g. a tester code) makes a $0 checkout, which Stripe marks
  // "no_payment_required" instead of "paid". Both unlock the pass.
  if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') {
    return new Response('Not paid yet', { status: 200 });
  }
  const account = session.client_reference_id;
  if (!account || !UUID.test(account)) {
    // Paid without an account id (e.g. someone opened the bare payment link). Stripe keeps the record;
    // log it so the owner can grant the pass by hand.
    console.error('Paid checkout with no account id', session.id, session.customer_details?.email);
    return new Response('No account id; logged for manual follow-up', { status: 200 });
  }

  // Stripe copies a Payment Link's metadata to its checkout sessions. As a backup, the optional
  // MATH_PAYMENT_LINK secret (plink_…) also marks the Math-only link.
  const mathLink = Deno.env.get('MATH_PAYMENT_LINK');
  const kind = session.metadata?.kind === 'math_only' || (mathLink && session.payment_link === mathLink) ? 'math_only'
    : session.metadata?.kind === 'full_sat' ? 'full_sat' : 'season_pass';
  const scope = kind === 'math_only' ? 'math' : 'full';
  let until = new Date(Deno.env.get('PASS_UNTIL') || DEFAULT_PASS_UNTIL);
  if (Number.isNaN(until.getTime()) || until.getTime() < Date.now()) {
    until = new Date();
    until.setMonth(until.getMonth() + FALLBACK_MONTHS);
  }
  const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/grant_season`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: serviceKey(),
      ...(serviceKey().startsWith('eyJ') ? { Authorization: `Bearer ${serviceKey()}` } : {})
    },
    body: JSON.stringify({
      p_session: session.id,
      p_account: account,
      p_kind: kind,
      p_amount: session.amount_total,
      p_currency: session.currency,
      p_until: until.toISOString(),
      p_scope: scope
    })
  });
  if (!response.ok) {
    console.error('grant_season failed', response.status, await response.text());
    return new Response('Could not record the pass', { status: 500 }); // Stripe retries
  }
  return new Response(JSON.stringify({ pass_until: await response.json() }), { status: 200, headers: { 'Content-Type': 'application/json' } });
});
