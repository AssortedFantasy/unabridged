import {path} from './wild.mjs'

const go=['go:green','go:market','go:pass','go:high','go:sky','go:clock','go:veil','go:mothHouse']
const at=(...ids)=>ids.map(id=>'moth:'+id)
const start=[go,at('welcome1')]
const catchOne=(id)=>[at('find'+id),Array(6).fill(c=>{
  const g=c.f.glimpse
  if(!g)return 'wait'
  const mask=path(g.kind,g.bits)
  return 'moth:tap'+Math.log2(mask&-mask)
})]
const pair=[start,at('doors','door0'),catchOne(6),
  at('house','loft','pet1','train','picnic','house','loft','pet2','train','picnic','house','quilt','first1','mate2','lay')]
export const tests=[
  {name:'A native in the quilt',steps:[pair,at('memorys1','sit','hatch')],
    check:c=>c.f.pets[3].kind===0&&c.f.pets[3].lesson==='s1'&&c.has('mothSilk')&&c.done('moth:hatch')},
  {name:'Planted curtains',steps:[start,at('doors','door0'),catchOne(18),catchOne(24),
    at('haven','build','post','lend2','post','lend3','help','restore'),'rest','rest','rest',at('basket','recall2','recall3')],
    check:c=>c.f.finished.includes(0)&&c.has('bread',4)&&!c.f.pets[2].away},
  {name:'A paid move in a saucer',steps:[start,at('league','division0','billbeak','fight','plays1','playf0','playf0','playf0')],
    check:c=>c.f.won.beak&&c.done('moth:ring')},
]


