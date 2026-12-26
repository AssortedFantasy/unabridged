import {airholes,bearing,name,point,row,chart,sites,arrow,terrain,currents,options} from './sound.mjs'
import {friend,ready} from './base.mjs'
import {track,flightText,fledging,lineHelp} from './brood.mjs'
import {soilText,planting} from './atlas.mjs'
import {exposure,fix} from './negative.mjs'

export const bellPlace='winterBell'
export const bellItems={
  winterProof:{name:'Four little portraits',tags:'art paper',slot:'charm',traits:{heart:2,speech:2},desc:'Four corners folded together like the petals of a bud. The ink still comes off.'},
  winterAtlas:{name:'Living atlas',tags:'book map',slot:'offhand',traits:{wild:2,sight:3,focus:2},desc:'The weather rolls across the paper and passes. Where a bird has gone by you can hear bees.'},
  winterSash:{name:'Tern keeper’s sash',tags:'silk cloth',slot:'body',traits:{warmth:3,wild:1,haul:2},desc:'Three stripes stand for three new countries. Their flags fly at your waist.'},
  winterTongs:{name:'Window tongs',tags:'tool metal',slot:'tool',traits:{dig:2,haul:2},desc:'Open one end, the other closes. Lift a boulder from a moving slab on the Pother.'},
  winterMedal:{name:'Medal of reverses',tags:'medal shell',slot:'charm',traits:{sight:2,spirit:2},desc:'The same bird on both sides, diving and climbing.'}
}
export const earlyWake=c=>c.f.soundings||c.done('glacier:fold')
export function lower(c,add){
  const f=c.f
  if(!f.started)return
  if(f.deep?.charter==='family'&&f.deep.paid!==c.day)add('fees','Fly a load of freight',{hours:3,hint:'Earn 6 coin and two servings at camp, once a day.'},()=>{
    f.deep.paid=c.day;c.give('coin',6);f.grub+=2;c.log('Sidra lets you handle the tow. The bird puts down very gently at a place which in your childhood was the open sea.')
  })
  add('pier','Go down to the sounding bell',{hint:'Explore the sea under the wreck. The Oatcake clock stays stopped.'},()=>{
    const d=f.deep??={p:3,v:0,target:null,seen:[],takes:[],used:[],off:false,crew:'',book:{},haul:[]}
    if(d.crew&&!ready(f,d.crew))d.crew=''
    d.p=3;d.v=0;d.off=false;d.menu=''
    c.move(bellPlace)
    if(!d.visited){
      d.visited=true
      c.log('At the foot of the Herring Stairs a girl of nineteen is fastening old church bells together mouth to mouth. A window in the side, little fins of hammered tin, and in the bell where the clapper should be, a wicker seat.\n\n“First question,” she says. “Is the sea getting shallower?” Her name is Sidra Kirke. The captain taught her to read from a chart of a place he’d never been. “Second question. Is that why my aunt’s ship never came back?”')
      if(f.letter)c.log('Sidra reads Leven’s letter down to the word “safe” three times in succession. She puts it away very carefully and picks up a hammer.')
    }else c.log('Sidra is tying a new set of little flags onto the cable.')
  })
}
const max=c=>12+Number(!!c.f.deep.tank)*5+Number(c.f.deep.crew==='bell')*3+Number(!!c.f.deep.airbag)*2
const target=d=>d.target??(!d.wire?29:!d.core?44:!d.nest?46:!d.meet?48:null)
const total=d=>d.haul.length
const pilot=c=>earlyWake(c)||c.f.deep.gyro||c.f.deep.crew==='noll'||c.trait('focus')>=2
const details=m=>name(m.p)+' · '+arrow(m.v)
const surface=d=>!row(d.p)
const emergency=d=>d.off&&d.air<1&&!surface(d)&&(!airholes.includes(d.p)||d.used.includes(d.p))
function lead(c){
  const d=c.f.deep,t=target(d)
  if(t==null)return ''
  if(t===d.p)return 'On station at '+name(t)+'.'
  if(!pilot(c))return 'Steer for '+name(t)+'.'
  const path=bearing(d,t)
  if(!path)return 'No onward course.'
  return 'For '+name(t)+' allow '+path.length+' air. Next, '+path[0].label.toLowerCase()+'.'
}
export function depthText(c){
  const d=c.f.deep
  if(d.menu==='atlas')return soilText(c)
  if(!d.off)return [
    'Sidra’s bell · '+max(c)+' air'+(d.crew?' · '+d.crew.toUpperCase()+' on the speaking tube':'')+'. '+(d.nest?'The sea bed is alive.':d.core?'Read the movement of the roofs at E6.':d.wire?'Take a core at C6.':'Recover the end of the sounding wire at B4.'),
    d.menu==='crew'?'Invite an awake friend from the Oatcake to work the speaking tube. Talk privately on the watch bill to earn trust. No watches pass while you’re here.':'',
    d.menu==='book'?book(c):'',
    !pilot(c)?'For course hints, copy the wire at Split Tooth, make a gyro here, equip focus 2 or cross the lip of the Pother.':'Course hints available. Set a mark on the chart.'
  ].filter(Boolean).join('\n\n')
  const draft=currents[row(d.p)]
  return [
    name(d.p)+' · '+arrow(d.v)+' · current '+(draft===0?'still':draft<0?'west':'east')+' · '+d.air+'/'+max(c)+' air · '+total(d)+' finds. '+lead(c),
    terrain(d.p),
    flightText(c),
    d.image?['','Carry the plate to D2.','Develop the plate at F3.','Surface normally with the print.'][d.image]:'',
    d.menu==='chart'?chart()+'\n\nAir at G1, B2, E4 and G5, once per dive each. Select a mark for the pointer.':'',
    d.menu==='help'?'Rows 0–6 run downward. Columns A–G run east. Flood adds one downward speed, lift takes one away, hold keeps it. Speed runs from two up to two down. Travel vertically first, then sideways with the current of the old row plus your fin stroke. Rock, edges and moves that go nowhere are left out. Brake to stop moving vertically. At rest a seabed hook lets you go against the current.\n\nSpend one air per move. Any square in row 0 is safe. Call the winch at any time to return without loose cargo. Your notes and fixed work stay.':'',
    emergency(d)?'Air spent. Ring the emergency bell.':''
  ].filter(Boolean).join('\n\n')
}
function book(c){
  const d=c.f.deep
  return d.seen.map(k=>name(k)+(d.book[k]?' — '+d.book[k]:'')).join(' / ')||'No observations yet.'
}
function start(c,p){
  const d=c.f.deep
  d.off=true;d.p=p;d.v=0;d.menu='';d.air=max(c);d.used=[];d.haul=[]
  c.log('A man on the wharf checks the seal with a feather. Sidra wedges an apple in your hand. “When that little wrinkle appears round the stalk it’s time to think about coming back.”')
}
export function rise(c,panic){
  const f=c.f,d=f.deep
  fix(c,panic)
  if(panic)c.log('The clapper hits the side of the bell with a sound you feel in your gums. The winch crew cuts the baskets away. Your notes and any work already done are safe.')
  else{
    c.log('The two halves of the bell come apart. For a moment all the water in your clothes stays where it is.')
    for(const k of d.haul){
      if(typeof k==='string'){c.give(k);c.log('Landed '+c.item(k).name+'.');continue}
      if(k===14){d.tank=true;c.log('One air tank, cut from the stern of the Saint Noon. +5 air on every dive.')}
      if(k===19){d.airbag=true;c.log('You fit a great white skin over the inlet. The queen’s plate can breathe for you. +2 air.')}
      if(k===24){f.grub+=6;c.log('Six servings of bright herring go straight to the Oatcake.')}
      if(k===31){d.gyro=true;c.log('The drum turns steadily even when you spin it on the ceiling. You now have a course pointer.')}
      if(k===34){c.give('winterTongs');c.log('The little spider has made a pair of hands out of its own arms.')}
      if(k===38){f.scrap+=4;f.canvas+=2;c.log('The ants deliver four scrap and two sailcloth to camp.')}
      if(!d.takes.includes(k))d.takes.push(k)
    }
  }
  d.haul=[];d.off=false;d.p=3;d.v=0;d.menu='';d.trail=null
}
const extras={
  14:['Unbolt the spare air tank','Five more air on future dives.'],
  19:['Catch the queen’s plate','Two more air on future dives.'],
  24:['Bring the net up under the shoal','Six servings for the Oatcake.'],
  31:['Lift the revolving drum','Get a course pointer for the chart.'],
  34:['Hold out a pair of empty gloves','Ask the spider for a tool.'],
  38:['Order a very small ship','Four scrap and two sailcloth for camp.']
}
function knowledge(c,k,entry){
  const d=c.f.deep
  d.book[k]=entry
  if(!d.seen.includes(k))d.seen.push(k)
  if(d.target===k)d.target=null
  c.log(entry)
}
function research(c,add){
  const d=c.f.deep,p=d.p,group='Outside the bell',z={group,hours:0}
  if(airholes.includes(p)&&!d.used.includes(p))add('sip','Fill up at '+name(p),{...z,hint:'Full air once here per dive.'},()=>{
    d.used.push(p);d.air=max(c);c.log('The bell rings like a goblet as the air comes in.')
  })
  if(extras[p]&&!d.haul.includes(p)&&!d.takes.includes(p)){
    const [label,hint]=extras[p]
    add('load'+p,label,{group,hint:hint+' Surface normally to keep it.'},()=>{
      d.haul.push(p);knowledge(c,p,'The basket swings up against the window. '+hint)
    })
  }
  if(p===29&&!d.wire)add('wire','Haul down the old brass wire',{group,hint:'Keep the record even on an emergency return.'},()=>{
    d.wire=true
    knowledge(c,p,(c.f.soundings?'Leven’s numbers. Each one has been scratched on the brass. ':'It’s a sounding line. The year stamped into the brass is last year. ')+'There ought to be a thousand fathoms of water under you. On the last inch of the wire someone has tied a postman’s knot. The other end is at C6.')
    c.mark('wire','Followed a line down from Split Tooth')
  })
  if(p===44&&d.wire&&!d.core)add('core','Drive the wire through the felt',{group,hint:'Find out why the sea is rising.'},()=>{
    d.core=true;knowledge(c,p,'You turn the brace. What comes back up is grey and finely divided, with a hollow shaft down the middle of it. Sidra, on the end of the line, wants to know what sort of bird has down three hundred feet thick. Its back is over at E6.')
  })
  if(p===46&&d.core&&!d.nest)add('nest','Coax a feather upright',{group,hint:'Touch the sleeping coast.'},()=>{
    d.nest=true;c.mark('tern','Stood on the back of a nesting continent');c.give('winterMedal');c.xp('lore',4)
    knowledge(c,p,'It rises almost without pressure, carrying a dozen farms and a little purple lake on its inner edge. For a moment you see the whole curve of the bird from the herring grounds to the pale line of the ice. She has come up a thousand fathoms to sit by the wrecks and keep them warm.\n\nSomething calls back from the east window at G6. Not nearly as small as you might have expected. Sidra drops a medal down the speaking tube.')
  })
}
const mates={noll:'Call out the shortest course to a mark.',bell:'Pack three more air in a flour bag.',oss:'Use the brake for free.',rem:'Blow fresh air twice into the bell on each dive.'}
export function mooring(c,add){
  const f=c.f,d=f.deep,group='Sounding bell',z={group,hours:0}
  if(planting(c,add))return true
  if(d.menu){
    if(d.menu==='crew')for(const [k,what] of Object.entries(mates)){
      if(d.crew===k)continue
      add('pipe'+k,'Call '+k[0].toUpperCase()+k.slice(1),{...z,hint:what,disabled:!ready(f,k)?'In amber sleep':!friend(f,k)?'Need trust':''},()=>{
        d.crew=k;d.menu='';c.log('Sidra makes an adjustment to the speaking tube. '+what)
      })
    }
    add('roll','Close the book',z,()=>{d.menu='';c.log('The covers clap together.')})
    return true
  }
  add('lower','Seal the bell at D0',{...z,hint:'Dive with '+max(c)+' air. Row 0 is safe. Come up anywhere along it.'},()=>{
    if(d.crew&&!ready(f,d.crew))d.crew=''
    start(c,3)
  })
  if(d.wire||f.launch)add('west','Use the western line at B2',{...z,hint:'Start by the breathing stone.'},()=>start(c,15))
  if(f.station||d.nest)add('east','Use the eastern line at G1',{...z,hint:'Start by the hole in the ice.'},()=>start(c,13))
  add('tube','Staff the speaking tube',z,()=>{d.menu='crew';c.log('Sidra opens her little book.')})
  add('record','Read the soundings',z,()=>{d.menu='book';c.log('Here are the places you have passed.')})
  if(!pilot(c))add('gyro','Build a course pointer',{group,cost:{iron:1},hint:'For free, recover the lamp drum at D4 or read the wire at Split Tooth.'},()=>{d.gyro=true;c.log('You scratch the letters and figures into the face of a great old washer.')})
  add('stairs','Up to the Herring Stairs',z,()=>{c.move('winterJetty');c.log('You are not quite sure you can still walk on stairs. Sidra goes up backwards to watch.')})
  return false
}
export function helm(c,add){
  const f=c.f,d=f.deep,group='Bell',z={group,hours:0}
  if(d.menu==='chart'){
    for(const k of Object.keys(sites)){
      const p=Number(k)
      add('mark'+p,name(p),{group:'Depth '+row(p),hours:0,hint:airholes.includes(p)?'Refill air.':extras[p]?.[1]||d.book[p]||''},()=>{
        d.target=p;d.menu='';c.log(lead(c))
      })
    }
    add('unmark','Follow the wire again',z,()=>{d.target=null;d.menu='';c.log(lead(c)||'The pointer rests.')})
  }
  if(d.menu){
    add('fold','Put the chart away',z,()=>{d.menu='';c.log('Sidra darkens the glass.')})
    return true
  }
  if(surface(d))add('land','Open the bell',{...z,hint:'Land all finds.'},()=>rise(c,false))
  research(c,add)
  exposure(c,add)
  fledging(c,add)
  for(const m of options(d)){
    const cost=m.id==='brake'&&d.crew==='oss'?0:1
    add(m.id,m.label+' · '+point(m.p),{group:m.id.startsWith('climb')?'Lift':m.id.startsWith('flood')?'Flood':'Steer',hours:1,hint:details(m)+' · '+cost+' air.'+lineHelp(c,m),disabled:d.air<cost?'Out of air':''},()=>{
      track(c,m.p)
      d.p=m.p;d.v=m.v;d.air-=cost
      if(!d.seen.includes(d.p))d.seen.push(d.p)
      c.log(name(d.p)+' · '+arrow(d.v)+'. '+d.air+' air.')
    })
  }
  if(d.crew==='rem'&&d.air<max(c)&&d.used.filter(x=>x==='rem').length<2)add('breathe','Ask Rem for a breath',{...z,hint:'Recover 4 air. Twice per dive.'},()=>{
    d.air=Math.min(max(c),d.air+4);d.used.push('rem');c.log('Rem blows very gently. The air tastes of snow over a barley field.')
  })
  add('chart','Mark a sounding',z,()=>{d.menu='chart';c.log('Sidra rolls down the chart.')})
  add('fin','Learn the fins',z,()=>{d.menu='help';c.log('Sidra puts her palms together and shows you.')})
  if(!surface(d))add('winch','Ring for the emergency winch',{group,hint:'Lose basket cargo. Keep discoveries, notes and completed work.'},()=>rise(c,true))
  return false
}
