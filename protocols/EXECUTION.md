# Execution loop

Use the current game's status, observed screen and last verified command outcome. Ensslin alone owns game inputs. Internal specialist advice is optional and receives a compact evidence packet; no game or checkpoint writes by reviewers.

1. Reconcile current identity and state; inspect pending menu or prompt.
2. Select a bounded objective and define stop conditions.
3. Assess risks and resources; resolve material unknowns before risky actions.
4. Act with the smallest safe batch. For combat, unfamiliar prompts, low HP, special levels or unexpected threats: one action followed by observation. Only use automation allowed by server.
5. Observe actual result; update known facts, turn, objective and risks. An unknown outcome is not permission to repeat the command.
6. Checkpoint at boundary or immediately at critical event.
7. Continue while authorized; if work must pause, use RECOVERY and save safely if supported.

Warning triggers: low or rapidly falling HP; new hostile/unknown monster; serious status effect; hunger/encumbrance risk; unexpected message or menu; unidentified hazard; lost escape path; inconsistent or stale terminal. Stop current batch, reassess, and do not auto-confirm prompts.

If the next move is uncertain, consult relevant knowledge/source code, considering version, then choose a justified action. If no safe verified action is possible, pause and notify.

## Mandatory v3.1 gate check
Before each turn-taking action classify it according to DECISION_GATES.md and apply all applicable gates. A FAIL or UNKNOWN blocks routine/optional input. Record high-risk gate results, exceptions and rationale at a safe checkpoint. Never infer a gate passed from the absence of a warning in a stale frame.

## v3.2 guarded execution contract
Run `assess` and `createGuardedTTY` from the exact approved main revision; all action inputs bind to current run/frame/fact signature, exact typed intent and observed target/item/direction. The adapter checks prompts and re-observes immediately before dispatch; use only documented browser I/O with the existing authorized terminal. No raw turn-taking key paths outside the gateway. A BLOCK never sends input. REVIEW_REQUIRED is exact frame/action-bound independent approval, not unrestricted override. A verified immediate critical escape or cure does not wait for a reviewer. Unsupported commands, ambiguous UI and uncertain dispatch return STOP; reconcile before new instance. Initial adapter support is partial, must prove real read-only/capture/prompt integration after authorization; no live play while paused and no hidden game state. `More` acknowledgement only exact bound in-flight prompt; native save via established protocol. After every input re-observe: same world turn may be legitimate at very fast speed, but unchanged/ambiguous result is not proof. For proposals planned by route/Sokoban helpers, verify each actual move/push and stop on novel danger or prompt.

RC2 movement postcondition: an actual position mismatch, unexpected branch/depth change or more than one world turn for the single move must return STOP and latch reconciliation, even when a new frame is visible. Verified target reached with novel hazard/status/message/map change returns REASSESS; this is not routine continuation. For every other effect, OBSERVED means the result is visible, not that the intended effect succeeded. Log resultVerification and confirmed/unknown false blocks separately.

RC3 proposed residual-risk retreat: if exact current critical situation has no proven safe ready response, one observed adjacent move may be independently reviewed as a lower-risk alternative, without asserting safe arrival or complete interruption. Require known passable tile/diagonal corners, no known trap, complete known threat set, source-backed melee-only attackers, no increased danger/line-of-fire/approach to any hostile, strictly increased distance to every nearby threat, no severe disabling condition needing immediate cure, explicitly compared alternatives and exact action/frame approval. Never override authority/paused/identity/version/control/CI/observation/map checks. Observe after exactly one action; no macro. Farlook target-label variant: only when the actual visible cursor is at the intended nonhero tile, map/hero/status/world turn unchanged and the observed label is unambiguous in the UI; cancel safely without sending period. A label is raw evidence, not independently verified species identity.

RC4 proposed ward recovery: only a bounded single rest on the same freshly inspected exact dust Elbereth, with audited susceptible melee-only water moccasin/rust monster threats and reviewed known offscreen threats, no warning/unknown/ranged hostile or status change, and no fabricated geometric safety. Exact frame/action-bound independent approval required. After one key, enforce unchanged position/branch and at most one world turn, REASSESS always; re-inspect exact ward, new monsters, actual HP and conditions before any next action. No automatic multi-turn resting, no assumption of immortal ward or valid old flee duration.

RC4 fresh-inspection binding: the gateway itself must receive a successful look_here inspection with the exact current text, frame, turn and position; its one-use receipt is cleared on any non-observation action or frame change. Require an observed transition from a different previous message into the exact inscription text; sticky displayed text or a self-attested action flag is not a new inspection. Known offscreen threats must match the frame-bound checkpoint-reviewed threat history, independently confirmed complete for known threats (not hidden state).
