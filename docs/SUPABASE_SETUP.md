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

Sign-in emails come from `noreply@scoreleap.app` through Resend (step 4) and carry both a one-time code and a sign-in link. The code (8 digits by default) is the main path, because it works inside the installed app where a link would open the browser; the link still works on the same device.

Templates (**Authentication → Emails → Templates**), set 2026-12-03:
1. **Magic link or OTP**: subject `Your Scoreleap sign-in code: {{ .Token }}`, body shows `{{ .Token }}` large plus a `{{ .ConfirmationURL }}` link.
2. **Confirm sign up** (brand-new emails): subject `Your Scoreleap code: {{ .Token }}`, same layout.

**Authentication → URL Configuration** must list every address the app runs at. It is set to: Site URL `https://resp76.github.io/orbit-sat-math-tutor/`, plus redirect URLs `https://resp76.github.io/orbit-sat-math-tutor/**`, `https://scoreleap.app/**` and `http://localhost:4173/**`.

## 4. Before real students use it: your own email sender

Done 2026-12-03. Supabase's built-in email sends only a few emails an hour, so **Authentication → Emails → SMTP Settings** uses Resend: host `smtp.resend.com`, port 465, username `resend`, password = a Resend API key with sending access to `scoreleap.app`, sender `noreply@scoreleap.app` ("Scoreleap"). Resend's free plan covers 3,000 emails/month. The domain's DNS records (DKIM TXT `resend._domainkey`, CNAMEs `rsend` and `send`, DMARC TXT `_dmarc`) are in Cloudflare, set to DNS only. Supabase's own limit on auth emails starts at 30/hour; raise it under **Authentication → Rate Limits** before launch.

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

## Site URL and limits (2026-12-03)

- Authentication → URL Configuration: Site URL is `https://scoreleap.app/app/`; redirect URLs allow `https://scoreleap.app/**`, the old GitHub Pages address and `http://localhost:4173/**`.
- Authentication → Rate Limits: emails per hour raised from 30 to 100. Resend's free plan allows 100 emails a day, so move to a paid Resend plan before heavy marketing.
