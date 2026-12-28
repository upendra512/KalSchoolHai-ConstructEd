# Evaluation protocol — proposed, not completed human study

## Problem and source
Bastani et al. (PNAS 2025), doi:10.1073/pnas.2422633122, reported that unrestricted AI-assisted maths practice could improve supported scores yet harm subsequent unassisted performance in that particular setting. OECD (2026) distinguishes task production from knowledge acquisition. The project does not generalise this to IQ or long-term cognitive decline.

## Engineering checks
All 60 original item forms have distinct response options, one intended answer, three hints, and an explanation. Numeric keys receive additional independent checks. State-machine tests cover ordering and separation of independent and assisted records, locked highest assistance levels, externally aided records, delayed timestamp gate, recovery, export reconciliation and missing data. Scripted browser fixtures are software verification, not learner outcomes.

## Formative pilot (future, if feasible)
Recruit consenting adults voluntarily; avoid identity collection. Use matched item families and randomly rotate forms; the present app rotates form assignment using its session seed. A small, counterbalanced exploratory study could compare unrestricted answer-level help against graduated hints; both groups should use parallel baseline, practice, transfer and delayed assessments. Predefine the primary outcome (independent transfer score, adjusted for baseline), sample size/power for a larger study, and report uncertainty and attrition. Consent must explicitly cover any exports. No testing minors without appropriate institutional/guardian safeguards. Do not submit AI-generated or scripted data as real learners.

## Metrics
- Baseline, assisted, immediate transfer and delayed retention shown separately, with sample counts.
- Independent attempts exclude self-reported external AI; the app cannot monitor outside activity.
- Assisted score includes all attempts and distinguishes no help, authored hints, worked solutions and external-use flag. It is not a knowledge score.
- Gap = assisted − transfer, change = transfer − baseline, not a causal dependency score.
- Brier score of stated confidence (descriptive, small sample); tool-use levels and elapsed time are behavioural records, not diagnoses.
- Delayed task unlocks after 24 hours. Device time is not tamper-proof. Recovery/other practice may affect delayed retention; document intervening activity in research studies.
- Two items per stage are too few for reliable individual mastery. Form difficulty is author-designed; duplication across sessions and order effects must be addressed before research use.

## Success criteria
Working complete journey, accessible layout, reproducible calculations, accurate exclusion flags and privacy-aware exports. Educational improvement is only established by an appropriately designed human evaluation; no such result is presently claimed.

## Near-term adult usability check
Ask 2–3 consenting adults to try one real matched session and both examples in AI prompt preflight. Ask: was the suggested intent appropriate, did the coaching rewrite change what they would ask, and what was confusing? Collect no names, grades, emails, identifiers, or prompt text. Only accept exports with permission; participants can decline or withdraw. Report counts and verbatim feedback only with consent; do not infer causal learning gains. One adult practice export has now been reconciled and explicitly consented for aggregate-only publication; see [initial adult pilot](SKILLBACK_PILOT.md). No representative learning-effect or causal result is claimed. Delayed assessments cannot be claimed until a genuine 24-hour interval has elapsed.

## Model engineering evaluation
The prompt-intent classifier has its own small, synthetic holdout benchmark, detailed in [model card](SKILLBACK_AI_MODEL.md). It tests intent classification, not student cognitive ability, independent mastery or educational outcomes. Compare preflight-assisted versus normal AI-use decisions in a future voluntary study, and keep human outcome evidence separate from software metrics.


## Separate two-tier reasoning evaluation

12 original case pairs across six domains, 24 distinct initial/transfer scenarios and 12 formative counterexample predictions. First lock the answer and confidence, then expose the four authored rationale options. Pair results distinguish both-aligned, answer-only, rationale-only, neither-aligned and self-reported assisted cases. The selected rationale is not a diagnosis of a student's beliefs. Counterexample predictions are revealed during repair, recorded separately and never scored as independent evidence. Transfer occurs after explicit repair; it is not a delayed or causal measurement. Report counts from first case exposure only, excluding any pair with outside help. Repeated cases remain private practice history. Educator imports replay the structured response events; only one reasoning export is reviewed at a time, avoiding claims about unique learners.

Engineering verification uses state-machine and content tests, malformed event rejection, genuine browser answer lock, reload/resume, counterexample prediction, transfer, educator import and actual offline reload. The initial adult export predates this new Reasoning Lab and cannot validate it. Recruit additional adults to try both modules and collect consented qualitative feedback separately.

Release 3.1 engineering verification: [193 passing Node tests, installed MV3 extension and real web UI](https://github.com/upendra512/SkillBack/actions/runs/52368306906); [full browser and legacy verification](https://github.com/upendra512/SkillBack/actions/runs/52368306612). These are scripted software checks, not learning outcomes.

## Release 3.2 evidence reconciliation

Before aggregating main assessment exports, replay each history against the same task engine. Group snapshots by the tuple (domain, creation time, form seed). Accept the longest record if every snapshot is an exact ordered prefix; count redundant snapshots only once. If any histories diverge even though both pass answer-key replay, quarantine all snapshots for that identity. Never choose the more favourable score. Count matched sessions separately from those with actual recorded assistance. Report merged and quarantined totals. This addresses overlapping re-exports, not identity fraud, cross-device duplication, or supervised independence. The separate reasoning import remains single-export review.

Release 3.2 passes all **202 Node tests**, real Chromium preflight-to-baseline and snapshot reconciliation/conflict-quarantine checks, installed MV3 extension, offline and mobile UI, and legacy checks at commit `f82f6c275c72b722d719e494324d38e106b031d8`: [AI and extension CI](https://github.com/upendra512/SkillBack/actions/runs/52371705808), [browser/legacy CI](https://github.com/upendra512/SkillBack/actions/runs/52371705888). These are scripted engineering checks, not additional learner evidence.
