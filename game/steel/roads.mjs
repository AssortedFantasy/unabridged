import {weather} from '../weather/climate.mjs'
import {beasts} from './beasts.mjs'

// Public places get a resident. Elsewhere geography, day and night select
// a local enemy. No world simulation or navigation changes until invited.
const home={
  green:'rat',inn:'rat',market:'purse',quay:'heron',coast:'crab',pass:'goat',ruin:'bones',woods:'pig',mine:'drudge',fen:'leech',
  court:'pike',free:'band',under:'oar',red:'firebird',high:'stag',sun:'scorp',fell:'stalker',sky:'owl',vine:'adder',jade:'worm',
  glass:'elk',brass:'wheel',frost:'owl',spire:'saint',bone:'bones',clock:'lightning',orchard:'pig',still:'oar',rim:'hauler',steelPost:'cur',
}
const fauna={
  orr:['cur','purse','heron','pig','pike','stalker','axle'],
  shore:['crab','hauler','gull','exile','band','adder'],
  jade:['worm','hauler','leech','gull','adder'],
  marsh:['leech','heron','adder','worm','dog','oar'],
  court:['toll','saint','pike','stalker','purse','drudge'],
  high:['goat','stag','giant','owl','pig','axle'],
  sky:['gull','wyvern','lightning','owl','giant'],
  frost:['owl','stag','wyvern','giant','bones'],
  steppe:['lion','axle','toll','stalker','elk'],
  sun:['scorp','lion','ash','drought','exile'],
  deep:['wheel','drudge','worm','oar','bones','dog'],
}
const signs={fog:'moth',rain:'leech',snow:'stag',blizzard:'owl',storm:'lightning',heat:'drought',cloud:'gull',clear:'goat'}
const hunters={blue:'toll',cinder:'axle',lamp:'ash',salt:'exile'}
export const clans={blue:'Blue Gate',cinder:'Cinder riders',lamp:'Last Lamp',salt:'Salt brotherhood'}
export const standings=f=>Object.entries(clans).map(([k,v])=>v+' '+(f.rep[k]>0?'+':'')+f.rep[k]).join(' · ')
const rival={salt:'blue',blue:'salt',lamp:'cinder',cinder:'lamp'}
export function favour(c,k,n){
  if(!k) return
  const rep=c.f.rep
  rep[k]=Math.max(-6,Math.min(6,rep[k]+n))
  const other=rival[k]
  if(n<0) rep[other]=Math.min(6,rep[other]+1)
}
const repercussions=[
  ['core:home','seed','woods green','A green apron hangs in the thicket.'],
  ['core:post','seed','woods market','There is sap under the letters.'],
  ['lists:champion','bridge','green listsYard listsLanding quay','A second set of boards shadows your feet.'],
  ['host:peace','ghost','court hostYard hostTent','The war is over. He still wants his money.'],
  ['fire:lower','spring','red fireRow fireLift','The hand of the clock is moving again.'],
  ['pack:hart','tempter','fell woods','The hill dogs have all gone down on their bellies.'],
  ['hunt:first','tempter','fell pass','There is an unfamiliar collar among the tags.'],
  ['after:raised','talon','still under','The grave goods are coming back to the surface.'],
  ['sail:charted','exile','quay coast rim','The dispatches trace a voyage you made.'],
  ['tower:city','lightning','sky high','An iron bird from the high streets.'],
  ['school:graduate','saint','green free','A debt was left off your school bill.'],
  ['wyrm:hatch','wyvern','frost high','The hatchling’s scent has carried across the peaks.'],
  ['below:abyss','talon','under mine','Black feathers on the water.'],
  ['road:merchant','axle','pass market','You hear the bell of an unsold horse.'],
  ['silk:union','wheel','free vine','There is silk wound round the spindle.'],
  ['feast:crown','pig','market green','The royal kitchen has lost a side of pork.'],
  ['stage:company','moth','market free','The costumes are full of black pins.'],
]
export function terrain(w,id,seed){
  const table={
    orr:'wall dry dry thorn dry pool dry',shore:'pool dry wall pool dry dry thorn',jade:'thorn pool dry mud thorn dry pool',
    marsh:'pool dry mud pool dry pool thorn',court:'wall dry dry wall dry dry wall',high:'thorn dry wall dry mud dry frost',
    sky:'dry ward dry wall dry frost dry',frost:'frost dry frost pool wall dry frost',steppe:'thorn dry dry dry thorn dry dry',
    sun:'dry dry fire dry wall dry fire',deep:'wall dry ward pool mud dry wall',
  }
  const tiles=table[w.region].split(' ')
  if(w.wet) tiles[3]='pool'
  if(w.frost) tiles[2]='frost'
  if(w.heat||id==='firebird') tiles[4]='fire'
  if(seed%2) tiles.reverse()
  return tiles
}
export const night=c=>c.time<6||c.time>=19
export function quarry(c){
  const f=c.f,w=weather(c),pool=fauna[w.region]
  const index=Array.from(c.at).reduce((n,v)=>n+v.charCodeAt(0),c.day)
  const opts={}
  function add(id,why,mod='',boss=false){
    if(!Object.hasOwn(opts,id)) opts[id]={id,why,mod,boss}
  }
  if(f.grave?.at===c.at) add('revenant','Your last defeat. Take back what the road kept.','vicious')
  if(f.writ&&!f.writ.done&&f.writ.at===c.at) add(f.writ.id,'Your trail. '+f.writ.reason,'iron')
  if(f.story?.hunt&&f.story.at===c.at) add(f.story.hunt,'Blood road. '+f.story.tip,'',true)
  const chased=Object.keys(f.rep).filter(k=>f.rep[k]<=-3).sort((a,b)=>f.rep[a]-f.rep[b])
  if(chased.length) add(hunters[chased[0]],clans[chased[0]]+' sent a hunter for you.','vicious')
  for(const [mark,id,places,why] of repercussions) if(c.done(mark)&&places.split(' ').includes(c.at)) add(id,why,'iron')
  add(home[c.at]||pool[index%pool.length],'Resident of '+c.place(c.at).name+'.')
  if(night(c)) add(w.region==='deep'||w.region==='marsh'?'oar':index%2?'dog':'bones','On the road after dark.')
  else add(pool[(index+2)%pool.length],'Daylight trail.')
  add(signs[w.kind],'Hunts in '+w.kind+' weather.')
  if(c.fame>=12||f.wins>=5) add(pool[(index+4)%pool.length],'An old one has come out.','savage')
  if(c.past&&f.home&&f.home.at===c.at&&!f.home.done) add(f.home.id,'Your own unfinished business.','vicious')
  return Object.values(opts)
}
export function scouting(c){
  const f=c.f,w=weather(c)
  return c.place(c.at).name+' · '+(night(c)?'night':'day')+' · '+w.kind+', wind '+w.wind+'. Each trail is optional. Road fights can kill. You may withdraw at any time.\n\nHonour '+f.honour+' · infamy '+f.infamy+'. '+standings(f)+'. Factions hunt you at −3.'
}
export function tracks(c,add,inspect){
  const list=quarry(c)
  for(const [i,o] of list.entries()){
    const h=beasts[o.id]
    add('find'+o.id,h.name+(o.mod?' · '+o.mod:''),{hours:0,group:i<6?'Trails':'Far trails',hint:o.why+' '+h.hp+' base life, '+h.shell+' armour. Inspect first.'},()=>inspect(o))
  }
}
export function weatherAt(c){return weather(c)}
