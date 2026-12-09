# Orbit SAT Math — Change Log

Newest first. Add an entry for every app change.

## 2026-12-09 — Fixes from the December 7 QA retest (SL-06, SL-20 to SL-27)

- Every missed question now says what the student answered ("You chose B, 800π" or "You entered 4"), in the practice feedback and on every Review card, including diagnostic misses and grid-ins. The tailored note about the mistake still follows when there is one (SL-06).
- If the student opened the hint, the feedback no longer repeats it as "Remember" (SL-20).
- Grid-in boxes (practice, diagnostic, timed tests) hold at most 5 characters, or 6 when the first is a minus sign (SL-21).
- Diagnostic results name every domain tied for the lowest result instead of picking one silently (SL-22).
- "1 question practiced today" is singular (SL-23).
- Study history labels misses "Missed" instead of "Review" (SL-24).
- The onboarding heading is "Let’s find your starting point." instead of a hardcoded 680 goal (SL-25).
- The drinks-sold scatterplot now uses "Hours of sunshine" (0–10) instead of "Temperature (°F)". Only that label text changed; no question's numbers or ID moved (SL-26).
- SL-27 checked, no change: the "review N of 4" counter advances after each correct spaced review on or after its due day (`reviewSchedule()` in app.js).
- Service worker cache is now `orbit-tutor-v11-qa-retest`.

## 2026-12-08 — Promo codes at checkout (free testers)

- The Stripe webhook now unlocks the pass for $0 checkouts (`payment_status = no_payment_required`), so a 100%-off promotion code like a tester code grants the pass the same way a paid checkout does.
- `docs/PAYMENTS_SETUP.md` has a "Promo codes" section: how to create a limited tester code and turn on "Allow promotion codes" on the Payment Links.

## 2026-12-06 — Fixes from the December 5 QA report (SL-01 to SL-20)

- Review: "Questions recovered" now counts only questions that were missed and later answered correctly, not first-try correct answers (SL-01).
- Diagnostic misses (Math and Reading & Writing) now go into Review and the 1/3/7/21-day spaced review, like practice misses. Learners who already took a diagnostic see its misses there too (SL-02).
- Grid-ins: the Math diagnostic now has two grid-in questions (a fraction and a whole number), with the same answer-box rules as practice. Smart mix and Mixed review include a grid-in at least every fourth Math question (SL-03).
- Minutes are rounded to one decimal on Progress and the weekly view (SL-04).
- "Best growth area" appears only once a domain shows real improvement (8+ answers over 2+ days, 10+ points better in the second half). Until then the card shows "Current focus" (SL-05).
- Wrong-answer notes for near misses now match the skill. Mean questions talk about adding and dividing, geometry about formulas, and so on, instead of one generic "substitute it back" line. Generated in `tools/generate-questions.mjs` after all passes, so no question's numbers or ID changed (SL-06).
- A practice session avoids repeating a skill already practiced that day while other skills are available (SL-07).
- Smart mix draws from all four domains, weighted toward weaker ones. After the diagnostic, the first session starts on All domains. The focus picker says it limits practice to one area (SL-08).
- Onboarding score fields start empty and optional. Home and Progress say "not entered" instead of showing 540 as a "reported" score; an entered score is labeled "you entered" (SL-09).
- The PIN must be 4 to 8 digits at onboarding and in settings; non-digits are dropped as you type (SL-10).
- Landing page: the free plan says 10 questions take about 10 to 15 minutes and what happens after the limit (SL-11). The Season Pass buttons open the in-app pass screen for the plan the parent picked (`app/?plan=full` or `?plan=math`) after a free profile is set up (SL-12). The comparison table shows both prices, $39 full SAT or $29 Math only; the report asked for the retired $15 extension, which is not coming back (SL-13).
- Diagnostic results say the check is for placement only, not a score estimate, and that misses are in Review (SL-14).
- The pass screen says "The free plan includes…" instead of "Free accounts keep…" (SL-15).
- Scatterplots whose question asks about an x-value past 10 extend the x-axis to include it (SL-16).
- The Advanced Math resource is now Khan Academy Algebra 2 instead of a second "Algebra" link (SL-17).
- The landing page uses the app's domain names: Algebra, Advanced Math, Problem-Solving & Data, Geometry & Trigonometry (SL-18).
- New branded `404.html` with a link home (SL-19).
- "Tutor hint:" has its colon and space. The feedback no longer repeats the hint as "Remember" when the rule is shown, and the scatterplot, margin-of-error and unit-conversion hints nudge instead of giving the method away (SL-20).
- Service worker cache is now `orbit-tutor-v10-qa-fixes`.

