# Mandatory decision gates — v3.1

These are execution preconditions, not advisory knowledge. Before every turn-taking action, classify it. If several gates apply, satisfy all. Use the live, settled terminal frame, not a stale checkpoint. Record a short gate result (PASS/FAIL/UNKNOWN, evidence, next action) before high-risk actions in the checkpoint or run log. No game input while paused.

| Gate | Required evidence before action | If FAIL or UNKNOWN |
|---|---|---|
| G0 — OBSERVE | Correct run/version; updated frame; prompt state, warning symbols, threats and status understood; single execution owner | Stop input, refresh and reconcile |
| G1 — MOVE/BATCH | Target and route observed; no unexpected glyph, warning, trap, message, HP/status change or menu. Batch interrupts on any change; if interruption cannot be guaranteed, single-step | Single-step after reassessment or stop |
| G2 — COMBAT | Enemy identity/uncertainty, speed, attack range and effects, HP trend, terrain, ready control/heal, actual retreat. Consider instant-death and disabling effects even at full HP | Avoid engagement, seek cover or consult version-specific mechanics |
| G3 — LEVEL/BRANCH | Destination danger, verified current escape/recovery, food, readiness of resources, intended route back; check arrival before any rest/more moves | Delay optional transition; seek preparation |
| G4 — UNKNOWN ITEM | Identity, BUC, charges, relevant restrictions and potential adverse effects; evidence for planned use or safe test | Research or use confirmed alternative; never assume item works |
| G5 — REST/PRAYER | Live surroundings and warning state; no credible imminent threat; prayer eligibility and known effects if applicable | Withdraw to verified safe location; don't assume healing |
| G6 — IRREVERSIBLE | Consequence of one-way drop, door, puzzle push, equipment change, attack or resource use; escape geometry and alternative option; expected outcome and failure response | Defer action unless immediate verified lower-risk survival response |
| G7 — SPECIAL LEVEL | Version-specific prerequisite checklist, required protection, recovery/control, independent escape, resources and actual known layout. Depth alone does not establish readiness | Research and prepare; no optional entry without prerequisites |
| G8 — CRITICAL/AMBIGUOUS | Low or falling HP, unexpected hostile/warning, hunger, stun, poison risk, stale screen or failed tool: stop batch, reassess, identify verified response | Do not repeat uncertain input; one action then observe if safe |

## Specific lessons
- Castle: verify the arrival frame before resting; do not rely on an empty wand, static stair map or assumed diagonal cover. Minotaur can be a lethal high-speed threat. Use version-specific evidence and actual exits.
- Poison/disable: warning digits and unfamiliar glyphs interrupt travel even at full HP; don't pursue blindly into newly revealed terrain.
- Sokoban: puzzle success is not combat readiness; confirm retreat, usable recovery and a recoverable projectile before an irreversible exit.
- Werecreatures: distinguish forms and disease/summoning/weapon threats. Confirm a fresh view and escape before approach.
- In an unavoidable emergency, select the least-risk **verified** legal response from currently available options; do not require a leisurely checklist while a known threat must be addressed. Record the exception and rationale at first safe boundary.

## Enforcement contract
Execution protocol requires gates; failure/unknown blocks routine/optional action. An independent reviewer may advise, but only the execution owner sends input. Gate checks are procedural instructions, not a claim that CI controls NetHack commands. Report repeat violations in postmortems and propose tested improvements.
