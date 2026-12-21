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
