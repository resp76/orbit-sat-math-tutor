# Setting up accounts and cloud sync (Supabase)

Orbit runs without this: with empty keys in `config.js`, everything stays on the device as before. These steps turn on email sign-in and cloud sync. They take about 15 minutes.

## 1. Create the project

1. Sign up at [supabase.com](https://supabase.com) (the free plan is enough to start).
2. **New project.** Name it `scoreleap`, choose a strong database password (keep it in your password manager, the app doesn't need it), and pick the region closest to most students (for the US East Coast, `East US (North Virginia)`).

## 2. Create the table

1. Open **SQL Editor → New query**.
2. Paste all of [`supabase/schema.sql`](../supabase/schema.sql) and click **Run**. It should say "Success. No rows returned".

## 3. Turn on email sign-in codes

Students sign in with a 6-digit code from their email, which works inside the installed app (a magic link would open the browser instead).

1. **Authentication → Sign In / Providers → Email**: make sure Email is enabled. "Confirm email" can stay on.
2. **Authentication → Emails → Templates → Magic Link**: replace the body with something like:

   ```html
   <h2>Your Orbit sign-in code</h2>
   <p>Enter this code in the app: <strong>{{ .Token }}</strong></p>
   <p>It expires in one hour. If you didn't ask for it, you can ignore this email.</p>
   ```

   Do the same for the **Confirm signup** template, so a brand-new email also gets a code. `{{ .Token }}` is what puts the code in the email.
3. **Authentication → URL Configuration**: set Site URL to where the app runs (for now `https://resp76.github.io/orbit-sat-math-tutor/`, later `https://scoreleap.app`).

## 4. Before real students use it: your own email sender

Supabase's built-in email is only for testing and sends just a few emails an hour. Before launch, connect a sender such as [Resend](https://resend.com) (free for 3,000 emails/month) under **Authentication → Emails → SMTP Settings**, sending from an address on `scoreleap.app`. Resend shows the DNS records to add in Cloudflare.

## 5. Connect the app

1. **Project Settings → API** (or the **Connect** button): copy the **Project URL** and the **anon public** key.
2. Put them in `config.js`:

   ```js
   window.ORBIT_CONFIG = {
     supabaseUrl: 'https://YOUR-PROJECT.supabase.co',
     supabaseAnonKey: 'eyJ...'
   };
   ```

The anon key is designed to be public. Row-level security in `schema.sql` is what keeps each account's data private. Never put the **service_role** key or the database password in the app.

## Good to know

- Free projects pause after a week with no activity. Opening the dashboard wakes them; once students use the app daily it stays awake. The $25/month Pro plan never pauses.
- To see who signed up: **Authentication → Users**. To see synced learners: **Table Editor → learners**.
