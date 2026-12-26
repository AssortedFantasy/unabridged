// Each house gets one permanent, player-chosen bank. The same holding flags
// work for local planting and the school carrier. No changes to the parish
// verdict, even if the barge arrives before the original hearing.
import {land,family} from './book.mjs'
import {moisture,light,save} from './land.mjs'
import {exists,name} from './keel.mjs'
const buildings={
  school:['The little school','Three different families of guiding plant. Settle anywhere. New hand harvests also count as studies.',
    'A bare floor, with slates nailed down round the edges. Six children sitting in a row on the roof. The youngest holds one end of a length of string. Doll has the other.',
    'The children are down the gangplank before Doll gets her boot on the bank. Under each arm a root to show the new neighbours.'],
  bath:['The public baths','Take at least 3 water to a dry or drained bank. Irrigate it year round.',
    'Gull, the bath man, has nailed a piece of wood across the plug hole. “I’m sick to death of bathing people that can go for a dip out the back door.”',
    'The first bath goes to the woman who dug the well. Her hands have been dry ever since. She lies in the water with her boots on.'],
  oven:['The all-night bakery','Arrive at exactly 5 rise. Harvest bread with the stands here, including by carrier.',
    'The baker has started the next batch of bread. What looks like a white mattress is rising under the sheet. The trick is going to be getting it off the boat.',
    'The baker banks his oven with sods as the chimney pot goes by overhead. All the men who lifted it stay for breakfast.']
}
const opening=c=>c.done('flora:sale')?
  'A pole sticks out of the fen where the cottages used to be. “I remember the price of your signature,” says Doll. “Schoolhouse went under before the men got here. Not on your bill of sale. Same for the other two.”':
  c.done('flora:breach')?'The water is down. A girl no older than fourteen is scraping road tar off a door with a piece of glass. “My dad used to drive through here.” Doll gives you a long look. “I know what you did.”':
  c.done('flora:common')?'Ellen is here, planting the line of the new verge. “Turned up half a roof with my spade,” she says. “Doll’s little school.”':
  c.done('flora:carriers')?'The hauliers clearing the old drains have dredged up six slates still covered with sums.':'Doll puts her arm into the brown water and turns a doorknob. A great bubble rises, smelling of chalk.'
