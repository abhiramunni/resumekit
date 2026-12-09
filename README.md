# ResumeKit — Build a job-ready resume in 10 minutes

A single-file web app that builds a one-page, ATS-friendly resume with a
live A4 preview. Type on the left, watch the resume build itself on the
right. Free, private, no signup, nothing uploaded.

**Live:** https://abhiramunni.github.io/resumekit/

## What it does

- **Live A4 preview** — every keystroke updates the resume sheet on the
  right. No save button, no signup, nothing leaves your browser.
- **Three templates** — Classic (centred, serif headings), Modern (bronze
  side rule, bold name) and Compact (smaller type, two-column skills).
  Switch any time; your content stays.
- **Live ATS score (0–100)** — eight checks the screening software cares
  about: name + email + phone, a summary of 10+ words, at least one
  experience or project, at least 3 skills, half or more bullets starting
  with an action verb, half or more bullets containing a number, no photo
  on the resume, and all 7 sections filled in. Failing checks are listed
  in plain words ("Add a number to 2 more bullets").
- **One-page fit meter** — estimates the resume's lines (42 lines ≈ one
  A4 page) and warns when it spills over, with a plain-words tip.
- **Bullet coach** — action-verb starter chips (Built, Led, Shipped, Cut
  ...) insert straight into a bullet, and a "add a number" nudge appears
  under any bullet with no digit.
- **Skills with levels** — Beginner / Confident / Strong, shown as dots
  in the preview, plus 12 suggested skills for a fresher.
- **Print / Save as PDF** — one tap prints just the resume sheet
  (clean `@media print` stylesheet). Also Copy as plain text and
  Download .txt for portals that ask you to paste your resume.
- **Six plain-language guides** — one page, action verbs, numbers over
  adjectives, tailoring to each job, how ATS robots read resumes, and
  7 mistakes freshers make.
- **3-step onboarding tour** and a 4-second cinematic intro (tap to
  skip; quick version on return visits).

## The sample resume

The app ships with a clearly-marked fictional sample — "Aarav Sharma",
a B.Com graduate from Bengaluru — so you can see a finished resume at
work. Nothing here is real. Tap **Remove samples** to start blank; anything
you type yourself stays. **Erase everything** wipes it all in two taps.

## How the score is worked out

| Check | Points |
| --- | --- |
| Name, email and phone on the page | 15 |
| Summary written (aim for 20–60 words) | 15 |
| At least one experience or project | 15 |
| At least 3 skills listed | 10 |
| Half or more bullets start with an action verb | 15 |
| Half or more bullets contain a number | 15 |
| No photo on the resume (ATS reads text best) | 5 |
| All 7 sections filled in | 10 |

90+ is excellent, 70+ is strong, 45+ is getting there. These are
common-sense rules, not a guarantee of shortlisting — no template is
"ATS-proof", these are ATS-friendly checks.

## The seeded sample, by the numbers

Hand-verified: summary is 28 words; 3 experience bullets, all 3 start
with action verbs (Reconciled, Prepared, Filed) and all 3 contain a
number (120+, 15, 200+); 6 skills; 7 of 7 sections done; ATS score 100;
fit estimate 21 lines of 42 — fits on one page. A fully blank resume
scores 5 (the no-photo check only).

## Privacy

Everything is stored in your browser's localStorage. No account, no
server, no tracking. "Erase everything" wipes it all in two taps.

## Files

- `index.html` — the whole app (single file, plus the two photos below)
- `resumekit-hero.webp` — golden-hour desk photo (hero)
- `resumekit-flatlay.webp` — resume flat-lay photo (mid-page band)
- `qa-test.js` — headless jsdom QA harness (111 assertions)
- `README.md` — this file

## Run it locally

Open `index.html` in any modern browser. No build step, no server.

## QA

`node qa-test.js` — 111/111 headless jsdom assertions pass, `node --check`
clean on the extracted script, zero uncaught JS errors, zero pictographic
emoji. Three real bugs found and fixed before publish: the empty-state
branch in the preview could never show (the name line is always rendered);
the "add a number" nudge looked up the wrong bullet when an entry had
several bullets; the Add-skill button lost its listener after the editor
re-rendered (now delegated). Editing a seeded list entry no longer clears
its sample flag — Remove samples means "start blank" — while typing into
the personal/summary fields does mark them as yours, so your own name is
never wiped by Remove samples.

QA: 111/111 headless jsdom assertions pass, node --check OK, zero uncaught JS errors
