# Season Pass payments (Stripe + Supabase)

How the paywall works and how it is set up. Live since 2026-12-03: `config.js` holds the **live** payment links. The test-mode products, links and webhook (`scoreleap-season-pass`) still exist for testing.

## What's free and what's paid (from 2026-12-04)

- **Free (signed in or not):** both diagnostics, progress tracking, the review list, and 10 practice questions a day (`FREE_DAILY_QUESTIONS` in `app.js`).
- **Full SAT Season Pass, $39 one time:** unlimited Math and Reading & Writing practice and timed Math modules and sections, for every learner on the account, through June 5, 2027.
- **Math Season Pass, $29 one time:** the same for Math. Reading & Writing stays at 10 free questions a day.
- **Original $29 Season Pass** (sold before Math-only existed): treated as Full SAT. `passes-two-tiers.sql` marks every existing pass `full`.
- No extension any more; passes run to the end of the spring SAT season instead of 3 months.
- The paywall is on when `config.js` has `fullPassUrl` or `mathPassUrl`, and accounts are on.
- Live links (2026-12-04): Full SAT https://buy.stripe.com/9B64gz6JRcrV0zRe853cc02 (`kind=full_sat`), Math https://buy.stripe.com/5kQ8wPc4bcrVeqHd413cc03 (`kind=math_only`, also the `MATH_PAYMENT_LINK` secret). The original $29 Season Pass link and the $15 extension link were deactivated in Stripe on 2026-12-04.

## Switching on the two passes (one time)

1. Supabase → SQL Editor: run `supabase/passes-two-tiers.sql`.
2. Redeploy the `stripe-webhook` Edge Function from `supabase/functions/stripe-webhook/index.ts` (Verify JWT off, as before). Optional secret `PASS_UNTIL` (ISO time) changes the season end; the default is June 5, 2027, 11:59 PM ET.
3. Stripe (live): create two products with one-time prices, tax included: "Scoreleap Full SAT Season Pass" $39 and "Scoreleap Math Season Pass" $29. Make a Payment Link for each, with metadata `kind` = `full_sat` and `math_only`, and "after payment" redirecting to `https://scoreleap.app/app/?pass=thanks`. Optionally add the Math link's id (`plink_…`) as the `MATH_PAYMENT_LINK` secret in Supabase.
4. Put the two links in `config.js` as `fullPassUrl` and `mathPassUrl`.
5. Deactivate the old $15 extension link in Stripe. Keep the old $29 link active until the new links are live; after that it can be deactivated too.

## Promo codes (free testers and launch promos)

Both Payment Links have **Allow promotion codes** turned on, so Stripe Checkout shows an "Add promotion code" box. A 100%-off code gives a $0 checkout: Stripe still sends `checkout.session.completed`, with `payment_status = no_payment_required` and `amount_total = 0`, and the webhook unlocks the pass the same way as a paid one (the $0 shows up in `payments`). Testers still need to sign in first and start checkout from the app, so the pass lands on their account.

Setting up a tester code (Stripe dashboard, live mode):

1. Product catalog → Coupons → **Create coupon**: 100% off, duration **Once**. Optionally limit it to the Full SAT product.
2. On the coupon, **Add promotion code**: code e.g. `BETATEST`, tick **Limit the number of times this code can be redeemed** (e.g. 10) and **Add an expiration date**.
3. Payment Links → open the Full SAT link (and the Math link, if wanted) → Edit → under Options tick **Allow promotion codes** → Update.

To stop a code early, archive the promotion code in Stripe. Launch promos (e.g. 25% off for Product Hunt) work the same way with a smaller coupon.

## How a purchase flows

1. The parent taps **Get the Season Pass**. If not signed in, the app asks them to sign in first so the pass lands on their account.
2. The app opens the Stripe Payment Link with `client_reference_id=<account id>` and `prefilled_email=<their email>`.
3. After paying, Stripe sends them back to the app with `?pass=thanks`; the app shows "confirming your payment" and checks the pass a few times.
4. At the same moment Stripe calls the webhook `stripe-webhook` (Supabase Edge Function). It checks Stripe's signature and calls `grant_season`, which unlocks the pass (Full SAT or Math-only) through the season end date. A Full SAT purchase upgrades a Math-only pass. Each Stripe checkout is recorded in `payments`, so a retried webhook never adds time twice.
5. The app reads `passes.pass_until` for the signed-in account (row-level security: own row only) and caches it on the device, so a paid account keeps working offline.

If someone pays through a bare link with no account id, the webhook logs it (Edge Functions → stripe-webhook → Logs) and Stripe keeps the payment; grant the pass by hand in SQL:
`select grant_season('manual-<date>', '<account uuid>', 'full_sat', 3900, 'usd', '2027-06-06T03:59:59Z', 'full');` (use `'math_only', 2900, …, 'math'` for Math-only)

## What's set up (2026-12-03)

- **Stripe** account "Sandbox Digital Labs", test mode. Products: "Scoreleap Season Pass (3 months)" $29 and "Scoreleap Season Pass extension (3 more months)" $15, one-off prices. A Payment Link for each, with "after payment" redirecting to the app with `?pass=thanks`.
- **Stripe webhook** destination "scoreleap-season-pass" → `https://wjfdmjbevppthvpzdcya.supabase.co/functions/v1/stripe-webhook`, events `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
- **Supabase**: `supabase/passes.sql` run in the SQL Editor; Edge Function `stripe-webhook` deployed from `supabase/functions/stripe-webhook/index.ts` with **Verify JWT off**; secret `STRIPE_WEBHOOK_SECRET` = the webhook's signing secret (`whsec_…`).

## Testing

Use the test card `4242 4242 4242 4242`, any future date, any CVC. After paying you land back in the app and the pass should show as active within a few seconds. Check Supabase → Table Editor → `passes`.

## Live setup (2026-12-03)

- Business verified in Stripe by the owner. Stripe Tax is on, with **tax included in the price**, so parents pay exactly $29 / $15.
- Original live links (deactivated 2026-12-04): Season Pass https://buy.stripe.com/9B614n7NVcrV1DV4xv3cc00, extension https://buy.stripe.com/dRmaEX1px1Nh5Ub5Bz3cc01. Both redirected to the GitHub Pages app with `?pass=thanks`. Change the redirect to `https://scoreleap.app/app/?pass=thanks` when the site moves.
- Live webhook destination `scoreleap-season-pass-live` → the same Edge Function. `STRIPE_WEBHOOK_SECRET` in Supabase holds the **live** signing secret, so test-mode webhooks now fail the signature check. Swap the secret back if you need to test again.

## Going live (checklist)

1. In Stripe, **Verify your business** (bank account, identity, tax details). Only the owner should enter these.
2. Recreate the two products and payment links in live mode (Stripe can copy test products to live), with the redirect pointing at `https://scoreleap.app/app/?pass=thanks`.
3. Create the same webhook destination in live mode and replace `STRIPE_WEBHOOK_SECRET` in Supabase with the live signing secret.
4. Put the live payment links in `config.js`.
5. Raise Supabase's auth email rate limit (Authentication → Rate Limits) before marketing.
