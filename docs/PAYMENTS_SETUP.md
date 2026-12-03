# Season Pass payments (Stripe + Supabase)

How the paywall works and how it is set up. Live since 2026-12-03: `config.js` holds the **live** payment links. The test-mode products, links and webhook (`scoreleap-season-pass`) still exist for testing.

## What's free and what's paid

- **Free (signed in or not):** the diagnostic, progress tracking, the review list, and 10 practice questions a day (`FREE_DAILY_QUESTIONS` in `app.js`).
- **Season Pass, $29 one time:** 3 months of unlimited practice and timed practice modules and full sections, for every learner on the account.
- **Extension, $15:** adds 3 more months. Shown only to accounts with an active pass.
- The paywall is on only when `config.js` has `seasonPassUrl` and accounts are on. Clear `seasonPassUrl` to make everything free again.

## How a purchase flows

1. The parent taps **Get the Season Pass**. If not signed in, the app asks them to sign in first so the pass lands on their account.
2. The app opens the Stripe Payment Link with `client_reference_id=<account id>` and `prefilled_email=<their email>`.
3. After paying, Stripe sends them back to the app with `?pass=thanks`; the app shows "confirming your payment" and checks the pass a few times.
4. At the same moment Stripe calls the webhook `stripe-webhook` (Supabase Edge Function). It checks Stripe's signature and calls `grant_pass`, which adds 3 months (from today, or from the current end date if the pass is still active). Each Stripe checkout is recorded in `payments`, so a retried webhook never adds time twice.
5. The app reads `passes.pass_until` for the signed-in account (row-level security: own row only) and caches it on the device, so a paid account keeps working offline.

If someone pays through a bare link with no account id, the webhook logs it (Edge Functions → stripe-webhook → Logs) and Stripe keeps the payment; grant the pass by hand in SQL:
`select grant_pass('manual-<date>', '<account uuid>', 'season_pass', 2900, 'usd', 3);`

## What's set up (2026-12-03)

- **Stripe** account "Sandbox Digital Labs", test mode. Products: "Scoreleap Season Pass (3 months)" $29 and "Scoreleap Season Pass extension (3 more months)" $15, one-off prices. A Payment Link for each, with "after payment" redirecting to the app with `?pass=thanks`.
- **Stripe webhook** destination "scoreleap-season-pass" → `https://wjfdmjbevppthvpzdcya.supabase.co/functions/v1/stripe-webhook`, events `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
- **Supabase**: `supabase/passes.sql` run in the SQL Editor; Edge Function `stripe-webhook` deployed from `supabase/functions/stripe-webhook/index.ts` with **Verify JWT off**; secret `STRIPE_WEBHOOK_SECRET` = the webhook's signing secret (`whsec_…`).

## Testing

Use the test card `4242 4242 4242 4242`, any future date, any CVC. After paying you land back in the app and the pass should show as active within a few seconds. Check Supabase → Table Editor → `passes`.

## Live setup (2026-12-03)

- Business verified in Stripe by the owner. Stripe Tax is on, with **tax included in the price**, so parents pay exactly $29 / $15.
- Live links: Season Pass https://buy.stripe.com/9B614n7NVcrV1DV4xv3cc00, extension https://buy.stripe.com/dRmaEX1px1Nh5Ub5Bz3cc01. Both redirect to the GitHub Pages app with `?pass=thanks`. Change the redirect to `https://scoreleap.app/app/?pass=thanks` when the site moves.
- Live webhook destination `scoreleap-season-pass-live` → the same Edge Function. `STRIPE_WEBHOOK_SECRET` in Supabase holds the **live** signing secret, so test-mode webhooks now fail the signature check. Swap the secret back if you need to test again.

## Going live (checklist)

1. In Stripe, **Verify your business** (bank account, identity, tax details). Only the owner should enter these.
2. Recreate the two products and payment links in live mode (Stripe can copy test products to live), with the redirect pointing at `https://scoreleap.app/app/?pass=thanks`.
3. Create the same webhook destination in live mode and replace `STRIPE_WEBHOOK_SECRET` in Supabase with the live signing secret.
4. Put the live payment links in `config.js`.
5. Raise Supabase's auth email rate limit (Authentication → Rate Limits) before marketing.
