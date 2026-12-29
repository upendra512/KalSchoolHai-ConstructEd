# SkillBack — AI Independence Lab
**ConstructEd 2026 | Zero-cost, privacy-first learning prototype.**

[Open the live application](https://upendra512.github.io/SkillBack/) · [Narrated demo (2:40)](https://github.com/upendra512/SkillBack/releases/tag/v3.2.0) · [Submission write-up](SUBMISSION_READY.md) · [Evaluation protocol](SKILLBACK_EVALUATION.md) · [Initial adult pilot](SKILLBACK_PILOT.md) · [AI model card](SKILLBACK_AI_MODEL.md) · [Competitive landscape](SKILLBACK_COMPETITORS.md) · [Live reviewer guide](SKILLBACK_REVIEWER.md)

AI assistance can improve immediate output without necessarily improving independent capability. SkillBack offers a structured way to explore that difference and practise independent skills. It is neither a cheating detector nor an IQ/clinical assessment.

## Try it
1. Try **AI prompt preflight**: enter a prospective AI request, explicitly confirm your task permits AI, and analyse it with our locally trained intent model. Review the coaching rewrite. Optional browser-native Gemini Nano can generate one guiding question on compatible devices. Choose one of six skill domains in the new practice panel to start directly from preflight. The prompt is not stored alongside the session.
2. Complete two independent baseline tasks. No in-app hints are available.
3. Try two matched assisted-practice tasks: choose a guiding question, hint, scaffold, worked answer, or none. All help is authored; it is not a live AI model.
4. Complete two new independent transfer tasks. Self-report any external AI use; those attempts are excluded from independent scores.
5. Review the transparent score contrast; try the two distinct recovery forms.
6. Return after 24 hours for delayed retention tasks. The app never accelerates real retention.
7. Explore **Reasoning lab**: 12 two-tier cases (24 distinct scenarios) and 12 interactive counterexamples. Lock an answer, choose a rationale, predict a counterexample before reveal, and apply it to a fresh transfer problem. The separate reasoning map counts first eligible matched cases, not mastery.
8. Export your evidence. The educator view replays independently supplied main assessment and reasoning JSON receipts. Compatible overlapping main-assessment snapshots are merged; conflicting histories are excluded. Counts distinguish actual support from matched phase completion. Use consent and preserve privacy.
9. After the first successful online load and offline cache installation, the core app and supervised AI work without network access. Optional Gemini Nano still depends on the browser model being available.

## Architecture
Dependency-free native JavaScript ES modules, accessible responsive HTML/CSS, local storage, deterministic assessment logic. The supervised prompt-intent model runs locally. Optional browser-native generative coaching needs a compatible Chrome browser and possibly a browser-managed download; no paid endpoint. No login, database, subscription or credit card. This choice supports reproducible static hosting under a zero-money constraint.

- `skillback/content.mjs`: 12 original matched task families × 5 variants = 60 tasks.
- `skillback/engine.mjs`: immutable event records, assistance disclosure, delayed gate, scoring, recommendations, evidence validation/export.
- `skillback/reasoning-content.mjs`, `skillback/reasoning-engine.mjs`, `skillback/reasoning-ui.mjs`: 12 reason/transfer scenario pairs, predict-before-reveal counterexamples, replayable locked decisions and independent two-tier observations.
- `service-worker.js`: versioned same-scope public app-shell cache only; no learner data, no external fetch interception. Bump cache version when changing core files. Close other open SkillBack tabs and reopen to activate an updated cached build.
- `skillback/app.mjs`: learner lab, skill recovery, advisor, dashboard, educator import and research.
- `skillback/style.css`: responsive futuristic dashboard.
- `skillback/extension/`: optional, no-host-permissions manual preflight popup, shared trained classifier and local LLM adapter; [installation](skillback/extension/README.md). Not a published extension.
- `skillback/tests/`: unit/content/integrity and real browser smoke tests.

## Run locally
```sh
python -m http.server 8765
# open http://localhost:8765/
node --test skillback/tests/*.test.mjs
python -m pip install playwright
python -m playwright install chromium
python skillback/tests/browser.py
python skillback/tests/extension.py
```
Release 3.1 passed all 193 Node tests, real Chromium end-to-end checks (including two-tier reasoning, counterexample prediction, educator replay and offline reload), and installed Manifest V3 extension verification at commit `fe40231fc30772c638be796a53db582864561901`: [AI and extension CI](https://github.com/upendra512/SkillBack/actions/runs/52368306906) and [browser and legacy CI](https://github.com/upendra512/SkillBack/actions/runs/52368306612). Synthetic prompt benchmark: 23/24 correct, one abstention, not human validation. The test suite never uses a paid provider. The browser script runs real scripted fixtures, not human learners, and advances its test clock to exercise the retention gate. It is not a measured 24-hour outcome.

Release 3.2 passes all **202 Node tests**, real Chromium preflight-to-baseline and snapshot reconciliation/conflict-quarantine checks, installed MV3 extension, offline and mobile UI, and legacy checks at commit `f82f6c275c72b722d719e494324d38e106b031d8`: [AI and extension CI](https://github.com/upendra512/SkillBack/actions/runs/52371705808), [browser/legacy CI](https://github.com/upendra512/SkillBack/actions/runs/52371705888). These are scripted engineering checks, not additional learner evidence.

## Measurement
Assisted score includes solution-exposed tasks. Independently scored attempts require no recorded assistance and no self-reported external AI. A full score contrast requires two eligible items in each of baseline, assisted and transfer. Gap = assisted − transfer percentage points; independent change = transfer − baseline. The gap is descriptive, **not causal evidence of AI dependency**. Two tasks per phase do not establish mastery; difficulty equivalence is author-designed, not empirically validated. Confidence Brier score is descriptive. The device clock, repeated forms and intervening practice can affect results. No supervision or monitoring can establish whether the learner used outside help.

Data is local to your browser. Reflection text is excluded from export; timestamps and task responses are included in JSON, and recipients must handle them with consent. Reasoning exports contain only structured choices, confidence, disclosed assistance and timestamps; not free-text prompts. First-case aggregate evidence excludes repeated and externally aided cases. No personally identifying data is required. Educator results are session-level, not unique students. Compatible prefixes are merged by domain, creation time and seed; divergent histories are excluded. Different session identities can still represent the same person; exported answers can be modified, and reconciliation is not proof of authorship. English task content has optional Hindi guidance, not a complete Hindi translation.

## Research and prior work
- Bastani et al. (2025), [Generative AI without guardrails can harm learning](https://doi.org/10.1073/pnas.2422633122).
- [OECD Digital Education Outlook 2026](https://www.oecd.org/en/publications/oecd-digital-education-outlook-2026_062a7394-en.html).
- [HEPI 2026 Student GenAI Survey](https://www.hepi.ac.uk/reports/student-generative-ai-survey-2026/).
- [Agarwal et al., retrieval practice systematic review](https://eric.ed.gov/?id=EJ1319572).

This replaces the earlier ConstructEd notice-literacy concept in the root app. [Original exercise remains available](./constructed-practice.html) and Git history is preserved. AI assistance was used for ideation, implementation, authored practice drafts, tests and documentation. Real-world learning effectiveness has not been established. No fabricated feedback or clinical/intelligence claims. A single consented adult practice session is reported in aggregate only in [initial pilot](SKILLBACK_PILOT.md); it does not establish human learning gains or causality.

## Competition
[ConstructEd 2026](https://constructed-2026.devpost.com/) allows prior work and requires a project write-up; the stated deadline is Dec 28 at 11:45 PM CST (Dec 29 at 11:15 AM IST). The entrant must review the description and actually submit on Devpost. This repository is not itself a submission.
