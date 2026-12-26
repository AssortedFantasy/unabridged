// A descent starts at the Eight Doors. Numbers in 'edge' are starting tides
// (0 flood, 1 ebb). Every move or hold turns the tide. Loads affect the next
// move, so chart search prices each return with the proposed load.
import {menu,friend,move,addOnce} from './town.mjs'
import {companion} from './faces.mjs'
export const rooms={
  lip:['Well lip',0,'A woman is winding the handle with a little boy on her hip. Underneath you a second well goes down through a pavement of mud.'],
  stoop:['Blue stoop',1,'You descend to a doorstep with a little tiled border. There are nine doorways on the street. The last leads into a bank of silt.'],
  laundry:['Fullers’ walk',2,'Shirts with long empty sleeves snap at their pegs in the current. A pair of very small trousers sails round and round a post.'],
  yard:['Walled orchard',3,'A sheet of ice hangs above the orchard. Tethered to every tree is a stone that keeps it from rising through the ice.'],
  tower:['Sunken chapel',4,'Pew ends catch at your legs. A ceiling of stained glass throws the colours of a spring morning over the black water.'],
  ovens:['Public ovens',2,'Each shelf holds a row of little numbered trays with a little pile of sand where a loaf ought to be.'],
  theatre:['Theatre of varieties',3,'Eels sitting upright in the cheap seats. In a box above them a woman in a scarlet dress is watching you. She turns out to be a figurehead.'],
  pier:['Inside pier',3,'The wall of the port ends in this secret little wharf. A whole generation of boys has cut its names into the legs of it.'],
  school:['School of weights',4,'Holes in the roof let in a bright rain of scales. On one of the desks a sum in long division has been protected under a slate.'],
  ferry:['Night ferry',5,'It is upside down. A lamp made of a pierced tin hangs straight out from the gunwale like a small, defiant arm.'],
  nine:['The ninth door',5,'Only the brass nine is left of the door. The wall is quite smooth. Your shadow goes on without you and vanishes.'],
  sky:['The air cupboard',6,'Beyond the glass a roomful of people are making a meal of pears off a clean white cloth. Now and then one glances up to see if you are still there.']
}
const edge=[
 ['lip','stoop'],['stoop','laundry'],['stoop','ovens'],['laundry','yard',0],['laundry','pier',1],
 ['yard','tower'],['yard','school',1],['ovens','theatre',1],['ovens','pier'],['theatre','school'],['theatre','ferry',0],
 ['pier','ferry',1],['pier','school'],['school','nine',0],['tower','nine',1],['ferry','nine'],
 ['nine','sky',0,'nine'],['tower','stoop',null,'tower'],['school','ovens',null,'school'],
 ['ferry','lip',1,'ferry'],['sky','yard',null,'sky']
]
// A sluice is opened on the deep side. The ninth door requires the beacon.
export const finds={
  glass:['yard',2,'Pear lens','The fruit is solid glass, still attached by a thin copper stem.','beacon'],
  clapper:['tower',5,'Drowned clapper','A bell as big as a house once hung over this little bronze tongue.','beacon'],
  spring:['school',3,'Clock spring','You prise a flat spiral out from under the great wheel used for teaching ratios.','beacon'],
  oar:['pier',4,'Notched oar','The last of the cuts in the handle spell out NEL B.','nel'],
  flame:['ferry',1,'Tin lamp','In the bottom of the lamp lies a lock of grey hair. Somebody has painted ENOUGH on the handle.','pete'],
  weights:['theatre',3,'The blue scales','A sling for weighing babies, marked in the handwriting of Sarra Nine.','sa'],
  tile:['stoop',2,'Door tile','The back is still sticky with new cement.','sale'],
  chain:['laundry',4,'Silver wash chain','On the last link a woman has hung a little silver fish.','sale'],
  ash:['ovens',1,'Box of starter','A layer of wax kept out every drop of salt. When light hits the lid something inside gives a little jump.','sale'],
  keel:['nine',5,'Bone figurehead','A girl riding a carp. In one hand a workman’s lunch, in the other a little painted globe.','sale'],
  chair:['sky',4,'Council chair','The seat is a smooth hollow where a hundred worried people took their turn.','sale']
}
export const dname=k=>rooms[k][0]
export const goods=k=>finds[k][2]
export const surfaced=(f,k)=>f.raised.includes(k)
export const kit=f=>['glass','clapper','spring'].filter(k=>surfaced(f,k))
export const diveInit=()=>({inside:null,charted:[],vents:[],raised:[],taken:[],ladders:[],sunk:0,winch:false,pump:false,flask:false,bagged:0})
const deep=k=>rooms[k][1]
const tidal=i=>i?'ebb':'flood'
const carried=a=>a.pack.reduce((n,k)=>n+finds[k][1],0)
const budget=c=>16+(c.f.pump?4:0)+Number(c.rank('wild')>=4||c.job==='ford')+Number(c.trait('sail')>=2||companion(c,'oar'))*2+Number(c.f.laws.wage||c.f.lockout==='union')+Number(friend(c.f,'nel')>=3)+Number(c.done('tenement:three'))*2
const maxLoad=c=>5+Math.min(3,c.trait('haul'))+Number(c.f.winch||companion(c,'hand'))
const saver=c=>Number(c.f.winch)+Number(c.f.sunk>=4||!!c.f.square)+Number(c.state.bag.tenementHelm>0)
const open=(f,k)=>k==='nine'?!!f.beacon:f.ladders.includes(k)
function adjacent(f,at,tide){
  const paths=[]
  for(const [a,b,t,gate] of edge){
    if(a!==at&&b!==at||gate&&!open(f,gate))continue
    const to=at===a?b:a
    paths.push([to,t==null||t===tide,t])
  }
  return paths
}
function price(a,to,w){
  const climb=deep(a.at)-deep(to)
  return 1+Math.max(0,-climb)+(climb>=0?Math.floor(Math.max(0,w-a.save)/2):0)
}
// Exact cheapest air route to the lip or a previously charged bell.
// A hold costs one breath and flips tide without moving.
function safe(f,a,w){
  if(a.at==='lip'||liveBell(f,a,a.at))return [0,'']
  const seen=new Set(),q=[[0,a.at,a.phase,'']]
  while(q.length){
    q.sort((u,v)=>v[0]-u[0])
    const [n,k,t,first]=q.pop(),key=k+t
    if(seen.has(key))continue
    if(k==='lip'||liveBell(f,a,k))return [n,first]
    seen.add(key)
    for(const [j,ok] of adjacent(f,k,t))if(ok&&!seen.has(j+(1-t)))q.push([n+price({at:k,save:a.save},j,w),j,1-t,first||dname(j)])
    if(!seen.has(k+(1-t)))q.push([n+1,k,1-t,first||'Hold'])
  }
  return [999,'']
}
const liveBell=(f,a,k)=>f.vents.includes(k)&&!a.bells.includes(k)
const reserve=(f,a)=>{
  const [n,first]=safe(f,a,carried(a))
  return first?'Air to safety '+n+' via '+first+(a.air<n?' · short '+(n-a.air):''):a.at==='lip'?'At the rope':'Air here'
}
const step=(a,n)=>{a.phase=1-a.phase;a.air-=n}
export function diveView(c){
  const f=c.f,a=f.inside
  if(!a)return 'No diver down.'
  const desc=rooms[a.at]
  return desc[0]+' · '+desc[1]+' fathoms · '+tidal(a.phase)+' · '+a.air+'/'+a.max+' air · '+carried(a)+'/'+a.cap+' load. '+reserve(f,a)+'.\n'+desc[2]+
    '\n\nHands · '+(a.pack.map(goods).join(', ')||'empty')+'. Lift bags · '+(a.floats.map(goods).join(', ')||'empty')+'.'+
    (a.at==='nine'&&!f.beacon?' Three fittings and a light above the well will open the ninth door.':'')
}
export function chartView(c){
  const f=c.f,a=f.inside
  return Object.entries(rooms).map(([k,[label,z]])=>{
    const here=a?.at===k?'● ':''
    const cargo=Object.entries(finds).filter(([id,[at]])=>at===k&&!f.raised.includes(id)&&!a?.pack.includes(id)&&!a?.floats.includes(id)).map(([,v])=>v[2]+' '+v[1]).join(', ')
    return here+label+' '+z+(f.vents.includes(k)?' (air)':'')+(cargo?' · '+cargo:'')+' — '+adjacent(f,k,0).map(([j,,t])=>dname(j)+(t==null?'':t?' E':' F')).join(', ')
  }).join('\n')+'\nF flood only · E ebb only. Cut shortcuts from the chapel, school, ferry and air cupboard. Raise the pear lens, clapper and clock spring for the beacon.'
}
export const diveRules='Each move or hold reverses the tide. Pay one air per move plus one for every fathom down. On flat or upward moves pay one extra per two weight. The reserve gives the cheapest first step to the lip or an unused air bell. Holding costs one air.\n\nTake salvage freely. A lift bag takes weight off your hands at a one-time air cost. Put things down to return them to their original spot. Surface at the well lip to keep the entire haul. Ring the alarm anywhere for a free recovery, losing this trip’s cargo only. Switches, discoveries and air bells stay. Travel on land simply suspends the dive.\n\nTurn on the air bells at the orchard, theatre and pier for free. Each gives one refill per descent. Gear and helper bonuses are set when you dive. A winch, four safe returns with goods or a named square, and a window pilot’s hat each ignore one weight during travel.'
export function embark(c,add){
  const f=c.f
  if(f.inside){
    menu(c,add,'dive','Resume the descent',diveView(c),'Under the well')
    return
  }
  for(const phase of [0,1]){
    add('sink'+phase,'Go down on the '+tidal(phase),{group:'Under the well',hours:1,hint:budget(c)+' air · '+maxLoad(c)+' load · ignore '+saver(c)+' weight in motion.'},()=>{
      const max=budget(c)
      f.inside={at:'lip',air:max,max,phase,cap:maxLoad(c),save:saver(c),pack:[],floats:[],bells:[],spare:!!f.flask}
      f.panel='dive';addOnce(f.charted,'lip')
      c.log('Sarra fits a little glass dome over your head. “When you want out, ring once.” The little boy waves a fat hand at the sky.')
    })
  }
}
const roomGates={tower:'Blue stoop',school:'Public ovens',ferry:'Well lip',sky:'Walled orchard'}
function bring(c,abort){
  const f=c.f,a=f.inside,load=[...a.pack,...a.floats]
  f.panel='deep';f.inside=null
  if(abort){c.log('The bucket spins. When the cold air hits your face you are kneeling on the cobbles of the Eight Doors. Loose cargo has gone back down.');return}
  if(load.length){
    f.raised.push(...load);f.sunk++;c.xp('wild',2)
    c.log('Sarra checks off '+load.map(goods).join(', ')+'. The little boy bites each one to see if it is gold.')
  }else c.log('You climb up the last few yards hand over hand. The sun dazzles you.')
  if(f.raised.length===Object.keys(finds).length&&c.mark('salvage','Recovered every treasure in the flooded street'))c.give('portBreather')
}
export function diving(c,add){
  const f=c.f,a=f.inside
  if(!a)return
  const at=a.at
  if(at==='lip')add('rise','Surface with the catch',{hours:1,hint:'Keep everything in hand and in lift bags.'},()=>bring(c,false))
  for(const [k,ok,t] of adjacent(f,at,a.phase)){
    const n=price(a,k,carried(a)),trial={...a,at:k,air:a.air-n,phase:1-a.phase}
    add('sink'+k,dname(k)+' · '+n+' air',{group:'Swim',hours:0,hint:deep(k)+' fathoms. '+reserve(f,trial)+'.',disabled:!ok?'Hold for '+tidal(t)+'.':n>a.air?'Too little air.':''},()=>{
      step(a,n);a.at=k;addOnce(f.charted,k)
      c.log(rooms[k][2])
    })
  }
  add('holdwater','Hold for '+tidal(1-a.phase),{hours:0,group:'Swim',hint:'Spend one air without moving.',disabled:a.air<1?'No air.':''},()=>{
    step(a,1);c.log('A drifting thread of weed slips past your helmet the other way.')
  })
  if(roomGates[at]&&!f.ladders.includes(at))add('sluice','Open through to '+roomGates[at],{hours:0,hint:'Permanent shortcut. Free.'},()=>{
    f.ladders.push(at);c.log('Years of compressed water charge past you. The old flight of stairs is clear again.')
  })
  if(['yard','theatre','pier'].includes(at)&&!a.bells.includes(at))add('breathe',f.vents.includes(at)?'Breathe at the bell':'Turn on the air bell and breathe',{hours:0,hint:'Refill air completely, once here each dive. Does not turn the tide.'},()=>{
    addOnce(f.vents,at);a.bells.push(at);a.air=a.max;c.log('You ease your head up into the great hollow. A little fleet of dead leaves goes round and round your neck.')
  })
  if(a.spare&&a.air<a.max)add('reserve','Draw on your bladder',{hours:0,hint:'Restore up to six air once this trip.'},()=>{
    a.spare=false;a.air=Math.min(a.max,a.air+6);c.log('The dry bladder crumples like an old fist.')
  })
  if(at==='sky'&&!f.skySeen)add('tapglass','Knock on the glass',{hours:0,hint:'Talk to the household on the far side.'},()=>{
    f.skySeen=true;c.log('A man comes to the glass and speaks a few words in a language you cannot hear. He puts up an old slate which reads “NEL. PLEASE SEND HIM MY OAR.” A little girl pushes him aside with a second slate. “PLEASE SEND HIM BACK.” They both begin to laugh.\n\nTell Sarra at the wellhead.')
  })
  for(const [k,[where,w,label,story]] of Object.entries(finds)){
    if(where!==at||f.raised.includes(k)||a.pack.includes(k)||a.floats.includes(k))continue
    const trial={...a,pack:[...a.pack,k]}
    add('grab'+k,'Take '+label+' · '+w+' load',{hours:0,group:'Salvage',hint:reserve(f,trial)+'. Can transfer to a lift bag.',disabled:carried(a)+w>a.cap?'Too heavy. Release something.':''},()=>{
      a.pack.push(k);c.log(story)
    })
  }
  for(const k of a.pack){
    const n=Math.max(1,finds[k][1]+1-a.save)
    add('float'+k,'Float '+goods(k)+' · '+n+' air',{hours:0,group:'Lift bags',hint:'Remove its weight until surfacing. Alarm loses it too.',disabled:n>a.air?'Too little air.':''},()=>{
      a.pack.splice(a.pack.indexOf(k),1);a.floats.push(k);a.air-=n
      c.log('You unstopper a little bladder made out of sealskin. The cargo rises past your eyes.')
    })
    add('drop'+k,'Release '+goods(k),{hours:0,group:'Release',hint:'It will settle at '+dname(finds[k][0])+'.'},()=>{
      a.pack.splice(a.pack.indexOf(k),1);c.log('A little white cloud rises from the mud.')
    })
  }
  add('ropealarm','Ring for emergency lift',{hours:0,group:'At the rope',hint:'Lose only the loose cargo. Keep all discoveries.'},()=>bring(c,true))
  menu(c,add,'deepchart','Consult the chart','Rooms, salvage and tide gates.','At the rope')
  menu(c,add,'deephelp','How to dive','Read the well mistress’s notes.','At the rope')
}

