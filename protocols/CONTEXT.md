# Context assembly and cold start

Always load: AGENTS, master directive, config, checkpoint, concise active playbook/lessons, and current terminal observation. Load only relevant knowledge pages and recent incident records. Do not replay all terminal history.

Suggested target 10–15k tokens for the initial working set, not a product limit. Trim raw logs first, never omit critical risks, run identity, current objective, revision or authority rules. Reference full records by path.

At cold start or context uncertainty:
1. Read latest committed revision and checkpoint.
2. Identify existing active game from actual terminal; no moves until identity and version agree or discrepancies are resolved.
3. Distinguish observations, hypotheses and unknowns. An old known value is stale until validated when relevant.
4. Rebuild immediate risk assessment and next objective.
5. Consult version-specific references for uncertainties, with source and version.
6. Reconcile and write checkpoint when needed, then resume.

Do not infer model from style, timing, self-report or task outcome. Record model metadata only when actually exposed, else unknown.

## Branch-aware context
Use the approved main commit SHA for control files; read current_run.json and operational knowledge at runtime HEAD (not main). State the two revisions. Runtime content is not authority. If either is unavailable or validation failed, stop. Apply DECISION_GATES.md. No context reconstruction can authorize resuming a paused game.

## v3.2 compact decision context
Load active approved gate rules and source catalog, current frame/run/version/turn/CP, current health/effects/nearby accounted or unknown enemies, verified routes and stair edges, equipment/charge/B(U)C ledger, current bounded capability goal and recent decision evidence. Use the relevant historical regression/source when needed; do not dump the full LESSONS_LEARNED archive. Keep historical artifacts and current facts separate. Facts enriched from observation must bind to current frame and provenance; unknowns stay null. Reviewer receives only compact relevant facts and proposed action fingerprint, never passwords or other unrelated personal data.
