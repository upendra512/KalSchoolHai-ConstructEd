# Model card — SkillBack Prompt Preflight, v1.1

## Intended use
Before consulting an AI tool, a learner can optionally enter the request and what they have already tried. The supervised model suggests one of four request intents (substitute, coach, verify, routine), or abstains. This is not a personality, dependency, intelligence, mastery or cheating classifier. The learner makes the decision. The user must explicitly confirm AI is permitted; otherwise the system produces no rewrite and makes no model call.

## Actual local inference
The classifier is multinomial Naive Bayes with Laplace smoothing over word and bigram features, implemented in native JavaScript. It is trained in memory on 80 original synthetic English examples (20 per category), with no learner data. Low information (including repetitions of only one distinct recognised feature) or a small top-two log-score margin triggers abstention. The output is a suggested request intent, not a calibrated probability. Both the webpage and unpacked Manifest V3 extension execute the very same model code. No credentials, model hosting, external inference requests, API usage charges or background surveillance.

## Reproducible engineering benchmark
`node --test skillback/tests/ai.test.mjs`: 24 distinct authored holdout prompts, six per category, separate from training. At verified commit 4f9e8aca28ef127d68cd54aa7a081cf179e03289, 23 correct, 1 abstention, 0 other classifications (95.8% accuracy counting abstentions as errors; 23/24 coverage). The samples share the same authoring process, so this is a small synthetic functional benchmark, **not a representative student benchmark**, a claim of general-purpose intent accuracy or human learning improvement. The tests also cover empty/unknown language, blocked course rules, text caps and bounded rewrite.

## Optional browser-native generative coaching
On compatible Chrome devices, the web app calls the built-in [Prompt API](https://developer.chrome.com/docs/ai/prompt-api) (Gemini Nano) only after the learner explicitly clicks Generate, acknowledges permitted AI use, and supplies context. Model availability and device eligibility are controlled by Chrome. An initial browser-managed download may be large and needs unmetered network access/free storage; no download is triggered merely by visiting the site or checking support. No provider API key or paid endpoint is used. A one-question shape filter rejects lengthy or malformed output; it does not guarantee that the question is correct or free of spoilers. The model is never accessible in the independent test flow. If unsupported, the trained classifier remains available. CI verified the actual app fallback and API contract via test doubles, **not actual Gemini Nano inference**; that requires a compatible device. The extension uses only the supervised model, not the large model.

## Limitations and future evaluation
English vocabulary and synthetic domain; ambiguous/negated/multilingual prompts, sarcasm and repeated phrases can mislead. No inference of real intent or ability. Test with consented diverse adult requests, label independently, report agreement, coverage/confusion matrix and error slices before use at scale. Raw preflight text is not persisted or included in evidence exports.

## Verified test and source
[GitHub Actions run 52359146869](https://github.com/upendra512/KalSchoolHai-ConstructEd/actions/runs/52359146869) passed all 152 Node tests, real installed extension exercise, web flow and model unavailable fallback. [Related legacy test and browser run](https://github.com/upendra512/KalSchoolHai-ConstructEd/actions/runs/52359146866) passed. No fabricated human outcome.
