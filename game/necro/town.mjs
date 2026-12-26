// The town is a rolling line of districts on public roads. The head never
// jumps. Only the ferries it earns create new edges on this smaller map.
const roads={
  vine:['free','steppe','orchard'],free:['vine','quay','court','spire'],quay:['free','coast'],
  coast:['quay','sun','rim'],sun:['coast','steppe','high','jade'],steppe:['sun','vine'],
  high:['sun','pass'],pass:['high','mine','ruin'],mine:['pass','under'],under:['mine','still','bone'],
  still:['under','court','ink'],court:['free','still','ruin'],ruin:['pass','court','glass'],
  orchard:['vine','glass'],glass:['ruin','orchard'],ink:['still','spire'],spire:['free','ink'],
  bone:['under','jade'],jade:['bone','rim','sun'],rim:['coast','jade']
}
const districts={h:'Head',s:'Spears',p:'Press',b:'Beds',r:'Ribs'}
const free={hours:0}
const here=(t,k)=>t.trail[t.body.indexOf(k)]
const standing=(c,id)=>c.done('bare:'+id)&&!c.state.flags.bare?.away
const pair=(t,k,at,j,there)=>here(t,k)===at&&here(t,j)===there
const awake=(f)=>f.won.seal&&f.won.band
const station=(c,id)=>c.place(id).name
const getRoads=(f,at)=>f.compacts.quay&&['bone','quay'].includes(at)?[...roads[at],at==='bone'?'quay':'bone']:roads[at]
function birth(f){
  const body=f.compacts.bone?'hspbr':'hspb'
  return {trail:Array(body.length).fill('vine'),body,tax:'court',guard:3,steam:2,steps:0,stall:0,contact:''}
}
function toward(f,start,to){
  if(start===to)return start
  const line=[start],first={[start]:start}
  for(const a of line)for(const b of getRoads(f,a))if(!first[b]){
    first[b]=a===start?b:first[a];if(b===to)return first[b];line.push(b)
  }
  return start
}
export function march(f,to){
  const t=f.town,n={...t,steps:t.steps+1,trail:[to,...t.trail.slice(0,-1)],contact:''}
  const notes=[]
  if(t.trail.includes(to)){
    n.steam--
    notes.push('Double back for one steam')
  }
  if(t.stall)n.stall--
  else {
    const bait=t.bait&&roads[f.anchor]?f.anchor:''
    n.tax=toward(f,t.tax,bait||to)
    if(bait){notes.push('Bailiff follows Silt’s scent');n.bait--}
    const caught=n.trail.indexOf(n.tax)
    if(caught!==-1){
      n.contact=n.body[caught]
      if(n.contact==='s'||n.contact==='r'){
        notes.push('Bailiff repelled by '+districts[n.contact])
        n.steam=Math.min(4,n.steam+1)
      }else{
        n.guard--
        notes.push('Bailiff seizes a rank from '+districts[n.contact])
      }
      n.stall=1
    }
  }
  if(here(n,'p')!==here(t,'p')&&['vine','orchard','coast','mine','jade'].includes(here(n,'p'))){
    n.steam=Math.min(4,n.steam+1);notes.push('Press takes fuel')
  }
  if(f.compacts.still&&here(n,'b')==='still')n.guard=Math.min(5,n.guard+1)
  if(f.compacts.pass&&here(n,'b')==='pass')n.guard=Math.min(5,n.guard+1)
  if(f.ends.per==='shares'&&here(n,'b')==='free')n.guard=Math.min(5,n.guard+1)
  if(!n.guard)notes.push('Rout to the Red Cantons. Keep all agreements')
  return {n,notes}
}
function jobs(c,t=c.f.town){
  return {
    pass:{
      place:'The night yards',hint:'Beds on High Drovers’ Road'+(standing(c,'rotation')?' (the rota has the mine covered).':' and Press at Copper Delve.'),
      ok:here(t,'b')==='pass'&&(standing(c,'rotation')||here(t,'p')==='mine'),
      label:'Take the night shift off the street',gain:'Beds on High Drovers’ Road replace one lost rank each step. Opens the workers’ barracks to day labourers.',
      story:'You take the roof off the tavern and set it on the longest queue in the county. First thing in the morning, when the doors open, everybody is still there. The man hiring has to come out among the beds.'
    },
    quay:{
      place:'The walking pier',hint:'Press at Orr Ferry and Spears at Shingle Bay.',
      ok:pair(t,'p','quay','s','coast'),label:'Strike the ferry chains',
      gain:'New march route directly between Orr Ferry and the Rib Roads.',
      story:'A hundred people crushed in the wine stand up under the river, each with a stone on their head. The tops of the stones are warm and dry. On the other bank there is a road made of something remarkably similar.'
    },
    bone:{
      place:'A fifth ward',hint:'Beds at the Rib Roads and Press at the Lantern Sea.',
      ok:pair(t,'b','bone','p','under'),label:'Give the town a new spine',gain:'Add a fifth district. Ribs repel the bailiff like Spears.',
      story:'From the earth comes the sound of an animal climbing into bed with a child. A new district of round houses lifts behind you on the road. Every street runs in a curve. You hear a thrum of happiness so deep your shoes come loose.'
    },
    still:{
      place:'The drinking houses',hint:'Head at Stillwater and Beds at the Last Court.',
      ok:pair(t,'h','still','b','court'),label:'Invite the drinkers to speak',gain:'Beds at Stillwater replace one lost rank each step. The sick can march too.',
      story:'They all say the wine tasted of a little thing quite private to themselves. A kind of pear. Linen taken in before the rain. One woman gets a laugh by admitting that hers tasted only of wine. Afterwards they bring out the first ten stretchers.'
    },
    sun:{
      place:'The red canopy',hint:'Head at Ibis Gate and Spears on the Sorrel Sea.',
      ok:pair(t,'h','sun','s','steppe'),label:'Lead the riders in under the birds',gain:'Signal a false dawn for free when the Head reaches Ibis Gate. The bailiff rests two steps.',
      story:'It takes the riders half the night to get here under the red beating shadow of their wings. In a dark corner of the gate they let you touch the pale pink eggs in their saddlebags.'
    }
  }
}
const completed=f=>Object.keys(f.compacts).length
const status=(c,t)=>[...t.body].map((k,i)=>districts[k]+' · '+station(c,t.trail[i])).join('\n')
const terms=f=>Object.keys(f.compacts).length>=3
const where=c=>c.f.town.trail.includes(c.at)
const possible=c=>c.at==='necroPress'||(c.f.stops&&where(c))
export function townScene(c){
  const f=c.f,t=f.town
  if(!t)return
  const list=jobs(c),ready=Object.entries(list).filter(([k,j])=>j.ok&&!f.compacts[k]).map(([,j])=>j.place)
  return (f.country||'The walking vineyard')+' · '+t.guard+' ranks · '+t.steam+' steam · '+completed(f)+'/5 agreements\n'+
    status(c,t)+'\nBailiff · '+station(c,t.tax)+(t.stall?' (rests '+t.stall+' steps)':t.bait&&roads[f.anchor]?' (following Silt toward '+station(c,f.anchor)+')':' (pursuing the Head)')+
    (ready.length?'\n\nIn reach · '+ready.join(', '):'')+
    (f.goal?'\n\n'+list[f.goal].place+' · '+list[f.goal].hint:'')+
    (terms(f)&&!f.country?'\n\nReturn the Head to the Red Cantons to found your country.':'')
}
export function townNote(c){
  const f=c.f
  if(!f.won.seal)return
  if(!f.won.band)return 'Muster the field of shoulders to lift the town.'
  if(!f.town)return 'Raise the whole town in the Marrow Press yard.'
  if(f.goal)return 'Walking vineyard · '+jobs(c)[f.goal].hint
  if(!f.country)return 'Walking vineyard · '+completed(f)+'/3 agreements. Board in the press yard.'
}
export function boardTown(c,add){
  const f=c.f,t=f.town
  if(!awake(f))return
  if(!t){
    if(c.at==='necroPress')add('stand','Tell the entire town to stand',{hours:2,hint:'Raise a marching country on nine hundred pairs of shoulders.'},()=>{
      f.town=birth(f);f.page='';c.move('necroTown')
      c.mark('stand','Gave the buried town its legs')
      c.log('At first only the laundry moves. A long line of white things like crows taking off in bad weather. Then one of the cottages gets up. A street shakes itself like a dog. Every glass in the tasting room breaks at the same instant.\n\nFour districts on a single spine. The bailiff is coming down the old roads to collect the arrears for the last thousand years. Get three towns to recognise you and come home.')
    })
    return
  }
  if(possible(c))add('board','Board '+(f.country||'the walking vineyard'),{...free,hint:'Issue marching orders or step off at any district.'},()=>{
    f.page='';c.move('necroTown');c.log('You climb the ladder at the back of a moving street.')
  })
}
function settle(c,k,j){
  const f=c.f,t=f.town
  f.compacts[k]=true;f.goal='';t.guard=Math.min(5,t.guard+1)
  if(k==='bone'){t.body+='r';t.trail.push(t.trail.at(-1))}
  c.xp('heart',2);c.mark('town'+k,j.place);c.log(j.story+'\n\n'+j.gain)
  if(completed(f)===5){
    c.give('necroSpine');c.mark('spine','Five towns stand in one body')
    c.log('For the rest of the march every new street carries a small model of the entire country on its back. Merrin helps you put the first one on.')
  }
}
function reset(c){
  const f=c.f;f.town=birth(f);f.dawn=false
  c.log('A sound like breaking crockery up and down the roads. In the yard Merrin pushes the last house back into place. Your agreements still stand.')
}
function table(c,add){
  const f=c.f,t=f.town,list=jobs(c)
  for(const [k,j] of Object.entries(list))if(!f.compacts[k])add('goal'+k,'Follow · '+j.place,{...free,hint:j.hint+' '+j.gain},()=>{
    f.goal=k;f.page='';c.log(j.hint)
  })
  else add('read'+k,'Read · '+j.place,{...free,hint:j.gain},()=>c.log(j.story))
  add('routes','How to march',free,()=>{
    c.log('Every step moves the Head to an adjacent town. Each district follows the one in front. Entering an occupied town costs one steam. Rotate the districts behind the Head for steam. A reversal turns the road itself around. District order stays fixed.\n\nThe bailiff takes one step toward the Head. If he meets the town, he takes one rank and rests one step. Spears and Ribs repel him and give one steam. If several wards share a place he meets the foremost. Lose the last rank and you regroup in the Red Cantons.\n\nMoving the Press onto the Red Cantons, Yearwood, Shingle Bay, Copper Delve or Jade Estuary gains one steam. Hold up to four steam and five ranks. Pick an agreement to follow in the journal.')
  })
  add('stop','Change road boarding',{...free,hint:(f.stops?'Hide':'Show')+' the boarding action at each district on public roads. Always board in the press yard.'},()=>{
    f.stops=!f.stops;c.log(f.stops?'A rope ladder hangs from every district.':'The rope ladders go up. Board at the Marrow Press yard.')
  })
  add('regroup','Regroup in the Red Cantons',{hours:3,hint:'Start over there with three ranks and two steam. Keep all agreements.'},()=>{reset(c);f.page=''})
  add('closeTable','Leave the map',free,()=>{f.page='';c.log('Somebody puts a thumb over your position on the road.')})
}
function disembark(c,add){
  const f=c.f,t=f.town
  const leave=at=>{f.page='';c.move(at);c.log('A door in a moving wall. One long step to solid ground.')}
  for(const at of new Set(t.trail))add('land'+at,'Step off at '+station(c,at),free,()=>leave(at))
  add('landyard','Take the stair to the press yard',free,()=>leave('necroPress'))
  add('stay','Stay on board',free,()=>{f.page='';c.log('The town is still.')})
}
export function townActions(c,add){
  const f=c.f,t=f.town
  if(f.page==='table')return table(c,add)
  if(f.page==='land')return disembark(c,add)
  for(const [k,j] of Object.entries(jobs(c)))if(j.ok&&!f.compacts[k])add('treat'+k,j.label,{hint:j.gain+' Replace one rank.'},()=>settle(c,k,j))
  if(!f.country&&terms(f)&&here(t,'h')==='vine')add('name','Found a country of the dead',{hours:2,hint:'Keep marching. Claim a living road for your citizens. Gain a wearable crown.',input:{label:'Name of the country',initial:'Upper Press',limit:32}},answer=>{
    f.country=answer||'Upper Press';c.give('necroCrown');c.mark('country','Founded '+f.country)
    c.log('The country is called '+f.country+'. Merrin says it into the dust and presses it down very lightly with her toe. For a moment there is a dreadful silence. Then all the little brass knockers on all the doors in the Red Cantons lift and fall together.\n\nYou have a crown of houses. The living road can now bring you back from any district.')
    f.stops=true
  })
  for(const to of getRoads(f,t.trail[0])){
    const {n,notes}=march(f,to)
    const meets=Object.entries(jobs(c,n)).filter(([k,j])=>j.ok&&!f.compacts[k]).map(([,j])=>j.place)
    add('walk'+to,'March to '+station(c,to),{group:'March',disabled:t.trail.includes(to)&&!t.steam?'Need one steam to double back.':'',hint:[...notes,...(n.guard?meets:[]),'Bailiff at '+station(c,n.tax)].join(' · ')},()=>{
      f.town=n;f.dawn=false
      c.log('The Head enters '+station(c,to)+'. '+(notes.join('. ')||'In the lanes behind you children pick up small articles of furniture.'))
      if(!n.guard)reset(c)
    })
  }
  const body='h'+t.body.slice(2)+t.body[1]
  add('rotate','Rotate the districts',{...free,disabled:!t.steam?'Need one steam.':'',hint:'Spend one steam. '+[...body].map(k=>districts[k]).join(' → ')},()=>{
    t.body=body;t.steam--;c.log('Under the houses a great many people change places very quietly.')
  })
  if(t.trail[0]!==t.trail.at(-1))add('reverse','Reverse the road',{...free,disabled:!t.steam?'Need one steam.':'',hint:'One steam. Turn the trail round. The Head reaches '+station(c,t.trail.at(-1))+'.'},()=>{
    t.trail.reverse();t.steam--;c.log('You turn the whole world round under the sleeping town.')
  })
  if(t.guard<5)add('reinforce','Raise another rank',{cost:{necroGold:f.ends.per==='march'||f.won.roots?1:2},hint:'Replace one lost rank, up to five.'},()=>{
    t.guard++;c.log('A long covered wagon unloads more shoulders at the end of the street.')
  })
  if(t.steam<4)add('steam','Stoke the Press',{cost:{wood:1},hint:'Gain two steam, up to four.'},()=>{
    t.steam=Math.min(4,t.steam+2);c.log('A gout of purple smoke. For half a mile the washing comes in.')
  })
  if(f.rider==='dog'&&roads[f.anchor]&&!t.bait)add('bait','Lay a false scent',{...free,cost:{necroGold:1},hint:'For three pursuits the bailiff makes for '+station(c,f.anchor)+' instead of the Head.'},()=>{
    t.bait=3;c.log('Silt trots down the line with the bailiff’s hat. The hunt will follow him for a change.')
  })
  if(f.rider==='doc'&&f.mend>c.hour&&t.guard<5)add('infirmary','Let Dulcet mend the ranks',{...free,hint:'Spend your remaining mending to replace three ranks.'},()=>{
    f.mend=0;t.guard=Math.min(5,t.guard+3);c.log('All through the street you hear the same reassuring voice. “Have a little look at this for me.”')
  })
  if(f.rider==='lord'&&f.lessons.some(([,until])=>until>c.hour)&&t.steam<4)add('toast','Burn a memory',{...free,hint:'Give up your borrowed trades to refill all steam.'},()=>{
    f.lessons=[];t.steam=4;c.log('Up through the chimneys goes the pleasant smell of a trade you no longer know how to practise.')
  })
  if(f.compacts.sun&&t.trail[0]==='sun'&&!f.dawn)add('dawn','Raise a false dawn',free,()=>{
    f.dawn=true;t.stall=2;c.log('Ten thousand wings come together. The bailiff folds his clothes for the night.')
  })
  add('table','Agreements and marching rules',{...free,hint:'Track a goal, regroup or turn road boarding on or off.'},()=>{f.page='table';c.log('The map hangs vertically, so the people lying in bed can read it.')})
  add('land','Step off the town',{...free,hint:'Land at any district or take the stair back to the press yard.'},()=>{f.page='land';c.log('A row of open doors.')})
}
