const go=['go:green','go:vine','go:steppe','go:arenaYard']
const act=text=>text.split(' ').map(k=>'arena:'+k)
export const tests=[
  {name:'coach debut',steps:[go,act('coach scrub manage rules back manage delegate report final ledger final home')],check:c=>c.f.games===1&&c.f.last.n===8}
]
