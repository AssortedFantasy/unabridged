# A character enters the room

Use just the details that matter. Getters on c are safe in focused tests. Blank values mean unchosen.

- c.name defaults to Wayfarer. c.fame is the number of recorded deeds. Check specific deeds with c.done. Wealth via c.count('coin'), actual clothing via c.state.gear, tagged gear via c.items[id].tags. For other adventures’ states use optional chaining. Never hard-require them unless declared in needs.
- c.past   c.job options (a player can change careers; don't assume a particular pairing):
  - siege (soldier) · ward shield-bearer, wolf outrider, edge sword for hire
  - chart (would-be explorer) · folio copyist, oracle reader of bones, glass optician
  - mill (millwright) · waste rag picker, join joiner, clock maker of small hours
  - cell (disgraced clerk) · palm cutpurse, barter factor, salt smuggler
  - field (lost harvest) · field gleaner, bear winter sleeper, ford river guide
  - court (wedding singer) · hand surgeon's mate, house keeper of open doors, oath witness
- To try a build add `needs:['path']` and start test steps with `'path:past','path:pastcell','path:trainguile','path:takesalt'`. Substitute the past, skill and job. Keep most tests simple. [Other traits](CROSS.md), [character guide](wiki/path.md).
- `path:master` is a permanent deed for reaching learned rank 9 in any equipped calling or choosing one already at that rank. For current expertise check both `c.job` and `c.baseRank(skill)`. Existing contracts and sealed parcels survive career changes. A `path:drop` can come from a former smuggler.
- Text input on actions available. See AUTHOR.md under Optional integration points.

Check what two very different people experience **when they make the same choice**. What would each notice? Who recognizes, ignores or refuses them? What lies will be believed? Which outcomes can their experience change? Try changing the fiction, practical options and actual consequences deep in the game. Don't append a generic observation to every room. Avoid entry barriers for their own sake. Keep player agency.
