// A climb photographs the awake team. League, work and preserve assignments
// can then change freely. Only deliveries ever touch the actual loft.
import {species,hearts,frames} from './book.mjs'
import {addPet,learn,note,row,party,fatigue} from './life.mjs'
import {roofs,lives,forms,heartsCast,plates,place,lead,where,simulate,due,spot,options,special,pressed} from './tiles.mjs'
import {verdict,prints,verdictScene,printScene,borrowed,den} from './tenth.mjs'

export const roofState=()=>({roof:null,attic:[],cats:false,catLaw:'',pane:'',print:-1,invited:[]})
const colours=['Red','White']
const grid=[0,4,8,12].map(i=>roofs.slice(i,i+4).map(x=>x[0]).join(' – ')).join('\n')
const fastened=n=>n.crew.map(x=>x.carry).filter(i=>i!==-1)
const target=(n,i)=>i===10?'Both cats':i===9?species[n.kind].name:lives[i][0]
const goals=(f,n)=>[
  ...lives.map((_,i)=>i).filter(i=>!f.attic.includes(i)),
  ...(n.kind>=0?[9]:[]),...(f.attic.length>=6&&!f.cats?[10]:[])
].filter(i=>!fastened(n).includes(i))
const board=(f,n)=>goals(f,n).map(i=>target(n,i)+' · '+place(spot(n,i))).join(', ')
const posture=x=>hearts[x.h]+' '+frames[x.f]
const muster=n=>n.crew.map((x,i)=>(n.eye===i?'► ':'')+x.name+' at '+place(x.at)+' · '+posture(x)+(x.carry>=0?' · carrying '+target(n,x.carry):'')).join('\n')
const beat=n=>n.t+'/'+n.limit+' beats · '+n.alarm+'/3 strikes · '+n.tin+' tin · '+n.covers+(n.covers===1?' blanket':' blankets')+(n.safe?' · covered '+n.safe:'')+(n.freeze?' · frozen '+n.freeze:'')
const turned=n=>plates.filter(i=>pressed(n,i)).map(place).join(', ')||'none'
function watches(n){
  const {n:y}=simulate(n,'wait')
  return colours.map((x,i)=>x+' · '+place(where(n,i))+' → '+place(where(y,i))+(n.stops[i]?' held':'')).join('   ')
}
function schedule(n){
  let q=n
  const rows=['Beat · Red · White · train']
  for(let j=0;j<14&&q.t<q.limit;j++){
    q=simulate(q,'wait').n
    rows.push([q.t,place(where(q,0)),place(where(q,1)),place(spot(q,4))].join(' · '))
  }
  return rows.join('\n')+'\n\nTrain times assume the weights stay where they are. Stopping a cat or freezing the clock changes the forecast.'
}
const advice='Move one runner. Cats strike anyone on their landing roof, even waiting companions. Cover everyone before a hit. A strike returns the runner and loses their load. Deliver to the Hatch to keep a find. Three strikes or dawn end this outing.'
const mission='The two cats are one. Catch them both at the Well, then carry them home. Stop Red at Clock and White at Lantern when they reach Well. Keep covered for the catch.'
function start(c,ps){
  const f=c.f,has=i=>f.attic.includes(i),kind=f.print
  f.pane=''
  f.roof={
    t:0,limit:18+Math.max(...ps.map(p=>p.rank))+(has(5)?3:0),
    alarm:0,safe:0,freeze:0,stops:[false,false],paws:[0,0],tin:1+Number(has(1)),rail:0,
    covers:1+Number(has(2))+Number(f.guest==='inn'),weights:[...(has(6)?[2]:[]),...(has(8)?[6,9]:[])],
    kind,cradle:kind<0?-1:den(kind),eye:0,
    crew:ps.map(p=>({name:p.name,id:p.id,at:0,carry:-1,water:has(3),f:row(p),h:note(p),spells:1+Number(p.rank>=3),
      hidden:[...p.hidden],mimic:borrowed(c)}))
  }
  if(f.guest==='boat')f.roof.weights.push(7)
  c.log((!f.attic.length?'The wood smells of mice. “My old mouser Pip had nine lives, same as any,” says Mo. “Her last bed’s gone cold. But every night I count two cats on the roof. Fetch me the tooth from the Pantry and I’ll show you.”\n\n':'')+
    ps.map(p=>p.name).join(', ')+' climb through the hatch. Only the dream comes along. You can leave or change the team while they work.')
}
export function roofScene(c){
  const f=c.f,n=f.roof
  if(f.pane==='judgment')return verdictScene(c)
  if(f.pane==='prints')return printScene(c)
  if(f.pane==='archive')return f.attic.map(i=>lives[i][0]+' · '+lives[i][3]+' '+lives[i][4]).join('\n\n')
  if(f.pane==='clock'&&n)return schedule(n)
  if(f.pane==='guide')return [advice,'Use a tin soldier or leave a runner on a plate to hold it down. An unused blanket gives three safe beats. Heart spells cost no beat. A hatched runner can swap to hidden traits. Up to three awake familiars enter, and the highest rank adds to the beat limit.',
    forms.map((x,i)=>frames[i]+' · '+x).join('\n'),heartsCast.map((x,i)=>hearts[i]+' · '+x).join('\n')].join('\n\n')
  if(!n){
    return [
      'Pip’s lives · '+f.attic.length+'/9. '+(f.cats?verdictScene(c):f.attic.length>=6?mission:
        'The dreams of Mo’s cat are hunting the rooftops. Send your awake team up for clues. Start at the Pantry beside the Hatch. Bring six lives home to wake the cat.'),
      f.print>=0?'Next outing · rescue '+species[f.print].name+' at '+place(den(f.print))+'.':'',
      f.guest==='inn'?'Linn lends you an extra blanket.':f.guest==='boat'?'Linn holds the Lantern switch for you.':'',
      f.attic.length&&c.done('fairy:ride0')&&!c.done('fairy:ride7')?'A letter for the Wild Hunt is waiting on the Velvet Border.':'',
      grid
    ].filter(Boolean).join('\n\n')
  }
  if(f.pane==='map'){
    return [grid,'Active switches · '+turned(n)+'.',watches(n),goals(f,n).map(i=>{
      if(i===10)return mission
      return target(n,i)+' at '+place(spot(n,i))+' · '+(i===9?'Bring the dream to the Hatch.':lives[i][2])
    }).join('\n')].join('\n\n')
  }
  const x=lead(n)
  return [
    place(x.at)+' · '+roofs[x.at][1],beat(n)+'\n'+watches(n),muster(n),
    f.pane==='talent'?forms[x.f]+' '+heartsCast[x.h]+(x.water?' Full cup.':''):
      grid+'\n'+(board(f,n)||'Take the remaining cargo to the Hatch.'),
    !f.attic.length?advice:f.attic.length>=6&&!f.cats?mission:''
  ].filter(Boolean).join('\n\n')
}

