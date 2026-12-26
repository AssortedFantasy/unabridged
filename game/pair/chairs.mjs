import {folk,roads,promises,peopleIn} from './saltwich.mjs'
import {innActions,innScene,visitAgency} from './promises.mjs'
import {diveActions,diveScene} from './wrack.mjs'

// chair is absent on older saves. Oaths follow the pastry seats forever. A dry
// crossing saves the guest's trunk, a late one leaves it for a dive. Never kills.
const witnesses={
  F:['Fat','Feed the next person in the first queue too, on their own terms.'],
  M:['Moth','Keep the tide from rising on this call.'],
  J:['Joa','Bring everyone at the head of a queue who accepts the oath.'],
  S:['Sella','Imitate the voice of the next caller. Bring the next road’s leader on their own terms.'],
  P:['Petal','Also bring the first caller’s partner, even from the back of a queue.']
}
const letters=Object.keys(promises)
const fresh=(c,trial)=>({
  trial,tide:0,calls:0,start:0,orders:{},trunks:[],seals:3+Number(!!c.f.duet)+Number(!!c.f.swear),
  boost:false,turn:-1,power:false,used:[],page:'line',desk:0,done:[],opened:[],met:[],
  tools:[],away:[],goodwill:0
})
const witness=f=>f.seats[f.chair.calls%5]
const queue=(q,lane)=>folk.filter(p=>p.lane===lane&&!q.orders[p.i])
const front=(q,lane)=>queue(q,lane)[0]
export const complete=q=>Object.keys(q.orders).length===16
const launchInfo=f=>f.divide?'Straddle the crack to call the opposite road as well as the next.':
  f.trip?'The wives can pull another passenger from the same queue by rope.':
  f.sale?'The porter can summon any waiting partner.':
  'The theatre can hold the tide for a call by making a scene of it.'
