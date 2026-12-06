# Orbit SAT Math

Orbit is a mobile-first SAT Math coach designed around a learner moving from a 540 starting score toward a 680 goal. The same source runs as a browser-based web app, an installable offline PWA, and the web layer for dedicated Capacitor iOS and Android apps.

## Run the web app

From the project root:

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173/` for the landing page and `http://localhost:4173/app/` for the app.

## Site layout

- `/` (`index.html`, `site.css`): the landing page for parents.
- `/privacy.html` and `/terms.html`: privacy policy, terms and the 14-day refund policy.
- `/app/`: the study app and PWA (service worker scope `/app/`).
- `CNAME`: serves the site at https://scoreleap.app.

On iPhone or iPad, use Safari’s **Share → Add to Home Screen**. On Android, use the browser’s **Install app** action. The service worker makes the core experience available offline after its first successful load.

## GitHub Pages

In repository Settings → Pages, choose **Deploy from a branch**, select **main** and **/ (root)**, then save.

The site is served at https://scoreleap.app (custom domain, `CNAME`), with the app at https://scoreleap.app/app/. DNS is on Cloudflare: the apex `A`/`AAAA` records point at GitHub Pages and are set to **DNS only** (grey cloud) so GitHub can issue the HTTPS certificate.

## Repository scope

This repository contains the standalone web app and installable PWA, imported from `resp76/promptcept-site/sat/`. Native Capacitor wrappers were not present in that source repository and are not included here. Earlier Git history remains in the source repository; `CHANGELOG.md` preserves the app's change notes. The previous site is retained during migration.

Learner data remains in browser local storage, not in this repository. Optional accounts and cloud sync can be turned on with Supabase; see `docs/SUPABASE_SETUP.md`. The Season Pass paywall (Stripe) is described in `docs/PAYMENTS_SETUP.md`. The GitHub Pages addresses share an origin, and storage keys are unchanged; use the same browser and profile to retain access to existing progress. Different browsers/devices do not synchronize.

## Product behavior

- Onboarding score fields start empty (both optional). The app only shows a Math score the learner entered, and never estimates one.
- The diagnostic uses ten original questions spanning all four SAT Math domains, two of them grid-in. It places the study path and is not a score estimate. Its misses go straight into Review and spaced review.
- Smart mix draws from all four domains, weighted toward the weaker ones, avoids repeating a skill within a day, and includes a grid-in at least every fourth Math question.
- Hints precede explanations, and missed questions enter a retry journal.
- Multiple learners can share a device. Each has a separate profile with an optional PIN. Progress, goals, and study history are stored only in local browser/app storage, per learner.
- 1,400 questions: the originals in `app.js` plus 1,234 generated ones in `app/questions-extra.js`, 287 of them grid-in (`node tools/generate-questions.mjs` rebuilds them). Algebra 490, Advanced Math 490, Problem-Solving and Data Analysis 210, Geometry and Trigonometry 210, the digital SAT's 35/35/15/15 split.
- Grid-in answers follow the digital SAT answer-box rules (fractions or decimals, 5 characters, repeating decimals fill the box).
- Missed questions return on a spaced-review schedule of 1, 3, 7, and 21 days.
- Generated questions explain why each wrong answer is tempting and name the rule behind the answer. 76 geometry questions include diagrams.
- Timed practice: a single Math module (22 questions, 35 minutes) or the full 44-question Math section, where Module 2 adapts to Module 1. Reading & Writing has the same with 27-question, 32-minute modules (54 questions for the section), grouped by question type in SAT order. All are weighted like the real test and auto-scored at 0:00. Reading & Writing Module 1 and the harder Module 2 draw on 300 SAT-length questions kept for timed tests (`tools/reading-writing/sat-length/`); the easier Module 2 uses the shorter drill questions. Reading & Writing tests are labeled practice tests with no predicted score until results can be compared with real SAT scores.
- See `CHANGELOG.md` for the full change history.
- Practice accuracy and the learner's reported score are not official SAT score predictions.
- Official scored checkpoints should be completed in College Board Bluebook.

Orbit is not affiliated with or endorsed by College Board. SAT is a registered trademark of College Board. The included practice questions are original.
