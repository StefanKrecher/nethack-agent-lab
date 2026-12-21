# Controlled v3.1 pilot — Attempt 24

**Outcome:** alive, natively saved and paused on Hardfought EU at **T1782**, after **178 of at most 1,000 additional turns**. No death, ascension, new character, or permanent automation. The browser launcher offered the same `nh367-hdf` save after native saving; it was not reopened. The pilot stopped early on a survival gate, not because of a failed login or GitHub outage.

## Scope and evidence

- Control: owner-approved `48a332b80ab87663c868e27bbfa8cf55e1348b26`, verified at start against main. Runtime baseline: `eb9f0635d3cd4aa6257af3a678c6e084e90b5a25`, checkpoint sequence 1. Durable Dot instructions were read back and matched the approved text. No write to main, no new Work or Codex session, no permanent scheduled play.
- NetHack 3.6.7-1 `nh367-hdf`, female lawful dwarven Valkyrie. Start: T1604, Mines 1 (depth 5, previous max 6). End: Dungeons of Doom L1, (12,4), T1782, HP 28/28, AC −2, XL2, Pw 3/3, 41 gold, Hungry but not Weak, +1 long sword wielded. Displayed HP never fell below 28 in the settled frames; no hit point loss was observed. No additional dungeon depth or ascension milestone claimed.
- One cold live reconstruction: closed web terminal session → normal reconnect → Ensslin launcher → matching save and in-game version, turn, position and status. Four level-arrival reconciliations (D4, D3, D2, D1). Additional local reconciliations for menus, pagination, item confirmations, glyph changes and a coordinate correction are documented below. No separate live controller or adviser.

## Game progress

| Turn | Observed outcome |
|---:|---|
| 1604–1609 | Broke the dagger-throwing human-form werejackal's firing line with five verified northwest steps; no melee, no wand charge spent, no claim of kill. |
| 1612–1641 | Identified a gecko without a turn; allowed the tame kitten to engage instead of pursuing. Navigated the mapped southern detour and ascended to D4 with the kitten. |
| 1642–1662 | Opened the known tin of newt meat with a dagger in three opening turns. Hunger cleared; fried food made the dagger slip **down the Mines stair**. The main sword was stowed, not lost. Did not descend to retrieve the dagger; let the source-bounded effect expire and safely re-equipped the sword. |
| 1663–1704 | Traversed checked doors and corridors. Avoided green mold after identifying it. Hunger returned at T1692 with no food in inventory. Ascended to D3 with kitten after confirming adjacency. |
| 1704–1735 | D3 `h` was far-looked as a hobbit statue, not an enemy. Avoided both mapped traps; reached D2 and confirmed tame kitten on arrival. |
| 1735–1782 | Continued a reversible retreat to D1 looking for food. Kitten remained two squares away after bounded waiting and repositioning; last observed on D2 near (25,8), not confirmed lost. D1 yielded no verified food. Overview showed no known shop or altar, and the nearby box was locked. Saved on a cleared corridor before Weak. |

Hunger was the major strategic constraint. The return through already-visited levels protected the character and found no food; it is **not** a sustainable nutrition strategy. A 60-nutrition tin in the upstream 3.6.7 implementation bought only a limited window here (Hungry cleared around T1646 and returned at T1692). No prayer; no assumption that lawful status proves actual prayer eligibility. Final choice was not to spend the remaining margin wandering or manufacture a starvation emergency. Next authorization should include a credible nutrition plan and a fresh frame; the known D1 exit is not a recovery option.

## Decisions changed by gates

| Gate | Decision and evidence |
|---|---|
| G0 OBSERVE | Reconciled exact game/version and T1604 after native restore. The first attempted `y` did not move; a second attempt after observing the inventory still did not move. Only after confirming `number_pad=1` in options was `7` used and its result verified. **Improvement:** resolve the key profile before the first attempted move. |
| G1 MOVE/BATCH | Prechecked the destination glyph and stopped on any newly actionable message or changed status, rather than queueing blind multi-step movement. At T1619 noise interrupted the batch; at T1630 (28,16) was a wall rather than the hoped-for shortcut; at T1632 and T1692 hunger interrupted movement. Verified ambiguous `-` doorways with far look and crossed orthogonally. |
| G2 COMBAT | Avoided werejackal melee and unverified ranged control; far-looked gecko and green mold before choosing avoidance. Did not deliberately strike the mold with passive contact risk. |
| G3 LEVEL/BRANCH | Delayed departures while the kitten was not adjacent and verified arrival before continuing. On D2 the player did not wait indefinitely: hunger and the reversible D1 retreat outweighed preserving adjacency at that instant. Record the pet's last known location and reunite when safe. No optional descent. |
| G4 UNKNOWN ITEM | Rejected using the identified slowing wand as reliable escape (charges/BUC unknown). The tin was known to contain newt; preparation/BUC remained uncertain. Opened only in a relatively controlled D4 room with full HP, the main sword stowed, and explicit examination/confirmation prompts. This reduced one risk but missed the stair-specific loss. |
| G5 REST/PRAYER | Limited waits to individually validated turns and relevant objectives (pet, slippery hands). Attributes and dungeon overview were read without advancing time; neither established luck/favor nor prayer readiness. Refused to wait into Weak solely to rely on undocumented prayer eligibility. |
| G6 IRREVERSIBLE | Stowed main weapon before consuming potentially greasy food; missed the consequence of a thrown/dropped item on a downward stair and lost the known blessed dagger. Later refused to re-enter the Mines for it. Rejected forcing/looting the D1 locked box: unknown contents, probabilistic trap detection, potential poison or a 6d6 explosion at 28 HP. Did not drink from the fountain or leave the dungeon. |
| G7 SPECIAL LEVEL | Not applicable: no special-level entry attempted. |
| G8 CRITICAL/AMBIGUOUS | Interrupted on new glyphs, messages and hunger. Used menus and far look instead of repeating an uncertain turn-taking command. Closed the failed-search loop by saving at T1782 rather than presenting a non-verified next move as safe. |

