// Public settings for accounts and cloud sync (see docs/SUPABASE_SETUP.md).
// The anon key is meant to be public; row-level security in supabase/schema.sql keeps each account's data private.
// Leave both empty to run Orbit local-only, with no accounts.
window.ORBIT_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: ''
};
