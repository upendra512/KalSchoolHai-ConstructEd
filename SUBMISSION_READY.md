# SkillBack — The AI Independence Lab
Review and edit before submitting. No entry is claimed submitted.

## Inspiration
AI can help students deliver polished work while the skill they meant to practise remains weak. In a high-school mathematics field experiment, unrestricted GPT-4 access improved practice grades while subsequent unassisted grades were lower than those of students without access. Carefully designed tutoring largely mitigated the negative learning effect. The finding is context-specific; it does not establish a decline in IQ or intelligence. We wanted a way for learners to distinguish supported task completion from independently available skill, without banning AI or accusing students of cheating.

## What it does
SkillBack is a local-first independent-learning lab. Six skill domains offer twelve matched task families and sixty authored variants. Students complete an independent baseline, assisted practice with five assistance levels, immediate independent transfer, and a delayed review that unlocks the next day. Before invoking AI, students can analyse a planned request with an actual on-device supervised intent model (80 authored training examples) and turn it into a bounded coaching prompt, either on the website or through the optional zero-permission browser extension. A browser-native generative coach is available on eligible Chrome devices. Recovery exercises and a learning-goal delegation advisor turn learning evidence into actionable practice. A private dashboard compares recorded scores, while optional evidence exports allow educators to review session-level results with consent. The separate Reasoning Lab introduces 12 two-tier cases, 24 distinct scenarios and 12 interactive counterexamples. It locks the answer and confidence before revealing rationale choices; then the learner predicts a counterexample before reveal and attempts a fresh transfer scenario. A correct answer with a different rationale is not counted as aligned evidence. Outside-assisted and repeated case exposures are excluded from the first-case map. The core app and supervised model can run offline after cache installation.

## What makes it different
Rather than simply replacing an unrestricted chatbot with a tutor, SkillBack connects the decision **before** AI use with what a learner can do independently **after** assistance. We focus on preserving the skill being learned, not punishing AI usage. Existing examples include guarded coding tutors, misconception diagnostics, prompt reflection tools and claim-verification systems; we do not claim worldwide novelty. The prototype combines matched assessments, programme-controlled assistance, fresh transfer, separate delayed retention, two-tier answer/rationale evidence, predict-before-reveal counterexamples, and adaptive recovery. It intentionally supports appropriate AI use, not the reduction of all AI use.

## How we built it
Dependency-free HTML, CSS and ES modules, deterministic scoring, local storage and inspectable guidance rules. No paid AI API or hosting is required. The five assessed assistance levels use authored hints/worked examples for repeatability. Outside assessments, actual supervised Naive Bayes inference on 80 synthetic examples classifies prospective requests locally; an optional Chrome Prompt API adapter supports on-device Gemini Nano coaching with no paid API. Actual Gemini Nano generation is not verified on this runner, which reports the native model unavailable; the local classifier operates regardless. Optional external AI use is self-reported; the web application cannot enforce independence or observe outside tools.

## Evaluation and limitations
Software regression tests cover item integrity, state transitions, scoring, exclusion of external-use attempts, delayed gating, recovery, evidence export and re-derivation. The previous verified implementation at commit `4f9e8aca28ef127d68cd54aa7a081cf179e03289` passed all 152 Node test cases, the full real Chromium site flow and actual installed Manifest V3 preflight tests in [GitHub Actions run 52359146869](https://github.com/upendra512/SkillBack/actions/runs/52359146869), plus [legacy tests](https://github.com/upendra512/SkillBack/actions/runs/52359146866). On a 24-prompt synthetic holdout, the supervised model classified 23 correctly and abstained on one. This is a small engineering benchmark, not student validation. The extension demonstrated zero observed external web requests and respected the permission checkbox. The deployed preflight also correctly classified both scripted example requests. Release 3.1 passes all 193 Node tests locally and in [AI/installed-extension CI](https://github.com/upendra512/SkillBack/actions/runs/52368306906), and the [browser/legacy CI](https://github.com/upendra512/SkillBack/actions/runs/52368306612) is green at commit `fe40231fc30772c638be796a53db582864561901`. Actual Chromium tests exercise the answer lock, counterexample prediction, reasoning transfer, resume, tamper rejection, educator replay and offline reloading without network access. The reasoning evidence is validated by replay; first-case summaries exclude repeats, and the formative counterexample answer is not counted as an independent score. The implementation uses small author-designed matched forms, whose difficulty has not been psychometrically calibrated. Assisted scores include answer-level exposure, and the score contrast does not prove dependency or causal harm. No human learning gain, IQ reduction, teacher endorsement or delayed retention result has been established. **Initial adult pilot:** one self-reported genuine adult export, validated by replay and consented for aggregate publication only, recorded baseline 1/2 (50%), assisted 2/2 (100%), immediate transfer 1/2 (50%). Assisted-minus-transfer +50 percentage points; baseline-to-transfer 0 points. In-app support recorded in one of two assisted tasks; outside help was not disclosed. No delayed or recovery result. These are descriptive observations on a tiny, uncalibrated sample, not evidence of causal AI harm or learning gain. [Aggregate pilot and limitations](SKILLBACK_PILOT.md). A broader counterbalanced study remains planned.

## AI disclosure and prior work
AI assistance supported project design, code, tests, draft questions and documentation. This is the new SkillBack submission concept; the predecessor Kal School Hai's independent notice-literacy exercise remains in this repo and its history. The core product runs without a live generative model. Optional browser-native generation is separate and must not be described as verified until tested on compatible hardware.

## Demo and submission checklist
- [x] Live public prototype and source
- [x] Automated regression and real-browser checks
- [x] Actual supervised AI and installed extension verification
- [x] Competitive landscape of individually indexed submissions (official gallery unpublished)
- [ ] Video work paused at entrant request; earlier walkthrough shows the previous build
- [ ] Public demo video upload, if required by the competition
- [ ] Entrant review, competition eligibility/attestations and final Devpost submission
- [x] One consented adult practice session, aggregate only; no causal or learning-gain claim
- [ ] Additional adult feedback and real 24-hour delayed results

## Links
- AI model card: https://github.com/upendra512/SkillBack/blob/main/SKILLBACK_AI_MODEL.md
- Competitor review: https://github.com/upendra512/SkillBack/blob/main/SKILLBACK_COMPETITORS.md
- Live prototype: https://upendra512.github.io/SkillBack/
- Source: https://github.com/upendra512/SkillBack
- Evaluation plan: https://github.com/upendra512/SkillBack/blob/main/SKILLBACK_EVALUATION.md
- Tests: https://github.com/upendra512/SkillBack/actions
- Official competition: https://constructed-2026.devpost.com/
