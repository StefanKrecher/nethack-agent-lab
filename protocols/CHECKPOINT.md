# Checkpoint protocol (single writer)

Canonical persisted record: state/current_run.json. Use schema in state/checkpoint.schema.json and validate with tools/validate_checkpoint.py when available. Entire checkpoint is committed as one file update; do not split authoritative state across competing snapshots.

Triggers: every 150 turns (configurable), level/branch change, critical fight or status event, meaningful inventory/identity change, strategic change, before a pause or handoff, and after recovery. If persistence is unavailable, minimize further actions, safely stop, and report.

1. Read latest remote checkpoint and revision. Compare run_id and checkpoint sequence. Stop on conflict; do not force-push or blindly retry.
2. Inspect live state and update fields that are known. Unknown is null. Do not overwrite observed values with guesses or stale data; uncertain entries are marked hypothesis.
3. Set observed_at and checkpointed_at in UTC, increment sequence exactly once, set status, next action, risks, recent evidence and source revision (the commit read before writing). For new runs, archive previous checkpoint and final report first.
4. Validate entire JSON and cross-field invariants. Write as single commit, using expected revision/contents SHA if supported; otherwise re-read immediately before write and enforce single writer. If not possible, stop rather than race.
5. Re-read remote file; verify new seq, run_id, and content. Capture returned revision; it cannot be self-referenced in the same commit.
6. Update derived STATUS.md at safe boundaries; don't use it as authoritative checkpoint. If status write fails, checkpoint still wins.
7. Keep large logs separate. Reference exact paths and verified dumplog links. Never store credentials, session tokens or private unrelated content.

A checkpoint is documentation, not a savegame. It does not roll back death. When gameplay can be safely saved with native mechanisms, do so at genuine session boundaries.

## v3.1
Write canonical checkpoint only on runtime, using its current HEAD as base_revision. Sequence is globally monotonic and increments exactly one for every checkpoint change; same-run turns and max depth must not decrease. A different run_id requires previous terminal status and archival of the final checkpoint and report; never change run without confirmed termination. Preserve observed_at <= checkpointed_at and nondecreasing checkpoint time. Read back the runtime commit and verify its validate job succeeds before further gameplay. CI does not restore game state; a rejected or failed check requires safe pause and reconciliation.

## v3.2 decision evidence
At checkpoints record approved guard revision, exact run/frame/turn, active objective, explicit gate decision and reason, action fingerprint, input sent or not, observed result and confirmed changes. Never log credentials, raw private sessions or speculative hidden data. Keep detailed decision event logs separate from canonical state, with run/turn references; current snapshot remains authoritative. Record ready/accessibility, confirmed identity/B(U)C, observed charge-use lower bounds, protected backups separately. Commit/reread exact existing schema, verify CI before further gameplay. Owner must separately authorize any schema change.
