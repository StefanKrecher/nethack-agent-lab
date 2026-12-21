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
