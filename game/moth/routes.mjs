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
const sun=[start,at('doors','door0'),catchOne(18),catchOne(24),at('haven','build','post','lend2')]
const guest=[start,at('cart','duty'),'go:veil','moth:shift','go:ink','rest','moth:shift',
  'go:spire','go:free','go:quay','rest','moth:shift','go:market','go:green','go:inn','rest','moth:shift',
  'go:green','go:woods','rest','wood','go:green','go:market','go:pass','go:high','go:sky','go:clock','go:veil',
  'go:mothHouse','moth:guest']
export const tests=[
  {name:'A copied daze cannot suppress two consecutive answers',steps:[
    go,at('welcome9','doors','door0'),[6,12,18,24].map(catchOne),
    at('doors','door1'),[1,13,19,25].map(catchOne),
    at('doors','door2'),catchOne(2),at('doors','door5'),catchOne(11),
    ...[1,2].map(i=>at('house','loft','line1','pet'+i,'lessons','copy11')),
    at('house','league','division0','billbeak','fight','plays11','playf1','playa3',
      'billnightcap','fight','plays11','swap1','plays11')],
    check:c=>c.f.ring?.sides[0][1].hp<c.f.ring?.sides[0][1].max&&c.f.ring.brace[1]===2},
  {name:'A passenger in a sling',steps:[start,'go:mothWard','moth:kit','go:mothHouse','go:veil','go:clock','go:sky','go:high','go:pass','go:market','buy:rope',
    'go:pass','go:high','go:sky','go:clock','go:veil','go:mothHouse',at('sewing','ride1','cutmothHarness','sewrope'),'wear:mothHarness'],
    check:c=>c.wears('mothHarness')&&c.trait('sight')===2&&c.trait('rain')===2},
  {name:'A native in the quilt',steps:[pair,at('memorys1','sit','hatch')],
    check:c=>c.f.pets[3].kind===0&&c.f.pets[3].lesson==='s1'&&c.has('mothSilk')&&c.done('moth:hatch')},
  {name:'Planted curtains',steps:[sun,at('post','lend3','help','restore'),'rest','rest','rest',at('basket','recall2','recall3')],
    check:c=>c.f.finished.includes(0)&&c.has('bread',4)&&!c.f.pets[2].away},
  {name:'A late arrival cannot claim the first three days',steps:[sun,Array(9).fill('rest'),at('post','lend3','basket')],
    check:c=>c.count('bread')===5&&c.f.pets[2].growth===3&&!c.f.pets[3].growth},
  {name:'Collections keep part days and recall brings home the last basket',steps:[sun,'rest','rest',at('post','lend3'),'rest',at('house','rounds'),'rest','rest',
    at('doors','door0','haven','recall3')],
    check:c=>c.count('bread')===4&&c.f.pets[2].growth===1&&c.f.pets[3].growth===1&&!c.f.pets[3].away},
  {name:'Two preserves in one round',steps:[sun,at('backdoor','doors','door1','haven','build','post','lend1','house'),Array(4).fill('rest'),at('rounds')],
    check:c=>c.count('bread')===3&&c.count('fish')===1&&c.f.pets[2].growth===1&&c.f.pets[1].growth===1},
  {name:'A paid move in a saucer',steps:[start,at('league','division0','billbeak','fight','plays1','playf0','playf0','playf0')],
    check:c=>c.f.won.beak&&c.done('moth:ring')},
  {name:'Patent, transplant and signatures',steps:[start,'go:mothWard',
    at('kit','models','stamp1','graft','base1','art3','cases','caselunch','print','casekey','print','casescar','print','desk',
      'office','statutecharter','copies','adoptlunch','adoptkey','adoptscar')],
    check:c=>c.f.pets[1].lesson==='a3'&&!c.f.pets[1].stamped&&c.done('moth:partition')&&c.done('moth:charter')},
  {name:'The travelling room',steps:[guest,'moth:guestinn','go:veil','go:clock','go:sky','go:high','go:pass','go:market','go:green','go:inn','moth:shift','moth:keys'],
    check:c=>c.done('moth:room')&&c.f.labours===6&&c.has('mothHour')&&c.f.pets[1].sleep===c.hour},
  {name:'The berth stays open off duty',steps:[guest,at('guestboat','duty'),'go:veil','moth:berth','moth:berth'],
    check:c=>c.done('moth:room')&&!c.f.work&&c.at==='veil'&&c.has('mothHour')},
]


