import {habitats,local,links,stage,next,outsider,level,healthy,lands,clip,size,niche,forms} from './life.mjs'
import {weather} from '../weather/climate.mjs'
const plans={
  pool:['Cut a soak','Water rises one each day. Opposes drains.','dig','wood','You cut a crescent in the hard earth. Water of a very dark brown colour begins to come in at one end.'],
  drain:['Open a drain','Lose one water each day. Prevent flood shock.','dig','ore','You lay broken stone beneath long slabs of turf. The sound of running water comes up through the soles of your feet.'],
  hedge:['Set out thorn','Raise eventual cover by 2. Replaces a meadow.','wild','herb','You run a string between two pegs. By the time you pull it up a bird has begun to use it as a perch.'],
  meadow:['Keep the edge open','Lower eventual cover by 2. Replaces thorn.','wild','salt','A lick at the end of the clearing. The grazers start to come in among the stumps.'],
  mulch:['Lay a litter bank','Soil gains one each day.','haul','bread','You lay dead leaves in alternate bands with wet earth. In the heat from the pile you can smell the wild apples under the beech trees.'],
  break:['Leave a storm strip','Prevents windthrow and wildfire here.','craft','wood','You cut out a long green strip and leave a bank of low roots on the far side to catch whatever comes down.'],
  hide:['Build a hide','Start concealed one length closer.','craft','cloth','You make the entrance lower than seems strictly necessary. Even a tall visitor will break the skyline only once.']
}
const skill=(c,k)=>['craft','wild'].includes(k)?c.rank(k)>=2:c.trait(k)>=1
function report(l,i){
  const r=l.returns?.[i]
  if(!r)return ''
  const status=r.counts.length===3?'closed':r.aid==='screen'?'screened':r.aid?'fed':r.counts.length===2?'last night unaided':'open'
  return ' · release '+(r.counts.join(' → ')||'tonight')+' · '+r.born+' young · '+status+(l.rooted?.[i]?' · park +1':'')
}
function aftercare(c,add,l){
  for(const a of local[c.f.range]){
    const r=l.returns?.[a.i]
    if(!r||r.aid||r.counts.length>=2||!l.pop[a.i])continue
    const group='Tonight · '+a.name
    const item=['live','scraps','carrion'].includes(a.food)?'fish':'bread'
    add('tray'+a.i,'Leave a feeding tray',{group,cost:{[item]:1},hint:'Capacity +2 and no hunger tonight. Leaves the run open to hunters.'},()=>{
      r.aid='tray';c.log('You leave the food still wrapped. By the time you reach the gate a small hole has appeared in the paper.')
    })
    if(local[c.f.range].some(p=>p.prey.includes(a.i)))add('screen'+a.i,'Screen the run',{group,cost:{wood:1},hint:'Hunters pass over this prey tonight. They may turn to another species.'},()=>{
      r.aid='screen';c.log('Split sticks laid crosswise over the trail. There are tracks all the way through before you finish.')
    })
  }
}
export function worksScene(c){
  const f=c.f,k=f.range,l=f.land[k],w=weather(c,k),a=links(c,k)
  const title=habitats[k][0]+' · '+stage(l)+' · '+w.kind+' '+w.temp+'°. Cover '+l.cover+', water '+l.water+', soil '+l.soil+' (0–9). Richness '+level(l)+'/16. Care '+l.care+'/5. Pressure '+l.hunt+'/5.'
  if(f.landPage==='counts'){
    return title+(l.returns?'\nRelease counts at three midnights. Choose one aid each of the first two nights. Wild births and a surviving population earn ranger loans and park welfare +1.':'')+'\n\n'+local[k].map((q,i)=>q.name+' · '+l.pop[i]+'/9 · fit '+niche(q,l)+'/6 · '+forms[l.form[i]]+report(l,i)).join('\n')
  }
  if(f.landPage==='food'){
    return 'The arrow points to possible prey. Predators choose among the kinds still present.\n\n'+local[k].map(q=>q.name+' → '+(q.prey.map(i=>local[k][i].name).join(', ')||q.food)).join('\n')+'\n\nDeaths feed cleaners. Cleaners and litter feeders improve the soil. Flower visitors help seed eaters. Browsers can open closed ground. Builders keep water in dry areas.'
  }
  if(f.landPage==='build'){
    return title+'\n\nConditions change at midnight. Cover moves towards '+habitats[k][1]+' and water towards '+habitats[k][2]+' before weather, animals and improvements. A flood or fire shocks the population. Three care increases carrying capacity and speeds succession.'
  }
  return [title,l.last,'Works · '+(Object.keys(l.works).map(id=>plans[id][0]).join(', ')||'none')+'. '+(l.refuge?'Refuge. ':'')+(l.link?'Corridor. ':''),
    'Neighbours · '+habitats[next(k,-1)][0]+' and '+habitats[next(k)][0]+'. '+(outsider(c,k)?.name||'No passage flock')+'.',
    a.info.length?'Outside influences · '+a.info.join(', ')+'.':'',
    'Every midnight brings a census. High pressure and poor habitat can remove the last local animals. A refuge stops removals, supports recovery and leaves a remnant. A corridor draws from the next neighbour.'
  ].filter(Boolean).join('\n\n')
}
function invest(f,l){
  l.care=clip(l.care+1,5)
}
function build(c,add,l){
  const f=c.f
  for(const [k,[name,hint,key,item,text]] of Object.entries(plans)){
    const done=l.works[k],gift=skill(c,key)
    add('make'+k,done?'Remove · '+name:name,{group:'Land work',hint:done?'End this effect.':hint+' '+(gift?'Your '+key+' covers supplies.':'Training in '+key+' saves supplies.'),hours:done?1:3,cost:gift||done?{}:{[item]:1}},()=>{
      if(done){delete l.works[k];c.log('You slacken the pegs. Two birds come down to see what has been uncovered.');return}
      l.works[k]=true
      if(k==='hedge')delete l.works.meadow
      if(k==='meadow')delete l.works.hedge
      if(k==='drain')delete l.works.pool
      if(k==='pool')delete l.works.drain
      c.log(text)
      l.care=Math.max(l.care,Math.min(5,size(l.works)))
      c.xp(key==='craft'?'craft':'wild',2)
    })
  }
}
export function works(c,add){
  const f=c.f,k=f.range,l=f.land[k]
  if(f.landPage){
    add('overview','Habitat ledger',{hours:0,group:'Survey'},()=>{f.landPage='';c.log('You close the inner folds of the map.')})
    if(f.landPage==='build')build(c,add,l)
    if(f.landPage==='counts'&&l.returns)aftercare(c,add,l)
    return
  }
  for(const [id,title] of [['counts','Read the census'],['food','Trace the food web'],['build','Change the ground']])add(id,title,{hours:0,group:'Survey'},()=>{
    f.landPage=id;c.log(habitats[k][0]+'. '+title+'.')
  })
  if(!l.refuge){
    const help=c.rank('heart')+c.trait('speech')>=3||c.done('hunt:common')||links(c,k).bank
    add('refuge','Negotiate a refuge',{group:'Agreements',hours:3,cost:help?{}:{coin:4},hint:'Ban trapping and removal. Care +1, reduce pressure by 2. Local agreements or heart and speech 3 cover rent.'},()=>{
      l.refuge=true;l.hunt=clip(l.hunt-2,5);invest(f,l);c.xp('heart',2)
      c.log('The last person to set a mark is the woman who earns a living on the edge of the wood. She writes it slowly and then writes her son’s beneath it. “You’re putting him on the pay roll, mind.”')
      c.mark('refuge','Made ground for a wildlife refuge')
    })
    if(l.cut!==c.day)add('clear','Strip a patch for the merchants',{group:'Extraction',hours:3,hint:'Gain 3 wood, 1 herb and 5 coin. Cover −3, soil −2, pressure +2. Once per day.'},()=>{
      l.cover=clip(l.cover-3);l.soil=clip(l.soil-2);l.hunt=clip(l.hunt+2,5);l.cut=c.day;l.care=clip(l.care-1,5)
      c.give('wood',3);c.give('herb');c.give('coin',5)
      c.log('It takes almost no time to carry the little wood down to the cart. An insect returns to exactly the spot where a flower was and hangs there in the empty air.')
    })
  }else{
    if(l.seenDay!==c.day&&healthy(l))add('walk','Lead a nature walk',{group:'Stewardship',hours:2,hint:'Gain 3 coin and a sheet of tracing paper, once per day in healthy refuges.'},()=>{
      l.seenDay=c.day;c.give('coin',3);c.give('wildsPaper');c.xp('heart')
      c.log('An old man misses the rest of the walk to watch one animal at its work. On the way home he gives you the pencil drawing he made of the place.')
    })
    add('renounce','Surrender refuge status',{group:'Agreements',hint:'Allow removals again. Care −1. Infrastructure remains.'},()=>{
      l.refuge=false;l.care=clip(l.care-1,5)
      c.log('You take down the sign. The woman who signed last has come to collect her son’s pay. He is going back to school.')
    })
  }
  if(!l.link)add('corridor','Open a passage strip',{group:'Agreements',hours:3,cost:c.rank('wild')>=3||c.done('hunt:passage')?{}:{rope:1},hint:'Connect flocks to both neighbours. Wild 3 or an earlier herd crossing saves rope.'},()=>{
    l.link=true;invest(f,l);c.xp('wild',2);c.log('The last stretch is the width of a boot. You go through it on your belly. When you come back there are fresh prints in yours.')
    if(lands.filter(w=>f.land[w].link).length>=6&&c.mark('road','Opened wildlife corridors in six countries'))c.give('wildsRoad')
  })
  if(l.hunt>0)add('patrol','Patrol the traps',{hours:4,group:'Stewardship',hint:'Reduce pressure by 2.'},()=>{
    c.log('A bent stick. A loop under a pinch of loose soil. You pull the wire through and wind it up on your thumb.')
    l.hunt=clip(l.hunt-2,5);c.xp('wild')
  })
}
