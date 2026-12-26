# Making Unabridged

Start with [the short index](README.md). The base contract below is enough for most work. Advanced opt-in hooks are at the end.

Write browser-safe JS modules in `game/`, one entry per adventure or system, named `game/yourid.mjs`. Additional helpers go in a subfolder. Node 24. No packages. The server and tests discover modules automatically. Read just this page to start. Keep git commits to your own paths (`git commit -m "..." -- game/yourid.mjs` after staging). If blocked, leave files intact. No recursive delegation.

## The country

A hedge knight died at the inn in **Brackenford**, leaving you their little brass key. Their other belongings have individually walked away. Otherwise you're a free adventurer. The great river Orr runs west to sea. Seven years ago **the Reversal** brought the old roads back. They go to places that were never there, some older than the kingdom. Folk are busy adapting. Magic has local rules. Be particular, surprising, concrete. Name people, give them lives. Light and shade, beauty, danger, wit. Start in familiar fantasy.

Shared places with free two-way roads (1 hour each). Any module can add actions at these places. Add new locations via places with links to at least one existing place. No need to add return links.

    inn — green — market — quay — coast
            |        |
          woods     pass — ruin
            |        |
           fen      mine

`inn` = The Fox and Firkin (start), `green` = Brackenford Green, `market` = Cloth Market, `quay` = Orr Ferry, `coast` = Shingle Bay, `woods` = Hartwood, `fen` = Candle Fen, `pass` = High Drovers' Road, `mine` = Copper Delve, `ruin` = Saint Orra's Keep. All open immediately. Travel via action id `go:green` etc. `rest` anywhere (+8h, full health), `wait` (+1h). No passive hunger. Start at hour 8, day 1, hp 20, coin 12, bread 2, knife 1, key 1. Engine handles defeat at <=0 hp by returning you to inn with 10hp, losing up to 3 coin, advancing 8h. Actions may not assume location still matches after defeat. Shared, renewable inventory IDs (engine provides): coin, bread, fish, herb, wood, ore, salt, rope, cloth, oil, ink, iron, gem, knife, key. Base market prices to buy in that order after coin: 2,3,2,2,3,2,4,3,3,4,6,12,5 (key priceless). Various ways to earn these at shared places. No weight limits. Shared skills `blade`, `lore`, `craft`, `guile`, `wild`, `heart` start at zero. Rank = floor(sqrt(total xp)), capped at 10. Barriers should have alternate routes. Award ~1-3 xp per activity. No global combat lock. Design your own conflicts.

## Contract

```js
// game/example.mjs
export default {
  id: 'example', title: 'The Fool of Rain',
  places: {
    exMill: {name:'Rain Mill', desc:'Text.', links:['woods']},
    exCellar: {name:'The Cellar', desc:c=>c.f.dry?'Dust.':'Wet.', links:[]}, // use c.move for gated paths, offer exits!
  },
  items: {
    exHat: {name:'Felt hat', desc:'Keeps the rain out.'}
  },
  init: () => ({dry:false, beds:[]}), // your private, JSON-serializable defaults
  scene(c) { // optional, extra paragraph of context and state, return string or undefined
    if (c.at==='exMill') return c.f.dry?'It has stopped.':'Rain. The door is stuck.';
  },
  actions(c, add) { // called often, pure, like scene. Keep irrelevant options hidden.
    const f=c.f;
    if(c.at==='exMill') {
      add('open', 'Pry the door', {hint:'Use a branch as a lever.', cost:{wood:1}, hours:2, group:'Mill'}, () => {
        f.dry=true; c.give('exHat'); c.xp('wild',2); c.move('exCellar');
        c.log('You hear something give beneath the floor.'); c.mark('opened','Something gave');
      });
    }
    if(c.at==='exCellar') add('out','Climb out',{},()=>c.move('exMill'));
  },
  tick(c, from, to) {}, // optional, once AFTER each action with time elapsed, [from,to] absolute hours, even when away. c.hour===to.
  journal(c) { return c.f.dry?'The rain mill is quiet.':undefined }, // optional string for active leads, outcomes, reminders
  tests: [ // see below
    {name:'hat', steps:['go:green','go:market','buy:wood','go:green','go:woods','go:exMill','example:open'], check:c=>c.has('exHat') && c.f.dry}
  ]
}
```

Everything except id, title, actions optional. Prefix item/place IDs yourself, unique globally. add auto-prefixes action ids with `moduleid:` (except core). Options all optional: `{group, hint, hours:1, cost:{coin:2}, disabled:'Reason'}`. Hours nonnegative integer, zero fine for menus, dialogue. Cost auto-checked and spent before effect. Disabled actions visible with reason. Aim at <=8 actions per group at once. Keep labels unique, literal and short, put explanations in hint/scene. No HTML, plain text, double newline for paragraphs. Effects MUST use c.log for narrative. You may use menu state in c.f. No dates/Math.random/side effects in view code. Save between any actions.

