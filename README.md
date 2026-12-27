# Kal School Hai? — ConstructEd
Bilingual practice for reading official school notices: source, date and class applicability. This standalone module extends earlier Kal School Hai? work, which was submitted separately to Winter Hacks. See [disclosure and submission notes](CONSTRUCTED.md) and the [original project](https://github.com/upendra512/kal-school-hai).

## Try it
Open `constructed-practice.html` in a browser. No backend, sign-up or network calls are required for the quiz. The historical order is not current school closure advice.

## Verify
- `node test_logic.cjs` — deterministic DOM-stub logic checks.
- `python test_practice.py` — optional Playwright browser smoke test (requires the Playwright package and Chromium browser). Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` only if using an installed executable.

Human learning outcomes have not been measured; no fabricated user feedback or deployment claim. The full historical project is linked above.

## New review and release check
The final screen includes the correct answer and explanation for each question in English or Hindi. The selected response is locked and progress is labeled for assistive technologies.
Run `node test_logic.cjs && node test_review.cjs`. Both pass locally. The browser smoke test could not launch on the current runner because the Chromium executable is missing; mobile and keyboard verification are still pending.
See [demo runbook](DEMO_RUNBOOK.md) for a two-minute real recording plan.