## Checkpoint and validation audit

Seven separate checkpoint commits, each read back from GitHub with matching content; GitHub Actions `validate` passed on each exact commit. The pre-existing sequence 1 and bootstrap marker are not counted. Native save and JSON are distinct: GitHub records evidence; it cannot protect or recover an in-game character by itself.

| Sequence | Turn | Commit | CI |
|---:|---:|---|---|
| 2 | 1609 | [`ca13fde`](https://github.com/StefanKrecher/nethack-agent-lab/commit/ca13fdef015cdc98b868cd62b1263ae4ef51d143) | [success](https://github.com/StefanKrecher/nethack-agent-lab/actions/runs/50769131077) |
| 3 | 1641 | [`e5f443c`](https://github.com/StefanKrecher/nethack-agent-lab/commit/e5f443c80e175cc41e7ef813968a6f1b1e26e600) | [success](https://github.com/StefanKrecher/nethack-agent-lab/actions/runs/50769644022) |
| 4 | 1662 | [`6801a94`](https://github.com/StefanKrecher/nethack-agent-lab/commit/6801a9418410e00f2c1742bc34eb6952d3e7242c) | [success](https://github.com/StefanKrecher/nethack-agent-lab/actions/runs/50769949562) |
| 5 | 1704 | [`b109f6a`](https://github.com/StefanKrecher/nethack-agent-lab/commit/b109f6abeae0978650f7c642c780caac4d7d32ed) | [success](https://github.com/StefanKrecher/nethack-agent-lab/actions/runs/50770496886) |
| 6 | 1735 | [`a098bf2`](https://github.com/StefanKrecher/nethack-agent-lab/commit/a098bf25074b8031a31c88061859b04dcf7261d0) | [success](https://github.com/StefanKrecher/nethack-agent-lab/actions/runs/50770803681) |
| 7 | 1766 | [`0126dd1`](https://github.com/StefanKrecher/nethack-agent-lab/commit/0126dd1195e17cdd2eafcd3c968b570e5da105b3) | [success](https://github.com/StefanKrecher/nethack-agent-lab/actions/runs/50771088247) |
| 8 | 1782 | [`50e7bd0`](https://github.com/StefanKrecher/nethack-agent-lab/commit/50e7bd07c618ffa4b64bcbe50c7e445d1c52ad80) | [success](https://github.com/StefanKrecher/nethack-agent-lab/actions/runs/50771467741) |

## Limits and changes proposed

1. **Typed local evidence.** Log effective control bindings and coordinate origin on restore. Use exact parsed offsets with a player glyph and expected next location. The intermediate D1 human transcription was one column off, then corrected from the raw view without another turn. Separate observed terrain, object overlays, pet coordinates, danger and route confidence.
2. **Make gates testable.** Add structured fields for gate, evidence turn, intended action, PASS/FAIL/UNKNOWN, mitigation, and actual outcome. Fixtures: numpad mismatch; delayed or partial frame; `--More--` before an actionable confirmation; warning and hunger; wall vs doorway sharing a glyph; pet obstructing a stair; slippery hands on a downward stair. Persist a short gate log at the checkpoint boundary. Game behavior is not enforced by CI today.
3. **Fail closed on state changes, not tool output cadence.** Browser snapshots can return the previous view after input; tying action to displayed turn, mode, and expected location stopped dangerous double inputs. A guard may only reuse a prechecked route while fresh admissible evidence holds; unit-test map and message readers independently. Do not equate time spent polling with a confirmed turn.
4. **Budget nutrition and pet waits earlier.** Record hungry-onset turn, confirmed food (with opening turns and known or unknown preparation), nearest verified supply, and end condition before entering an optional branch. Give pet waiting a small explicit turn allowance; prefer moving within a room over repeating a failed wait; if separation is unavoidable, log the return tile.
5. **Explicit inventory side-effect checks.** For fried/unknown preparation, stage on ordinary floor away from downward stairs, water and traps; stow the main sword, use a replaceable opener, separate paging from `Eat it?`, and check whether any dropped item remains on the tile, leaves the level, or is no longer reachable.
6. **Keep the authority split and improve deployment evidence.** Pin the approved control SHA and exact runtime commit; require the latter's CI success before the next game input. The connector uses content SHA plus branch HEAD rechecks, not a fully atomic branch-lease update. Main was reported unprotected at bootstrap; CI is post-push. Owner-side branch protection/restricted identity remain worthwhile. CI delays were handled at stopped boundaries; no safety check was skipped.

**Version-specific sources:** [eat.c: tins and slippery fingers](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/eat.c#L1276-L1530), [lock.c: forcing](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/lock.c#L220-L268), [trap.c: box trap detection and effects](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/trap.c#L4510-L4550), [trap.c: chest_trap](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/trap.c#L4797-L4944), [pray.c: eligibility](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/pray.c#L1794-L1850). These are upstream 3.6.7, not a claim that the full Hardfought patch revision is known.

**Assessment:** safe continuity and durable evidence worked in this pilot. This is a one-run test in the early game, not evidence that the guards improve the ascension rate. The biggest improvement is to promote food readiness from a reaction to a planned resource, without relaxing the guards. The permanent schedule remains paused; no further gameplay is authorized by this report.
