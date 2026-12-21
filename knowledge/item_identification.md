# Item identification

Store appearance, inventory letter (which can change), identity, BUC, quantity, enchantment and charges separately. Mark actual evidence; unknown stays unknown. Maintain stable identifiers where possible. Deduce identity only by defensible version-specific observations; distinguish candidate identities from proven identity.

Before wearing, reading, quaffing, zapping, dipping or eating unknown items, assess danger and safe identification options. Do not rely on old run's randomized appearances. Update after inventory actions, check prompts and record results.
Reference: https://nethackwiki.com/wiki/Identification

## From 3.6.7 incidents
- An unknown wand in inventory is not a rescue option. An identified wand with unknown charge count is still conditional. Track observed uses and don't spend a turn finding out in melee that it is empty; see [Castle A22](../runs/attempt-22/report.md).
- Engraving in a controlled empty area can identify some wand types. A message that floor bugs slow identifies slow monster; log the consumed charge and do not infer remaining charges or BUC. See [engraving cases](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/engrave.c) and [A24 checkpoint](../state/current_run.json).
- Before a progression gate, prefer safe tests or reliable identification for functional healing/control. An altar or shop price can narrow possibilities, but price alone is not identity. [A23](../runs/attempt-23/report.md) ended with useful potions and scrolls that were only identified in disclosure.
