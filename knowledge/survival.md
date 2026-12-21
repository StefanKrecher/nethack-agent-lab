# Survival

Before progressing, assess current HP, recent damage, food, encumbrance, status effects, safe recovery, known protections, escape methods and hostile creatures. Never assume a fixed HP threshold guarantees safety. Low HP, new threats or worsening effects interrupt routine actions.

Verify recovery options and costs before use. Assess prayer timing, alignment and adverse conditions for the current version; avoid automatic prayer. Consider retreat, terrain, known consumables and equipment where appropriate. Avoid unverified food or corpses with potential adverse effects. If no safe plan, research exact mechanics rather than act blindly.

Research reference: https://nethackwiki.com/wiki/Prayer and https://nethackwiki.com/wiki/Hunger (verify version).

## Observed 3.6.7 safeguards
- Food is a prerequisite, not optional loot: A17 fainted at a new doorway and died without a normal action in between. Reserve food before long branch objectives, check nourishment before risky transitions and don't count prayer as guaranteed. [Prayer rules](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/pray.c).
- A well-pleased prayer did not heal 10/42 HP at XL5 in A23; verify the exact trouble thresholds and conditions. Observe the actual result before assuming recovery.
- A24 opened a tin in three turns with a known wielded dagger. Fried contents can grease fingers and drop the weapon. Use a safe staging tile, recover equipment and verify wield status. [Eating implementation](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/eat.c).

## Attempt 24 pilot additions (3.6.7-1; candidates)
- **Prepare tins on ordinary floor.** At T1645–1646, confirmed fried newt made fingers slippery and the known blessed dagger fell down the stair. A stowed sword was preserved, but staging the action on a plain tile would avoid sending the dropped opener to a different level. Choose a safe plain tile first; use a replaceable opener and verify the actual aftermath. [Pilot](../runs/attempt-24/pilot-v3.1.md) · [upstream tin handling](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/eat.c#L1349-L1528).
- **Do not treat retreat as a nutrition source.** T1632 was the first Hungry warning; one tin cleared it briefly, then Hungry returned at T1692. No verified market, altar or provisions were found in the accessible upper area. Record food readiness and a stop point before entering an optional branch; inventory and travel cost matter more than full HP. [Pilot](../runs/attempt-24/pilot-v3.1.md).
- **Treat negative box trap checks as inconclusive.** In upstream 3.6.7 the detection roll depends on experience level; a failed check need not mean a safe box. Forcing can break a blade and inspecting a triggered box trap can expose poison or a potentially lethal explosion. A locked box of unknown contents is not reliable emergency nourishment. [Detection](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/trap.c#L4510-L4550) · [Effects](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/trap.c#L4797-L4944) · [Pilot](../runs/attempt-24/pilot-v3.1.md).

### Continuation evidence
- **Verify first prayer with conduct, not hope.** Read-only conduct showed the character had been an atheist before T1792. On ordinary lawful D1 ground with Weak, initial timeout expired and no known adverse events, a single prayer succeeded and hunger cleared at T1795. Do not equate this evidence with guaranteed eligibility or a safe repeat: deity anger, luck, alignment record and new timeout may matter. [Pilot](../runs/attempt-24/pilot-v3.1-continuation.md) · [versioned prayer](https://github.com/NetHack/NetHack/blob/NetHack-3.6.7_Released/src/pray.c#L1794-L1875).
- **Keep an actual portable reserve.** An identified lichen corpse was carried from T2030 through the final save; a different fresh lichen, eaten from the floor on a known ordinary tile at T2572–2576, cleared Hungry without using the carried reserve. The pilot progressed from a nutrition emergency to a saved character with verified backup food. [Pilot](../runs/attempt-24/pilot-v3.1-continuation.md).
