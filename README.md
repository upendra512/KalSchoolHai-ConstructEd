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
Run `node test_logic.cjs && node test_review.cjs`. Both pass locally. The real mobile Chromium browser smoke test passed on [GitHub Actions](https://github.com/upendra512/KalSchoolHai-ConstructEd/actions/runs/52164007907). Live deployed language switching and answer feedback were also verified.
See [demo runbook](DEMO_RUNBOOK.md) for a two-minute real recording plan.

[Try the live practice](https://upendra512.github.io/KalSchoolHai-ConstructEd/constructed-practice.html) · [Submission write-up](SUBMISSION_READY.md). Run `python record_demo.py` with Playwright Chromium installed to record the automated browser walkthrough (not human feedback).