const settlement=f=>f.divide?'Bridge the gap':f.trip?'Throw a rope':f.sale?'Order the porter':'Play for time'
const address=p=>p.name+' ('+p.accept+')'
const cursor=q=>q.turn<0?q.start:q.turn
const cost=q=>Number(q.boost)+Number(q.turn>=0)
const text=(q,n)=>n<=q.tide?'under water':(n-q.tide)+' bell'+(n-q.tide===1?'':'s')+' left'
function inLine(q,l){
  const road=roads[l],queueing=queue(q,l)
  return (cursor(q)===l?'→ ':'')+road.name+' · '+(queueing.length?text(q,road.limit)+' · '+queueing.map(address).join(' › '):'clear')
}
function call(f,letter){
  const q=f.chair,seat=q.boost?witness(f):'',power=q.power
  const clockwise=Array.from({length:4},(_,j)=>(cursor(q)+j)%4)
  const heads=clockwise.map(i=>front(q,i)).filter(Boolean)
  const first=heads.find(p=>p.accept.includes(letter))
  if(!first)return null
  const orders={}
  function fetch(p,any=false){
    if(!p||q.orders[p.i]||orders[p.i])return
    if(p.accept.includes(letter))orders[p.i]=letter
    else if(any)orders[p.i]=p.accept[0]
  }
  fetch(first)
  // Empty roads don't relay a call. The extra chair travels one actual road.
  fetch(front(q,(first.lane+1)%4),seat==='S')
  if(seat==='J')for(const p of heads)fetch(p)
  if(seat==='F'||(power&&f.trip))fetch(queue(q,first.lane)[1],true)
  if(seat==='P'||(power&&f.sale))fetch(folk[first.pal],true)
  if(power&&f.divide)fetch(front(q,(first.lane+2)%4))
  const tide=q.tide+Number(!(seat==='M'||(power&&f.commons)))
  const threatened=folk.filter(p=>!q.orders[p.i]&&!orders[p.i]&&roads[p.lane].limit===tide&&tide>q.tide)
  return {orders,tide,threatened,start:(first.lane+1)%4,leader:first}
}
const forecast=(q,plan)=>{
  if(!plan)return 'Nobody at the front accepts.'
  const guests=Object.entries(plan.orders).map(([i,k])=>folk[i].name+' '+k+(roads[folk[i].lane].limit<=q.tide?' (wet)':''))
  return guests.join(', ')+'. Tide '+plan.tide+'. Next '+roads[plan.start].short+'.'+(plan.threatened.length?' Lose trunks · '+peopleIn(plan.threatened.map(p=>p.i))+'.':'')
}
function cross(c,k){
  const f=c.f,q=f.chair,plan=call(f,k)
  const said=c.pick({H:['“I’ll find a roof for you.”','“You shall have a place at a table.”'],W:['“You’ll earn your keep at a trade.”','“I’ll have work for you.”'],P:['“I’ll see you down to a boat.”','“I’ll find you a way out of here.”']}[k])
  c.log(said+' '+(q.trial?'The little almond figures slide across the plate.':'Every fork in the room points towards the sea.'))
  for(const [i,key] of Object.entries(plan.orders)){
    const p=folk[i],dry=roads[p.lane].limit>q.tide
    if(dry)q.trunks.push(p.i)
    q.orders[i]=key
    if(!q.trial)c.log(p.name+' · '+promises[key]+'. '+p.arrival+(dry?' In the luggage, '+p.trunk+'.':' The trunk is still down there.'))
  }
  q.seals-=cost(q)
  if(q.power)q.used.push('hall')
  q.power=false;q.turn=-1;q.boost=false;q.calls++;q.start=plan.start
  if(q.tide<plan.tide){
    q.tide=plan.tide
    const road=roads.find(r=>r.limit===q.tide)
    if(road)c.log(road.surge+(plan.threatened.length?' Left in the water · '+peopleIn(plan.threatened.map(p=>p.i))+'.':''))
  }
  if(q.trial)return
  // Public guest name carried over to the pilot room in cousins.
  q.pilot??={name:plan.leader.name,trade:plan.leader.trade}
  if(c.mark('firstChair','Called a stranger out of the sea'))c.log('A yellow flag on a pole comes up through the floor. “The Nocks!” cries the porter. “If they hear, they’ll get a room ready for us over at Rimhaven.”')
  if(complete(q)){
    q.dry=q.trunks.length;q.page='desk'
    c.mark('shores','Brought Saltwich in out of the rising sea')
    c.xp('heart',3);c.give('coin',q.dry)
    c.log('Sixteen chairs make a neat little town. Sixteen wet hands go up at once. “You promised.” The porters have collected a coin for each dry trunk, '+q.dry+' in all.')
    if(q.dry===16){
      c.mark('dry','Saved every trunk before the roads went under')
      c.give('pairTide');c.log('The whole town gives you a watch that runs backwards when you go under water.')
    }
  }
}
const external=[
  ['nocks','Ask the spare cousin for help',c=>c.done('cousins:kin'),'Sign on at the Mustard Aunt in Rimhaven.'],
  ['family','Call in the Nock players',c=>c.done('cousins:wedding')||c.done('cousins:move')||c.done('cousins:window'),'Complete a Kin to let commission.'],
  ['flag','Wave the yellow pilot flag',c=>!!c.state.bag.cousinsFlag,'Settle a passenger and porter in the pilot room on the Mustard Aunt.'],
  ['swimmer','Send Joa out with the line',c=>c.done('pair:swim'),'Teach Joa to swim.']
]
function oathActions(c,add){
  const f=c.f,q=f.chair,group='Give your word'
  if(q.trial){
    add('chairsReal','Call for real',{hours:0,hint:'Start again with the real chairs.'},()=>{f.chair=fresh(c,false);c.log('The hall doors open. A wave runs down the steps.')})
    add('chairsRetry','Reset the rehearsal',{hours:0},()=>{f.chair=fresh(c,true)})
  }else if(!q.calls)add('chairsTry','Rehearse with pastry guests',{hours:0},()=>{f.chair=fresh(c,true)})
  if(complete(q))return
  for(const k of letters){
    const plan=call(f,k)
    add('oath'+k,'Promise '+promises[k],{group,hours:q.trial?0:1,hint:forecast(q,plan),disabled:!plan?'No takers':cost(q)>q.seals?'Short of seals':''},()=>cross(c,k))
  }
  const [n,hint]=witnesses[witness(f)]
  const unavailable=q.seals<=cost(q)?'No free seal':''
  add('chairsBoost',q.boost?'Release '+n:'Have '+n+' witness',{group:'At the table',hours:0,hint:hint+' One seal.',disabled:q.boost?'':unavailable},()=>{q.boost=!q.boost})
  if(!q.used.includes('hall'))add('chairsHall',q.power?'Cancel special call':settlement(f),{group:'At the table',hours:0,hint:launchInfo(f)+' Once, no seal.'},()=>{q.power=!q.power})
  for(const r of roads)if(r.i!==cursor(q))add('chairsStart'+r.i,(r.i===q.start?'Reset to ':'Turn to ')+r.name,{group:'Turn the chairs',hours:0,hint:r.i===q.start?'Free.':'One seal on the next call.',disabled:q.turn>=0?'':unavailable},()=>{q.turn=r.i===q.start?-1:r.i})
  for(const [id,label,test,tip] of external)if(!q.used.includes(id)&&test(c))
    add('chairs'+id,label,{group:'Relief',hours:0,hint:'Two more seals, once. '+tip},()=>{
      q.used.push(id);q.seals+=2;c.log(id==='swimmer'?'Joa goes into the water by choice. The clapping goes on for some time.':'Two yellow seals come down the speaking tube in a burst of warm air.')
    })
}
const position=f=>f.divide?'The boards bridge the gap between the two houses.':f.trip?'A length of rope runs from the boards to the wives’ boat.':f.sale?'The old hall is sold. The porter found that the promise goes with his chair. He has moved it outside the gate.':'The old boards lie just offstage. Every word spoken here is binding.'
function lineScene(f){
  const q=f.chair
  if(complete(q))return 'Rehearsal over. '+q.trunks.length+'/16 dry trunks. Try again or go back to the beginning for the real crossing.'
  return [
    (q.trial?'Rehearsal':'Saltwich')+' · tide '+q.tide+' · '+Object.keys(q.orders).length+'/16 guests · '+q.trunks.length+' dry trunks · '+(q.seals-cost(q))+' free seals.',
    roads.map(r=>inLine(q,r.i)).join('\n'),
    'H home · W work · P passage. Start at the arrow and read down, then wrap. The first leader who accepts comes. If the leader on the very next road agrees, they come too. The arrow moves to that next road.',
    'Each call raises the tide one bell. A flooded road costs the remaining guests their trunks. They can still come. Only calls count. You’ll have to keep all your promises afterwards.',
    witnesses[witness(f)][0]+' can witness for one seal. '+(q.boost?witnesses[witness(f)][1]:'Turn to a different road for one seal.')+(q.power?' '+launchInfo(f):'')
  ].join('\n\n')
}
export function chairScene(c){
  if(c.at==='pairBelow')return diveScene(c)
  if(c.at!=='pairSteps')return
  const f=c.f,q=f.chair
  if(!q)return position(f)+'\n\n'+(f.swear?'Joa has an answer at last to the question of the wet sailor.':'A wet sailor in the doorway wants to know who saved him.')+'\n\n“Saltwich is going down,” says the porter. “Four roads full of people, throwing away their doors to make boats. They’ve heard about our wedding chairs. They’re standing in line.”'
  return q.page==='line'?lineScene(f):innScene(c)
}
export function chairActions(c,add){
  const f=c.f,q=f.chair
  if(q){
    visitAgency(c,add)
    if(q.vows==='return'&&(c.at==='coast'||c.at==='pairSteps')){
      const ashore=c.at==='coast'
      add('wicker','Take the wicker chair to '+(ashore?'the porter’s steps':'Shingle Bay'),{hours:0},()=>{
        c.move(ashore?'pairSteps':'coast')
        c.log('A porter pulls your chair back. The shore moves under you.')
      })
    }
  }
  if(c.at==='pairHall'&&f.end)add('chairs','Go to the porter’s steps',{hours:0,hint:'Try to call an island out of the sea with the wedding chairs.'},()=>{
    c.move('pairSteps')
    if(!q)c.log('Four long boards have been carried outside. The little stone brides on the roof are peering over the parapet.')
  })
  if(c.at==='pairBelow')return diveActions(c,add)
  if(c.at!=='pairSteps')return
  add('chairsBack','Return to the hall',{hours:0},()=>c.move('pairHall'))
  if(c.done('cousins:pilot')&&c.items.cousinsFlag)add('chairsAunt','Take the pilot boat to the Mustard Aunt',{hint:'Direct to Rimhaven. The tide waits.'},()=>{
    c.move('cousinsHulk');c.log('The yellow pennant rises and falls in a long slow swell. A boat pushes off from the foot of a dining chair.')
  })
  if(!q){
    for(const trial of [true,false])add(trial?'chairsTry':'chairsReal',trial?'Rehearse with pastry guests':'Bring out the real chairs',{hours:0,hint:trial?'Practise at no cost.':'The first actual promise commits your rescue plan.'},()=>{
      f.chair=fresh(c,trial)
      c.log(position(f)+' Your wedding party sits in the order you chose at supper. They will witness in turn, one call apiece, then round again.')
    })
  }else if(q.page==='line')oathActions(c,add)
  else innActions(c,add)
}
