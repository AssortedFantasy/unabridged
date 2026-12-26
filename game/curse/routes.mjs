export const run=s=>s.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):x.startsWith('!')?x.slice(1):'curse:'+x)
export const home=run('@green @woods @fen @under @still @curseRookery')
export const table=[home,'go:curseTable']
const clean={
  dog:'fly1 bury2 fly3',hare:'turn0 fly1 bury2 fly0',eel:'fly3 bury0 bury2 fly3',
  goat:'fly3 bury2 fly3 fly1',bell:'turn0 turn0 bury0 bury4',rook:'turn0 fly5 fly5 bury3 fly0'
}
const cut={
  dog:'fly0 fly2 bury3 fly4',hare:'turn0 fly1 fly2 fly2',eel:'fly1 bury0 bury0 bury2 fly1',
  goat:'fly5 bury0 fly0 fly1 fly1',bell:'turn0 turn0 bury2 bury4 bury4',rook:'turn2 fly4 bury2 bury0 fly4'
}
export const hunt=(k,loose=false)=>run('read'+k+' hunt '+(loose?cut:clean)[k]+' seal')
export const family=loose=>[table,...Object.keys(clean).map(k=>hunt(k,loose)),'go:curseRookery']
const dog=[table,hunt('dog'),run('@curseRookery @curseDesk write formdog whenroad untilrest !wear:curseBook')]
export const tests=[
  {name:'Six clean hunts',steps:family(false),check:c=>c.done('curse:clean')&&c.has('curseIvory',6)&&Object.values(c.f.results).every(x=>x==='tight')},
  {name:'Six severed knots',steps:family(true),check:c=>!c.has('curseIvory')&&Object.values(c.f.results).every(x=>x==='loose')},
  {name:'Break a line and glue it back',steps:[dog,run('@curseRookery @still @curseRookery @curseDesk patch')],check:c=>!c.f.power&&!c.f.broken},
  {name:'Wear the words out in the country',steps:[dog,run('@curseRookery @still @under !rest')],check:c=>c.has('curseWax')&&c.f.proved.dog&&!c.f.power},
  {name:'Leave the room in the middle of a hunt',steps:[table,run('readdog hunt fly1 @curseRookery !rest @curseTable bury2 fly3 melt hunt fly0 fly2 bury3 fly4 seal')],check:c=>c.has('curseIvory')&&c.f.results.dog==='loose'},
  {name:'Release wins a tie and the Hare copies iron',steps:[table,hunt('dog'),hunt('hare'),run('@curseRookery @curseDesk write formhare whenroad untilstock !wear:curseBook @curseRookery @still @under !remove:curseBook @mine @pass @market !wear:curseBook !buy:iron')],check:c=>c.has('iron',3)&&!c.f.power}
]