## 2026-12-04 — Timed Reading & Writing practice tests

- Practice → Timed practice now works in Reading & Writing: one 27-question module in 32 minutes, or the full 54-question section in two modules, like the digital SAT. Module 2 is harder with 18 or more right in Module 1 (Scoreleap's cutoff), easier otherwise.
- Each module follows the SAT domain mix (8 Craft & Structure, 7 Information & Ideas, 7 Conventions, 5 Expression of Ideas), grouped by question type in the real test's order, easier first within each group. Passages show on every question and in the review.
- 300 new SAT-length Reading & Writing questions (RW-1401 to RW-1700) for the timed tests: one passage each, median 60 words and up to 122 (the drill bank's median is 32), across all 11 skills in SAT proportions. Module 1 and the harder Module 2 use them; the easier Module 2 uses drill questions. They stay out of everyday practice so tests remain new, and come back through review and the mistake journal. Source and format: `tools/reading-writing/sat-length/`.
- Labeled a practice test with no predicted score until results can be compared with real SAT scores.
- Needs the Full SAT pass; a Math-only pass gets an upgrade prompt. Past tests and progress show each subject's tests separately. Tests saved before today count as Math.
- Only one timed test runs at a time; switching subjects mid-test shows a link back to it.
- Landing page and pass dialog mention timed Reading & Writing; the landing page now counts 1,700 Reading & Writing questions. Service worker cache is now `orbit-tutor-v9-rw-timed`.

## 2026-12-04 — Two Season Passes: Full SAT $39 and Math-only $29

- The pass dialog offers Full SAT ($39, Math + Reading & Writing) and Math only ($29), both one-time and good through June 5, 2027. The $15 extension is gone.
- A Math-only pass makes Math unlimited; Reading & Writing keeps 10 free questions a day, with an "Add Reading & Writing" upgrade.
- Passes bought before today count as Full SAT, so early buyers get Reading & Writing free.
- `supabase/passes-two-tiers.sql` adds `passes.scope` and `grant_season`; the webhook reads the Payment Link's `kind` metadata. Setup steps in `docs/PAYMENTS_SETUP.md`.
- Landing page: new hero ("Stop guessing what to study for the SAT."), three pricing cards, FAQ and terms for both passes. "New" label on the Reading & Writing switch.

## 2026-12-04 — Reading & Writing section

- New Math / Reading & Writing switch at the top of the app. Reading & Writing has its own 16-question diagnostic, smart practice by domain, mistake review, spaced review and progress, and remembers the learner's choice.
- 1,400 original Reading & Writing questions in `app/questions-rw.js`, built by `tools/build-rw-questions.mjs` from `tools/reading-writing/questions.json`. Passages show tables, paired texts (Text 1/Text 2), student notes and fill-in blanks.
- 530 questions had giveaway wrong answers rewritten before release; review and originality check in `docs/READING_WRITING_PROVENANCE.md`.
- Timed modules stay Math-only for now. The free tier's 10 questions a day are shared across both subjects; the Season Pass covers both.

## 2026-12-04 — Question bank grows to 1,400

- Added 654 generated questions (487 multiple choice, 167 grid-in) from 61 new templates in `tools/generate-questions.mjs` (a third and a fourth pass). The bank is now Algebra 490, Advanced Math 490, Problem-Solving and Data Analysis 210, Geometry and Trigonometry 210, which matches the digital SAT's 35/35/15/15 weighting. Difficulty: 306 foundation, 695 medium, 399 advanced.
- New skills include number of solutions, linear equations in two variables, interpreting linear models, perpendicular lines, systems of inequalities, solving formulas for a variable, compound inequalities, comparing linear rates, discriminants, factoring, the remainder theorem, rational exponents, compound interest, exponential models, line-and-parabola systems, completing the square, rational expressions, function shifts, radicals, reverse percents, combined means, sampling estimates, density, polygon angles, cone and sphere volume, special right triangles and scale factors.
- Every answer was re-solved by a separate script that reads only the question text (0 mismatches), and the new questions were compared with 632 official Question Bank items (see `docs/QUESTION_PROVENANCE.md`).
- The earlier 580 generated questions are byte-for-byte unchanged, so saved progress and review history still match.
- Landing page now says 1,400 questions. Service worker cache is now `orbit-tutor-v8-1400-questions`.

## 2026-12-04 — Originality check on the hand-written questions

- Compared all 166 questions in `app.js` against 1,079 official SAT math questions from College Board's Question Bank. None was copied. Rewrote 4 questions and 2 templates (10 more items) whose setup was close to an official question; answers, difficulty and skills are unchanged. Details in `docs/QUESTION_PROVENANCE.md`.
- Reworded the gym and bacteria templates in `tools/generate-questions.mjs` for the same reason and regenerated `questions-extra.js` (numbers and answers identical).
- Service worker cache is now `orbit-tutor-v7-originality` so phones pick up the new wording.

## 2026-12-03 — Landing page and scoreleap.app

- New landing page for parents at `/`: how it works, why not just Khan Academy or Bluebook, pricing, FAQ.
- Privacy policy (`privacy.html`) and terms with the 14-day refund policy (`terms.html`), linked from the Season Pass dialog.
- The app moved to `/app/` (files under `app/`); the service worker cache is now `orbit-tutor-v6-scoreleap-app`.
- `CNAME` serves the site at https://scoreleap.app.

## 2026-12-03 — Checkout continues after sign-in

- Tapping "Get the Season Pass" while signed out now opens sign-in with a note, and goes straight to checkout once the code (or email link) signs you in. No second tap needed.

## 2026-12-03 — Real payments

- `config.js` now uses the live Stripe payment links ($29 Season Pass, $15 extension, tax included).

## 2026-12-03 — Season Pass (paywall)

- Free accounts keep the diagnostic, progress and 10 practice questions a day. A $29 one-time Season Pass unlocks 3 months of unlimited practice and timed practice tests for every learner on the account; a $15 extension adds 3 more months.
- Payment through Stripe Payment Links; a Supabase Edge Function (`supabase/functions/stripe-webhook`) records the payment and the pass end date (`supabase/passes.sql`). See `docs/PAYMENTS_SETUP.md`.
- The paywall only turns on when `config.js` has a Season Pass link. Currently Stripe test-mode links.

## 2026-12-03 — Sign-in by emailed code

- Sign-in emails now come from noreply@scoreleap.app (Resend) and include a one-time code. The account dialog asks for the code first; the link in the email still works on the same device.

## 2026-12-03 — Accounts and cloud sync (optional)

- Email sign-in through Supabase, by sign-in link (Supabase default email) or one-time code (once a custom email sender is set up). Turned on by filling in `config.js`; with it empty the app stays local-only, exactly as before.
- One account (a parent or a student) holds every learner on the device. Progress syncs to the account and appears on any device that signs in.
- Offline-first: progress is always saved on the device first and uploaded when online. For each learner the newer copy wins.
- Deleting a learner removes it on the account's other devices too.
- New files: `cloud.js` (sync), `config.js` (public keys), `supabase/schema.sql` (table and row-level security), `docs/SUPABASE_SETUP.md`.
- The service worker never caches account requests.

## 2026-12-02 — Standalone repository

- Imported the SAT web app into `resp76/orbit-sat-math-tutor`, at the repository root.
- Preserved all questions, application behavior, generator, and existing change history.
- Updated setup documentation for this standalone repository.
- Isolated offline cache names from the previous site to prevent the two service workers deleting each other's caches.
- Kept learner storage keys unchanged. The old site remains available during migration.

## 2026-09-28 — Grid-in questions, full adaptive section, spaced review, and new skills

Ideas came from reviewing [jsrinivasan1/SAT-practice](https://github.com/jsrinivasan1/SAT-practice) (grid-in questions, adaptive Module 2) and [open-spaced-repetition](https://github.com/open-spaced-repetition/ts-fsrs) (spaced review). No code, questions, or libraries were copied or added. A search for a reusable SAT question bank found none: the College Board Question Bank's terms forbid reposting its questions, and community copies of it are © College Board. All new questions are generated by `tools/generate-questions.mjs`, with answers computed from each question's numbers.

**Question bank: 566 → 746**
- 120 grid-in questions (30 per category). The student types the answer instead of choosing one, as in about a quarter of real SAT Math questions.
- 60 new multiple-choice questions on five new skills:
  - Advanced Math: absolute value equations, and reading a parabola's graph (drawn on a coordinate grid)
  - Problem-Solving & Data: two-way tables (conditional probability), scatterplots with lines of best fit (predictions and residuals, drawn as a chart), and margin of error
- These skills also appear as grid-in questions.
- The original 566 questions are unchanged, so existing progress still lines up.

**Grid-in answers follow the digital SAT answer-box rules**
- Whole numbers, decimals, and fractions, such as 7/2 or 3.5, are accepted, as are equivalent fractions like 14/4.
- Up to 5 characters, or 6 with a minus sign. Mixed numbers like 3 1/2 are rejected with an explanation and don't count as an attempt.
- A repeating decimal must fill the box: .6666 or .6667 count for 2/3, but .67 doesn't, and Orbit explains why.
- An answer preview appears as you type. Typing a common wrong answer shows the same mistake-specific explanation as in multiple choice.

**Full Math section** (Practice → “Timed practice: module or full section”)
- 44 questions in two 35-minute modules, each with 22 questions (about 6 grid-in) in SAT domain proportions.
- Module 2 adapts: 14 or more right in Module 1 gives a harder Module 2 (mostly advanced questions); otherwise it's easier (mostly foundation and medium). This cutoff is Orbit's; College Board doesn't publish its own.
- Module 2 never repeats Module 1 questions. Results show the total, each module's score and version, domains, and a question-by-question review.
- Single timed modules are still available, and now include grid-in questions too.

**Spaced review of missed questions**
- A missed question comes back after 1 day, then 3, 7, and 21 days after each correct review. Four correct reviews in a row and it counts as mastered. Another miss starts the ladder again.
- Retrying early, before the review is due, doesn't move a question up the ladder.
- New “Spaced review” practice mode, a “due for spaced review” button on Today when questions are due, and a Spaced review panel and per-question schedule in the Mistake journal.
- The schedule is worked out from existing answer history, so it covers questions missed before this update.

**Wording fix for generated questions**
- When a randomly chosen number was 0, some questions showed it literally, for example “9x + 0 = 4x + 55” or “y = (x − 6)² + 0”. Zero terms are now left out (“9x = 4x + 55”), and “27 / (x + 0)” reads “27 / x”.
- Negative numbers after a minus sign are now written properly. Factors read “(x + 3)” instead of “(x − -3)”, and slope work reads “5 − (−3)” instead of “5 − -3”.
- Only wording changed in the affected existing questions (in prompts, hints, and explanations). Their answers, options, and IDs didn't change, so saved progress still matches.

**Other**
- Offline cache bumped to `orbit-sat-v7-gridin`.

## 2026-09-27 — Mistake feedback, timed practice modules, and geometry diagrams

These ideas came from reviewing three open-source projects. No code or questions were copied from any of them.
- [sugarforever/math-coach](https://github.com/sugarforever/math-coach) (MIT): its tutoring rules led to naming the rule behind every answer, pinpointing the exact mistake, and drawing the picture.
- [Anas099X/OpenSAT](https://github.com/Anas099X/OpenSAT): its practice-test generator led to the timed module. Its question database was not used. Some entries appear to be official College Board questions, and some AI-written ones are wrong.
- [Hemit99123/dailysat](https://github.com/Hemit99123/dailysat): nothing was taken. It has no license file and its seed questions are placeholders.

**Feedback on the specific mistake**
- All 400 generated questions now say why each wrong answer is tempting, for example: “You divided the whole $190 by $15 without first taking out the $40 sign-up fee.” It shows after a wrong answer, in the mistake journal, and in module reviews.
- Every generated question names the rule it uses, for example “Zero-product property: if (x − r)(x − s) = 0, then x = r or x = s.”
- The prompts, options, and answers of the 400 questions are unchanged, so existing progress still lines up.

**Timed practice module** (Practice → “Timed module: 22 questions, 35 min”)
- 22 questions in 35 minutes, the length of one digital SAT Math module.
- Questions follow the SAT domain split (8 Algebra, 8 Advanced Math, 3 Problem-Solving & Data, 3 Geometry & Trigonometry), prefer questions the learner hasn't seen, and get harder through the module.
- No hints during the test. Learners can skip, go back, mark questions for review, jump from a question grid, and use keys 1–4.
- The countdown keeps running if the learner leaves the page or reloads, and the module is scored automatically at 0:00.
- Results show the score, time, and a per-domain breakdown, plus a question-by-question review with the mistake note and rule. Every answer is saved to the learner's history and mistake journal. The last five modules can be reopened.
- Scores are shown as practice accuracy, not an estimated SAT score.

**Geometry diagrams**
- 76 geometry questions now include a labeled diagram: right triangles (Pythagorean theorem, missing leg, trigonometry with θ), triangle area with dashed height, triangle angles, rectangles, circles, and arc-length sectors.
- Diagrams are drawn from each question's own numbers, to scale where readable. Otherwise they carry “Note: figure not drawn to scale.”
- Each diagram has a screen-reader description.

**Other**
- Fixed the Practice sidebar showing the “Focus domain” and “Difficulty” labels above the wrong dropdowns.
- `questions-extra.js` is now minified, so it is 264 KB instead of 300 KB despite the new fields.
- Offline cache bumped to `orbit-sat-v6-modules`.

## 2026-09-27 — Free study resources and Desmos strategy

Sourced from the Mathematics, Statistics, SAT, and STEM-tools sections of [StudentSuite/awesome-study-resources](https://github.com/StudentSuite/awesome-study-resources) (MIT). That repo is a link list, so what was added here is links, not copied content. Only resources tagged free and from well-known publishers were used. Community or unknown sites were left out.

- **Formula guide & study tips** (under every question) now includes:
  - A Desmos strategy tip, since a Desmos graphing calculator is built into every Math question on the digital SAT.
  - Free resources for the question's category, plus Khan Academy's official Digital SAT course and the Desmos calculator.
- **Progress page:** new "Study resources" panel listing the free resources for all four categories.
- Resources by category:
  - Algebra and Advanced Math: Paul's Online Math Notes (Lamar University)
  - Problem-Solving & Data: Khan Academy Statistics & Probability, Seeing Theory (Brown University), OpenIntro Statistics
  - Geometry & Trigonometry: GeoGebra Geometry, Mathigon
  - Every category: Khan Academy Official Digital SAT, Desmos Graphing Calculator
- Links are listed in `RESOURCES` in `app.js`. Edit that list to add or remove one.

## 2026-09-27 — 400 new questions and multiple learners

**Question bank: 166 → 566 questions (+100 per category)**

| Category | Before | Added | Now |
|---|---|---|---|
| Algebra | 51 | 100 | 151 |
| Advanced Math | 54 | 100 | 154 |
| Problem-Solving & Data | 5 | 100 | 105 |
| Geometry & Trigonometry | 56 | 100 | 156 |

- New questions live in `questions-extra.js`, generated by `tools/generate-questions.mjs`. Answers are calculated from each question's numbers, not typed by hand, and distractors are based on common mistakes.
- Each category uses 10–12 skill templates across foundation, medium, and advanced difficulty. Every question has a hint and a worked explanation.
- To change or add generated questions, edit the templates and run `node sat/tools/generate-questions.mjs`. The script refuses to write the file unless every category has exactly 100 questions, all prompts and IDs are unique, and every question has four distinct options.
- Original hand-written questions in `app.js` are unchanged.

**Multiple learners on one device**

- A "Who's studying?" screen lists every learner on the device. "Add a new learner" runs the normal onboarding.
- Each learner has separate progress, mistakes, goals, and study history.
- Optional 4–8 digit PIN per learner, set during onboarding or changed in Learner settings. It is stored as a SHA-256 hash, never as plain text.
- Learner settings now has "Switch learner". "Erase all study data" is now "Delete this learner" and only removes the signed-in learner.
- With a single learner and no PIN, the app still opens straight to that learner, as before.
- Existing progress from the single-learner version moves into the first learner profile automatically.
- Limit: profiles are per browser/device. Progress does not sync between devices, and the PIN keeps learners out of each other's profiles on a shared device but is not account security.

**Other**

- Offline cache bumped to `orbit-sat-v5-learners` and now includes `questions-extra.js`.

## 2026-09-27 — Guided practice and bank expansion

- Improved guided practice, reflection notes, difficulty controls, and progress reporting.
- Expanded the bank to 166 questions (including 120 coached questions) and fixed question-bank loading and duplicate question IDs.
- Refreshed the offline cache for the larger bank.

## 2026-09-05 — Initial release

- Orbit SAT Math web app: onboarding, 8-question diagnostic, smart practice, mistake journal, and progress view.
- Installable offline PWA (`manifest.webmanifest`, `sw.js`).
