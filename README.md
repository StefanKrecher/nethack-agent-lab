# NetHack Agent Lab

**Ensslin — The Autonomous NetHack Ascension Experiment**

Version 3.2.0-rc2 · Agent harness · 2026-12-21

Goal: achieve a genuine NetHack ascension through Ensslin's autonomous operation on Hardfought, prioritizing survival and verifiable results. This repository is the durable agent memory, not a game save or an autonomous bot implementation.

## Get started
1. This public repository is the project home. Fork or clone it for independent experiments. Keep all credentials and private session data outside Git.
2. Connect GitHub in Ensslin's profile and grant this repository access only. Test read and write as described in [protocols/ACCESS_TEST.md](protocols/ACCESS_TEST.md).
3. Review [MASTER_DIRECTIVE.md](MASTER_DIRECTIVE.md) against any remaining requirements from v2.0. Do not initialize a new game just to migrate.
4. Send Ensslin the text in [BOOTSTRAP.md](BOOTSTRAP.md); replace the repository placeholder first.
5. On successful migration and explicit authorization to resume, Ensslin maintains the checkpoint and run records itself. Review commits and runtime status.

## Read order
- [AGENTS.md](AGENTS.md) — entry point for every episode.
- [MASTER_DIRECTIVE.md](MASTER_DIRECTIVE.md) — objective and boundaries.
- [protocols/EXECUTION.md](protocols/EXECUTION.md), [protocols/CONTEXT.md](protocols/CONTEXT.md), [protocols/CHECKPOINT.md](protocols/CHECKPOINT.md) — operational loop.
- [config/experiment.json](config/experiment.json) — adjustable parameters.
- [state/current_run.json](https://github.com/StefanKrecher/nethack-agent-lab/blob/runtime/state/current_run.json) — authoritative persisted checkpoint (not necessarily current live state).
- [PLAYBOOK.md](PLAYBOOK.md), [LESSONS_LEARNED.md](LESSONS_LEARNED.md), relevant knowledge pages.

## Architecture
Ensslin is the single execution owner. Optional internal reviewers only advise, never control the terminal or modify the checkpoint. No additional Work/Codex sessions by default. GitHub connector read/write is preferred; a separate filesystem clone is not necessary if direct file APIs are available. If writes cannot be verified, stop at a safe boundary and report; do not pretend persistence exists.

`state/current_run.json` is the canonical atomic record for current run, inventory, map summary, knowledge, and immediate plan; do not maintain competing copies. Raw turn logs and maps can be stored in run-specific files as needed, with checkpoint references. `state/STATUS.md` is a derived human-readable summary, never a conflicting source of truth.

The initial checkpoint deliberately contains no invented live observations. Historical records must be imported from verified dumplogs or earlier records. This starter is not an exact transcription of v2.0.

## Local validation (optional)
Python 3.10+; no dependencies:
```sh
python3 tools/validate_checkpoint.py state/current_run.json
python3 -m unittest discover -s tests -v
```
Validation is structural, not proof of play or factual accuracy. If Ensslin does not have a Python runtime, it must inspect the same invariants manually.

## Public reporting
Draft posts only; Stefan decides whether to publish. Never include credentials, cookies, tokens, private messages, or session identifiers. Public dumplog links only when verified.

## Open research and contributions
See [RESEARCH.md](RESEARCH.md), [SECURITY.md](SECURITY.md), and [CONTRIBUTING.md](CONTRIBUTING.md). Repository visibility is public; write access and changes to agent instructions remain owner-controlled.

## v3.1 operation
[DECISION_GATES.md](DECISION_GATES.md) defines mandatory gameplay checks. [Branch policy](protocols/BRANCH_POLICY.md) defines control trust and runtime writes. **The canonical live checkpoint is on [runtime](https://github.com/StefanKrecher/nethack-agent-lab/tree/runtime).** State on main is the migration baseline. Read controls from an explicitly owner-approved main commit SHA; no gameplay until Stefan separately authorizes resumption.
GitHub Actions runs structural and transition validation, tests, relative-link checks and high-confidence secret-pattern checks on pushes to main/runtime and PRs to main. It does not prove game facts, enforce gameplay gates, or prevent direct runtime pushes. GitHub-side branch protection requires verified owner configuration; see branch policy.

## v3.2 candidate guard and regression validation
Offline tools under `tools/v32/` check declared facts, decision rules, exact mocked terminal prompts, path/puzzle proposals, and decision/experiment metrics. `node --test tools/v32/regression.test.mjs` runs their offline tests. These tests are not a live game replay and do not guarantee survival. CI validates structure/transition and offline predicates; no automated live terminal deployment. Actual Dot integration, server-method compliance and owner-approved main SHA must be verified before an explicitly authorized pilot; no changes to the runtime save or automation on main approval alone.