function keep(c,n,i,id){
  const f=c.f,p=f.pets[id],x=n.crew.find(z=>z.id===id)
  if(i===10){
    f.cats=true;c.give('mothHour');c.xp('heart',3)
    c.mark('cats','Took a tenth life out of the rain')
    c.log('With one hand Mo holds Red over White. They fit so neatly into one coat that it takes you a moment to notice the breathing. “Pip?” Two quite different voices answer. A folded hour slides from the collar. Talk to Mo at the hatch after the outing.')
  }else if(i===9){
    const k=n.kind
    addPet(c,k,x.h,{hidden:[x.f,x.h],origin:'roof',lesson:'s'+p.kind})
    n.kind=-1;f.print=-1
    if(!f.invited.includes(k)){
      f.invited.push(k)
      if(f.statute==='guild'){c.give('coin',4);c.log('Four coin for a new roof pattern.')}
    }
    c.log('You unfold the piece of paper in the kitchen. At first the dream is stiff along the creases. Then it shakes itself out, right down to the last hair. It knows the signature and carries the hidden shape and heart of its rescuer.')
    c.mark('fold','Took a paper familiar off a roof')
  }else{
    f.attic.push(i);c.give('mothDust');c.xp('guile')
    c.log(lives[i][3]+'\n\n'+lives[i][4]+' One pillow dust.')
    if(i===1)n.tin++
    if(i===2)n.covers++
    if(i===3)for(const a of n.crew)a.water=true
    if(i===5)n.limit+=3
    if(i===6)n.weights.push(2)
    if(i===8)n.weights.push(6,9)
    if(f.attic.length===1)c.mark('rafter','Brought a cat’s life down from the roof')
    if(f.attic.length===6)c.log('Mo looks from the two paw prints on the sill to the six keepsakes lined up beside them. “The cats have one shadow between them. Hold it down.” '+mission)
    if(f.attic.length===9){
      c.mark('nine','Accounted for every life of Mo’s cat')
      c.give('mothSilk',3);c.log('Mo gathers the nine things together and wraps them in a handkerchief. She gives you the three lengths of silk they were tied with.')
    }
  }
  learn(c,p,2)
}
function forecast(q){
  const {n,bumps,delivery}=q
  const pear=delivery.some(([i])=>i===5)
  return ['Beat '+n.t,bumps.length?'HIT · '+bumps.join(', '):'safe',delivery.length?'deliver':'',
    n.alarm>=3||n.t>=n.limit&&!pear?'outing ends':pear?'+3 beats':''].filter(Boolean).join(' · ')
}
function perform(c,q,line){
  const f=c.f,n=q.n
  f.roof=n;f.pane=''
  c.log(line+'.'+(q.bumps.length?' A paw strikes '+q.bumps.join(', ')+'. Back to the Hatch. Any dropped find returns to the roof.':''))
  for(const [i,id] of q.delivery)keep(c,n,i,id)
  if(n.t>=n.limit||n.alarm>=3){
    f.roof=null
    c.log((n.alarm>=3?'Three strikes.':'First light.')+' A broom sweeps the roof clean. The house keeps everything you delivered. Start a fresh outing at the hatch.')
  }
}
function talents(c,add,n,x,act){
  const group='Runner’s tricks'
  act('magic','Use '+hearts[x.h]+' · '+x.spells,0,group,heartsCast[x.h],!x.spells?'No heart spells left':x.h===2&&!plates.includes(x.at)?'Stand on a switch':'')
  if(n.covers)act('blanket','Cover everyone',0,group,'Three safe beats. No time passes.')
  if(x.at===5&&!x.water)act('water','Fill a cup at the Well',0,group)
  if(plates.includes(x.at)&&!n.weights.includes(x.at))act('weight','Leave a tin soldier',0,group,'Hold this switch for the night. '+special[x.at]+'.',n.tin?'':'No tin soldiers left')
  function swap(id,label,other,hint){
    add(id,label,{hours:0,hint,group},()=>{
      const old=[x.f,x.h];[x.f,x.h]=other
      if(id==='shadow')x.hidden=old
      else x.mimic=null
      c.f.pane='';c.log(x.name+' turns inside out. '+posture(x)+' on the outside now. The waking familiar is unchanged.')
    })
  }
  if(x.hidden[0]!==x.f||x.hidden[1]!==x.h)swap('shadow','Wear '+frames[x.hidden[0]]+' / '+hearts[x.hidden[1]],x.hidden,'Exchange visible and hidden traits. No beat.')
  if(x.mimic)swap('imprint','Foxglove · '+frames[x.mimic[0]]+' / '+hearts[x.mimic[1]],x.mimic,'Take on the Hunt’s shape once this outing. No beat.')
  n.crew.forEach((y,i)=>{
    if(y!==x&&x.carry!==-1&&y.at===x.at&&y.carry===-1)act('give','Pass to '+y.name,i,group)
  })
}
export function roofActions(c,add){
  const f=c.f,n=f.roof
  const panel=(id,label,hint='')=>add('roof'+id,label,{hours:0,hint,group:'Under the eaves'},()=>{
    f.pane=id;f.leaf=0;c.log(label+'.')
  })
  if(f.pane&&f.pane!=='talent'){
    if(f.pane==='judgment')verdict(c,add)
    if(f.pane==='prints')prints(c,add)
    panel('',n?'Back to the roof':'Back to the hatch')
    return
  }
  if(!n){
    const ps=party(f).filter(p=>!fatigue(c,p))
    add('climb','Climb into the roof',{hours:1,group:'The tenth life',disabled:ps.length?'':'Wake a team member first',
      hint:ps.map(p=>p.name).join(', ')+'. Only roof actions use beats. Leaving Mo’s pauses the outing.'},()=>start(c,ps))
    if(f.attic.length)panel('archive','Examine Pip’s keepsakes')
    if(f.attic.length>=2)panel('prints','Fold paper familiars','Choose a species to bring home on a roof outing.')
    if(f.cats&&!f.catLaw)panel('judgment','Where will Pip sleep?','Consider permanent choices.')
    panel('guide','Read the roof rules')
    return
  }
  const x=lead(n)
  function act(id,label,param=null,group='On the tiles',hint='',disabled=''){
    const q=simulate(n,id,param)
    add('tile'+id+(param??''),label,{hours:0,group,disabled,hint:disabled?hint:[hint,forecast(q)].filter(Boolean).join(' ')},()=>perform(c,q,label))
  }
  if(f.pane==='talent'){
    talents(c,add,n,x,act);panel('','Back to the roof');return
  }
  for(const i of goals(f,n))if(spot(n,i)===x.at)act('take','Pick up '+target(n,i),i,'On the tiles',i>8?'Bring to Hatch.':lives[i][2],x.carry>=0?'Already carrying a find':due(n,i))
  if(x.carry>=0&&c.state.bag.fairyPost)add('postLoad','Post '+target(n,x.carry)+' to Mo',{cost:{fairyPost:1},hours:0,group:'On the tiles',
    hint:'Deliver immediately without moving or spending a beat.'},()=>{
    const i=x.carry;x.carry=-1
    c.log('The stamp is heavier than the package. The package is already going over the edge of the roof into Mo’s apron.')
    keep(c,n,i,x.id)
  })
  for(const [i,via] of options(n,f.attic))act('go',via+' · '+place(i),i,'Cross the roof',special[i]?'Switch · '+special[i]+'.':'')
  if(n.covers)act('blanket','Cover everyone',null,'On the tiles','Three safe beats. No time passes.')
  if(x.at===5&&!x.water)act('water','Fill a cup at the Well')
  if(plates.includes(x.at)&&!n.weights.includes(x.at)&&n.tin)act('weight','Leave a tin soldier',null,'On the tiles','Hold this switch for the night. '+special[x.at]+'.')
  if((x.at===2||x.at===7)&&f.attic.length>=6){
    const i=x.at===2?0:1
    act('hold',(n.stops[i]?'Release ':'Stop ')+colours[i]+' at '+place(where(n,i)),i,'On the tiles','No beat. Even a stopped cat strikes on its roof.')
  }
  act('wait','Wait one beat')
  panel('talent',posture(x)+' · use tricks',forms[x.f]+' '+heartsCast[x.h])
  n.crew.forEach((a,i)=>{
    if(x!==a)add('pilot'+i,'Lead with '+a.name,{group:'Runners',hours:0,hint:posture(a)+' · '+place(a.at)+'. Others stay put.'},()=>{
      n.eye=i;c.log(a.name+' takes the lead. The others wait here.')
    })
  })
  panel('map','Look for lives and switches')
  panel('clock','Watch the cats','Forecast patrols and train stops for up to fourteen beats.')
  panel('guide','Read the roof rules')
  add('comeDown','End the outing',{hours:0,group:'Under the eaves',hint:'Keep deliveries. Lose anything still being carried.'},()=>{
    f.roof=null;f.pane='';c.log('The last runner slides down a drainpipe. Mo shuts the hatch.')
  })
}