const targetBank=(c,k)=>c.f.sites[k]||land[k]
const deposit=c=>c.done('flora:sale')||c.done('flora:breach')
const entries=b=>Object.entries(b.rooms)
function sign(h){
  if(h.id==='school')return 'Lessons '+h.roots.length+'/3'+(h.roots.length?' · '+h.roots.map(k=>family[k]).join(', '):'')
  if(h.id==='bath')return 'Bath water '+h.amount+'/5 · need at least 3 and a dry or drained bank'
  return 'Dough '+h.amount+'/5 · over 5 collapses'
}
function pressure(h,s,d){
  if(h.id==='school'){
    const roots=h.roots.includes(d.group)?h.roots:[...h.roots,d.group]
    return {...h,roots}
  }
  if(h.id==='bath'){
    const add=s.water<2?-1:Math.max(0,s.water-2)
    return {...h,amount:Math.max(0,Math.min(5,h.amount+add))}
  }
  const n=h.amount+Math.max(1,3-s.cover)
  return {...h,amount:n>5?0:n}
}
export function neighbours(c){
  const b=c.f.barge,h=b.house
  if(h)return buildings[h.id][0]+' · '+sign(h)
  if(!b.woke||b.town)return ''
  return 'Cottages · '+entries(b).length+'/3 settled. Take another from Candle Fen.'
}
export function houseHint(c,k,d){
  const h=c.f.barge.house
  if(!h)return ''
  const next=pressure(h,targetBank(c,k),d)
  return h.id==='school'?'Lessons '+next.roots.length+'/3.':h.id==='bath'?'Water '+next.amount+'/5.':next.amount?'Dough '+next.amount+'/5.':'Dough collapses!'
}
export function arrival(c,from,k,d){
  const b=c.f.barge,h=b.house
  if(!h)return
  b.house=pressure(h,targetBank(c,k),d)
  if(h.id==='school'&&h.roots.length!==b.house.roots.length)c.log('Doll chalks up a lesson on '+family[d.group].toLowerCase()+'. The boy with the string draws a '+d.name.toLowerCase()+' in the margin.')
  if(h.id==='oven'&&!b.house.amount)c.log('The sheet billows and falls flat. “Oh well,” says the baker. “Once more.” The dough starts again at zero.')
  if(!reason(c,b.house,targetBank(c,k)))c.log(buildings[h.id][0]+' can settle here. Look under the cottages.')
}
function reason(c,h,s){
  const b=c.f.barge
  if(Object.values(b.rooms).includes(c.at))return 'There is a house here already.'
  if(h.id==='school'&&h.roots.length<3)return 'Carry the children by three families of plant.'
  if(h.id==='bath'){
    if(s.water>1)return 'Needs a dry or drained bank.'
    if(h.amount<3)return 'Bring at least 3 water.'
  }
  if(h.id==='oven'&&h.amount!==5)return 'Need exactly 5 rise.'
  return ''
}
export function townScene(c,s){
  const b=c.f.barge,h=b.house
  if(!b.woke)return c.at==='fen'?opening(c):'“Not the bottom cottages,” says Doll. “The ones below them. Nobody could afford to salvage those. We’ll have to go in from Candle Fen.”'
  const street=entries(b).filter(([id,k])=>exists(c,k)).map(([id,k])=>buildings[id][0]+' · '+name(c,k)).join('\n')
  if(b.town)return street+'\n\nThe three banks form a parish. The key ring takes you between them on the little ferry. There’s a new socket in the deck garden.'
  if(!h)return (street?street+'\n\n':'')+(c.at==='fen'?'Each house has to go to a different bank. A house stays where you land it.':'Come back to Candle Fen to lift another house.')
  return [buildings[h.id][0]+' · '+sign(h)+'\nHere · '+moisture[s.water]+', '+light[s.cover]+'.',buildings[h.id][1],
    h.id==='bath'?'Each passage to damp ground adds 1, flooded adds 2. Dry or drained takes 1. Fresh holds steady.':
    h.id==='school'?'Look for the lesson count in the crossing preview. The plant you steer by teaches one family.':
    'Every landing adds 3 on open ground, 2 on sunny ground or 1 in any other light. If the dough collapses, carry on.',street].filter(Boolean).join('\n\n')
}
export function townActions(c,add,s){
  const b=c.f.barge,h=b.house,group='The drowned street'
  if(!b.woke){
    add('wake','Pull the houses up by their chimneys',{hours:2,group,disabled:c.at==='fen'?'':'Come to Candle Fen.'},()=>{
      b.woke=true
      c.log('Three houses in a line like ducks. All the furniture still there, turning a little in the water. People start coming down the bank with towels and buckets and baskets of clean clothes. These buildings have been under the fen since before the road went in.')
    })
    return
  }
  if(b.town){
    if(Object.values(b.rooms).includes(c.at))for(const [id,k] of entries(b)){
      if(k===c.at||!exists(c,k))continue
      add('post'+id,'Take the little ferry to '+name(c,k),{group,hint:'Passengers only. No growth, trials or forage.'},()=>{
        c.move(k)
        c.log('The ferryman takes the key between two fingers. “Always a pleasure.” You step ashore on the other side of a door.')
      })
    }
    if(deposit(c)&&!b.fund)add('fund','Put twelve coin into the children’s fund',{group,cost:{coin:12},hint:'Stock three banks with working tools. Keeps the old judgment.'},()=>{
      b.fund=true
      for(const k of Object.values(b.rooms))for(const g of Object.keys(family))c.f.sites[k].bank[g]=Math.max(6,c.f.sites[k].bank[g])
      c.log(c.done('flora:sale')?'“Out of thirty-two,” says Doll. She writes the sum on the blackboard. Three crews go out with new tools.':'The girl with the glass comes to collect the money. “The boots are under my bed,” she says. “Sometimes I find I’ve polished them.” The children buy three crews their tools.')
    })
    return
  }
  if(!h){
    for(const [id,[label,hint,text]] of Object.entries(buildings))if(!b.rooms[id]){
      add('load'+id,'Lift '+label.toLowerCase(),{group,disabled:c.at==='fen'?'':'Take the barge to Candle Fen.',hint},()=>{
        b.house={id,roots:[],amount:id==='bath'?2:0}
        c.log(text)
      })
    }
    return
  }
  const [label,hint,,text]=buildings[h.id]
  add('settle','Settle '+label.toLowerCase()+' here',{group,disabled:reason(c,h,s),hint:'Permanent. '+hint},()=>{
    b.rooms[h.id]=c.at
    s.work[h.id]=true
    save(c,s)
    b.house=null
    c.log(text)
    c.xp('heart',2)
    if(entries(b).length===3){
      b.town=true
      c.mark('street','Found new ground for a drowned street')
      c.give('floraKeys')
      c.log('Doll walks up the street. It takes her three days. She comes back with a key to every house. “Here,” she says. “I had a word with the little ferry. From now on you can cross between them in an hour.” A fifth socket has opened in the deck. You can fit a fourth bed even without a roof.')
    }
  })
  if(h.id==='oven'&&h.amount)add('knead','Knock the dough back one step',{group,hint:'Lose one rise.'},()=>{
    h.amount--
    c.log('The baker shows you how to put your whole shoulder into it.')
  })
  if(h.id==='bath'&&h.amount<5&&s.water>=3)add('bucket','Fill a bucket from this bank',{group,hint:'One more water, up to 5.'},()=>{
    h.amount++
    c.log('Gull hands you a bucket. Half a dozen water snails come up with it.')
  })
  add('unload','Send the house back to the fen',{group,hint:'Start this house over later.'},()=>{
    b.house=null
    c.log('The people on deck take in the washing. Someone waves as the tow moves off.')
  })
}
