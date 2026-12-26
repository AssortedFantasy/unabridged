import {possible,split} from './inquest.mjs'
const enter=['go:green','go:woods','go:fen','go:under','go:bone','go:ratkingJaw','ratking:join']
const act=s=>s.split(' ').map(v=>'ratking:'+v)
const little=s=>s.split(' ').map(v=>'rat:'+v)
const outward=['bone','under','fen','woods','green','market','quay','free','ratYard']
const roads=path=>path.map(v=>'go:'+v)
const house=act('cases case0 open act0 actX actX actX actX actX')
const breath=act('cases case0 open act0 act0 actX act0')
const tall=act('cases case1 open act0 act0 act0 act0 act0 act1')
// Name the pair from public answers alone. Never peek at the envelope.
function inquiry(c){
  const h=c.f.hearing,p=possible(h)
  if(p.length===1)return h.notes?'ratking:withdraw':'ratking:notes'
  const options=[]
  for(const w of h.w<0?h.order:[h.w])for(let q=0;q<10;q++){
    const yes=split(h,w,q,p)
    if(yes&&yes<p.length)options.push([w,q,Math.abs(p.length-2*yes)+(h.log.some(a=>a.w===w)?3:0)])
  }
  const [w,q]=options.sort((a,b)=>a[2]-b[2])[0]
  return 'ratking:'+(h.w<0?'call'+w:'question'+q)
}
const accuse=choice=>[act('trial convene'),Array(16).fill(inquiry),
  'ratking:charge',...[10,1].map(div=>c=>{
    const pool=possible(c.f.hearing)
    if(pool.length!==1)throw Error('Testimony still ambiguous')
    return 'ratking:point'+Math.floor(pool[0]/div)%10
  }),'ratking:finding'+choice]
const voyage=route=>act('sail1 '+route+' return tow')
const wick=[enter,breath,breath,house,tall,act('well'),
  voyage('to1 load to4 land'),voyage('to2 hold hold load to4 land'),act('speak ask03 say well'),
  voyage('to1 hold row to3 load to1 row to1 to4 land'),voyage('to2 row to5 load to2 to4 land'),act('speak ask24 say well'),
  voyage('to2 to4 to7 to7 build load to4 land'),voyage('to1 axe to3 load to4 land'),act('speak ask15 say well'),
]
export const tests=[
  {name:'Grout remembers the canal',steps:[enter,
    act('cases case1 open act1 act0 act1 actX act1 act1 table eat0 sell table eat2 back'),
    act('cases case0 open actX actX claims home reverse act0 actX actX actX')],
    check:c=>c.f.deals[0]===2&&c.f.deals[2]===1&&c.f.winners[0]===1},
  {name:'The clerk’s closed envelope',steps:[enter,act('cases case0 open act1 act0 act0 act0 table eat0 back'),house,tall,
    accuse(1),accuse(0),accuse(0),act('cases case2 open actX holiday')],
    check:c=>c.has('ratkingLead')&&c.done('ratking:inquest2')&&c.f.run.seat[1]===0},
  {name:'Chop goes to Lorn, Lint comes home',steps:[enter,act('cases case0 open act1 act0 act0 act0 table eat0 back'),roads(outward),
    little('choose ward0 rise duet duetOn faces mask0 back choose ward0 duetmask cw cw cw ccw ccw ccw rise'),
    roads([...outward.slice(0,-1).reverse(),'ratkingJaw']),act('seat puppet puppet0 cases case0 open trick act0')],
    check:c=>c.done('rat:duet0')&&c.f.run.q[0].n==='Duff'&&c.f.run.q[0].h===3&&!c.f.run.shadow},
  {name:'A fixed address',steps:[enter,house,act('shop loaf')],check:c=>c.f.winners[0]===1&&c.has('bread',4)},
  {name:'A breath held',steps:[enter,breath],check:c=>c.f.air===1&&c.f.cash===3},
  {name:'Six seats bought and sold',steps:[enter,
    act('cases case0 open act1 act0 act0 act0 table eat0 back'),
    act('cases case0 open act1 act0 actX actX act0 table eat4 sell'),
    act('cases case0 open act1 act0 actX act1 act1 act1 table eat5 back'),
    act('cases case1 open act0 act0 act1 act0 act0 act0 table eat2 sell'),
    act('seat seat0 seat4 home cases case1 open act0 act0 act1 act0 table eat3 back'),
    act('seat seat0 seat4 seat0 seat5 home cases case2 open act1 act1 act0 act0 act0 act0 table eat1 back'),
  ],check:c=>c.f.deals.join('')==='112121'&&c.f.air>=2},
  {name:'Two boats on the same pulse',steps:[enter,breath,house,tall,act('laws bill4 pass well sail2 to1 to2 load hold to4 hold land load to1 hold hold to4 hold land')],check:c=>c.f.lex[0]&&c.f.lex[3]&&c.f.deep.hp===2},
  {name:'The seventh hand',steps:[wick,act('home laws bill5 fix2 pass well'),voyage('to1 saw row to3 cut'),voyage('to1 axe to3 rift'),
    voyage('to1 to3 to8 load to6 land'),act('speak seven')],check:c=>c.f.again===2&&c.done('ratking:voice')&&c.has('ratkingBelt')&&c.has('ratkingShell')},
]
