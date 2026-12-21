# v3.0 bootstrap and reconciliation — 2026-12-21 UTC

- Read the owner-designated entry point, bootstrap, master directive, config, security policy and operational protocols on `main`. Initial repository revision: `86041576183eccd8047b685b9c94309161ba04cb`.
- READ / WRITE / READBACK passed. The non-secret test marker was read back remotely from [access-test.md](access-test.md), commit `3cab2ba635c2cd5dcc8b2c32c39f2cc92a9d2c0e`. The [canonical paused checkpoint](current_run.json) was committed separately as `bba320e26408f687930760e03e971ff9ca7c0ea2` and read back byte-for-byte; sequence 1. Its source is the last in-game observation; a newer read-only launcher check confirmed the save offer without reopening the game.
- Imported [the run index and selected postmortems](../runs/index.md) and version-scoped tactics. Especially early run histories depend on legacy records. A16 and direct public dumplogs remain unverified. No model attribution was inferred. The native save and automatic gameplay pause were preserved.
- Public-only content: no credentials, private messages, raw terminal transcripts, session identifiers or unrelated details were copied.

## v2.0 to v3.0

| Area | How it is reconciled |
|---|---|
| Goal and safety | The verifiable ascension goal, survival-first play, current character preservation, exact version checking and no server exploitation stay in force. v3 gives one execution owner and a clear no-play gate while paused. |
| Character choice | v3 permits a version-appropriate survivable choice rather than prescribing a fixed role. Val-Dwa-Fem-Law and vanilla 3.6.7 remain the established experiment preference, not a reason to restart this character or a guarantee for future seeds. |
| State and continuity | v2 used several durable categories. v3 makes one versioned JSON record canonical, separates status and historical reports, and limits cold-start retrieval to relevant evidence. Checkpoint every 150 turns by default and at risky transitions, and reconcile after interruption before any further moves. Git is not a game save. |
| Operational limits | Existing Hardfought account only; no extra accounts, cost, unsolicited outreach, or separate Work/Codex sessions. Keep optional advice read-only and disallow a second terminal or checkpoint writer. Any model metadata must be actually exposed. |
| Priorities and escalation | v3 provides configurable warning thresholds and bounded recovery. These are stop/reassess triggers, not a relaxation of earlier early-retreat gates. Confirm applicable server rules before any change in gameplay automation. |
| Reporting and authorization | Public reporting stays draft-only. Repository edits do not authorize any gameplay; owner approval must arrive separately. No conflicting policy was silently changed. |

## Recommended follow-up (not enacted)

1. Treat `main` changes to AGENTS, MASTER_DIRECTIVE, SECURITY and protocols as owner-reviewed changes. Ideally require reviews for these paths while keeping a verified write path for the checkpoint. GitHub commit/revision proves what was read, not that any contributor's text is authorized.
2. Run checkpoint schema and cross-field checks in CI, add fixtures for stale frames and warning glyphs, and keep operational tests away from the real save. A schema checks structure, not truth.
3. Before any authorized future automatic play, bind the existing disabled task to v3 cold-start and the canonical repo checkpoint; verify single ownership and do not reactivate from a commit. Until then the task remains disabled, and the native save stays intact.
