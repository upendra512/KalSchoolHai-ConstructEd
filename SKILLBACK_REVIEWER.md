# Try SkillBack — judge / reviewer quick guide

[Open SkillBack](https://upendra512.github.io/SkillBack/) · [Source](https://github.com/upendra512/SkillBack) · [Engineering checks](https://github.com/upendra512/SkillBack/actions)

SkillBack asks a practical question: after assistance, can a learner still do a comparable task independently? It is not an AI use detector or a measure of intelligence.

## Live route (no account, API key or video required)

1. Open [AI prompt preflight](https://upendra512.github.io/SkillBack/#preflight). Use the provided full-answer example, confirm the task allows AI, and analyse it. The on-device classifier suggests the intent and a bounded coaching rewrite. Try the guiding-question example and observe the distinction. The model is small and may be wrong.
2. Choose a skill in the suggested independent practice panel and select **Start independent practice**. Answer the two baseline tasks without help, then two assisted tasks (try one hint and one worked example), then two distinct transfer tasks without help. No raw prompt is attached to assessment evidence. Use any disclosure flag honestly.
3. Inspect the independence report: compare baseline, assisted and transfer; check recorded support and a suggested recovery step. Delayed review remains locked for a real 24-hour interval. Do not change your clock to simulate a learning outcome.
4. In [Reasoning lab](https://upendra512.github.io/SkillBack/#reasoning), try The changing base. Commit to an answer and confidence before rationale options appear; predict a counterexample before reveal, then attempt the fresh transfer. The two selections are separately recorded.
5. In [My evidence](https://upendra512.github.io/SkillBack/#evidence), export a JSON receipt if you wish. Import it in [Educator view](https://upendra512.github.io/SkillBack/#educator). Compatible overlapping exports are merged; conflicts excluded. Independent score eligibility is self-reported and cannot establish authorship. No example learner records are preloaded.
6. After the online app shell loads, core practice and supervised classification also work offline. The optional browser native generation capability depends on the device; checking support doesn't request a download. Native generation has not been verified on compatible hardware.

## Actual evidence, separately labelled

- [One consented adult session](SKILLBACK_PILOT.md), aggregate only: 1/2 baseline, 2/2 assisted, 1/2 transfer. One assisted task recorded in-app support. This descriptive example does not establish causal harm, skill gain, or mastery.
- [Engineering evidence](https://github.com/upendra512/SkillBack/actions): 202 passing Node tests, real Chromium and installed MV3 extension: [AI and extension CI](https://github.com/upendra512/SkillBack/actions/runs/52371705808), [browser and legacy CI](https://github.com/upendra512/SkillBack/actions/runs/52371705888). These are not learners.
- [Model card](SKILLBACK_AI_MODEL.md): synthetic holdout 23/24 correct with one abstention; not human validation.
- [Evaluation plan](SKILLBACK_EVALUATION.md): further voluntary adult usability and a proposed counterbalanced study. No claim that those studies were completed.

## Feedback (optional, not yet collected from additional participants)

If you consent, send the entrant only aggregate scores and your answers to three questions: Were the preflight suggestions understandable? Did you feel in control of assistance? Which part was confusing or could be improved? Do not send prompt text, name, email, grades or individual responses. Sharing is optional. No data is transmitted by SkillBack automatically.
