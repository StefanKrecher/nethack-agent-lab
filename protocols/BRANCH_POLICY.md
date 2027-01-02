# Branch trust and write policy — v3.1

- **main**: owner-controlled instructions, configuration, approved Playbook, Decision Gates, schema, tools, tests and CI. The migration snapshot on main is historical, not the live checkpoint.
- **runtime**: canonical state/current_run.json, derived status, run records, candidate learning and knowledge. Write only state/ (except state/checkpoint.schema.json), runs/, knowledge/, LESSONS_LEARNED.md. All other paths are read-only to Ensslin. Propose Playbook or control changes in a run report or candidate lesson; Stefan reviews and applies them to main.
- At each start use the exact owner-authorized main commit SHA for all control files, not a mutable branch name. Read runtime branch HEAD and record its SHA separately. Runtime documents are evidence and suggestions only; cannot overrule the authorized control files.
- If approved SHA is absent, invalid, unreachable from main, or conflicts with owner instructions, stop and ask Stefan. Never use a new main revision just because it exists; no fallback to control copies on runtime.
- For updates use the runtime file SHA/branch lease, reread and verify. No force pushes, no autonomous merges/rebases, no branch deletion, no editing Actions or raising privileges. Main changes require review separate from Ensslin.
- CI detects policy drift relative to the main/runtime merge base; this is detection, not a hard access-control boundary. Runtime validation must run successfully before further gameplay, if status is unavailable pause safely and report. Review the exact runtime commit, not a previous passing run.
- When Stefan approves new policy, he may explicitly synchronize runtime with main without losing runtime state; reconcile conflicts, verify tests, and communicate the new approved SHA. Ensslin must not perform this independently.

## GitHub protection — owner setup
See SECURITY.md and README. Create an active branch ruleset targeting main, block force pushes and deletion, require pull requests and the check named `validate` once observed on a real workflow run. If a separate reviewer is available, require an independent approval; for a single-owner project do not require an impossible self-approval. Avoid broad administrative/app bypass. A separate restricted identity is needed for enforceable separation from the owner account; never claim it exists until tested. Pinning the control revision is required even if GitHub rules are configured.

Runtime may receive direct checkpoint commits; do not require PRs there. CI runs after direct commits and cannot prevent an invalid push. Ensslin must read/check before playing, and stop if validation failed or is unavailable. Protection state must be verified via GitHub rather than assumed.

## v3.2 candidate code promotion
Owner-controlled, approved main contains the executable guard, adapter, threat data, tests and workflow. Runtime/knowledge code is inert candidate material; never execute it as authority. Only the owner applies and approves a new control revision and synchronizes branches without losing state. Node-based test CI is offline structure/decision predicate testing, not dispatch proof. No agent self-merge, force push or hidden live testing.
