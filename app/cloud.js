'use strict';

// Optional accounts and cloud sync through Supabase.
// With no keys in config.js (or offline before the library has loaded), Cloud.enabled is false and
// the app stays exactly as before: every learner lives only in this browser's storage.
// Progress is always written locally first; the cloud copy catches up whenever the device is online.
const Cloud = (() => {
  // A sign-in link lands on the app with the session in the URL hash (#access_token=…&refresh_token=…).
  // Read it now, before the app's hash router replaces the hash with #home.
  const linkSession = (() => {
    const params = new URLSearchParams(location.hash.slice(1));
    if (params.get('error_description')) console.warn('Orbit sign-in link failed:', params.get('error_description'));
    const access_token = params.get('access_token');
    const refresh_token = params.get('refresh_token');
    return access_token && refresh_token ? { access_token, refresh_token } : null;
  })();
  const config = window.ORBIT_CONFIG || {};
  const configured = Boolean(config.supabaseUrl && config.supabaseAnonKey);
  const enabled = configured && Boolean(window.supabase?.createClient);
  const client = enabled
    ? window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'orbitSatMathAuth' }
    })
    : null;
  const QUEUE_KEY = 'orbitSatMathSyncQueue';
  const TABLE = 'learners';
  let session = null;
  let lastSyncedAt = null;
  let flushTimer = null;
  let flushing = false;
  let recordFor = () => null;
  let onStatus = () => {};

  const readQueue = () => {
    try { return JSON.parse(localStorage.getItem(QUEUE_KEY)) || {}; } catch { return {}; }
  };
  const writeQueue = queue => localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));

  // value: 'upsert' or 'delete'
  function queue(id, action = 'upsert') {
    if (!configured) return;
    writeQueue({ ...readQueue(), [id]: action });
    clearTimeout(flushTimer);
    flushTimer = setTimeout(flush, 1500);
  }

  async function flush() {
    if (!enabled || !session || flushing || !navigator.onLine) return;
    const pending = readQueue();
    const ids = Object.keys(pending);
    if (!ids.length) return;
    flushing = true;
    try {
      const rows = ids.map(id => pending[id] === 'delete'
        ? { id, account_id: session.user.id, name: '', pin_hash: null, state: {}, deleted: true, updated_at: new Date().toISOString() }
        : recordFor(id)).filter(Boolean)
        .map(row => ({ account_id: session.user.id, deleted: false, ...row }));
      if (rows.length) {
        const { error } = await client.from(TABLE).upsert(rows);
        if (error) throw error;
      }
      // Drop only what was sent; anything queued meanwhile stays for the next flush.
      const latest = readQueue();
      ids.forEach(id => { if (latest[id] === pending[id]) delete latest[id]; });
      writeQueue(latest);
      lastSyncedAt = new Date();
      onStatus();
    } catch (error) {
      console.warn('Orbit could not sync yet; it will retry.', error);
    } finally {
      flushing = false;
    }
  }

  // The account's Season Pass end date (ISO string) or null. Returns undefined when it couldn't be checked.
  async function pass() {
    if (!session) return null;
    // select('*') so this keeps working before supabase/passes-two-tiers.sql adds the scope column.
    const { data, error } = await client.from('passes').select('*').maybeSingle();
    if (error) { console.warn('Scoreleap could not check the Season Pass.', error); return undefined; }
    return data?.pass_until ? { until: data.pass_until, scope: data.scope === 'math' ? 'math' : 'full' } : null;
  }

  async function pull() {
    if (!session) return [];
    const { data, error } = await client.from(TABLE).select('id, name, pin_hash, state, deleted, updated_at');
    if (error) { console.warn('Orbit could not load cloud progress.', error); return null; }
    lastSyncedAt = new Date();
    return data;
  }

  // options.recordFor(id) -> row for upload; options.onSignedIn() runs after a sign-in or session restore;
  // options.onStatus() runs when the account or sync status changes.
  async function init(options) {
    recordFor = options.recordFor;
    onStatus = options.onStatus;
    if (!enabled) return;
    if (linkSession) {
      const { error } = await client.auth.setSession(linkSession);
      if (error) console.warn('Orbit could not finish signing in from the link.', error);
    }
    const { data } = await client.auth.getSession();
    session = data.session;
    client.auth.onAuthStateChange((event, next) => {
      const wasSignedIn = Boolean(session);
      session = next;
      // Deferred: Supabase calls made inside this callback can deadlock its auth lock.
      if (event === 'SIGNED_IN' && !wasSignedIn) setTimeout(options.onSignedIn, 0);
      onStatus();
    });
    window.addEventListener('online', flush);
    onStatus();
    if (session) options.onSignedIn();
  }

  return {
    enabled,
    init,
    queue,
    flush,
    pull,
    pass,
    userId: () => session?.user?.id || null,
    email: () => session?.user?.email || null,
    signedIn: () => Boolean(session),
    lastSyncedAt: () => lastSyncedAt,
    pendingCount: () => Object.keys(readQueue()).length,
    sendCode: email => client.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } }),
    verifyCode: (email, token) => client.auth.verifyOtp({ email, token, type: 'email' }),
    signOut: () => client.auth.signOut()
  };
})();
