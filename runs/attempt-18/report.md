# Attempt 18 — terminal-backed postmortem

2026-12-12 01:50 UTC | Hardfought EU, NetHack 3.6.7-1 | lawful dwarven Valkyrie | T18478 | final D7, max D28 | XL14 | death

**Evidence:** Direct in-game observations recorded at the time. No independently verified public dumplog at migration. No ascension.

## Observed outcome
Sokoban reflection, Medusa, Castle wishing and Valkyrie quest (Orb, Bell) succeeded. No Gehennom entry observed. While resupplying on D7, the hero moved toward warning glyphs and went from 159 HP to zero. End screen named poisoning by a giant spider; the hero lacked poison resistance.

## Contributing factors and uncertainties
The movement guard checked letter glyphs, not warning digits. The warning was observed in the corridor before the fatal move. The exact poison roll is unknown; full HP, strong AC and the Orb did not prevent the observed outcome.

## Prevention check
Route automation must stop on warning glyphs and partial/ambiguous threat evidence, not just letters. Never reason from HP alone when the next action can inflict an instant lethal status.
