// A single playable night. All rescue work uses the ordinary world clock.
// Carrying somebody is not the same as setting them down on the high bank.
// In particular a stranded load is still vulnerable when a shelf goes under.
import {weather} from '../weather/climate.mjs'
import {kill,cap} from './bands.mjs'

const people={
  Pera:[2,'Pera, the cook','Her apron is tied at the waist to the upright of the cart. She has a death grip on a strip of canvas.',
    'Pera sits on the bank with the strip of canvas in her hands. For an hour nobody can make her let go.',
    'Pera’s cousins take the big pot off the fire before it boils dry. Nobody else knows how much salt to put in.'],
  Col:[1,'Col, her boy','Eleven. Stuck fast inside the red tilt. A pair of small shoes knocking against the boards.',
    'Col never stops talking. A man who has never met him sits down in the mud to listen.',
    'The little shoes stop beating. A drover goes on cutting through the wreckage long after the place where the boy was has gone under.'],
  white:[2,'Two white calves','One accepts the sucking cloth. The other blunders away from everything that moves.',
    'The red string is still there under the wool of the calf’s neck. Wren wraps both in a single blanket.',
    'Two small tags hang from the rail. The cows come back to the same empty pen three times.'],
  bar:[2,'Bottom rail','Three older yearlings jammed together at the low end of the pen.',
    'The three yearlings burst out of the water together and gallop straight on over the crest of the bank.',
    'Three yearlings go with the bottom rail. The water is brown with hair for the rest of the crossing.'],
  Hett:[2,'Hett, rope tender','Half his gear is still on him. The rope bag is a great wet weight on his back.',
    'Hett gets down on his knees and is horribly sick. When it passes he asks who is on the rope.',
    'A coil of good dry line has been hung out in the morning. Someone has put Hett’s cap through the middle of it.'],
  dog:[1,'The white dog','A short-haired dog keeps trying to run off the end of the broken span.',
    'Once clear of the gorge the white dog comes up behind you and pushes its head between your knees.',
    'You find a short length of broken chain and recognise the house stamp on the collar.'],
  Ada:[2,'Ada, keeper of the bell','She has taken a blow from the wheel. She can hear you but she cannot stand.',
    'Ada feels for the fall of the clapper with a finger and a thumb. She taps the rim twice. Someone answers from the far bank.',
    'Ada’s son comes out of the water carrying a length of black rope. He turns it over and over as though there must be more of it.'],
  chest:[2,'The iron cash box','Six months of wages, under a pile of sodden cloth. A clean corner of the lid is showing.',
    'Inside the lid in faint blue pencil are the names of forty-seven people and what they were owed.',
    'On payday the carters are still looking for their money downstream.']
}
const places={
  red:{name:'Red wagon',limit:4,ids:['Pera','Col'],task:'Split the tilt',supplies:['knife','iron'],
    risk:'The wagon has gone over on its side. The wheels still turn. The water is up to the rims and climbing.',
    fast:'The edge finds the seam. You tear a long flap down the length of the tilt. One breath, then a great noise of people crying out.',
    slow:'It takes two goes to get a bar under the tilt poles. At last they lift together and you can reach in at the open end.'},
  rail:{name:'Pens',limit:7,ids:['white','bar'],task:'Lift the low rail',supplies:['wood','rope'],
    risk:'The pen is full of frightened animals. Each time one turns the water comes up in a wave against the bank.',
    fast:'The rail comes up straight. For a moment the frightened beasts are so busy backing away from it that none of them sees the gap.',
    slow:'With a shoulder under either end of the rail you and a drover push against the weight. When it gives way you sit down hard in the wet straw.'},
  bridge:{name:'Lower bridge',limit:10,ids:['Hett','dog'],task:'Rig a high line',supplies:['rope','huntSinew'],
    risk:'One end of the lower bridge has slewed off its foot. The span knocks against the pier. Between the impacts a dog is barking.',
    fast:'The first throw carries. The line comes tight with a noise like a snapped lock.',
    slow:'You take a long time to get the end over the iron post. By then the dog is too tired to bark.'},
  bell:{name:'Bell house',limit:13,ids:['Ada','chest'],task:'Pry up the wheel',supplies:['iron','wood'],
    risk:'A hand appears at the little door of the bell house. It hangs down palm out. The bell is under the wheel of an upturned cart.',
    fast:'You find a shallow purchase. The wheel rolls a quarter turn and lodges against the wall. Enough room for a person now.',
    slow:'Scrabbling away at the soft earth around the wheel you can feel the tremor each time a piece of timber strikes the house.'}
}
const keys=Object.keys(places)
const outcome=(a,k)=>a.status[k]
const onboard=(a,k)=>outcome(a,k)==='aboard'
const waiting=(a,k)=>outcome(a,k)==='out'
const tasks=a=>Object.keys(people).filter(k=>['out','aboard','crew'].includes(outcome(a,k)))
const left=(a,j)=>places[j].ids.filter(k=>waiting(a,k))
function weight(a,id){
  if(id==='dog'&&a.whistle)return 0
  return id==='white'&&a.foster||id==='bar'&&a.straps||id==='chest'&&a.cash?1:people[id][0]
}
const loaded=a=>Object.keys(people).filter(k=>onboard(a,k))
const load=a=>loaded(a).reduce((s,k)=>s+weight(a,k),0)
const until=(c,a,j)=>a.deadlines[j]-c.hour
const existing=(p,id)=>!!p.jobs[id]?.settled
const gear=c=>c.trait('haul')+c.trait('sail')+c.trait('might')
const skilled=c=>['ford','wolf','ward','hand'].includes(c.job)
const history={
  siege:'You know how a crowd can drown in a dry alley. You get the bystanders down the bank in two lines, one going out and one coming home. There is room for an extra passenger.',
  chart:'The high-water notch on the post is upside down. Somebody put the post in backwards. You mark where the backwash will come round it. The lower bridge can be reached for two hours longer.',
  mill:'You hear an axle running in its bearing. A wheel in the wrong part of the dark. There is a wooden cam at the back of the bell house and you know which way to lift it. No time needed to free the bell.',
  cell:'The foreman puts the wage book out of sight as you come up. You carried one very like it. “The money’s under the clothes, isn’t it?” His face tells you enough. You can lift out the pay in a bag. The cash takes one place.',
  field:'You saw a river go over a low bank the year the harvest failed. It broke there because of a rabbit hole. You find where the pen wall is beginning to leak and stop it with your coat. The pens hold two hours longer.',
  court:'Somebody is calling for her little boy. You know both voices. They were singing against one another across a table at a wedding in the spring. You sing out the reply. The boy finds the end of the tilt. The red wagon is open.'
}
const check=(c,p)=>p.years.length&&!p.active&&p.stop===(p.returning?'pass':'steppe')
function forecast(c,p){
  const w=weather(c,p.stop)
  const water=Number(w.storm||w.wet)
  const route=p.votes.road||0,field=p.votes.field||0,camp=p.votes.camp||0
  const surge=Number(field>=2)+Number(c.done('weather:watch'))-water
  const seats=2+Number(gear(c)>=1)+Number(gear(c)>=4)+Number(c.past==='siege')
  const help=Math.min(3,Number(camp>=1)+Number(camp>=3)+Number(c.fame>=25||c.done('winter:team')))
  return {w,water,route,field,camp,surge,seats,help}
}
function start(c,p){
  const {w,route,surge,seats,help}=forecast(c,p)
  const a=p.flood={site:p.stop,began:c.hour,where:'bank',fixed:{},status:{},deadlines:{},team:null,help,history:[],
    seats,moored:false,fast:Math.min(3,Number(route>=1)+Number(route>=3)+Number(skilled(c))),
    foster:existing(p,0),straps:existing(p,1),whistle:existing(p,2)||c.done('hound:escorts'),cash:c.past==='cell',
    sky:w.kind,done:false,late:[],turns:0}
  for(const id of Object.keys(people))a.status[id]='out'
  for(const j of keys)a.deadlines[j]=c.hour+places[j].limit+surge
  if(c.past==='field')a.deadlines.rail+=2
  if(c.past==='chart')a.deadlines.bridge+=2
  if(c.past==='court')a.fixed.red=true
  if(c.past==='mill')a.fixed.bell=true
  p.menu='ground'
  c.log('The upper dam goes in the dark. At first the sound is a steady low tearing noise. Then the oily black water comes over the bank. Four lights are still burning on the wrong side.\n\n“'+c.name+'! Take the punt. Keep a hand on the line.” '+(history[c.past]||'Sidra sets her jaw against the light. “We go for the red tilt first, if you’re coming with me.”'))
}
function outcomeText(p){
  const a=p.flood
  if(a.team)return 'A second boat is still out.'
  const saved=Object.keys(people).filter(k=>outcome(a,k)==='safe')
  const lives=['Pera','Col','Hett','Ada'].filter(k=>saved.includes(k)).length
  return lives+'/4 people brought home. '+
    (saved.includes('white')&&saved.includes('bar')?'All five cattle made it.':'There are new gaps in the count.')+
    (saved.includes('chest')?' The wages are safe.':' The wages went down.')+
    (saved.includes('dog')?' A wet dog has taken up residence under your cart.':'')
}
function finish(c,p,a){
  a.done=true;a.where='bank';p.menu='ground'
  const safe=id=>a.status[id]==='safe'
  const loss=Number(!safe('white'))*2+Number(!safe('bar'))*3
  // These animals were counted in the arrivals at the end of the previous
  // passage. Subtract them now from the living count, not the historical one.
  if(!safe('white'))kill(p,p.bands[0],2)
  if(!safe('bar'))kill(p,p.bands[1],3)
  if(safe('chest')){p.pay+=16;c.give('huntWrit')}
  if(safe('Ada'))p.bands[2].trust=cap(p.bands[2].trust+2,5,-3)
  if(safe('Hett'))p.bands[1].trust=cap(p.bands[1].trust+2,5,-3)
  if(safe('dog'))c.mark('whiteDog','Pulled the white dog off the bridge')
  if(['Pera','Col','Hett','Ada'].every(safe)){
    c.mark('fourLights','Brought everyone off the four lights')
    if(!loss&&safe('chest')&&safe('dog'))c.mark('fullPunt','Left nothing to the river')
  }
  c.mark('spate','Took the punt out on the night of the flood')
  c.log('The water turns the colour of skimmed milk. In daylight the far side looks so close that you might have reached over with a stick. '+outcomeText(p))
}
function settle(c,a,id,saved){
  a.status[id]=saved?'safe':'lost'
  a.history.push(id)
  c.log(people[id][saved?2:3])
  if(saved)c.xp('heart')
}
export function floodTick(c,p,to){
  const a=p?.flood
  if(!a||a.done)return
  if(a.team&&to>=a.team.until){settle(c,a,a.team.id,true);a.team=null}
  for(const j of keys){
    if(to<a.deadlines[j])continue
    if(a.where===j){
      c.log('The bank gives way. For a few seconds you can see nothing. When you get your head clear the punt is turning over in the slack below the bend.')
      for(const k of loaded(a))settle(c,a,k,false)
      a.where='bank';a.fast=0
    }
    for(const id of left(a,j))settle(c,a,id,false)
  }
  if(!tasks(a).length)finish(c,p,a)
}
function plan(c,p){
  const {w,seats,route,field,camp,help,surge}=forecast(c,p)
  return 'Something has come downriver in the night. A tethering post, still upright in a whole square of pasture. The upstream dam is beginning to break up. Sidra wants a crew on the water.\n\n'+
    'Take the punt to begin a one-time rescue. Time runs on the world clock. Anyone still outside at a deadline may be lost permanently. Fit your gear before committing.\n\n'+
    'Punt capacity '+seats+' units. Haul, sail and might add room at 1 and 4 combined. '+route+' road hands, '+field+' in the field, '+camp+' in camp. '+
    help+' crew rescues. '+w.kind+'. First loss in '+(4+surge)+'h. Take supplies, especially wood, rope and a knife.'
}
function leg(c,a,j){
  return places[j].name+' · '+Math.max(0,until(c,a,j))+'h · '+(left(a,j).map(k=>people[k][1]+' '+weight(a,k)).join(', ')||'empty')+
    (a.fixed[j]?' · open':'')
}
function screen(c,p){
  const a=p.flood
  if(!a)return plan(c,p)
  if(a.done)return outcomeText(p)+'\n\n'+a.history.map(id=>people[id][outcome(a,id)==='safe'?2:3]).join('\n')
  const out=a.where!=='bank',j=a.where
  return (out?places[j].risk:'High bank. Sidra stands waist deep in the water to keep the stern of the punt off the stones.')+
    '\n\n'+keys.map(k=>leg(c,a,k)).join('\n')+
    '\n\nPunt '+load(a)+'/'+a.seats+'. '+(loaded(a).map(k=>people[k][1]).join(', ')||'Empty')+'. Fast returns '+a.fast+'. Crew runs '+a.help+
    (a.team?' · Crew bringing '+people[a.team.id][1]+' in '+(a.team.until-c.hour)+'h.':'.')+
    '\n\nGo out, open the site, load, return. Loading is free. Get back by the deadline. If time runs out on site you lose everyone aboard. A crew run handles a single load independently.'
}
function skill(c,j){
  if(j==='red')return ['edge','palm','waste'].includes(c.job)||c.rank('blade')>=5
  if(j==='rail')return ['ward','wolf','join'].includes(c.job)||c.trait('might')>=2
  if(j==='bridge')return ['ford','salt'].includes(c.job)||c.trait('sail')>=2
  return ['clock','join','hand'].includes(c.job)||c.rank('craft')>=5
}
function rescue(c,add,p){
  const a=p.flood,h=c.hour,here=a.where
  if(here==='bank'){
    for(const j of keys){
      if(!left(a,j).length)continue
      const site=places[j]
      add('boat'+j,'Row to '+site.name,{hours:1,group:'Punt',hint:site.risk+' '+(a.fixed[j]?'Open.':site.task+' on arrival.'),
        disabled:until(c,a,j)<=1?'Not enough time to land':''},()=>{
        a.where=j;c.log('You pay out the line through a fold of your sleeve. '+site.risk)
      })
      if(a.help&&!a.team)for(const k of left(a,j)){
        const length=weight(a,k)<=1?2:3
        add('crew'+k,'Crew for '+people[k][1],{hours:0,group:'Second boat',disabled:until(c,a,j)<length?'Too late for the crew':'',
          hint:'Bring this load to safety in '+length+'h without using the punt. One crew run.'},()=>{
          a.help--;a.team={id:k,until:h+length};a.status[k]='crew'
          c.log('Sidra takes two of the men and a short boat. They go sideways down the current.')
        })
      }
    }
    const times=[a.team?.until,...keys.filter(k=>left(a,k).length).map(k=>a.deadlines[k])].filter(n=>n>h)
    if(times.length)add('drift','Wait on the high bank',{hours:Math.min(...times)-h,hint:'Until the next return or loss. Outlying groups can die.'},()=>{
      c.log('You stand ready by the hauling line. The pole is humming in your hands.')
    })
    if(!a.moored&&(c.count('rope')||c.count('huntReins')))add('warp','Pay out a second warp',{
      cost:c.has('rope')?{rope:1}:{huntReins:1},hours:0,hint:'Spend a line for one instant return.'},()=>{
      a.moored=true;a.fast++;c.log('You put the rope round a post high above the water mark.')
    })
    return
  }
  const j=here,t=places[j]
  if(!a.fixed[j]){
    const tool=t.supplies.find(id=>c.has(id)),expert=skill(c,j)
    const clear=(n,reason)=>add('clear'+n,t.task+(n===0?' by trade':n===1?' with '+c.item(tool).name:' by hand'),{
      hours:n,group:'Free the trapped',disabled:until(c,a,j)<=n?'No time to load after this work':'',
      hint:reason},()=>{
      a.fixed[j]=true;c.log(n<2?t.fast:t.slow)
    })
    if(expert)clear(0,'Your trade or equipment saves the hour.')
    else if(tool)clear(1,'Use your tool. You keep it.')
    else clear(2,'Without tools this costs two hours.')
  }else for(const id of left(a,j)){
    const n=weight(a,id)
    add('aboard'+id,n?'Lift '+people[id][1]:'Whistle the white dog onto the stern',{
      hours:0,group:'Load',hint:people[id][2]+(n?' Takes '+n+(n===1?' place.':' places.'):' Rides outside the punt. No seat needed.'),
      disabled:load(a)+n>a.seats?'Punt is full':''},()=>{
      a.status[id]='aboard'
      c.log(n?people[id][2]+' You pull them into the punt.':'One high note. A wet nose comes up over the stern. The dog balances on the rudder board, legs wide apart, looking straight ahead.')
    })
  }
  function back(n){
    add('row'+n,n?'Row back':'Haul on the warp',{group:'Get ashore',hours:n,
      hint:'Save everyone aboard. '+(n?'Consumes one hour.':'Uses a fast return.')},()=>{
      if(!n)a.fast--
      a.where='bank';for(const k of loaded(a))settle(c,a,k,true)
      c.log('The bottom grinds into turf. You are on the high bank.')
      if(!n)floodTick(c,p,h)
    })
  }
  back(1);if(a.fast)back(0)
}
export function isFlood(p){
  return p.flood&&!p.flood.done&&p.stop===p.flood.site
}
export function floodView(c,p){
  if(isFlood(p)||p.menu==='spate')return screen(c,p)
}
export function floodActions(c,add,p,nav){
  if(isFlood(p)){rescue(c,add,p);return}
  if(p.menu==='spate'){
    if(!p.flood)add('punt','Take the punt',{hours:0,hint:'Start the clock. No second attempt.'},()=>start(c,p))
    return
  }
  if(p.menu==='ground'&&(p.flood?.done||(!p.flood&&check(c,p))))
    nav('spate',p.flood?'Remember the flood':'Volunteer for flood watch','spate','Inspect the load and crew before beginning.')
}

