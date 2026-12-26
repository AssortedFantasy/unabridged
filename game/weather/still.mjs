import {weather,zones,spell,kinds} from './climate.mjs'
import {districts,nextEvent,day,score} from './crises.mjs'
import {fireForecast} from '../summer/fire.mjs'

export const mark=w=>w.kind+' '+w.temp+'° · '+w.direction+w.wind
const index=f=>Object.keys(f.stations).length
const horizon=c=>c.f.master?96:Math.min(72,24+6*c.rank('lore')+6*index(c.f))
const watches=['clear','cloud','fog','rain','storm','snow','blizzard','heat']
export function changes(c,z){
  const at=zones[z][0],n=horizon(c),read=[],prev=weather(c,at)
  let last=prev.kind
  for(let i=1;i<=n;i++){
    const a=weather(c,at,c.hour+i)
    if(a.kind===last)continue
    read.push('+'+i+' h '+mark(a));last=a.kind
    if(read.length>=6)break
  }
  return zones[z][1]+' now · '+mark(prev)+'. Next changes within '+n+' h · '+(read.join(' / ')||'none')+'. Wind shown as direction of travel and force 0–5.'
}
export const stock={
  clear:'weatherRay',cloud:'weatherWool',fog:'weatherFog',rain:'weatherRain',storm:'weatherStorm',snow:'weatherSnow',blizzard:'weatherIce',heat:'weatherHeat'
}
export const jars=Object.fromEntries(Object.entries({
  clear:['Light well','A thread of direct sun under a little blue lid.','light sun'],
  cloud:['Cloud fleece','Makes a small dark spot on whatever it rests on.','cloth wool'],
  fog:['Fog bottle','A grey place to hide a street or two.','spirit water'],
  rain:['Stoppered shower','The stopper is swollen tight with damp.','water rain'],
  storm:['Thunder jug','The handle is wrapped in insulating straw.','storm lightning'],
  snow:['Snow cellar','A deep cold space in a tiny stone pot.','ice water'],
  blizzard:['White gale','Turn the stopper with a warm cloth over your hand.','ice storm'],
  heat:['Dune ember','Sunlight after a whole afternoon in the sand.','fire fuel']
}).map(([k,[name,desc,tags]])=>[stock[k],{name,desc:desc+' Open from a weather watch.',tags:'weather '+tags,value:['storm','blizzard'].includes(k)?14:7}]))
export function change(f,z,start,end,kind,extra={}){
  // Keep the three hazard samples intact and a short window for retrospective
  // work. The newest spell wins. Earlier ones resume when it ends.
  f.shifts=f.shifts.filter(a=>a.end>=start-144)
  f.shifts.push({region:z,start,end,kind,...extra})
}
// Use the same sampler as the actual district, including overlapping pots,
// dragon weather and time-limited telegraph orders. Leave the save untouched.
export function previewChange(c,z,start,end,kind,extra={},reading){
  const f=c.f,a=nextEvent(c)
  const shifts=[...f.shifts,{region:z,start,end,kind,...extra}]
  const preview={f,state:{seed:c.state.seed,flags:{weather:{belts:f.belts,shifts},wyrm:c.state.flags.wyrm}}}
  let hint=''
  if(reading!=null&&spell(preview,z,reading)?.start>start){
    hint=' Another order takes precedence at the reading · '+mark(weather(preview,zones[z][0],reading))+'.'
  }
  if(f.signed&&a.z===z){
    const q=score(preview,a)
    hint+=' Projected protection '+q.prepared+'/'+q.risk+'.'
  }
  const p=f.promise
  if(p?.z===z&&weather(preview,zones[z][0],p.hour).kind!==p.kind)hint+=' The signed forecast would fail.'
  return hint+fireForecast(c,preview.state,start,end)
}
const effect={
  clear:'Windows open in a long row. The first thing to go up is a damp pair of trousers on a forked stick.',
  cloud:'The colour runs out of the brickwork. A line of ants crossing a path loses its way as the shadows disappear.',
  fog:'You walk backwards three paces. Your left hand is already hard to see.',
  rain:'A line like a drawn curtain comes down the street. The first drops go straight through the dust.',
  storm:'A loose shutter bangs once. The second blow takes it off at the hinges. You begin to run.',
  snow:'There is a sudden sense of height overhead. Someone looks up and catches the first flake on an eyelash.',
  blizzard:'The world falls sideways. The tracks behind you disappear before you can set down the other foot.',
  heat:'Little drops of pitch begin to stand on the timbers. The horses turn their hindquarters to the sun.'
}
const forecastOffer=(c,z)=>{
  const f=c.f,n=6
  return 'In '+n+' h at '+zones[z][1]+' · '+mark(weather(c,zones[z][0],c.hour+n))+'.'
}
export function instrument(c,add,z){
  const f=c.f,at=zones[z][0],local=weather(c,at),site=zones[z][1]
  if(!f.stations[z]){
    const skilled=c.rank('craft')>=2||c.trait('focus')>=2
    add('post','Link a reporting post',{group:'Field office',hours:skilled?1:2,cost:skilled?{wood:1}:{wood:1,rope:1},hint:'Receive remote warnings and steer weather here. Craft or focus 2 saves rope.'},()=>{
      f.stations[z]=c.hour
      c.log('You hang a little hammer by a thread. You set a second one beside it and strike the first. The reply is very faint. At the weather yard somebody has heard it.')
      c.xp('craft',2)
      if(index(f)===3){c.mark('network','Linked three districts to the weather yard');c.give('weatherNeedle')}
      if(index(f)===10){c.mark('chain','Linked ten surface climates');c.give('weatherCape')}
    })
  }
  if(!f.promise&&f.stations[z]&&f.promised!==c.day){
    add('pledge','Certify a six-hour forecast',{hours:0,group:'Field office',hint:forecastOffer(c,z)+' Keep it accurate to earn 3 coin and trust. One a day.'},()=>{
      const a=weather(c,at,c.hour+6)
      f.promise={hour:c.hour+6,z,kind:a.kind};f.promised=c.day
      c.log('The glassworks wants to know whether to open the roof. You sign your name under the word “'+a.kind+'”. If you change it now they will know who to blame.')
    })
  }
  if(!f.seen[local.kind]){
    add('observe','Record '+local.kind,{group:'Field office',hint:'Five different observations and three posts qualify you to steer the climate.'},()=>{
      f.seen[local.kind]=site
      c.log('You set down one fact in the book. '+effect[local.kind]+' Observations recorded · '+Object.keys(f.seen).join(', ')+'.')
      c.xp('lore',2)
      if(kinds.every(k=>f.seen[k])){c.mark('book','Wrote the field book of all eight weathers');c.give('weatherLens')}
    })
  }
  if(!f.bellows)return
  const a=f.draws[z]??-24
  const active=spell(c,z)
  add('draw','Bottle '+local.kind,{group:'Pressure',disabled:active?'Artificial weather cannot be caught.':a+24>c.hour?'Recharge here in '+(a+24-c.hour)+' h.':'',hint:'Leaves four hours of clear sky in this district. Once a day in each.'},()=>{
    f.draws[z]=c.hour;c.give(stock[local.kind]);change(f,z,c.hour,c.hour+4,'clear')
    c.log('You run the bellows with your knee. Something hard taps the bottom of the pot. '+c.item(stock[local.kind]).name+'. Clear air follows for four hours.')
    c.xp('craft')
  })
  if(f.jars){
    release(c,add,z,false)
    return
  }
  if(Object.values(stock).some(id=>c.has(id)))add('jars','Open the weather case',{group:'Pressure',hours:0,hint:'Choose a captured sky for this whole district.'},()=>{f.jars=true;c.log('The insulating straw is warm to the touch.')})
}
export function release(c,add,z,remote){
  const f=c.f
  const span=12+Math.min(6,c.trait('spirit')+Number(!!f.master)*2)
  const a=nextEvent(c),start=f.delay&&a.z===z&&a.start>c.hour?a.start:c.hour
  const when=start===c.hour?'now':day(start)
  for(const k of watches)if(c.has(stock[k])){
    const effectHint=previewChange(c,z,start,start+span,k)
    add('pour'+k,'Call '+k+' · '+zones[z][1],{group:'Change weather',hours:0,cost:{[stock[k]]:1},hint:'Starts '+when+' for '+span+' h. Latest opening wins.'+effectHint},()=>{
      change(f,z,start,start+span,k)
      f.jars=false;f.delay=false
      c.log((start===c.hour?effect[k]:'The courier lays the pot on its side and shows you the wick. It will go off at '+when+'.')+' '+zones[z][1]+' · '+span+' h of '+k+'.')
      if(remote)c.mark('reach','Changed the weather at a distance')
    })
  }
  if(a.z===z&&a.start>c.hour)add('delay',f.delay?'Start immediately':'Open at the next disaster',{hours:0,group:'Timing',hint:'Onset · '+day(a.start)},()=>{
    f.delay=!f.delay;c.log(f.delay?'You set the wick by the reckoner.':'You put the wick away.')
  })
  add('shut','Close the weather case',{hours:0,group:'Timing'},()=>{
    f.jars=false;f.delay=false;c.log('You tuck the straw in round the stoppers.')
  })
}
export function verify(c,from,to){
  const f=c.f,p=f.promise
  if(!p||to<p.hour)return
  f.promise=null
  const actual=weather(c,zones[p.z][0],p.hour).kind
  const ok=actual===p.kind
  if(ok){
    f.pay+=3;f.keepers[p.z]=true;f.proofs++
    if(f.proofs===3){c.mark('true','Kept three weather promises');c.give('weatherSign')}
  }else delete f.keepers[p.z]
  f.recent.unshift(zones[p.z][1]+' at '+day(p.hour)+' · '+actual+'. '+(ok?'The roof crew sends three coins.':'You promised '+p.kind+'. The glassworks withdraws its support.'))
  if(f.recent.length>4)f.recent.length=4
  if(c.at.startsWith('weather')||c.at===f.field)c.log(f.recent[0])
}
export const progress=f=>'Posts '+index(f)+'/10. Recorded '+(Object.keys(f.seen).join(', ')||'no conditions yet')+'.'
const recipes=[
  ['clear',{oil:1,ink:1},'You hold a flame behind a strip of very dark glass. The light left on the far side is hard enough to pour.'],
  ['rain',{salt:2,herb:1},'Salt brings out the moisture. You get a green stain on the heel of your hand that will take weeks to wear off.'],
  ['fog',{weatherRain:1,wood:1},'Wet wood and a very slow flame. You let the smoke settle.'],
  ['snow',{weatherRain:1,weatherWool:1},'You shake the damp fleece nine times and wring it out into a chilled pot.'],
  ['storm',{weatherRain:1,iron:1},'The two halves of the iron make a small thunderclap when you bring them together.'],
  ['heat',{oil:2,salt:1},'The sand bath goes black. For a minute you can hear the dunes walking.'],
  ['blizzard',{weatherSnow:1,weatherStorm:1},'A vigorous stir with a cold rod and the little snowstorm begins to spin.']
]
export function laboratory(c,add){
  const f=c.f
  if(!f.bellows){
    for(const id of ['make','buy']){
      add(id,id==='make'?'Build pressure bellows':'Buy pressure bellows',{group:'Still room',hours:id==='make'?2:1,cost:id==='make'?{cloth:1,wood:1}:{coin:6},hint:'Bottle and release weather from field watches and linked stations.'},()=>{
        f.bellows=true;c.give('weatherPump')
        c.log('The intake tube is a hollow feather. Hett puts it to your lip. When you exhale a tiny cloud goes to pieces against the window.')
      })
    }
    return
  }
  for(const [k,cost,text] of recipes)add('still'+k,'Distil '+k,{group:'Pressure still',hours:c.rank('craft')>=3?1:2,cost,hint:'Make '+c.item(stock[k]).name+'.'},()=>{
    c.give(stock[k]);c.log(text);c.xp('craft')
  })
  if(!f.master)add('master','Take the keys to the jet room',{group:'Steering',disabled:index(f)<3||Object.keys(f.seen).length<5?'Need three posts and five different observations.':'',hint:'Long forecasts, stronger spells and permanent paired climate shifts.'},()=>{
    f.master=true;c.mark('master','Took responsibility for the great air currents')
    c.log('Five coloured ribbons of air run the length of a long narrow room. Hett gives you two iron hooks. “Only move them in pairs. You give one place the weather you take away from another.”')
  })
}
export function steer(c,add){
  const f=c.f
  if(f.link){
    for(const [k,desc,vals] of [
      ['hot','Send warmth here',[6,0]],['cold','Send warmth away',[-6,0]],['wind','Draw a stronger current',[0,2]],['still','Send the wind away',[0,-2]]
    ])add('tilt'+k,desc,{group:'Air currents',hint:zones[f.link][1]+' gets '+vals[0]+'° and '+vals[1]+' wind. '+zones[f.source][1]+' gets the opposite. Persists until undone.'},()=>{
      const [temp,wind]=vals
      f.belts[f.link]={temp,wind,other:f.source};f.belts[f.source]={temp:-temp||0,wind:-wind||0,other:f.link}
      c.log('The balance rocks for a while on the point of the needle. Then you hear the tumblers drop. '+zones[f.link][1]+' and '+zones[f.source][1]+' will be feeling this for years.')
      f.source='';f.link='';c.mark('tilt','Permanently altered the course of two climates')
    })
  }else for(const z of districts)if(f.stations[z]){
    const a=f.belts[z]
    if(a){
      if(!f.source&&z<a.other)add('undo'+z,'Restore '+zones[z][1]+' and '+zones[a.other][1],{group:'Air currents'},()=>{
        delete f.belts[z];delete f.belts[a.other];c.log('One of the ribbons flicks the side of your face as it goes free.')
      })
    }else if(z!==f.source)add('pair'+z,(f.source?'Pair with ':'Anchor at ')+zones[z][1],{group:'Jet room',hours:0},()=>{
      if(!f.source)f.source=z
      else f.link=z
      c.log('You catch '+zones[z][1]+' on the hook.')
    })
  }
  if(f.source)add('cancel','Release the hooks',{hours:0,group:'Air currents'},()=>{
    f.source='';f.link='';c.log('You ease the ribbons off the hooks.')
  })
}
