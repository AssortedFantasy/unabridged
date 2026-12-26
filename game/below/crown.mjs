// The seventh moon. An optional travelling ecology on the existing six
// reefs. f.calf persists ashore; f.sling is a single dive, cleared on land.
export const breeds=['Pearl lace','Ink lace','Needle crab','Shuttle crab','Hammer stag','Felt stag']
const short=['Pearl','Ink','Needle','Shuttle','Hammer','Felt']
const mod=n=>(n+6)%6
const band=(reef)=>Math.max(1,Math.min(5,6-reef.n[0]))
export const stepAt=(m,r)=>mod(m.sun+(r.night?-1:1))
const heads=(r,i)=>i%2?r.n[i>>1]:6-r.n[i>>1]
const available=(f,k)=>breeds.map((_,i)=>i).filter(i=>heads(f.reefs[k],i)>=3)

// Lace grows in its own light. A crab or stag can feed only beside a
// smaller, already feeding member of the same colour. Each can feed two.
export function bloom(ring,sun,reef,flipped=[]){
  const light=ring.map((_,i)=>(mod(i-sun)<band(reef))!==flipped.includes(i))
  const on=ring.map(()=>false)
  for(let i=0;i<6;i++){
    const j=ring.indexOf(i)
    if(j<0||light[j]===!!(i%2))continue
    on[j]=i<2||[mod(j-1),mod(j+1)].some(p=>on[p]&&ring[p]===i-2)
  }
  const fed=ring.filter((_,i)=>on[i])
  const display=ring.map((g,i)=>(i+1)+(light[i]?'+':'−')+(short[g]||'empty')+(on[i]?'*':'')).join('  ')
  return {fed,display,light,on}
}
const gifts=['air','snow','shield','repair','amber','velvet']
const names=a=>a.map(i=>gifts[i]).join(', ')||'nothing'
const pretty=ring=>ring.map((g,i)=>(i+1)+' '+(short[g]||'empty')).join(' · ')
export const siteNames={Glade:'Button Wood',Post:'Post Office',Loom:'Loom',Dam:'Water Stair',Chime:'Bell Pasture',Cloud:'Undersky'}
export const sites=Object.keys(siteNames)
export const instructions=[
  'A crown has six beds in a ring. Beds 6 and 1 touch. Each reef has as many bright beds (+) as pearl lace families there, at least one and at most five. The rest are dark (−).',
  'Bright reefs move the first bright bed one place forward on arrival. Dark reefs move it back. You choose where the light starts at Button Wood. The helm predicts the meal on arrival.',
  'Pearl → Needle → Hammer feed in bright beds. Ink → Shuttle → Felt feed in dark beds. Each crab needs to touch its feeding lace. Each stag needs to touch its feeding crab. A star means ready.',
  'Give one meal per reef per dive. Pearl gives 1 air up to capacity. Ink makes a snowflake for one free turn. Needle raises a shield against one point of pressure damage. Shuttle repairs one hull. Hammer makes amber, Felt makes velvet. Land intact to keep the velvet, amber and any new families.',
  'Visit a reef with three or more families of a form to take eggs. Surface safely. You can also hatch any of the first six plates in the field book. Aboard, the moon can turn on its own axis without turning the reef clock.'
]

