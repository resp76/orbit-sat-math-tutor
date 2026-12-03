// Public settings for accounts, cloud sync and the Season Pass (see docs/SUPABASE_SETUP.md and docs/PAYMENTS_SETUP.md).
// The publishable (anon) key is meant to be public; row-level security in supabase/schema.sql keeps each account's data private.
// Leave the Supabase values empty to run Orbit local-only, with no accounts.
// Leave the payment links empty to keep every feature free (no paywall).
window.ORBIT_CONFIG = {
  supabaseUrl: 'https://wjfdmjbevppthvpzdcya.supabase.co',
  supabaseAnonKey: 'sb_publishable_s1M_zPuQ7GsxZ-g_O0nxow_eNv8icmr',
  // Stripe Payment Links. The app adds the account id and email to the link, so the payment unlocks the right account.
  seasonPassUrl: 'https://buy.stripe.com/test_9B614n7NVcrV1DV4xv3cc00',
  extendPassUrl: 'https://buy.stripe.com/test_dRmaEX1px1Nh5Ub5Bz3cc01'
};
