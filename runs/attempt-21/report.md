# Attempt 21 — terminal-backed postmortem

2026-12-19 22:08 UTC | Hardfought EU, NetHack 3.6.7-1 | lawful female dwarven Valkyrie | T34364 | final Castle D25, max at least D25 | XL13 | death

**Evidence:** Direct in-game observations recorded at the time. No independently verified public dumplog at migration. No ascension.

## Observed outcome
Reentered Castle at 142/156 HP even though D24 offered a safer recovery position. The first rest action exposed a minotaur and left 117 HP. Death and lack of a resumable save were observed. No wish or quest completion.

## Contributing factors and uncertainties
The attempt reused a known stair position without rechecking the live threat from a previous incursion. The exact final input sequence with delayed message pagination was not recovered; do not attribute every later turn to deliberate resting.

## Prevention check
Recover on the safer level before a contested descent. Observe the settled frame on arrival; never rest on an uncleared staircase by default.
