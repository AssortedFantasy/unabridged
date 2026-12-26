// Two rolled districts occupy each dial number. The pocket, rat and time
// belong to the player. These six fields belong to the active district.
import {wards} from './streets.mjs'
import {dial,word,streets} from './wash.mjs'
const local=['rooms','seal','gentle','ward','dir','smoke']
export const openStreet=f=>f.parts.includes(0)||f.parts.length>=3
const idFor=(a,b)=>Math.min(a,b)*10+Math.max(a,b)
const has=(f,a,b)=>f.crossings.includes(idFor(a,b))
const connected=(f,a)=>wards.flatMap((_,b)=>has(f,a,b)?[b]:[])
const bonuses=[
  ['A pantry on both sides','An extra seed cake at launch.'],
  ['The sliding hem','One extra notch.'],
  ['A borrowed hour','Four extra beats.'],
  ['The winter bath','Start with rubber insulation.'],
  ['The key exchange','A grate at Six in both districts.'],
  ['Two faces of a coin','Six extra chips at launch.'],
]
const name=i=>wards[i].name
const station='ratClockStreet'
export function roadScene(c){
  const f=c.f
  if(f.menu==='inner')return 'Choose the outer drum. It will be above you until the first wash.\n\n'+wards.map((w,i)=>w.name+' · '+(connected(f,i).map(name).join(', ')||'no bridges')).join('\n')
  if(f.menu==='outer')return 'First drum · '+name(f.front)+'. Choose the other. Every fourth beat the active district washes, then you change streets at the same number. Clear both keepers and take both seals in a single run to join them permanently.\n\n'+bonuses[f.front].join(' · ')
  return [
    'The laundry is on top of the school on top of the jail. At the turn of a wheel the school is underneath the laundry, and the prisoners are asking whether anybody has a slate.',
    'A double outing lasts 32 beats before bonuses. Winding the two drums together suspends errands and wax rescues. Pockets, chips and wounds travel. Resting streets and guards stand still. Look through at the other side before a wash. You can spend a notch to turn early or swap pools or loose goods between the streets.',
    f.crossings.length+' of fifteen bridges open. A linked pair brings both district benefits on future double outings together. '+(f.crossings.length>=3?'The track to the Rib Roads is open.':'Join three pairs or recover the hands of the clock to open the track to the Rib Roads.'),
  ].join('\n\n')
}
export function streetRoads(c,add,descend){
  const f=c.f,zero={hours:0}
  if(c.at==='ratYard'&&!f.menu&&openStreet(f))add('street','Go to Thirteenth Street',{hint:'Turn two neighbourhoods on the same axle.'},()=>{
    c.move(station);c.log('Posy shows you the latch under the clock.')
  })
  if(c.at==='bone'&&(f.crossings.length>=3||c.done('rat:thirteen')))add('backstreet','Take the clock road to Lorn',{},()=>{
    c.move(station);c.log('There is a turnstile in place of the last rib.')
  })
  if(c.at!==station)return
  add('streetout','Go to the Yard',{},()=>{f.menu='';c.move('ratYard');c.log('The clock face turns under your feet.')})
  if(f.menu){
    add('streetcancel','Leave the drums alone',zero,()=>{f.menu='';c.log('The clock stops.')})
    wards.forEach((w,i)=>{
      if(f.menu==='inner')add('first'+i,w.name,{...zero,hint:w.peace},()=>{f.front=i;f.menu='outer';c.log(w.history)})
      else if(f.front!==i)add('second'+i,w.name+(has(f,i,f.front)?' · bridge':''),{hint:w.peace+' '+bonuses[i][1]},()=>{
        descend(c,f.front,false,i)
      })
    })
    return
  }
  add('axle','Put two districts on the axle',zero,()=>{f.menu='inner';c.log('A double row of teeth, one inside the other.')})
  if(f.crossings.length>=3||c.done('rat:thirteen'))add('streetride','Ride to the Rib Roads',{},()=>{
    c.move('bone');c.log('Black water drains away. Ahead stand the white arches of the Rib Roads.')
  })
}
export function mount(c,r,other){
  r.other=other;r.left+=8
  r.notches=2+Number(c.done('ratking:dinner'+r.ward))+Number(c.done('ratking:dinner'+other.ward))
  for(const side of [r,other])for(const room of side.rooms)room.guild=null
  if(has(c.f,r.ward,other.ward))for(const i of [r.ward,other.ward]){
    if(i===0)r.hand.length<r.cap?r.hand.push('crumb'):r.rooms[0].goods.push('crumb')
    if(i===1)r.notches++
    if(i===2)r.left+=4
    if(i===3)r.rubber=true
    if(i===4)r.rooms[6].grate=other.rooms[6].grate=true
    if(i===5)r.coins+=6
  }
  c.log('At each wash you will step into the street underneath. First change · '+name(other.ward)+'.')
}
function flip(r){
  for(const key of local)[r[key],r.other[key]]=[r.other[key],r[key]]
}
export function turnDrum(r,m){
  if(!r.other||r.turn%4)return
  flip(r)
  m.push('At '+dial(r.at)+' you cross into '+name(r.ward)+'.')
}
export function glass(r){
  const o=r.other
  return name(r.ward)+' over '+name(o.ward)+(o.seal?' (seal aboard)':'')+' · '+r.notches+' notches. Underfoot · '+streets({...r,...o},r.at,true)
}
export function glassMap(r){
  const other={...r,...r.other}
  return name(other.ward)+' · on the other side\n'+other.rooms.map((p,i)=>streets(other,i,true)+(p.pipe===null?'':' ['+dial(p.pipe)+']')).join('\n')
}
export function glassActions(c,r,free,screen){
  screen('underclock','Read the other dial','underclock','Guards, pools, pipes and grates on the other side.')
  if(!r.notches)return
  const p=r.rooms[r.at],q=r.other.rooms[r.at]
  const offer=(id,title,hint,fn)=>free(id,title,hint+' Spend one notch. No beat.',()=>{
    fn();r.notches--;c.log('Click. '+glass(r))
  },'Axle')
  offer('turnover','Change streets early','Step into '+name(r.other.ward)+'. Washes still switch streets.',()=>flip(r))
  if(p.pool!==q.pool)offer('tradepool','Exchange pools','Here · '+word(p.pool)+'. There · '+word(q.pool)+'.',()=>{
    ;[p.pool,q.pool]=[q.pool,p.pool]
  })
  if(p.goods.length||q.goods.length||p.coins||q.coins)offer('tradegoods','Exchange chips and loose goods','Bring up '+q.coins+' chips and '+(q.goods.map(word).join(', ')||'no gear')+'.',()=>{
    ;[p.goods,q.goods]=[q.goods,p.goods]
    ;[p.coins,q.coins]=[q.coins,p.coins]
  })
}
export function secondSeal(c,r){
  const f=c.f,x=r.other
  if(!x?.seal)return
  const w=wards[x.ward],first=!f.seals.includes(x.ward)
  if(first){f.seals.push(x.ward);c.mark('seal'+x.ward,'Carried home the '+w.seal)}
  if(x.gentle&&!f.kind.includes(x.ward)){f.kind.push(x.ward);c.mark('peace'+x.ward,'Made peace in '+w.name)}
  r.coins+=first?8:3;r.haul.push(c.pick(w.goods));c.xp('guile',2)
  if(f.sofia==='writ')c.give('coin',5)
  c.log('The second dial tips out the '+w.seal+'.'+(x.gentle?' The keeper greets you as a friend.':''))
  if(!r.seal||has(f,r.ward,x.ward))return
  const bridge=idFor(r.ward,x.ward)
  f.crossings.push(bridge)
  c.mark('bridge'+bridge,'Joined '+w.name+' and '+name(r.ward))
  c.log('The people of '+w.name+' lay boards across the washing line to '+name(r.ward)+'. '+bonuses[x.ward].join(' · ')+' '+bonuses[r.ward].join(' · '))
  if(f.crossings.length===3)c.log('The clock road to the Rib Roads opens from Thirteenth Street.')
}

