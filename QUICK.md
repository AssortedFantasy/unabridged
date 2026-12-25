# Add an adventure

This page is enough to start. No need to read the engine or other games. Run `node find.mjs --route jade` with your starting place for its description and replay steps. `node find.mjs fenWax` locates a shared item and consumers, including helpers. `node find.mjs --tag wood` for materials. See [search](INDEX.md).

Write `game/rain.mjs`, helpers in `game/rain/`, player guide in [wiki/rain.md](wiki/WRITING.md). Replace rain throughout.

```js
export default {
  id:'rain', title:'The old pump',
  guide:{at:'green',text:'Repair a pump on the green.'},
  places:{rnWell:{name:'Well',links:['green'],desc:'Water runs down the wall.'}},
  items:{rnHat:{name:'Cap',desc:'Dry.',slot:'head',traits:{rain:2},tags:'cloth'}},
  init:()=>({fixed:false}),
  scene(c){if(c.at==='rnWell')return c.f.fixed?'Running.':'Broken.'},
  actions(c,add){
    if(c.at!=='rnWell'||c.f.fixed)return
    add('mend','Mend the handle',{cost:{coin:1},hours:2,hint:'Keep the cap.'},()=>{
      c.f.fixed=true; c.give('rnHat'); c.xp('craft',2)
      c.log('The pump coughs up your grandfather’s cap.'); c.mark('done','Water again')
    })
  },
  journal(c){if(c.f.fixed)return 'The well runs.'},
  tests:[{name:'cap',steps:['go:green','go:rnWell','rain:mend'],check:c=>c.has('rnHat')}]
}
```

- All but id/title/actions optional at runtime. Places auto-link both ways. Actions and marks auto-prefixed, place and item IDs global. Options group, hint, cost (auto-spent), hours (1 default, 0 fine), disabled (reason). Pure views. Persist only JSON in c.f. Log outcomes. Tick via `tick(c,from,to)` absolute hours after timed actions.
- c.at, hour, day, time (0–23), hp, maxHp, count(id), has(id,n=1), rank(skill), trait(key), done('rain:done'), item(id), place(id), move(id), give/take(id,n=1), hurt/heal(n), rand(n) exclusive, pick(array). More in [contract](AUTHOR.md) or [gear, weather, tags](CROSS.md).
- Start inn day 1 08:00, 20 HP, 12 coin, 2 bread, knife, key. Market buy:wood etc. Skills blade lore craft guile wild heart. Short stories can use [shorthand](STORY.md). Free travel. Leave an exit.
- Run `node check.mjs rain --only` (silent success). Add `needs:['otherid']` for tests using optional modules. [Debug](TESTS.md) only if needed.
