# Survival

Before progressing, assess current HP, recent damage, food, encumbrance, status effects, safe recovery, known protections, escape methods and hostile creatures. Never assume a fixed HP threshold guarantees safety. Low HP, new threats or worsening effects interrupt routine actions.

Verify recovery options and costs before use. Assess prayer timing, alignment and adverse conditions for the current version; avoid automatic prayer. Consider retreat, terrain, known consumables and equipment where appropriate. Avoid unverified food or corpses with potential adverse effects. If no safe plan, research exact mechanics rather than act blindly.

Research reference: https://nethackwiki.com/wiki/Prayer and https://nethackwiki.com/wiki/Hunger (verify version).

## Observed 3.6.7 safeguards
- Food is a prerequisite, not optional loot: A17 fainted at a new doorway and died without a normal action in between. Reserve food before long branch objectives, check nourishment before risky transitions and don't count prayer as guaranteed. [Prayer rules](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/pray.c).
- A well-pleased prayer did not heal 10/42 HP at XL5 in A23; verify the exact trouble thresholds and conditions. Observe the actual result before assuming recovery.
- A24 opened a tin in three turns with a known wielded dagger. Fried contents can grease fingers and drop the weapon. Use a safe staging tile, recover equipment and verify wield status. [Eating implementation](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/eat.c).
