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

## v3.2 — additional mandatory execution and progress gates
| Gate | Required precondition | Failure response |
|---|---|---|
| G9 — INPUT GUARD | Approved versioned `tools/v32/guard.mjs` and guarded adapter; current exact observation, action/target, observed map/door/stair/gear evidence, no intervening fact drift, one owner. PASS only for one logical action; exact prompts checked. | No input; reconcile. Unknown dispatch outcome latches until recovery. |
| G10 — CAPABILITY BUDGET | Actual available healing, at least one ready response; early poison risk review for optional D8+ reconnaissance; MR/reflection and verified target-specific/no-teleport exits before dangerous special levels; reserve audit and actual return/food plan before invocation. Count known charge lower bounds and ready versus protected backups separately. | Seek distinct safer resource objective; use reviewed specific alternatives for bounded necessary recon; no blind descent. |
| G11 — LEARNING/REVIEW | Historical failure rules must have negative+positive tests. Critical planned actions and narrowly scoped last-resort uncertain response require independent frame/action-bound review; verified immediate reliable emergency response does not wait for reviewer. | Reject original unsafe optional action; inspect, source-check, redesign; stop if genuinely unresolved. |
| G12 — NO STALL | World turns since last meaningful capability, new verified frontier or objective result. After 100 turns require changed evidence or different objective; two bounded attempts at most, not identical risky probe loops. | Safe change of objective, not arbitrary progress/depth or permanent inactivity. |
All G0–G8 apply as before. In emergencies prioritize verified survival responses; no exception to pause, identity, authorization, server rules, single ownership or repo branch trust. Use current displayed evidence, not glyph guess or exact ward as protection against every attack. CI and guards do not prove safety of factual assumptions.
