# Lessons learned

Only verified or clearly marked provisional lessons. Historical reports must be checked against dumplogs before asserting causal conclusions.

| ID | Status | Lesson | Evidence / test |
|---|---|---|---|
| L-001 | design rule | Never trust an old terminal observation after reconnect. | Re-observe screen and run identity before input. |
| L-002 | design rule | Avoid carrying run-specific item knowledge into a new character. | Reset identities on confirmed run transition. |
| L-003 | pending evidence | Earlier Medusa-area failure warrants analysis of preparation and immediate cause. | Find and inspect corresponding dumplog; do not guess cause. |
| L-004 | design rule | Maximum depth alone is an inadequate success metric. | Compare ascensions, turns, level/experience, causal incidents. |

Add lessons using templates/LESSON.md; record evidence, version scope, confidence, falsifiable prevention check and applicability. Rejected hypotheses remain in history, not active rules.

## Imported operational lessons

| ID | Status / version scope | Rule | Evidence and check |
|---|---|---|---|
| L-005 | observed failure; apply to 3.6.7 | Verify a usable escape and charge before the gate. | [22](runs/attempt-22/report.md): empty wand and one blocked exit. Check charge/availability and an independent route before first entry. |
| L-006 | observed failure; 3.6.7 | Do not rest on a newly reached or recently contested stair before checking the approach. | [21](runs/attempt-21/report.md): first rest exposed a minotaur. On arrival, use observation without spending a turn. |
| L-007 | observed failure; 3.6.7 | Break on warning symbols as well as visible monsters. Full HP is not protection against instant poison. | [18](runs/attempt-18/report.md): warning digits bypassed the movement stop. Test using a visible warning fixture before trusting a route helper. |
| L-008 | observed failure; 3.6.7 | Puzzle completion is not combat readiness. Identify healing and preserve a projectile outside filled pits. | [23](runs/attempt-23/report.md): two maps solved, healing unknown, ammunition buried. Verify these gates before an irreversible exit. |
| L-009 | observed failure; 3.6.7 | Treat one-way drops and pinch points literally; check actual diagonal attack paths. | [19](runs/attempt-19/report.md): drop at Castle, then two minotaur attack routines from an assumed protected diagonal. |
| L-010 | observed failure; 5.0.0-hdf | A fixed off-axis square isn't cover from a move-and-fire enemy. Break line of sight across its reachable firing positions. | [13](runs/index.md): death ray on D18 at full HP, without reflection or magic resistance. |
| L-011 | observed failure; 3.6.7 | Establish food reserves before prolonged optional branches; fainting can remove all responses. | [17](runs/index.md): doorway, hunger faint, then killer bee. Track consumables before crossing a new threshold. |
| L-012 | observed success, not universal; 3.6.7 | Verify water transit and gaze defense separately and recheck armor after crossing. | [22](runs/attempt-22/report.md): magical breathing and blindfold plus mirror worked in that layout; armor rusted. |
| L-013 | observed, 3.6.7 | Wield a known dagger to open tins faster. If food greases fingers, recover the dropped weapon away from hostiles and verify re-equipping. | [24](state/current_run.json): three-turn open, dropped dagger, restored equipment; contents and preparation vary. |

Rows record observed incidents and prevention checks, not proof that any one counterfactual would have guaranteed survival. The L-003 public-dumplog verification is still open; see historical attempt 6 and contrast the observed later Medusa success.

## Controlled pilot candidates (3.6.7-1)
| ID | Status / version scope | Rule | Evidence and prevention check |
|---|---|---|---|
| L-014 | observed equipment loss; upstream effect confirmed | Do not open a greasy-risk tin on stairs, a trap, or hazardous terrain if plain floor is safely available. | [A24 pilot](runs/attempt-24/pilot-v3.1.md), T1646: dagger fell down the stairs. Before opening, inspect the tile and stow the main weapon. |
| L-015 | observed interaction error, browser tty | Verify the actual keymap before the first movement of a restored session; match coordinate origin to the drawn map. | [A24 pilot](runs/attempt-24/pilot-v3.1.md): movement only worked after confirming numpad; D1 coordinate was corrected by exact glyph indexing. Fixtures should include stale frames, options, and numeric/no-numeric bindings. |
| L-016 | observed safety guard; candidate procedure | Record onset of Hungry, definite nearby supplies, and a turn budget for detours or pet waits. Use explicit stop conditions; neither a distant room nor an unidentified box is food in reserve. | [A24 pilot](runs/attempt-24/pilot-v3.1.md), stopped alive with no verified reliable food, before Weak. Test whether notation changes branch entry and earlier provisioning decisions. |

