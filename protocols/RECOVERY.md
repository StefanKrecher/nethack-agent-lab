# Recovery

## Lost or ambiguous terminal
Stop sending inputs; reconnect through permitted mechanisms, inspect current screen and pending prompt. Compare actual character/version and turn against checkpoint. No repeating uncertain actions. If identity cannot be verified, ask Stefan before choosing or starting a game. No unrelated session takeover.

## Context loss
Run CONTEXT cold-start procedure. Re-read current commit and reconcile known facts. Never resume from memory alone.

## GitHub write failure
Check current remote state first; an uncertain write might already have succeeded. If matching desired checkpoint exists, record verified success. If stale or conflicting, stop and resolve ownership; no destructive retries. If access unavailable, safely pause gameplay. A local note is temporary, not equivalent to a committed checkpoint.

## Stalled progress
If no objective progress after threshold in config, review last actions, map, prompts and resources. Choose an evidence-backed alternative or safe retreat. Two bounded recovery attempts maximum by default; if unresolved report blocker with observed evidence. No idle claims of active progress.

## Login / scheduling / handoff
Ask for secure sign-in or approval as required. Never ask for secrets in chat or commit them. For continued operation, verify task is actually running or scheduled; no claim of uninterrupted execution. Single terminal owner, no duplicate jobs. Preserve active character.

For v3.1 recover against runtime HEAD and owner-approved main SHA. If runtime CI fails or is missing, preserve game and investigate, never use main snapshot as the live checkpoint.
