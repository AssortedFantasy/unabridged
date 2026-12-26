// The avalanche only runs on the player's signal. Upstream first; each row
// is [name, drift absorbed, safe load, outlets, family, return, loss].
const village=[
  ['Upper pit',2,7,[2,3],'Jan and the casting gang',
    'Jan hands you a little blue bullet. “For luck.” It’s the first harmless thing to come out of that foundry in forty years.',
    'Jan sets up a forge in the snow. Every morning the little patch of dry stone under it gets a bit wider.'],
  ['Belfry',1,7,[3,4],'Ed and the ringers',
    'Ed walks backwards all the way up the stairs, pulling the rope after him. He’s agreed to ring on birthdays. One stroke per year.',
    'Ed taps the broken bell with a spoon. It gives out a thin note. “She’s still in there,” he says.'],
  ['Apple bank',2,3,[5],'The tenant families',
    'Two old women lay their cheeks to the bark of the winter apples. The snow has wrapped the young trees up like babies.',
    'The apples lie like red beads in the gully. You can follow the tracks of a fox from one to another.'],
  ['The Jackdaw',1,4,[5,6],'Both Kits and a roomful of lodgers',
    'The two Kits buy the place. A free drink for the first customer. By the time they have drawn up the articles of partnership the first customer has had twelve.',
    'The two Kits are cooking for everybody on a slab of fallen stone. For once they can agree on who does the washing up.'],
  ['East mill',2,2,[6],'The miller and his three sons',
    'The wheel’s going round before the snow’s stopped moving. Three boys in coats too short for them throw flour straight upwards just to watch it fall.',
    'The wheel takes the roof off two empty barns before settling in a turnip field. The miller goes out for a look and decides to move his house there.'],
  ['Salt school',1,2,[7],'Tam and the apprentices',
    'Tam sits down at her old desk again. She has to sit sideways now. She writes her first letter home. It takes up both sides of a slate.',
    'They hold school on the ice. Each pupil has as big a slate as anyone could wish for and at the first thaw all the wrong answers will disappear.'],
  ['Carters’ bridge',2,3,[7],'Fera and the wagoners',
    'Fera has stacked every copy of the land register on the bridge. The wagoners start taking it down to the houses, one leaf to each door.',
    'The records go downriver in a long wad of pulp. “It could have been worse,” says Fera. “I’ve got the names on my sleeve.”'],
  ['The pay office',1,5,[],'The salt clerks',
    'The clerks come out blinking into the white light. They still have every penny of the strike fund and haven’t yet decided who will be allowed to count it.',
    'Even now, pennies come rolling out of the snow. The clerks run around after them with little nets.']
]
const modes={bare:'No crew',prop:'Shore up',empty:'Evacuate',cut:'Drop the roof',wing:'Flying lift'}
const sz=p=>p.work.filter(v=>v!=='bare'&&v!=='wing').length
const hands=(c,p)=>3+(p.charter==='stand'?1:0)+Number(c.done('descent:clear'))+Number(c.done('deep:accord'))
function forecast(p){
  const incoming=p.gun?[7,9,3,0,0,0,0,0]:[10,9,0,0,0,0,0,0]
  return village.map(([name,take,safe,out],i)=>{
    const mode=p.work[i],n=incoming[i],strong=mode==='prop'
    const lost=n>safe+3*strong||mode==='cut'
    const trapped=lost&&!['cut','empty','wing'].includes(mode)
    const left=Math.max(0,n-take-2*strong-(lost?(mode==='cut'?5:2):0))
    const how=p.runs[i]
    const send=out.length===2?(how===1?[left,0]:how===2?[0,left]:[Math.ceil(left/2),Math.floor(left/2)]):[left]
    out.forEach((j,k)=>{incoming[j]+=send[k]})
    const target=out.map((j,k)=>send[k]+' to '+village[j][0]).join(', ')
    return {lost,trapped,name,target,n,limit:safe+3*strong,take:take+2*strong,mode}
  })
}
function results(p){
  const list=forecast(p),count=list.filter(z=>z.lost).length,buried=list.filter(z=>z.trapped).length
  return {list,count,buried}
}
const report={
  stand:'Albie has brought the hearing to Old Gant. Every person who stood up for him in court has come along, in their good clothes, with a snow shovel. One more crew.',
  state:'The assessor arrives to protect his interests. You can take his gun to the upper pit and knock three loads off the cornice. The loose stone will do for the west orchard.',
  safe:'Bess has kept the boy’s name out of the papers. Ed offers to empty one whole street on the quiet. Without waiting for an order, without asking why.'
}
const status=z=>z.trapped?'trapped':z.lost?'roof down · empty':'stands'
export function modelScene(c){
  const p=c.f.snow,{list,count,buried}=results(p)
  if(p.done){
    if(p.focus>=0){
      const i=p.focus
      return list[i].name+' · '+(p.restored.includes(i)?'Rebuilt':list[i].lost?'Roof down':'Standing')+'\n\n'+village[i][list[i].lost?6:5]+(list[i].trapped&&!p.dug.includes(i)?'\n\nSomeone is calling from a pocket of air under the floor.':'')
    }
    return ['Old Gant · '+(8-count+p.restored.length)+'/8 roofs up · '+(buried-p.dug.length)+' crews still under snow.',
      p.epilogue||'Walk the town. Dig out anyone trapped. You can rebuild any fallen roof. Rescue waits for your return.'].join('\n\n')
  }
  if(p.focus>=0){
    const i=p.focus,z=list[i]
    return [z.name+' · '+village[i][4],z.n+' snow · holds '+z.limit+' · absorbs '+z.take+' · '+status(z),
      z.target||'Any remaining snow runs into the empty valley.',modes[z.mode]+' · '+(hands(c,p)-sz(p))+' crews free.',
      'Shoring adds 3 strength and absorbs 2 extra snow. A falling roof catches 2 extra. Drop one deliberately for 5 extra with its people safe. Upstream changes affect every street below.'].join('\n\n')
  }
  return [
    'It is four at last. The whole cornice above the village is beginning to move. Bess draws a fork in the snow. “Work it out here first.”',
    report[p.charter],
    list.map((z,i)=>(i+1)+' '+z.name+' · '+z.n+'/'+z.limit+' · '+status(z)+(z.mode==='bare'?'':' · '+modes[z.mode])+(z.target?' → '+z.target:'')).join('\n'),
    (hands(c,p)-sz(p))+' crews free · '+count+' roofs down · '+buried+' crews trapped.',
    'Incoming snow / roof strength. Dividing channels is free. Commit only when ready. You can dig people out and rebuild afterwards.'
  ].join('\n\n')
}
function finishTown(c,p){
  const {count,buried}=results(p)
  if(buried>p.dug.length||p.epilogue)return
  c.mark('town','Accounted for every family in Old Gant')
  if(!count){
    c.mark('roofs','Saved all eight roofs at Old Gant')
    c.give('gem',2)
  }
  p.epilogue=p.charter==='state'?'When the inspector comes to ask whose land this is, all eight streets give the same answer. “It belongs to the weather.” He recognises his own words.':p.charter==='safe'?'Someone has written THANK YOU beneath the stove, where only a little boy delivering coal could possibly see it.':'Albie is asked to tell the story one more time. He’s as sick of it as any boy ever was. Tam tells the story of his first bath instead.'
  c.log(p.epilogue)
}
function valley(c,add,p){
  const i=p.focus,{list}=results(p)
  const go=(key,label,hint,fn,opts={})=>add('snow'+key,label,{hours:0,hint,...opts},fn)
  if(i===-1){
    list.forEach((z,j)=>{
      const hint=p.done?(z.trapped&&!p.dug.includes(j)?'Dig here':p.restored.includes(j)?'Rebuilt':z.lost?'Rebuild here':'Standing'):z.n+'/'+z.limit+' · '+status(z)
      go(j,z.name,hint,()=>{p.focus=j;c.log(village[j][4]+'.')},{group:'Old Gant'})
    })
    if(!p.done){
      if(p.charter==='state')go('gun',p.gun?'Withdraw the gun':'Shoot down the cornice','Move 3 snow from the pit to Apple bank.',()=>{p.gun=!p.gun;c.log('Bess moves three counters.')})
      go('commit','Send the crews','Permanent. Run the slide as shown. Dig out any trapped crews afterwards.',()=>{
        p.done=true
        c.mark('snow','Met the four o’clock avalanche')
        c.log('A little crunch. Then, for as long as it takes you to push your hands up over your ears, it’s daylight and all the doors of the world are slamming at once. Then dark.')
        finishTown(c,p)
      },{hours:1})
    }
  }else{
    const z=list[i]
    if(!p.done){
      for(const [key,label] of Object.entries(modes)){
        if(key===z.mode||key==='wing'&&(!c.done('descent:ambulance')&&p.charter!=='safe'||p.work.includes('wing')))continue
        const need=!['bare','wing'].includes(key)
        const proposal={...p,work:p.work.map((v,k)=>k===i?key:v)}
        const {count,buried}=results(proposal)
        go(key,key==='wing'&&p.charter==='safe'?'Evacuate with Ed':label,(need?'1 crew':'No crew')+' · Village total '+count+' roofs down, '+buried+' trapped.',()=>{
          p.work[i]=key;c.log('Bess sets a tin soldier on its side.')
        },{disabled:sz(proposal)>hands(c,p)?'Release a crew elsewhere':''})
      }
      const out=village[i][3]
      if(out.length>1)for(const k of [0,1,2])if(p.runs[i]!==k){
        const proposal={...p,runs:p.runs.map((v,j)=>j===i?k:v)}
        const {count,buried}=results(proposal)
        go('gate'+k,k?'Send all to '+village[out[k-1]][0]:'Divide the flow','Free · '+count+' roofs down, '+buried+' trapped in town.',()=>{
          p.runs[i]=k;c.log('A fork in the snow changes course.')
        })
      }
    }else if(z.trapped&&!p.dug.includes(i)){
      go('dig','Dig for the voices','Clear this house. A strong digging tool saves time.',()=>{
        p.dug.push(i)
        c.xp('heart',1)
        c.log('The shovel goes through into air. An arm comes up to the elbow, waving. You catch it and pull.')
        finishTown(c,p)
      },{hours:c.trait('dig')>=2?1:4})
    }else if(z.lost&&!p.restored.includes(i)){
      go('roof','Raise the roof','The residents come straight back and open up.',()=>{
        p.restored.push(i)
        c.xp('craft',2);c.log(village[i][5])
        if(p.restored.length===list.filter(r=>r.lost).length)c.mark('rebuilt','Put Old Gant back under cover')
      },{cost:{wood:c.rank('craft')>=3?1:2},hours:3})
    }else if(!p.visited.includes(i)){
      const gift=['ore','iron','herb','bread','cloth','ink','rope','coin'][i]
      go('visit','Sit down with the family','Share their fire and take '+c.item(gift).name+' home.',()=>{
        p.visited.push(i);c.give(gift,i===7?8:2);c.heal(3)
        c.log(village[i][5])
      },{hours:1})
    }
    go('back','Return to the village plan','',()=>{p.focus=-1;c.log('You walk back up the hill.')})
  }
  go('leave','Walk to the kite winch','Keep your plan and all work here.',()=>{c.move('descentCrane');c.log('The ice gives under your boots.')},{group:'Travel',hours:1})
}
export function valleyActions(c,add){
  const f=c.f
  if(c.at==='descentGant')return valley(c,add,f.snow)
  if(f.tab||!f.deal&&!f.snow?.done)return
  add('gant','Go down to Old Gant',{group:'Winch',hint:f.snow?.done?'See who needs help after the slide.':'Plan for the avalanche before it hits.'},()=>{
    if(!f.snow)f.snow={charter:f.deal,work:Array(8).fill('bare'),runs:Array(8).fill(0),focus:-1,gun:false,done:false,dug:[],restored:[],visited:[],epilogue:''}
    if(!f.snow.done&&f.deal&&f.deal!==f.snow.charter){
      f.snow.charter=f.deal;f.snow.gun=false
    }
    c.move('descentGant');c.log('There’s an open patch in the cloud. You can see the shadow of your own hand on the village.')
  })
}

