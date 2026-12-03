# Setting up accounts and cloud sync (Supabase)

Orbit runs without this: with empty keys in `config.js`, everything stays on the device as before. These steps turn on email sign-in and cloud sync. They take about 15 minutes.

## 1. Create the project

1. Sign up at [supabase.com](https://supabase.com) (the free plan is enough to start).
Already done (Dec 3, 2026): project `scoreleap` (ref `wjfdmjbevppthvpzdcya`, East US) in the Sandbox Digital Labs organization, with the table, URLs and keys below set up. These steps are kept for reference.

2. **New project.** Name it `scoreleap`, choose a strong database password (keep it in your password manager, the app doesn't need it), and pick the region closest to most students (for the US East Coast, `East US (North Virginia)`).

## 2. Create the table

1. Open **SQL Editor → New query**.
2. Paste all of [`supabase/schema.sql`](../supabase/schema.sql) and click **Run**. It should say "Success. No rows returned".

## 3. Email sign-in

Out of the box, Supabase emails a **sign-in link**. The app handles it: opening the link on the same device signs the student in.
A typed **6-digit code** works better inside the installed app, because a link opens the browser instead. The app already has a code box, but Supabase only lets you change the email to include a code after a custom email sender is connected (step 4). Then:

1. **Authentication → Emails → Templates → Magic link or OTP**: add the code to the body, for example `<p>Or enter this code in the app: <strong>{{ .Token }}</strong></p>`.
2. Do the same for **Confirm sign up**, so a brand-new email also gets a code.

**Authentication → URL Configuration** must list every address the app runs at. It is set to: Site URL `https://resp76.github.io/orbit-sat-math-tutor/`, plus redirect URLs `https://resp76.github.io/orbit-sat-math-tutor/**`, `https://scoreleap.app/**` and `http://localhost:4173/**`.

## 4. Before real students use it: your own email sender

Supabase's built-in email is only for testing and sends just a few emails an hour. Before launch, connect a sender such as [Resend](https://resend.com) (free for 3,000 emails/month) under **Authentication → Emails → SMTP Settings**, sending from an address on `scoreleap.app`. Resend shows the DNS records to add in Cloudflare.

## 5. Connect the app

1. **Project Settings → API Keys**: copy the **Project URL** and the **publishable** key (`sb_publishable_…`).
2. Put them in `config.js`:

   ```js
   window.ORBIT_CONFIG = {
     supabaseUrl: 'https://YOUR-PROJECT.supabase.co',
     supabaseAnonKey: 'eyJ...'
   };
   ```

The anon key is designed to be public. Row-level security in `schema.sql` is what keeps each account's data private. Never put a **secret** key (`sb_secret_…`, formerly service_role) or the database password in the app.

## Good to know

- Free projects pause after a week with no activity. Opening the dashboard wakes them; once students use the app daily it stays awake. The $25/month Pro plan never pauses.
- To see who signed up: **Authentication → Users**. To see synced learners: **Table Editor → learners**.