export function start(c,name){
  c.f.calf={name:name||'Penny',ring:[0,2,4,-1,-1,-1],sun:0,select:-1,view:'',panel:false,
    amber:0,velvet:0,runs:0,awake:true,spindle:false,route:'milk',done:[]}
  c.log('The old keeper cuts through the last strip of paper. Out rolls a black globe with a line of sheep tracks round its middle. “Her first tooth,” says the keeper. You can see it pushing up through the earth, a white mountain in miniature.')
}
export function embark(c){
  const f=c.f,m=f.calf
  if(!m?.awake)return
  f.sling={sun:m.sun,ring:m.ring.slice(),meals:[],eggs:[],snow:Number(c.done('below:stitch'))+2*Number(c.done('below:roving')),shield:0,amber:0,velvet:0,
    shadow:[],stage:0,panel:false}
  c.log(m.name+' takes the bit between her teeth. Watch the crown at each reef.')
}
export function docked(c,crash){
  const f=c.f,h=f.sling,m=f.calf
  if(!h)return
  if(crash)c.log('The keeper fishes '+m.name+' out of the waves. The moon is safe but her panniers are empty.')
  else{
    m.runs++;m.amber+=h.amber;m.velvet+=h.velvet
    for(const i of h.eggs)m.ring[m.ring.indexOf(-1)]=i
    c.log(m.name+' brings home '+h.amber+' amber, '+h.velvet+' velvet'+(h.eggs.length?' and broods of '+h.eggs.map(i=>breeds[i]).join(', '):'')+'.')
  }
  f.sling=null
}
export function forecast(c,k){
  const f=c.f,h=f.sling
  if(!h||h.meals.includes(k))return ''
  const r=f.reefs[k]
  return ' Crown · '+names(bloom(h.ring,stepAt(h,r),r).fed)+'.'
}
// Reef populations can have fixed long before the pen opens. A temporary
// equinox changes the travelling light only; the native reef stays intact.
const lightAt=(f,k)=>f.sling.equinox?{n:[3]}:f.reefs[k]
export function arrive(c,k,used){
  const f=c.f,h=f.sling
  if(!h)return
  h.sun=stepAt(h,f.reefs[k]);h.shadow=[];h.panel=false;h.equinox=false
  h.shield-=used
  if(used)c.log('A line of needle crabs takes '+used+' pressure damage on its back.')
}
export function summary(c,k){
  const f=c.f,h=f.sling,m=f.calf
  if(!h)return ''
  const b=bloom(h.ring,h.sun,lightAt(f,k),h.shadow)
  return '\n\n'+m.name+' · '+h.amber+' amber · '+h.velvet+' velvet · '+h.snow+' snow · '+h.shield+' shield\n'+b.display+'\n'+
    (h.meals.includes(k)?'Already fed here.':'Meal · '+names(b.fed))+(h.eggs.length?' · eggs '+h.eggs.map(i=>short[i]).join(', '):'')
}
export function field(c,add,k,maxAir,maxHull,onMeal){
  const f=c.f,m=f.calf,h=f.sling
  if(!h)return
  const r=lightAt(f,k),b=bloom(h.ring,h.sun,r,h.shadow)
  const act=(id,label,opts,fn)=>add('moon'+id,label,{group:m.name+'’s crown',hours:0,...opts},fn)
  const eggs=available(f,k).filter(i=>!m.ring.includes(i)&&!h.eggs.includes(i))
  if(eggs.length)act('eggs','Gather broods',{hours:1,hint:eggs.map(i=>breeds[i]).join(', ')+'. Land safely to add them to the crown.'},()=>{
    h.eggs.push(...eggs);c.log('You rub a little reef mud into each of the keeper’s six pockets. It begins to wriggle.')
  })
  if(h.meals.includes(k))return
  if(!h.equinox&&band(r)!==3&&(m.done.includes('milk')||band(r)===1||band(r)===5))
    act('equinox','Draw the equinox curtain',{hours:1,hint:'Use one air for three bright beds until you leave. Keeps the reef unchanged. '+names(bloom(h.ring,h.sun,{n:[3]},h.shadow).fed)+'.'},()=>{
      h.equinox=true;c.log('Half the sky goes dark beneath a sheet of oiled silk.')
    })
  act('eat','Feed the crown',{hint:names(b.fed)+'. Once here this dive.',disabled:b.fed.length?'':'Turn the crown until a lace is feeding.'},()=>{
    h.meals.push(k);h.panel=false
    if(b.fed.includes(0))f.air=Math.max(f.air,Math.min(maxAir,f.air+1))
    if(b.fed.includes(1))h.snow++
    if(b.fed.includes(2))h.shield++
    if(b.fed.includes(3))f.integrity=Math.max(f.integrity,Math.min(maxHull,f.integrity+1))
    if(b.fed.includes(4))h.amber++
    if(b.fed.includes(5))h.velvet++
    c.log('A little frontier of ripe fruit runs along the equator. '+m.name+' makes '+names(b.fed)+'.')
    onMeal(b.fed)
  })
  for(const d of [1,-1]){
    const sun=mod(h.sun+d)
    act(d>0?'east':'west','Turn '+(d>0?'forward':'back'),{hours:h.snow?0:1,hint:(h.snow?'Spend 1 snow. ':'Spend 1 air. ')+names(bloom(h.ring,sun,r,h.shadow).fed)+'.'},()=>{
      if(h.snow)h.snow--
      h.sun=sun;c.log('The horizon runs under the flock’s feet. First bright bed '+(sun+1)+'.')
    })
  }
  const cuts=Number(c.done('lantern:wash')||m.spindle)+Number(m.blind||c.done('lantern:hand'))
  if(!cuts)return
  act('panel',h.panel?'Close the shadow box':'Open the shadow box',{hint:'Reverse the light in '+(cuts===1?'one bed':'two beds')+' until you leave.'},()=>{
    h.panel=!h.panel;c.log(h.panel?'You lay a cutout against the glass.':'You fold the box. Any cutout stays in place.')
  })
  if(h.panel)for(let j=0;j<6;j++){
    const remove=h.shadow.includes(j)
    const next=remove?h.shadow.filter(i=>i!==j):[...h.shadow,j].slice(-cuts)
    add('shade'+j,(remove?'Uncover ':'Invert ')+'bed '+(j+1),{hours:0,group:'Shadow box',hint:names(bloom(h.ring,h.sun,r,next).fed)},()=>{
      h.shadow=next;h.panel=false;c.log(remove?'The cutout comes away.':'Light and dark change places in bed '+(j+1)+'.')
    })
  }
}
export function plan(c){
  const f=c.f,m=f.calf
  if(m.view==='rules')return instructions.join('\n\n')
  const b=bloom(m.ring,m.sun,f.reefs.Glade)
  return [m.name+' · '+(m.awake?'sailing with you':'resting ashore')+' · '+m.amber+' amber · '+m.velvet+' velvet',
    'At Button Wood · starts bright at bed '+(m.sun+1)+'\n'+b.display+'\nMeal · '+names(b.fed),
    m.view==='beds'?(m.select<0?'Choose two beds to swap.':'Swap bed '+(m.select+1)+' with another. Select it again to cancel.')+
      '\n'+pretty(m.ring)+'\n'+sites.map(k=>siteNames[k]+' '+band(f.reefs[k])+' bright · '+(f.reefs[k].night?'back':'forward')).join('\n'):''].filter(Boolean).join('\n\n')
}
export function arrange(c,add){
  const f=c.f,m=f.calf
  const act=(id,label,hint,fn)=>add('pen'+id,label,{group:'The keeper',hours:0,hint},fn)
  if(m.view){
    act('close','Back to the keeper','',()=>{m.view='';m.select=-1;c.log('The keeper pockets the pencil.')})
    if(m.view==='beds'){
      for(let i=0;i<6;i++)act('bed'+i,'Bed '+(i+1)+' · '+(short[m.ring[i]]||'empty'),m.select<0?'Select':m.select===i?'Cancel':'Exchange with bed '+(m.select+1),()=>{
        if(m.select<0){m.select=i;c.log('The keeper puts a brass ring round bed '+(i+1)+'.');return}
        const j=m.select,t=m.ring[j];m.ring[j]=m.ring[i];m.ring[i]=t;m.select=-1
        c.log(j===i?'The ring comes off.':'Two groves change places. The paths between them stretch like string.')
      })
      for(const d of [-1,1])act(d<0?'left':'right','Start light at '+(mod(m.sun+d)+1),names(bloom(m.ring,mod(m.sun+d),f.reefs.Glade).fed),()=>{
        m.sun=mod(m.sun+d);c.log('The keeper adjusts the straps.')
      })
    }
    return true
  }
  act('beds','Arrange the six beds','Move their inhabitants and set the starting light.',()=>{m.view='beds';c.log('The keeper opens the two halves of the moon.')})
  act('rules','Learn how to feed a moon','',()=>{m.view='rules';c.log('The keeper unrolls a diagram of the gut.')})
  act('rope',m.awake?'Leave the moon ashore':'Hitch up the moon','Applies to future launches.',()=>{
    m.awake=!m.awake;c.log(m.awake?'The keeper puts on the harness.':'The keeper hangs the moon up beside the onions.')
  })
  const newEggs=f.book.filter(i=>i<6&&!m.ring.includes(i))
  if(newEggs.length)add('hatch','Hatch the field plates',{hint:newEggs.map(i=>breeds[i]).join(', ')},()=>{
    for(const i of newEggs)m.ring[m.ring.indexOf(-1)]=i
    c.log('You float each print face down in a saucer. By morning there are tracks in the sugar.')
  })
  const lost=breeds.findIndex((_,i)=>!m.ring.includes(i)&&!f.book.includes(i)&&!sites.some(k=>heads(f.reefs[k],i)>=3))
  if(lost>=0)add('buybrood','Import '+breeds[lost],{cost:{coin:3},hint:'No local reef can spare a full brood. Stock the travelling crown from Paley’s reserve.'},()=>{
    m.ring[m.ring.indexOf(-1)]=lost;c.log('From a tin marked SEED POTATOES Paley produces a well wrapped egg.')
  })
  if(!m.spindle&&!c.done('lantern:wash'))add('spindle','Make a shadow box',{cost:{cloth:1,belowBell:1},hint:'Invert one bed at each reef. Or learn the trick at Monday Wash on the Unlit Landing.'},()=>{
    m.spindle=true;c.log('You line the bell with black cloth and cut it into six little doors.')
  })
  return false
}
