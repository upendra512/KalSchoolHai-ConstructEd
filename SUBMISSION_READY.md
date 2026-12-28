# SkillBack — The AI Independence Lab
Review and edit before submitting. No entry is claimed submitted.

## Inspiration
AI can help students deliver polished work while the skill they meant to practise remains weak. In a high-school mathematics field experiment, unrestricted GPT-4 access improved practice grades while subsequent unassisted grades were lower than those of students without access. Carefully designed tutoring largely mitigated the negative learning effect. The finding is context-specific; it does not establish a decline in IQ or intelligence. We wanted a way for learners to distinguish supported task completion from independently available skill, without banning AI or accusing students of cheating.

## What it does
SkillBack is a local-first independent-learning lab. Six skill domains offer twelve matched task families and sixty authored variants. Students complete an independent baseline, assisted practice with five assistance levels, immediate independent transfer, and a delayed review that unlocks the next day. Recovery exercises and a learning-goal delegation advisor turn measurements into actionable practice. A private dashboard compares recorded scores, while optional evidence exports allow educators to review session-level results with consent.

## What makes it different
Rather than simply replacing an unrestricted chatbot with a tutor, SkillBack focuses on observing the distinction between independent and assisted performance across skill domains and routing learners to practice. Existing examples include guarded coding tutors, misconception diagnostics, prompt reflection tools and claim-verification systems; we do not claim worldwide novelty. The prototype combines matched assessments, programme-controlled assistance, fresh transfer, separate delayed retention and adaptive recovery. It intentionally supports appropriate AI use, not the reduction of all AI use.

## How we built it
Dependency-free HTML, CSS and ES modules, deterministic scoring, local storage and inspectable guidance rules. No paid AI API or hosting is required. The five assistance levels use authored hints/worked examples, not runtime AI output. Optional external AI use is self-reported; the web application cannot enforce independence or observe outside tools.

## Evaluation and limitations
Software regression tests cover item integrity, state transitions, scoring, exclusion of external-use attempts, delayed gating, recovery, evidence export and re-derivation. The verified implementation at commit `b02bd313e11c3df014ce19f480e7a0d86d31582b` passed all 111 Node test cases, both legacy suites and both real Chromium browser tests in [GitHub Actions run 52357468820](https://github.com/upendra512/KalSchoolHai-ConstructEd/actions/runs/52357468820). The live GitHub Pages build was also exercised through baseline, assisted practice, independent transfer and recovery recommendation. A deliberately incorrect scripted transfer response demonstrates the interface, not a measured human learning outcome. The scripted session was cleared after the walkthrough. The implementation uses small author-designed matched forms, whose difficulty has not been psychometrically calibrated. Assisted scores include answer-level exposure, and the score contrast does not prove dependency or causal harm. No human learning gain, IQ reduction, teacher endorsement or delayed retention result has been established. Our planned pilot measures independent transfer and delayed retention using fresh forms and voluntary adult participation; see SKILLBACK_EVALUATION.md.

## AI disclosure and prior work
AI assistance supported project design, code, tests, draft questions and documentation. This is the new SkillBack submission concept; the predecessor Kal School Hai's independent notice-literacy exercise remains in this repo and its history. The current product runs without a live generative model.

## Demo and submission checklist
- [x] Live public prototype and source
- [x] Automated regression and real-browser checks
- [x] Captioned 73-second screenshot-based walkthrough captured on the deployed application; private demo file prepared for review/upload
- [ ] Public demo video upload, if required by the competition
- [ ] Entrant review, competition eligibility/attestations and final Devpost submission
- [ ] Voluntary adult pilot; no outcomes claimed

## Links
- Live prototype: https://upendra512.github.io/KalSchoolHai-ConstructEd/
- Source: https://github.com/upendra512/KalSchoolHai-ConstructEd
- Evaluation plan: https://github.com/upendra512/KalSchoolHai-ConstructEd/blob/main/SKILLBACK_EVALUATION.md
- Tests: https://github.com/upendra512/KalSchoolHai-ConstructEd/actions
- Official competition: https://constructed-2026.devpost.com/