Context getters: `c.at` current place id, `c.hour` absolute, `c.day` 1-based, `c.time` 0..23, `c.hp`, `c.maxHp`, `c.f` module state, `c.state` whole save (prefer helpers). Read-only queries: `c.count(id)`, `c.has(id, n=1)`, `c.rank(skill)`, `c.done('example:opened')` global milestone, `c.item(id).name`, `c.place(id).name`. Mutators for effects and ticks: `c.log(text)`, `c.give(id,n=1)`, `c.take(id,n=1)` throws if insufficient, `c.heal(n)`, `c.hurt(n)`, `c.xp(skill,n=1)`, `c.move(placeId)` instant, `c.rand(n)` uniform integer 0..n-1, `c.pick(array)`, `c.mark('localid','Title of memorable deed')` once, auto-prefix. All time via hours. Crossovers encouraged via inventory, skills, shared landmarks and c.done. Record exports in a comment atop your file. Avoid modifying other modules' state. New place IDs one word, no special chars.

Tests use full action ids, start fresh at inn (default seed 42, set seed if needed), check gets your context. A step can also be a function `c=> fullActionId` or a nested array of steps. No cheats. Run `node check.mjs yourid` to isolate, `node check.mjs yourid --trace` for verbose. Write tests even if runner still coming. Have fun!

## Runtime (UI and tooling only)

Import `{createGame}` from `./engine.mjs`, default import modules (array) from `./world.mjs` (Node dynamic discovery, browser served by server). `const game = createGame(modules)`. game has properties modules (array), places/items (objects keyed by id; place.links are normalized bidirectional arrays), skills (string array). game methods:

- fresh(seed=42) -> state. State shape {version:1, seed, rng, at, hour, hp, maxHp, bag:{id:count}, xp:{skill:points}, flags:{moduleId:object}, marks:{fullId:{title,hour}}, seen:{placeId:visitCount}, log:[{hour,text}], turns}. log limited to 80 entries.
- save(state) -> JSON string. load(string) -> state, validates, fills new module defaults. context(state,moduleId) -> c.
- actions(state) -> array {id,module,label,hint,group,hours,cost,disabled}. Use action.module for the owning adventure. Core actions such as cut:1 can contain colons too. Disabled is empty when available and otherwise gives a reason. Group defaults to the module title, with Travel for go:xxx and Essentials for rest/wait. act(state,fullActionId) returns a new state or throws on error.
- view(state) -> {name,desc,scene:string[],journal:[{id,title,text}],actions} (name/desc are current place, journal id is module id). Order actions as given within group. core adventure id is core, actions without prefix. 

## Optional integration points

[Shared characters and materials](CROSS.md) covers gear slots, tags, bonus traits and weather. In headless play, equip via `wear:knife` and take gear off via `remove:knife`. The gear map in state holds one item ID per equipped slot.

[Character identity](ROLE.md) lists c.job, c.past, c.name and c.fame. For creative text entry set action option `input:{label:'Name the ship',initial:'Pike',limit:40}`. The effect receives a trimmed string, possibly empty. A headless step can be `{id:'sail:name',answer:'West'}` or the usual action ID to accept the default. Use a fallback for empty input and keep player text in values, never as object keys or markup.

- `guide:{at:'woods',text:'A one-sentence, spoiler-free hook for the directory.'}`. Point to the public place where a player starts.
- `needs:['otherid']` for test dependencies. Reads of other flags must tolerate absence in focused tests. Prefer `c.done` and shared items. Check an external item's existence before calling count/has if its module is optional.
- `defeat(c, placeId)` occurs at inn before the 8h recovery. `after(c, action, previousState)` follows every choice, including zero-time actions, after ticks, before defeat. previousState is read-only. Limit reactions to relevant actions. No arbitrary travel interruption. Respect choice and time.
- For reactions to wounds, use `c.injury(previousState)`. It gives net health lost so far this turn, excluding reductions to the health cap. Earlier healing can reduce the amount or cancel it entirely.
- `modify(c)` pure, called on each actions query. Only if player explicitly opted in, return a function `a=>{...}` mutating the displayed action's hours, cost or hint before payment. Never change IDs, override disabled, give negative costs or disrupt puzzles. Keep effects explained. Most modules do not need this.
- For waits tied to a clock event (e.g. the next market opening), set `scheduled:true` alongside `hours`. Work-speed effects should skip `a.scheduled` so the wait reaches its promised hour and keeps work charges intact. Warnings and timed consequences still apply.
- `add(...)` returns the adjusted action. For arrival effects that depend on elapsed time, capture it and read `action.hours` inside the effect. A trained character or a draught can change the advertised duration.
