# Research agenda

NetHack Agent Lab investigates whether a persistent general-purpose AI agent can make verifiable long-horizon progress in a complex game without relying on uninterrupted conversation context.

## Questions
- Does structured external memory improve recovery from context loss or session interruption?
- Does checkpointing reduce preventable errors and state inconsistencies?
- Does retrieval of relevant, version-specific knowledge improve decision quality?
- Can postmortems yield transferable improvements across independently generated runs?
- When model choice is verifiable and available, does additional reasoning improve high-risk decisions?

## Hypotheses
H1: Fresh agents using an evidence-backed checkpoint can reconstruct actionable context without historical conversation access.
H2: Smaller, task-relevant context plus retrieval improves decision quality compared with unfiltered transcripts.
H3: A versioned lesson process reduces repeated, preventable mistakes.
H4: Stronger reasoning offers disproportionate benefits on difficult strategic decisions, not necessarily routine moves.

## Method
Record directive revision, actual game version/variant, run identity, turn count, experience level, final and maximum dungeon depth, outcome and relevant incidents. Record model metadata only when actually available. Evaluate distributions and sample size rather than a single best run. Use non-live fixtures for model comparisons and cold-start validation. Change one major setting at a time where practical. Note confounders such as random seeds, model changes, access failures and observation limits. Do not present an anecdote as causal evidence.

No new experimental results are asserted here. See protocols/EVALUATION.md and the run archive for future evidence. The first operational milestone is a verified ascension.
