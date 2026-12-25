// A local rescue, resolved on boat moves. All civilians live even if
// property is lost. Leaving the game between strokes does not move water.
import {act,bond,person,note,can,oneOf,join} from './common.mjs'
const boat=act('At the Cut')
const cargo=[
  ['the midwife','A figure in a black shawl on the landing. She won’t leave without the bag.',2,6,'The midwife has kept the bag under her chin all the way home. Inside are the names and weights of four generations born at the Cut.'],
  ['the Pike chest','Wedding linen, money and the little christening gown. The iron handles are under water.',2,8,'May puts the little gown up to the light. A line of silt across the hem. The lace is still white.'],
  ['the hens','Three hens and a cat on the roof of a henhouse. The house is turning on its nail.',1,5,'All the way across the cat keeps its front paws on the back of a hen. As soon as they land it goes back to chasing her.'],
  ['the tools','The ditchers’ best shovels and a very good iron rake in a bucket.',1,9,'The men pick up the tools as you land and go straight off to clear the mouth of the drain.'],
  ['the old boatman','An old man stands on a chair on the table. His trousers are soaked to the knee.',1,7,'He tries to tip you as he goes over the side. His fingers close on water in an empty pocket.']
]
const piers=['Bakehouse','Wren House','The Cut','Henhouse','Ditch','Old boat']
const made=(r,i)=>r.saved.includes(i)
const limit=(r,i)=>cargo[i][3]+r.grace
const due=(r,i)=>!made(r,i)&&!r.load.includes(i)&&r.beat<limit(r,i)
export function riverScene(c,r){
  if(!r.run)return ''
  const where=piers[r.place],room=r.capacity-r.load.reduce((n,i)=>n+cargo[i][2],0)
  return '\n\nStroke '+r.beat+' of '+r.end+' · '+where+' · '+room+' spaces left. A crossing costs one stroke. Pick up freely before each deadline. Return to the bakehouse to land everyone. A rope buys one free crossing.\n\n'+
    cargo.map(([title,,n],i)=>piers[i+1]+' · '+title+' · '+(made(r,i)?'safe':r.load.includes(i)?'aboard':due(r,i)?n+' spaces, before '+limit(r,i):'cut off')).join('\n')
}
function land(c,r){
  for(const i of r.load){r.saved.push(i);c.log(cargo[i][4])}
  r.load=[];r.place=0
}
function finish(c,r){
  const f=c.f
  const safe=r.saved.length
  r.run=false;r.done='rescue'
  if(made(r,0)){f.permit.push('clinic');if(person(f,7))bond(f.people[7],2)}
  if(made(r,1)){
    for(const k of [13,14])if(person(f,k)){bond(f.people[k],3);f.people[k].money+=5}
    if(person(f,13)&&person(f,14))join(f,13,14,3)
    if(person(f,13)?.due)f.people[13].bundle='cloth'
  }else f.damage[4]=4
  if(made(r,2))f.food=Math.min(80,f.food+9)
  if(made(r,3))f.made.drain=true
  if(made(r,4)){c.give('villageBoat');c.mark('boat','Brought the boatman home')}
  c.xp('wild',2);c.mark('water','Rowed through Malt End in flood')
  if(safe===5)c.mark('all','Brought off every load in the flood')
  r.hint='You brought '+safe+' of five loads back to the bakehouse. '+(safe===5?'At dawn the women stand on the bank passing the same two cups of hot tea along the line. You have never been so tired in your life.':'The rest of the living get off by the long way round, up on to the ridge and over the slates. By daybreak most of what you left behind has gone under.')+' '+(made(r,4)?'The old boatman leaves you his coracle.':'The old boat lies in pieces against the mill.')
  note(c,r.hint,true)
}
export function river(c,add,r){
  const f=c.f
  if(!r.step){
    boat(add,'rise','Hear the woman on the bank','Choose preparations before taking to the water.',()=>{
      r.step=1;r.hint='Grace comes up from the water without her shoes. She says they’re still down there, exactly where she took them off. The water is halfway up the wall behind her. Five loads wait. There is time to rig the boat. When the stroke count runs out you keep only what you landed. Nobody dies, but property can be lost.'
      c.log(r.hint)
    })
    return
  }
  if(!r.run){
    const n=2+Number(can(c,'wild','haul')>=4||c.done('inn:oar'))+Number(!!r.float)
    const grace=Number(!!f.made.drain)+Number(c.trait('sail')>=2||c.done('deep:river'))
    const end=8+Number(c.trait('rain')>=1||c.done('core:home'))
    if(!r.float){
      const wood=oneOf(c,'wood','wood')[0]||'wood'
      boat(add,'float','Lash on an outrigger','One more space. Wild + haul 4 or a boat from the Firkin adds another.',()=>{r.float=true;c.log('A long pole and a block of wood. The little craft comes up level.')},{cost:{[wood]:1}})
    }
    if(!r.line)boat(add,'line','Rig a towline','One crossing will cost no time.',()=>{r.line=true;c.log('The line runs through a ring under the bridge.')},{cost:{rope:1}})
    boat(add,'launch','Push off',n+' spaces and '+end+' strokes. Deadlines extended by '+grace+' from drains and river knowledge. A full rescue wins a mark.',()=>{
      Object.assign(r,{run:true,place:0,beat:0,load:[],saved:[],capacity:n,grace,end})
      r.hint='Bring the midwife for clinic approval, the chest for the Pikes, the hens for food, tools for drains or the boatman for his coracle. Only landed loads count.'
      c.log('The little boat goes sideways, right across the street, before you get the blade in.')
    },{hours:2})
    return
  }
  const go=(i,free=false)=>{
    if(!free)r.beat++
    if(!i)land(c,r)
    else{r.place=i;c.log(cargo[i-1][1])}
    if(r.beat>=r.end||r.saved.length===5)finish(c,r)
  }
  if(c.done('pair:swim')&&c.state.flags.pair?.away==='J'&&due(r,4)){
    boat(add,'joa','Send Joa for the boatman','Joa can reach him from the bank. Land him without using a stroke or a space.',()=>{
      r.saved.push(4)
      c.log('Joa pulls off their boots and wades in. At the last few yards their feet leave the ground. A moment later there’s a furious argument at the window over the proper value of a boat with one sound plank. It lasts the whole way back. On the bank the two of them shake hands on the price of the oars.')
      if(r.saved.length===5)finish(c,r)
    })
  }
  if(r.place){
    const i=r.place-1
    if(due(r,i)){
      const [title,,size]=cargo[i]
      const n=r.load.reduce((v,k)=>v+cargo[k][2],0)
      boat(add,'aboard','Lift aboard · '+title,'Free. Occupies '+size+' spaces.',()=>{
        r.load.push(i);c.log('The boat dips alarmingly and comes up with a slap.')
      },{disabled:n+size>r.capacity?'Land your load first':''})
    }
    boat(add,'land','Row to the bakehouse','Land every load on board. One stroke.',()=>go(0))
  }
  if(r.beat+1<r.end)for(let i=0;i<cargo.length;i++)if(i+1!==r.place&&due(r,i)&&r.beat+1<limit(r,i)){
    boat(add,'pier'+i,piers[i+1],'One stroke to reach '+cargo[i][0]+'.',()=>go(i+1),{group:'Row'})
  }
  if(r.line){
    if(r.place)boat(add,'towhome','Tow to the bakehouse','One free return.',()=>{r.line=false;go(0,true);c.log('A dozen hands pull you in.')},{group:'Towline'})
    for(let i=0;i<cargo.length;i++)if(i+1!==r.place&&due(r,i)){
      boat(add,'tow'+i,'Tow to '+piers[i+1],'Free crossing. Uses your line.',()=>{r.line=false;go(i+1,true)},{group:'Towline'})
    }
  }
  boat(add,'bank','End the rescue','Only landed loads count.',()=>finish(c,r),{group:'High ground'})
}
