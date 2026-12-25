import {homes} from './people.mjs'
import {readings,route} from './signs.mjs'
import {patient,count,movesLeft} from './care.mjs'
import {forecast} from './round.mjs'

const start=['go:green','go:vine','go:orchard','go:kinPost','kin:bag']
const house=i=>'go:'+homes[i].id,home='go:kinPost',hall='go:kinRound'
const test=i=>c=>{
  const q=c.f.houses[i].active
  const r=readings(q).sort((a,b)=>b.groups-a.groups)[0]
  return 'kin:test'+r.j
}
function visit(i,path=0,record='sketch') {
  const close=c=>{
    const q=c.f.houses[i].active
    if (!q) return 'wait'
    if (q.due) return q.due<=c.hour?'kin:'+record:'kin:stay'
    const moves=route(q,patient(c.f,i))
    if (!moves.length) return 'kin:tie'
    return 'kin:'+(movesLeft(c,i)?moves[0]:'pause')
  }
  return ['kin:call','kin:listen',test(i),test(i),c=>'kin:say'+c.f.houses[i].active.pool[0],
    'kin:plan'+path,'kin:hands',Array(9).fill(close)]
}
const trace=['kin:find','go:orchard','kin:trace4','go:vine','kin:trace3','go:green','kin:trace0',
  'go:market','kin:trace1','go:green','go:vine','go:orchard',home,house(3),'kin:trace2',home]
const door=['kin:drawer','kin:stop0','kin:stop1','kin:stop2','kin:stop3','kin:stop4','kin:walk']
const three=[0,1,2].map(i=>[house(i),visit(i,i%2),home])
const all=[0,1,2,3,4].map(i=>[house(i),visit(i,1), 'kin:teach',visit(i,0,'private'),visit(i,1),home])
const send=c=>{
  const {result}=forecast(c.f)
  const target=result.map((v,i)=>({i,v})).filter(t=>!c.f.team.includes(t.i)).sort((a,b)=>b.v-a.v)[0]
  return 'kin:route'+target.i
}
const calm=['kin:aid',send,send,send,'kin:ring']
const schoolRound=[start,house(0),visit(0),home,hall]
const focusOnly=['kin:aid',c=>'kin:route'+c.f.focus,'kin:ring']
const shareRound=(a,b)=>['kin:aid','kin:route'+a,'kin:route'+b,'kin:ring']
// Host three travellers before opening the surgery. The two practice
// actions must be usable on the same return visit.
const stay=(n,a,b,method)=>['feast:seat'+n,'go:feastHearth','feast:add'+a,'feast:add'+b,
  'feast:cook'+method,'feast:serve','go:feastHouse',...(n?[]:['feast:expand']),'feast:bed']
