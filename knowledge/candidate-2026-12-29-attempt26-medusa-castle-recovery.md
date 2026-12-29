# Candidate lessons — Attempt 26, NetHack 3.6.7-1, T25072–25422

Evidence: CP2716, CP2719–2723, direct terminal observations. Candidate learning only; not an authorized control change.

## Verified successes
- D24 price/identify before use: three identify scrolls bought; speed potion, see invisible, protection from shape changers identified. Stethoscope (apply.c) revealed mimics before combat. No debt.
- Medusa-1 source layout +2,+2; speed potion used while wearing water walking boots, seven verified water tiles with no adjacent eels. On dry island, blessed blindness before inner gate and telepathy disclosed exact threats. Digging wand removed locked entrance; Medusa wounded and fled down; follow while blind, kill at T25256 on D27, only then cure blindness with unicorn horn. Perseus statue yielded stones, not reflection. No assumed shield.
- Minotaur D29: repeated individually verified cold rays at range killed without HP loss. Count expended charges; don't treat old wand as escape.
- Castle west moat exact source layout +8,+4. Source-confirmed shark (no wrapping attack) identified with stethoscope, killed from dry x7,17, no HP lost. Fresh ebony wand confirmed slow monster via engraving and actual slowed frost giant; speed, invisibility, stethoscope and single hits worked. Horn cured thrown blindness; telepathy revealed L glyphs (exact lich species unverified) and D, confirming serious inner castle risk.
- Emergency cursed teleport scroll I on Castle: read.c calls level_tele for cursed teleportation; teleport.c level_tele does not reject noteleport, random_teleport_level can stay on current level (1/5) but otherwise bounded upward from bottom of Dungeons of Doom. Actual D29→D12 escape T25341, 66/119 HP. Recovered via confirmed regeneration ring in safe lit room, stopped on warning at distance4, restored invis and speed boots. Do not assume all no-teleport levels permit level teleport; verify current exclusions.

## Preventable exposure / rules proposed
1. Polymorph trap D29 x6,10 in dark maze caused XL11→10 and max HP128→119. Source polyself.c newman rerolls level, HP and attributes, and can kill; trap.c removes triggered polymorph trap absent protection. Earlier verified PR/fire/cold intrinsics not proven lost; PR reconfirmed with fresh spider corpse. Value MR highly. Search adjacent cells when threats permit (detect.c dosearch0 probabilistic, not guaranteed). #untrap only sees revealed traps, not proof of no trap.
2. Castle no direct access tool: known opening wand had been depleted earlier, no tonal instrument. Never assume a whistle/unicorn horn works. Acquire opening/tonal instrument or proven alternative earlier. Front drawbridge can crush hero if standing too close; without MR/reflection, lich and dragon risk remains even if bridge opened.
3. Southern route T25334–25340: water walking boots replaced very fast boots, leaving only intrinsic fast. Three water tiles crossed with no damage. Warning2 closing prompted abort, but wallwalking xorns ambushed return from rock; HP112→100→83→65. Slow wand aimed diagonally at xorn occupying wall did not produce confirmed slow and cost a dangerous action. Xorns can move through walls, non-water threat invalidated terrain-only retreat. Treat warning3 or confirmed X within three tiles of launch and return path as a G7 failure, even behind stone. Prefer eliminate/counter xorns safely on dry land with very fast speed before swapping boots. Do not rely on slow line of effect through wall.
4. Cursed teleport scroll was a valuable independently verified emergency exit. Don't spend on optional random travel; acquire reserve before next Castle exposure. Ordinary uncursed teleport scrolls unavailable on Castle. Recovery from retreat is better than death.
5. Cached map glyph x2,17 D12 looked like an amulet but actual tile contained a web and no item. Memory glyph is not item presence. Illuminate or verify actual item on entering; do not retry stale glyph. Known web avoid. D12 direct corridor x17,14→10,14 through newly visible tile x11,14 avoids unnecessary digging.
6. No major gate based solely on geographic progress. Before Castle return seek MR/reflection, reliable access, ranged control, adequate healing, and safe path/counter to phasing monsters. Consider previously unexplored rooms, known shops/altars, and quest alternative if gates support it. Avoid doubling down on same unsafe water route.

## Source references
- https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/dat/castle.des
- https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/monst.c
- https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/mhitu.c
- https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/detect.c
- https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/polyself.c
- https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/trap.c
- https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/teleport.c
- https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/read.c
- https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/engrave.c
- https://nethackwiki.com/wiki/Castle

No ascension; Attempt 26 alive, native D12 save T25422. CP2723 validation passed.
