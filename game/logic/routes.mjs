// Build strips entirely through the editor. Test vocabulary is shared with
// the player to catch missing categories, unreachable tests and bad controls.
import {groups} from './wheel.mjs'
const go=words=>words.split(' ').filter(Boolean).map(k=>k.includes(':')||k==='rest'?k:'logic:'+k)
const start=['go:green','go:market','go:quay','go:free','go:spire','go:brass','go:lgYard','logic:join']
function rule(line,kind='top'){
  const [when,cmd,end]=line.split(':')
  const picks=[kind]
  for(const [n,raw] of when.split('&').entries()){
    if(n)picks.push('and')
    const k=raw.replace('!','')
    if(k!==raw)picks.push('not')
    if(k!=='yes')picks.push('group'+Object.keys(groups).find(key=>k in groups[key][1]))
    picks.push('test'+k)
  }
  if(end)picks.push('set'+end)
  picks.push('do'+cmd)
  return go(picks.join(' '))
}
const add=words=>['logic:edit',...words.split(' ').reverse().map(r=>rule(r)),'logic:close']
const make=words=>[go('edit samples patternclear yes'),...words.split(' ').reverse().map(r=>rule(r)),'logic:close']
const intro=go('trycradle edit top testgive dogive close step run')
const lesson=[start,intro]
const yard=[lesson,go('leave why')]
const worker='jam:ring fit:fit'
const sort='give:give pick:take red:left load:right west:right yes:left'
const mail='ink:take:on pick:take:off give:give:off load&lit:left load:right west:right yes:left'
const bell='odd:wait third:wait yes:ring'
const team='call:ring two:wait'
const stamp=id=>go('try'+id+' run leave')
const foundry=[go('go:lgLine orderbar'),add(worker),go('run hire rest rest settle')]
const buy=['go:brass','go:spire','go:free','go:quay','go:market']

const full=[...start.slice(0,2),'buy:ore','buy:ore','buy:wood',...start.slice(2),intro,go('teach back restart pupil leave why'),foundry]
const split=[full,go('pair tools head0 head4 head1 head4 head2 head4 head3 head4 back orderheart hire watch settle')]
const stocked=split.flat(Infinity).flatMap(k=>k==='buy:wood'?[k,k]:[k])
const rescue=[yard,go('go:lgLane tryrescue'),add('x1&load:jump x3&!load:back '+team),go('run post')]
const households=[split,go('orderdial hire watch settle go:lgYard go:lgLane trydoor'),add('stop:wait call:ring'),go('run post leave trywash'),make('stop:wait '+sort),go('run post leave trybeat'),make(bell),go('run post leave go:lgYard go:lgHouse book alphabet witness commons')]
export default [
  {name:'A pupil remembers the first job after Wool learns a new one',steps:[split,go('go:lgYard go:lgLane trybeat'),make(bell),
    go('run teach back leave go:lgYard go:lgHouse book alphabet witness akin freedom go:lgYard trycradle edit samples keepsake yes close run')],
    check:c=>c.f.free&&c.f.s.give===2&&c.f.racks[c.f.a].join()===c.f.apprentice.strip.join()&&c.f.learned.join()!==c.f.apprentice.strip.join()},
  {name:'Repeat the two-body line after dismantling it',steps:[stocked,go('pair tools head0 head1 back orderheart edit samples patternclear yes close leave repeatheart watch settle')],check:c=>!c.f.pair&&!c.f.racks[c.f.a].length&&c.f.tools==='HCPQL'&&c.has('lgHeart',8)&&!c.has('wood')&&c.hour===47},
  {name:'Wages after three working days',steps:[households,go('rest rest rest charter')],check:c=>c.done('logic:charter')&&!c.f.free&&Object.values(c.f.posts).every(p=>p.earned===1)},
  {name:'The second generation',steps:[split,go('go:lgYard go:lgLane trybeat'),make(bell),go('run leave go:lgYard go:lgHouse book alphabet witness akin freedom charter lake')],check:c=>c.done('logic:citizen')&&c.done('logic:charter')&&c.at==='under'},
  {name:'An address changes',steps:[rescue,go('leave rest rest rest tryrescue'),make('call:ring two:wait x5&load:jump x7&!load:back pick:take give:give load:right yes:left'),go('run post leave rest rest rest')],check:c=>c.f.repaired.rescue&&c.f.posts.rescue.earned===1},
  {name:'The vents move during practice',steps:[rescue,go('restart five five five five step trace rest rest rest run')],check:c=>c.f.posts.rescue.failed&&!c.f.repaired.rescue&&c.f.s.scald>0},
  {name:'Wool takes the shift',steps:[full.slice(0,-1),foundry.slice(0,2),go('run teach back edit samples patternclear yes close pupil hire watch settle')],check:c=>c.f.invoice.n===3&&c.f.filled.bar&&!c.f.racks[c.f.a].length},
  {name:'First day at Tay’s',steps:[lesson,go('trace back teach back restart pupil')],check:c=>c.f.apprentice&&c.f.wins.cradle.best===16},
  {name:'Wash and return',steps:[yard,go('trytwo'),make(sort),go('run leave go:lgLane trywash'),add('stop:wait'),go('run post leave rest rest rest go:lgYard'),buy,'go:green','logic:paywash'],check:c=>c.done('logic:wash')&&c.has('cloth',2)},
  {name:'Over the vents',steps:[yard,go('trysteam'),make('pick:take give:give load&badR:jump load:right badL:back yes:left'),go('run')],check:c=>c.f.wins.steam&&c.f.s.scald===0},
  {name:'Addresses',steps:[yard,go('tryblind'),make(mail),go('run leave go:lgLane trymail run')],check:c=>c.f.wins.blind&&c.done('logic:forget')},
  {name:'Keep a beat',steps:[yard,go('go:lgLane trybeat'),make(bell),go('run leave go:lgYard go:lgHouse book alphabet witness akin')],check:c=>c.done('logic:hands')&&c.has('lgReed',3)},
  {name:'Both banks',steps:[yard,go('trychoir'),add(team),go('run leave go:lgLane tryrescue'),add('x1&load:jump x3&!load:back'),go('run')],check:c=>c.f.wins.choir&&c.done('logic:baskets')},
  {name:'Dry wheels',steps:[yard,go('trymint'),add(worker),go('run leave trybridge'),add('call:ring'),go('run')],check:c=>c.f.wins.mint&&c.f.wins.bridge},
  {name:'Night shift',steps:[yard,go('go:lgLane trydoor'),add('stop:wait call:ring'),go('run post leave rest rest rest')],check:c=>c.done('logic:breakfast')&&c.f.posts.door.earned===1},
  {name:'The order book',steps:split,check:c=>c.f.filled.bar&&c.f.filled.heart&&c.has('lgHeart',4)},
  {name:'Six bouts',steps:[yard,go('go:lgRing tryfoot'),make('reach&spent:punch reach:brace ahead:right yes:left'),go('run leave'),stamp('eel'),stamp('stag'),stamp('echo'),stamp('thorn'),go('trynun'),add('near:hook'),go('run')],check:c=>c.done('logic:champion')&&c.has('lgHeart')},
  {name:'Cut one rule',steps:[yard,stamp('single'),go('trysluice'),add('call:ring'),go('run')],check:c=>c.f.wins.sluice&&c.f.wins.single}
]
