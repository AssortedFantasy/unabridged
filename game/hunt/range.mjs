import {weather} from '../weather/climate.mjs'
import {countries,beasts} from './beasts.mjs'
import {available} from './field.mjs'
import {local,cap,growth} from './bands.mjs'
import {change,count} from './land.mjs'

export const rangeGoods={
  huntRation:{name:'Smoked rag ox',desc:'Loin smoked in the skin overnight. Eat on the white road for 6 health.',tags:'food ration meat',value:5},
  huntHide:{name:'Rag ox hide',desc:'A heavy grey pelt with a double row of red hairs along the spine.',tags:'material leather fur',value:10},
  huntUndercoat:{name:'Moult wool',desc:'Soft underfur picked from the rubs of migrating cattle.',tags:'material fur wool fiber',value:4},
  huntBones:{name:'Shoulder blade',desc:'A broad white scapula from the passage. Children ride them down the snowfields.',tags:'material bone',value:4},
  huntRound:{name:'Household tally',desc:'Split wood, one half to the settlement and one to the keeper of the road. Proof of a local agreement.',tags:'record',value:2},
  huntLedger:{name:'Book of ten dangers',desc:'Cattle, dogs, wolves and the places they come to drink. Copied by the travelling school.',tags:'book paper',slot:'tool',traits:{lore:2,sight:2},value:38},
  huntCharter:{name:'Staff of twenty cuts',desc:'A twist of pale wood given by twenty houses. Five miles between the marks on a straight road.',slot:'hand',tags:'tool wood',traits:{speech:3,heart:2,guard:1},value:60},
  huntReins:{name:'Double leading strings',desc:'A pair of reins tied with a knot that slides to fit a foal. Used when walking a herd through a bottleneck.',slot:'tool',tags:'rope leather',traits:{speed:1,wild:1,haul:1},value:16},
  huntFelt:{name:'Felt groundsheet',desc:'Warm below even on snow, with little cords to pull it into a sack at night.',tags:'cloth felt wool bedding',slot:'back',traits:{warmth:2,vigor:3},value:14},
  huntMask:{name:'Hide bellows',desc:'A folded hide over a hollow shoulder. Gives a deep quiet note used to turn cattle.',slot:'offhand',tags:'tool leather',traits:{speech:1,spirit:2},value:18}
}
const projects={
  blind:['Stake a low blind','wood','Reduce approach noise and add 1 help.'],
  mat:['Stake a turf mat','fiber','Restore the grass and nesting cover.'],
  wall:['Pile loose stone','stone','Provide shelter. Wolves gain cover and beetles breed in the gaps.'],
  line:['Set a warning bell','metal','Turn wolves away when the band gathers. Startles wary cows.']
}
export function useGround(c,p,q){
  const w=weather(c,q.id),land=countries[q.range]
  return 'Grass '+growth(c,q)+'/6 · scars '+q.scars+'/5 · wolves '+q.wolves+'/4 · dung beetles '+q.beetles+'/4 · pipits '+q.birds+'/4. '+w.season+', '+w.kind+'. Equipment — '+(q.posts.join(', ')||'none')+'.\n\n'+
    'This ground feeds into '+land.name+'. Repeated close grazing scars soil. Beetles follow dung, pipits follow beetles, wolves take stragglers. Heavy traffic can draw hunters and thieves into the range.'+
    (q.tracks.length?' Last tracks, newest first — '+q.tracks.join(', ')+'.':'')
}
export function habitat(c,add,p,q,nav){
  const w=weather(c,q.id)
  for(const [k,[label,,hint]]of Object.entries(projects))if(!q.posts.includes(k))
    nav('project'+k,label,'project',hint,'',()=>{p.plan=k;p.offset=0})
  if(q.scars||growth(c,q)<5)add('reedbed','Close a strip to grazing',{hours:4,group:'Ground',hint:'Restore one scar and 2 grass. Only while the ground is empty.',
    disabled:local(p,q.id).length?'Wait until the herds leave':''},()=>{
    q.scars=cap(q.scars-1,5);q.grass=cap(growth(c,q)+2);q.changed=c.hour
    c.log('You lift rooted squares of turf from inside the enclosure and set them in the deepest cuts. It is a slow kind of mending.')
    c.xp('wild')
  })
  if(q.posts.includes('line')&&q.wolves>0&&q.lastBell!==p.number)add('strikebell','Sound the warning bell',{hours:1,group:'Ground',
    hint:'Wolves −2. All bands here at trust 0 or below gain 1 fear. Once per passage.'},()=>{
    local(p,q.id).filter(b=>b.trust<=0).forEach(b=>{b.fear=cap(b.fear+1)})
    q.wolves=cap(q.wolves-2,4);q.lastBell=p.number
    c.log('Three hard strokes. The grey ears turn uphill and disappear one after the other.')
  })
  if(q.shed)add('wool','Pick the thorn bushes',{group:'Signs',hours:w.wet?2:1,
    hint:q.shed+' wool left on twigs. Rain means a longer job.'},()=>{
    c.give('huntUndercoat',q.shed);q.shed=0;c.xp('craft')
    c.log('The pale wool comes off in little curls. You roll it loosely on the back of your hand to pick out the thorns.')
  })
  if(q.bones)add('bone','Walk the kill site',{group:'Signs',hours:2,hint:'Take one shoulder blade. A lodge thief follows the smell.'},()=>{
    q.bones--;c.give('huntBones')
    change(c.f,countries[q.range].pack[3],1)
    c.log('The first joint you find has been carried forty paces from the ribs. The blade is still there, white and almost clean.')
  })
  if(q.droppings>=2&&q.beetles>=2)add('beetles','Turn a dry pat',{group:'Signs',hours:1,
    hint:'Carry a beetle nursery to bare ground or take it for bait.'},()=>{
    q.droppings-=2;q.beetles--;c.give('huntRoll')
    c.log('The pat lifts like a lid. Under it are three little vaults and a row of black pellets like buckshot.')
  })
  if(c.has('huntRoll'))add('spread','Seed a beetle colony',{group:'Signs',cost:{huntRoll:1},hint:'Two more beetles here. A full colony speeds grass recovery and attracts lodge diggers.'},()=>{
    q.beetles=cap(q.beetles+2,4);c.xp('lore')
    c.log('You pack the sheltering turf back over the little tunnels. A glossy black head appears, surveys the view and puts the door to.')
  })
  nav('fauna','Follow the smaller tracks','fauna','Use the state of this ground to change the lodge web.')
}
rangeGoods.huntRoll={name:'Roll of pasture turf',desc:'A parcel of warm turf veined with beetle chambers. Move to a worn pasture on the white road.',tags:'insect bait',value:3}
export function projectScene(p){
  const [label,tag,hint]=projects[p.plan]
  return label+' · '+hint+' Use an unworn '+tag+' material or hire a local crew. Craft 3 shortens the job. On a farm with an agreement your share of wages is lower.'
}
export function build(c,add,p,q){
  const [label,tag]=projects[p.plan],is=p.plan
  const list=available(c,tag)
  function make(){
    q.posts.push(is);p.menu='habitat'
    if(is==='mat'){q.habitat=true;q.scars=cap(q.scars-2);q.grass=cap(growth(c,q)+2);q.changed=c.hour}
    if(is==='wall'){q.habitat=true;q.wolves=cap(q.wolves+1,4);q.beetles=cap(q.beetles+1,4)}
    c.log(label+'. '+['The mud on the stakes shows where to stop driving them.', 'You put your weight against the structure. A small creak, then nothing.'][q.posts.length%2])
    c.xp('craft',2)
  }
  for(const k of list.slice(p.offset,p.offset+6))add('usemat'+k,'Use '+c.item(k).name,{group:'Materials',cost:{[k]:1},hours:c.rank('craft')>=3?2:4},make)
  if(list.length>6||p.offset)add('matmore','More supplies',{hours:0},()=>{
    p.offset=p.offset+6<list.length?p.offset+6:0;c.log('You lift the edge of the tarpaulin.')
  })
  add('crew','Hire a local crew',{cost:{coin:q.accord?2:5},hours:2},make)
}
export function fauna(c,add,p,q){
  const {pack}=countries[q.range]
  const k=pack[2],b=beasts[k]
  if(q.birds>=3&&q.birdSeen!==p.number)add('pipits','Map the pipit nests',{hours:c.trait('sight')>0?1:3,
    hint:'One family returns to the range. Earn two coin and a field hand in flood time.'},()=>{
    q.birdSeen=p.number;change(c.f,pack[0],1);c.give('coin',2);c.xp('lore',2)
    p.votes.field=(p.votes.field||0)+1
    c.log('From a distance the field seems to be breathing. At every clump a parent slips through the stems with a bill full of black legs. Ulla reopens the grazer pens.')
  })
  if(q.wolves>=2&&q.wolfSeen!==p.number){
    add('den','Carry the old dam’s scent',{hours:2,cost:{huntUndercoat:1},hint:'Wolf pressure −1. Draw '+b.name+' out of its range. Lower their stock by one.'},()=>{
      q.wolfSeen=p.number;q.wolves--;change(c.f,k,-1)
      c.log('A hank of wool tied low to a saddle is enough to bring an old dog to the trace. The stranger from the lodge country follows at a respectful distance.')
    })
    add('wolves','Mark a refuge for wolves',{hours:2,
      hint:'Wolf pressure +1. Protect their prey on the lodge range. Lift one scar and recruit two field hands for a flood.'},()=>{
      q.wolfSeen=p.number;q.wolves=cap(q.wolves+1,4);q.scars=cap(q.scars-1,5)
      change(c.f,pack[0],1);p.votes.field=(p.votes.field||0)+2
      c.log('A white line on the far side of the knoll. Above it you can hear the cubs at play. Below it a tuft of moth-eaten grass is coming back green.')
    })
  }
  if(q.birds<=2&&q.eggSeen!==p.number)add('eggs','Move the walking line',{hours:3,
    hint:'Spare the pipit eggs. Birds +1. Drovers lose time on this ground. Once each passage.'},()=>{
    q.eggSeen=p.number;q.birds++
    for(const b of local(p,q.id))b.depart+=2
    c.log('A trail of stones laid in a crescent. You look away as soon as the parent settles. The old man beside you notices and does the same.')
    c.xp('heart')
  })
  if(q.droppings&&q.beetles>=3&&q.digSeen!==p.number)add('diggers','Open a digger run',{hours:2,
    hint:'Two '+beasts[pack[1]].name+' join the range. Beetles −2.'},()=>{
    q.digSeen=p.number;q.beetles-=2;change(c.f,pack[1],2)
    c.log('A dry trench hardly a foot wide goes through to the other side of the wall. Before morning the first arrivals have combed the ground clean.')
  })
  if(!count(c.f,pack[0])&&q.habitat&&growth(c,q)>=3)add('nurse','Bring back the grazer',{hours:4,
    hint:'Return the lost lodge species here at the cost of three grass.'},()=>{
    q.grass=growth(c,q)-3;q.changed=c.hour;change(c.f,pack[0],1)
    c.log('The empty field takes on the small domestic noises of a pasture again.')
  })
}
export function dry(c,add){
  const f=c.f
  const plans=[
    ['huntReins',{huntHide:1,huntSinew:1},'Bind a double lead','The drover’s knot slips only when the hand relaxes.'],
    ['huntFelt',{huntUndercoat:2},'Roll a felt groundsheet','You roll, beat, soak and roll again. The last of the warm water runs clear and the felt is as stiff as a board.'],
    ['huntMask',{huntHide:1,huntBones:1},'Cover the bone bellows','The old note comes easily. Every animal in the yard turns towards you.']
  ]
  for(const [k,cost,label,text]of plans)if(!c.has(k))add('make'+k,label,{cost,group:'Road kit',hours:c.rank('craft')>=3?1:3,hint:c.item(k).desc},()=>{
    c.give(k);c.xp('craft',2);c.log(text+' Wear it from Character.')
  })
  if(c.has('huntRation')&&c.hp<c.maxHp)add('meat','Eat smoked rag ox',{cost:{huntRation:1},hours:0,group:'Road kit',hint:'Recover 6 health.'},()=>{
    c.heal(6);c.log('A strip as thin as you can cut it. The smoke has gone all the way through.')
  })
}


