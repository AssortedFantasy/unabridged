import {market,place,portName,start,t,wanted} from './sea.mjs'

// Three pigeon loft galleries on the same circular gallery. The player
// and inspector choose destinations simultaneously. The inspector walks
// clockwise except when a hand bell draws him to the current position.
const halls=['Roost','Copy room','Cabinet','Roof walk','Stairs','Guardroom']
const effects=[
  ['Feed the pigeons','Take a messenger.','A bronze bird with little screws for ears hops on your wrist. You wind the key between its wings.'],
  ['Copy the muster','Take proof of the thefts.','It is a list of absences. Three cities, including their hinterlands and livestock, marked absent without leave. You copy the signatures at the bottom.'],
  ['Take the firing tables','Weaken this port’s battery by 4.','You shift the marker on the brass dial by the width of a hair. At this range that’s a street. The gunners won’t notice until they try to shoot at a ship.'],
  ['Meet the contact','Bring a messenger and a muster copy, or spend a stolen mailbag.','“Good. Now give me your hand.” In the light from the signal fire your contact heats a wax ring until it slips over your thumb. “From now on you’re married to the service. Don’t kiss me, I’ve had onions.”'],
  ['Change your coat','Restore two points of cover.','The clean coat has three sleeves. You tuck the spare one into your belt. An officer mistakes you for his aunt.'],
  ['Take a gate pass','Open the port to a bloodless takeover. Needs your contact.','Your new friend distracts the watch for the length of time it takes a piece of red wax to cool. You slip the pass into your shoe.']
]
const agents=['Old Mave','Ludo Pike','Nurse Two','The Rear Admiral’s husband']
const trail=(f,n)=>f.raid.bell!=null?f.raid.bell:(f.raid.guard+n)%6
const risky=(f,x)=>x===trail(f,1)
function alarm(c,x){
  const f=c.f,r=f.raid
  const hit=risky(f,x)
  r.guard=trail(f,1);r.bell=null;r.x=x
  if(hit){
    r.cover--
    if(!r.cover){
      wanted(f,1)
      c.log('The inspector’s smile disappears. He asks to see the rest of your uniform. You go over the rail and out by way of the fish market. The work you did stands, but the Crown is a little more interested in you now.')
      c.move('tideHarbour'); f.raid=null
      return
    }
    c.log('The inspector peers through his spectacles. “Could have sworn …” You are out of sight before he can finish. Lose one cover.')
  }
}
function visible(f){
  const r=f.raid,i=f.port,s=f.spy[i]
  return 'Signal loft of '+portName(i)+' · '+halls[r.x]+' · '+r.cover+' cover · '+(r.bird?'bird':'no bird')+' · '+(r.list?'copy':'no copy')+' · '+f.papers+' mailbags.\n\nInspector · '+halls[r.guard]+' → '+halls[trail(f,1)]+'. Moves after every local action. Meet him at his destination and spend 1 cover. You can always leave by the window.\n\n'+halls.map((h,n)=>(n===r.x?'• ':'')+h+(n===2&&s.damage?' ✓':n===3&&s.ally?' ✓':n===5&&f.gates[i]?' ✓':'')).join(' → ')+' → Roost.'
}
function work(c,add){
  const f=c.f,r=f.raid,i=f.port,s=f.spy[i],x=r.x,pick=effects[x]
  const disabled=[
    r.bird?'Already have a bird':'',r.list?'Already copied':'',s.damage?'Tables altered':'',
    s.ally?'Already recruited':f.papers||r.bird&&r.list?'':'Need a bird and a copy or one mailbag',
    r.cover>=4?'At full cover':'',
    f.gates[i]?'Already open':f.gov[i]?'Port already held':s.ally?'':'Meet your contact on the roof'
  ][x]
  add('act'+x,pick[0],{group:halls[x],hint:pick[1]+(risky(f,x)?' Risk 1 cover.':''),disabled},()=>{
    c.log(pick[2])
    if(x===0)r.bird=true
    if(x===1){r.list=true; f.seenRoll=true}
    if(x===2)s.damage=4
    if(x===3){
      if(!(r.bird&&r.list))f.papers--
      s.ally=true;c.xp('guile',2)
      c.log(agents[i]+' will back you in a harbour election. The signal book now lies open to you.')
      if(f.spy.every(a=>a.ally))c.mark('loft','Turned every wing of the Admiralty post')
    }
    if(x===4)r.cover=Math.min(4,r.cover+2)
    if(x===5)f.gates[i]=true
    alarm(c,x)
  })
  for(const amount of [1,5,0,3]){
    const dest=(x+amount)%6
    if(amount===3&&!r.bird)continue
    const id='pass'+amount
    add(id,(amount===3?'Follow the pigeon to ':amount===0?'Stand still in ':'Go to ')+halls[dest],{group:'Gallery',hint:(risky(f,dest)?'Inspector arriving. Lose 1 cover. ':'')+effects[dest][0]+'.'},()=>{
      c.log(amount===0?'You study a water stain in the shape of your father.':amount===3?'You hitch a thumb through the bird’s stirrup and go sailing across the well.':'Two servants pass you on the way to the '+halls[dest].toLowerCase()+'.')
      alarm(c,dest)
    })
  }
  if(r.bell==null)add('ring','Ring the hand bell',{hours:0,group:'Gallery',hint:'Draw the inspector here on the next action.'},()=>{
    r.bell=r.x; c.log('An answering cough. Footsteps quicken in the gallery.')
  })
  market(c,add,'window','Slip out of the window',()=>{
    f.raid=null;c.move('tideHarbour')
    c.log('You leave any birds and working copies behind. The rain barrel breaks your fall.')
  },{group:'Exit'})
}
const notes=[
  ['The missing officers','Lieutenants Caspar Spring, Edy Dove and Blue Kitt have failed to report at muster for one hundred and thirty-nine successive years. Keep their suppers hot.'],
  ['Standing orders for lightkeepers','Never show a red and a white lamp together in the outer roads. During the last experiment a lighthouse came alongside under her own power and attempted to disembark a party of children.'],
  ['Tide table for the fourteenth of May','The whole of the fourteenth is omitted by special order of the admiral. Persons born on that day may apply to have been born on the fifteenth. Persons killed on that day are to carry on as usual.'],
  ['A note in the old admiral’s hand','The cities made us a most generous offer. Their entire fleet, their shipyards and eight thousand trained hands, if their infants might be allowed to grow older. I declined. What I have I have.']
]
function loft(c,add){
  const f=c.f,i=f.port,s=f.spy[i]
  if(c.at==='tideHarbour'){
    add('loft','Climb the signal loft',{hint:'Move between rooms to meet an agent, change firing tables and steal a gate pass. You keep completed work on discovery.'},()=>{
      f.raid={x:0,guard:(i+2)%6,bell:null,bird:false,list:false,cover:2+(c.rank('guile')>=3?1:0)+(f.local[i]?1:0)}
      c.move('tideLoft')
      c.log('Petty walks up to the sentry and asks for his hand in marriage. Halfway up the wall you hear him ask where they would live.')
    })
    if(s.ally)add('note','Open the signal book',{hours:0,hint:'Your contact is '+agents[i]+'.'},()=>{
      if(!s.read){c.xp('lore',2);s.read=true}
      c.log(notes[i].join('\n\n')+'\n\nBetween two pasted leaves you find a thin sliver of red sea. It swims across the page like a loose eyelash. Back on the quarterdeck, look for the fourteenth of May.')
    })
  }
  if(c.at==='tideLoft')work(c,add)
}
export const recruit=t('loft ring pass1 pass5 pass0 act0 pass1 act1 pass1 act2 pass1 act3 window note loft pass5 act5 window accept')
const squadron=[start,t('map port0'),recruit,t('chart port1'),recruit,t('chart office0 soldiers soldiers officeOut deck cruise merchant chain in in chain board auction merchant chain in in chain board auction back map')]
export default {
  places:{tideLoft:place('The post and signal loft','The pigeon loft is a hollow tower. You can look straight across the open well to the opposite room. The inspector wears shoes that squeak in different keys.')},
  init:()=>({local:['','','',''],raid:null}),
  scene(c){if(c.at==='tideLoft')return visible(c.f)},
  actions:loft,
  tests:[
    {name:'the soft harbour',steps:[squadron,t('patrol patrol')],check:c=>c.f.gov[0]?.garrison===2&&!c.f.gov[1]},
    {name:'the last relief boat',steps:[squadron,t('relief0 relief0')],check:c=>!c.f.gov[0].garrison&&c.f.gov[1].garrison===1&&c.f.threat==null&&c.f.heat===1},
    {name:'repel the Crown',steps:[start,t('map port0'),recruit,t('chart deck cruise merchant chain in in chain board auction merchant chain in in chain board auction back map defend in gun load gun load gun salvage')],check:c=>c.f.threat==null&&c.f.gov[0]&&c.f.heat===1},
    {name:'one town without a shot',steps:[start,t('map port0'),recruit],check:c=>c.f.spy[0].ally&&c.f.gov[0]},
    {name:'the other way round',steps:[start,t('cruise dispatch chain in in board parole back map port3 loft pass5 ring pass5 pass5 act3 window note ballot')],check:c=>c.f.gov[3]&&!c.f.papers},
    {name:'the inspector',steps:[start,t('map port1 loft ring pass0 ring pass0')],check:c=>c.at==='tideHarbour'&&c.f.heat===1}
  ]
}
