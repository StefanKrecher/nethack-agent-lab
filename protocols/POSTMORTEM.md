# Postmortem and learning

After confirmed death or ascension:
1. Verify outcome, exact run and game version, final screen and public dumplog if available.
2. Archive final checkpoint and create run report from templates/RUN_REPORT.md.
3. Distinguish direct cause, contributing decisions, uncertainties and counterfactual hypotheses. Do not assume the last visible monster caused death unless evidence confirms it.
4. Extract at least one concrete prevention/replication rule when supported. Add candidate lesson with version scope, evidence, confidence, and a test. Mark insufficient evidence explicitly.
5. Update runtime candidate lessons for evidence-backed guidance; changes to the approved PLAYBOOK and directive require Stefan.
6. Reset run-specific identities, maps and inventory only after confirmed termination. Preserve global knowledge and cumulative history.
7. Track turns, maximum depth, final depth, XL, result, model if verified, and directive revision. Don't treat missing values as zeros. If ascended, notify Stefan and stop unless instructed otherwise; otherwise start a new run only within authorization.

v3.1: keep proposed learning in runtime LESSONS_LEARNED.md and knowledge/. Do not update the approved Playbook directly; request owner review. Archived final checkpoint: runs/<run_id>/final_checkpoint.json; report: runs/<run_id>/report.md.

## v3.2 regression-driven learning and measurement
For preventable failure, reconstruct only pre-decision observed facts, add a candidate negative test rejecting the old action and positive alternative with explicit residual risk, independent review and versioned source. Do not convert a candidate into controlling policy or executable runtime code. Track turns to milestones and capability acquisitions, unique eligible threat encounters, confirmed violations, blocked commands, unknown and false blocks separately; do not equate every block with avoided death. Update the baseline after verified terminal outcome; paused/unknown runs excluded from completed rate.

RC2: record movement outcome verification (target reached, mismatch, reached with unexpected change) and reviewed false-block counts independently from confirmed violation/prevention. Do not equate any rejected input with an avoided death.