## Production candidates: Attempt 24, T3192–T3668

| ID | Status / version scope | Rule | Evidence and prevention check |
|---|---|---|---|
| L-017 | observed workaround, 3.6.7-1 | Against a slow passive threat that blocks a narrow path, look for a wider intersection before committing the last recoverable projectile. Positive identification, no contact, and a checked two-step detour can open a route without killing it. | [A24 T3536](https://github.com/StefanKrecher/nethack-agent-lab/blob/3a73996e4e805d2fd0b3d07583587c53199331c3/state/current_run.json): the floating eye survived all observed throws; it moved onto (47,11), then a verified detour recovered the equipment. Don't assume another monster has the same speed or passive-only attack. |
| L-018 | observed exposure with version support, 3.6.7-1 | Treat newly re-entered, long dark corridors as possible firing lanes even when mapped and HP is full. Interrupt at the first new projectile, settle both message and HUD before deciding, and check lines to the pet. Expect no margin against poison's lethal result. | [A24 T3564](https://github.com/StefanKrecher/nethack-agent-lab/blob/43af00b8d2ab82b2f4e373cd0a1b359ee159cb3d/state/current_run.json): poisoned dart reduced 43 to 39 HP; two checked throws stopped the shooter. [Poison implementation](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/attrib.c#L309-L336). |
| L-019 | observed shortcut, 3.6.7-1 | A carry-limited diagonal and a boulder are different obstacles. Verify the destination and actual alternative; prefer a reversible sidestep or a bounded search at the likely end of a new corridor. If staging items, preserve weapons and armor, use a short return budget, and reconcile every slot. | [A24 T3639](https://github.com/StefanKrecher/nethack-agent-lab/blob/d3a425f4e6bcc8b79f32ba9ae99c17d944ac924f/state/current_run.json): west boulder sidestep, ten-slot staging at a separate tight corner, then secret passage and complete recovery. |
| L-020 | observed cue with version support, 3.6.7 | A pet's reluctance on a mixed pile establishes a curse hazard, not which visible item is cursed. Treat every individual BUC as unknown until supported by a single-item observation or another valid test. | A24 T3607 mentioned the top swirly potion on a ten-slot pile. [Source names the top item](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/dogmove.c#L1206-L1217). |

## Production candidates: Attempt 24, T3668–T4166

| ID | Status / version scope | Rule | Evidence and prevention check |
|---|---|---|---|
| L-021 | observed repeated deterrence; 3.6.7-1 | A mirror can drive away an identified eyed, nonhumanoid poison attacker in a valid direction. Treat the response as temporary: verify the message, keep an unobstructed retreat, and reassess other creatures on that same turn. Never use as an assumed effect or as passive reflection. | [First D8 snake contact](https://github.com/StefanKrecher/nethack-agent-lab/blob/c34904521ab636b7456f6a1191efd6f6fa54d41d/state/current_run.json) · [versioned mirror logic](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/apply.c#L919-L1003). Later mirror defense succeeded against the snake while a dust vortex engulfed the hero from another direction; scan the whole neighborhood. |
| L-022 | observed checkpoint timing failure; operational | Track the exact checkpoint deadline (last validated turn plus configured maximum). Set an earlier alert near 120 and use the next settled safe tile, not the next milestone; if critical action temporarily preempts a write, record the overrun and checkpoint as soon as safe. | [T4166 checkpoint](https://github.com/StefanKrecher/nethack-agent-lab/blob/ef87bc381d951d2657eb51ec7e3047e4da292ad6/state/current_run.json): T3983 to T4166 was 183 turns, 33 beyond the cap. The T4131 meal completion was a missed checkpoint opportunity near the limit. |
| L-023 | observed cache failure mode; operational | A known reversible tile route does not make unattended ground inventory recoverable. Use a short return budget; if the recovery route becomes contested, record exact cache and inventory separately instead of fighting an invisible enemy for nonessential items. | Same T4166 checkpoint: an unseen attacker occupied (70,18), the seven-slot cache; all worn armor, mirror, sword and two daggers were retained. No recovery claimed. |
