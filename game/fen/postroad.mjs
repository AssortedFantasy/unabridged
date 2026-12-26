// The post road is separate from pump strokes. Ribs advance on a voyage beat
// only. Resources and passage costs are small integers, forecasts use step()
// directly. The moving houses are snapshots, never pointers into the nursery.
import {nOf,pair,short} from './houses.mjs'
export const stops={
  home:['Low Street','The office is a mooring ring and a man with a pocketful of brass stamps.'],
  ford:['Boot Ford','An onion sticking out of a boot in the back of a skiff. The ferryman puts it on the bank for a moment while he helps you through.'],
  pool:['Blind Pool','The other side is very close. You can hear the cart horses snipping off the ends of grass stems. Every time you pull for it the pool widens.'],
  crane:['Crane Bank','The birds come down from the roof with one leg folded under them. People who live on stilts come to resemble their houses.'],
  fair:['The Tatter Fair','A sail flaps once for a bid and goes slack for a sale. Beside the cloth merchants, a single dry shirt flutters itself to pieces.'],
  school:['School of Fins','In each of the high windows you see a great many small faces. They are drawing pictures of you breathing.'],
  bell:['Underbell','The old road comes up through the silt. A procession of black boats follows the worn line of its kerbs. There are flowers tied to the last one.'],
  spit:['Knife Spit','You hear the howl in the rigging before you see the blade. It is a ridge of slate running nine miles from one beach to another.'],
  sea:['The White Field','A thousand eels have been here before you. The moon shells extend to the horizon, white as potatoes turned up by a plough.'],
  rain:['Head of Rain','There is a low ceiling here, running with rain on the wrong side. You can see a hand rubbing a circle clear.'],
  sky:['High Post','A room hanging by a single brass hinge. On the other side the carriers of Twelve Towers set down their baskets in a sunny street.']
}
// From, to, drive, light, wear. Parent signal + tide adds to the toll.
const roads=[
  ['home','ford',0,0,0],['home','pool',1,0,0],['home','bell',1,1,1],
  ['ford','crane',1,0,0],['ford','fair',0,1,0],['ford','pool',1,0,1],
  ['pool','school',0,1,0],['pool','bell',0,0,1],['pool','fair',1,0,0],
  ['fair','crane',1,0,0],['fair','school',1,1,0],['fair','rain',2,1,1],
  ['crane','spit',1,0,2],['crane','rain',2,0,1],
  ['school','sea',1,2,0],['school','bell',1,1,0],['school','rain',0,2,0],
  ['bell','sea',1,0,2],['spit','sea',1,0,2],['spit','rain',1,1,2]
]
export const title=k=>stops[k][0]
export const tide=['Slack','Flood','Mist','Gale','Ebb','Dark']
const keys=['food','drive','light','hull']
export const stock=z=>keys.map(k=>k+' '+z[k]+'/'+z.cap[k]).join(' · ')
export function waters(t){
  const r=roads.slice()
  if(t.mail){
    r.push(['rain','sky',1,0,0],['sky','home',0,1,0])
    if(t.mail==='home')r.push(['sky','ford',0,0,0])
    if(t.mail==='run')r.push(['sky','sea',1,0,0])
    if(t.mail==='sky')r.push(['sky','school',0,0,0])
  }
  if(t.stage)r.push(['home','fair',0,0,0])
  if(t.pearl)r.push(['pool','sea',0,1,1])
  if(t.stair)r.push(['home','spit',1,0,0])
  return r
}
const riding=(t,k)=>Number(!!t.packet?.board.some(v=>v.k===k))
export function arcs(t){
  return waters(t).filter(([a,b])=>a===t.at||b===t.at).map(([a,b,d,l,h])=>{
    const out=a===t.at,k=out?b:a
    const phase=t.beat%6
    const down=out&&phase===1||!out&&phase===4
    d=Math.max(0,d-Number(down))
    if(phase===2&&l)l++
    if(phase===3)h++
    if(phase===5)l++
    d=Math.max(0,d-riding(t,'school'))
    l=Math.max(0,l-riding(t,'bell')+riding(t,'rain'))
    h=Math.max(0,h-riding(t,'pool')+riding(t,'spit'))
    return {k,food:1,drive:d,light:l,hull:h}
  })
}
export function fleet(c){
  const f=c.f,s=f.slip
  const boats=s.chosen.map(i=>({...s.lots[i],i}))
  const deck=boats.map(l=>l.code).join('')
  const count=x=>nOf(deck,x)
  const seats=1+count('B')+(s.promise==='room'?2:0)
  const cap={food:4+count('G')+(s.shows?.seed?2:0),drive:3+count('O'),light:2+count('L')+(s.shows?.lantern?2:0),hull:4+count('K')}
  const over=c.done('aqueduct:casement'),secret=c.done('aqueduct:register')
  return {
    boats,cap,seats,at:'home',mail:over?c.state.flags.aqueduct?.end||'post':'',
    stage:!!f.stageBuilt,pearl:c.has('fenPearl')||!!f.choir,stair:f.tribute==='steps'||!!s.done.ferry,
    food:cap.food,drive:2,light:Math.min(cap.light,1+count('L')+(s.shows?.lantern?2:0)),hull:cap.hull,
    beat:0,limit:12+(f.watch?1:0)+(s.gifts.ferry==='post'?1:0),stops:{},records:[],
    brakes:1+Number(c.has('fenGauge'))+Number(secret)+Number(!!s.shows?.double),twist:0,
    progress:Object.fromEntries(s.loads.map(k=>[k,0]))
  }
}
export function current(t){
  return t.boats.map((b,i)=>{
    const j=(t.beat+(i===0?t.twist:0))%6
    return {letter:b.code[j],power:pair(b.code,j)?2:1,j}
  })
}
export function pulse(t){
  const gifts={food:0,drive:0,light:0,hull:0}
  for(const {letter:x,power:n} of current(t)){
    if(x==='B')gifts.food+=n
    if(x==='G')gifts.food+=n*2
    if(x==='O')gifts.drive+=n*2
    if(x==='L')gifts.light+=n*2
    if(x==='K')gifts.hull+=n
    if(x==='W'){gifts.drive+=n;gifts.light+=n}
  }
  gifts.drive+=riding(t,'crane')+2*riding(t,'rain')
  gifts.food+=riding(t,'ford')
  gifts.light+=riding(t,'sea')
  gifts.hull+=riding(t,'fair')
  return gifts
}
export const toll=r=>keys.filter(k=>r[k]).map(k=>r[k]+' '+k).join(', ')||'free'
export function step(t,road){
  const grants=pulse(t)
  const next={...t,beat:t.beat+1,at:road.k||t.at}
  for(const k of keys){
    next[k]=Math.min(t.cap[k],t[k]+grants[k])-(road[k]||0)
    if(next[k]<0||k==='hull'&&next[k]===0)return {error:'Need '+((k==='hull'?1:0)-next[k])+' more '+k+'.'}
  }
  if(!road.k&&road.patch)next.hull=Math.min(next.cap.hull,next.hull+1)
  return {next}
}
export function beatScene(t){
  const now=current(t)
  return [
    title(t.at)+' · next beat '+(t.beat+1)+'/'+t.limit+' · '+[0,1,2].map(i=>tide[(t.beat+i)%6]).join(' → ')+'. '+stock(t)+'.',
    t.boats.map((b,i)=>b.name+' · '+b.code.split('').map((x,j)=>j===now[i].j?'['+x+']':x).join(' ')).join('\n')+'\nWake before moving: '+toll(pulse(t))+'. '+t.brakes+' lead change'+(t.brakes===1?'':'s')+'.'
  ].join('\n\n')
}
export const layovers={
  ford:[
    ['Dig onions','food','A boot’s worth of little white onions. Pask would know the name of the variety.'],
    ['Borrow a pole','drive','They lend you a long worn pole split at both ends. A hole at the back of a house takes it nicely.']
  ],
  pool:[
    ['Take a reflection','light','A patch of sunlight comes off on your fingers and sticks to the inside of the lamp.'],
    ['Plug the seams','hull','Each leak stopped in the forward house opens a much smaller one in the reflection.']
  ],
  crane:[
    ['Trim the sails','drive','You follow the angle of the birds’ wings. A light breeze takes you across the pool before anyone has time to put an oar in.'],
    ['Gather eggs','food','Four little eggs. There is a faint sound of whistling in the shell of the fifth. You put it back.']
  ],
  fair:[
    ['Sew a new skin','hull','Strips of cloth stretch across the hull. Each tells a little of what it was like to be worn by a fisherman’s daughter.'],
    ['Float paper lanterns','light','There is a whole dance to winding the paper onto the frames. You get the last two steps wrong and they laugh and do it again.']
  ],
  school:[
    ['Learn to breathe','drive','Out through the gills. Out through the gills. There are no gills. Out through the gills.'],
    ['Share the noon meal','food','The children pass a covered dish up to the surface. It is bridge moss in a fragrant black sauce.']
  ],
  bell:[
    ['Bake the old bread','food','A very thin loaf made without a mould. When you cut into it the air rushes in with a little sigh.'],
    ['Gather funeral wax','light','All along the road the water has gone hard and gold in little pools.']
  ],
  spit:[
    ['Caulk with slate','hull','The slate splits into sheets as thin as the skin over milk.'],
    ['Catch the offshore wind','drive','The only thing between you and the full force of the west wind is the string holding your hat on.']
  ],
  sea:[
    ['Crack a moon','light','A little milky light drips out of the bottom.'],
    ['Scrape sea lettuce','food','Each leaf has a bite taken out. A different little half-moon.']
  ],
  rain:[
    ['Grow a new beam','hull','A fresh shoot runs along the keel and puts out a little green flag on the bow.'],
    ['Catch a downpour','drive','The full weight of a thunderstorm in a bucket goes a long way when you tip it out.']
  ],
  sky:[
    ['Buy a hot supper','food','You almost pay with your button before remembering how money works in a city.'],
    ['Call up the porters','drive','Tace and the carriers get behind the boats. A running start down the hill.']
  ]
}
