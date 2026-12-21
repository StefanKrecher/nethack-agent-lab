# Combat

Observe monster identity, relative speed, position, terrain, range, status, HP trend, known resistances, equipment and exits. Identify potential special attacks from version-specific references. Do not treat unknown monster as routine.
- Decide whether fighting is necessary. Retreat or avoid when appropriate.
- Use one step at a time when risk is elevated; verify each result.
- Track threatened escape paths and resource costs; reassess when enemy or environment changes.
- Before high-consequence attacks or consumables, check prompts and target.
- Never infer unseen threats are absent from a partial map.

Reference: https://nethackwiki.com/wiki/Monster

## From 3.6.7 incidents
- **Minotaur at Castle:** treat each high-threat glyph independently (a hill giant and minotaur can both be `H`). It can take two attack routines within one player-turn interval. Static stair maps, boulders and Elbereth are not reliable protection. Before entry, retain a route you can reach, known non-teleport control and a usable recovery item. [Attempts 19](../runs/attempt-19/report.md), [21](../runs/attempt-21/report.md), [22](../runs/attempt-22/report.md). [Monster source](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/monst.c).
- **Werejackal:** the human form can use weapons; the animal form adds a dangerous bite. Treat summoning and disease as separate problems. Consider an actually opaque bend or verified ranged control before approach. Do not eat the corpse. [Werecreature mechanics](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/were.c).
- **Pet safety:** check the whole 3×3 blast footprint when a gas spore may die, not just the line of fire. Attempt 21 lost a kitten alongside the target even though it was not on the projectile line. [Explosion implementation](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/explode.c).