export const tests=[
  {name:'Following only the storm leaves the wagons waiting',steps:[schoolRound,Array(4).fill(focusOnly)],
    check:c=>c.f.clear===3&&!c.f.streak&&c.f.houses[4].missed===3&&c.f.drift[4]===3},
  {name:'Taking turns at the five doors',steps:[schoolRound,shareRound(0,1),shareRound(2,3),shareRound(4,0),shareRound(1,2)],
    check:c=>c.f.clear===4&&c.has('kinWheel')&&c.f.houses[3].missed===2},
  {name:'Call in person before the next bell',steps:[schoolRound,focusOnly,focusOnly,focusOnly,home,house(4),'kin:meal'],
    check:c=>!c.f.houses[4].missed&&c.f.drift[4]===1},
  {name:'No business at the school',steps:[schoolRound,'kin:vote0','kin:ring','kin:ring',home,house(0),'kin:call','kin:checkin',home,hall],
    check:c=>c.f.houses[0].trust===6&&c.f.drift[0]===0&&c.f.houses[0].active&&forecast(c.f).missed[0]===1},
  {name:'Beds and a round list at the same desk',steps:['go:green','go:market','buy:wood','buy:wood',
    'go:green','go:vine','go:feastHouse','feast:sign',stay(0,'bread','feastCurd','fire'),'feast:favor0',
    stay(1,'fish','herb','pot'),'rest','rest','feast:turn0','feast:turn1','feast:laundry',
    stay(2,'feastCap','herb','fire'),'rest','rest','go:vine',start.slice(2),house(0),visit(0),home,'kin:board','kin:beds'],
    check:c=>c.f.inn&&c.f.fund===9&&c.f.drift.every(n=>n===0)},
  {name:'The clerk brings an unsealed case',steps:['path:past','path:pastcell','path:trainguile','path:takesalt',
    start,house(3),'kin:call','kin:listen',test(3),test(3),c=>'kin:say'+c.f.houses[3].active.pool[0],'kin:plan0','kin:fit'],
    check:c=>c.f.houses[3].active.paidHand&&c.has('coreWax')},
  {name:'A second Saturday in place of a charter',steps:[start,three,trace,hall,'kin:ring','kin:ring',home,
    door,visit(5,0,'private'),'kin:return',house(3),visit(3),home,house(4),visit(4),home,
    hall,'kin:boot','kin:steal','kin:visit0','kin:arm','kin:elbow','kin:visit1','kin:shoo','kin:climb',
    'kin:ring','kin:ring','kin:down','kin:visit2','kin:oars','kin:foul','kin:visit3',{id:'kin:libel',answer:'A man swallowed the river'},
    'kin:visit4','kin:want','kin:everyone','kin:finale','kin:climb'],
    check:c=>c.done('kin:stolen')&&!c.done('kin:charter')&&c.has('kinTable')&&c.f.saturday.headline==='A man swallowed the river'},
  {name:'A fine sheet from Brackenford to Monday',steps:['go:green','spin','spin','go:coreLoft','loom:warpcloth','loom:choose0','loom:throw',
    Array(3).fill(['loom:tip','loom:throw']),'go:green','go:vine','go:orchard','go:kinPost','kin:bag','go:kinStores',
    'kin:readbag2','kin:lash1','go:kinPost',house(2),'kin:handover'],
    check:c=>c.f.outreach[2]==='shared'&&c.f.houses[2].trust===2&&c.has('coreSheet')},
  {name:'All five books and the supper',steps:[start,all,trace,'kin:manualhands',hall,
    'kin:vote1',calm,'kin:vote1',calm,'kin:vote1',calm,'kin:vote0',calm,'kin:vote0',home,door,visit(5,1),'kin:return',
    hall,'kin:sit','kin:clause0','kin:clause1','kin:clause2','kin:vote',home,'kin:gather','kin:green','kin:supper'],
    check:c=>count(c.f)===15&&c.has('kinTable')&&c.has('kinWheel')&&c.done('kin:accord')&&c.f.pact==='circle'&&c.at==='kinPost'},
  {name:'The doctor retires in private',seed:13,steps:[start,three,trace,hall,'kin:ring','kin:ring',home,
    door,visit(5,0,'private'),'kin:return',house(0),'kin:fold'],
    check:c=>c.f.retired&&c.has('kinClasp')&&!c.done('kin:year')&&c.at==='kinPost'},
  {name:'A wrong proposal and a second opinion',steps:[start,house(0),'kin:call','kin:test0','kin:say1','kin:listen',
    'kin:test1','kin:say0','kin:plan1','kin:hands','kin:guide','kin:round','kin:undo','kin:change','kin:plan0'],
    check:c=>c.f.houses[0].active.errors===1&&c.f.houses[0].active.plan===0},
  {name:'Suspend a ribbon to teach a new visitor',steps:[start,house(0),visit(0).slice(0,-1),
    house(1),visit(1,1,'named'),'kin:teach','kin:shelter',house(0)],
    check:c=>c.f.houses[0].active.found&&c.f.houses[1].station&&c.f.houses[1].files[0].record==='named'},
]
