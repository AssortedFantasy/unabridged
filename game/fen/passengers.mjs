// Repeatable, open journeys. The passenger list stays in the voyage snapshot
// until a real return, including passengers left aboard at the last stop.
import {title} from './postroad.mjs'
// Names follow their landing. Destinations advance one place with every
// completed round. Each passenger changes travel until their own stop.
const places=['home','ford','fair','bell','sea','school','rain','crane','spit','pool']
const people={
  home:['The sorter',1,'One extra change of lead rib on boarding.','The sorter has holes in all her pockets to let the seeds fall through.','She has made a little drawing of every house she has ever travelled in. Your boat is third from the end of the book.'],
  ford:['Pask’s brother',2,'One extra food on every wake.','He comes aboard with his wife and a saucepan of broth. The pot gets its own seat.','The last onion floats in the pan. They leave it to plant in the mud at their new address.'],
  fair:['The master tailor',1,'Repair one hull each wake.','The tailor has the name of his shop written on the back of his coat in a splendid running hand.','He has taken a few stitches in the boat’s gunwale to show you his work.'],
  bell:['The unlit girl',1,'Light costs fall by one.','The girl gets on. It catches you by surprise that the night can get any darker.','At the first turn of the road she turns around. Her face is a bright round coin.'],
  sea:['A mother eel',2,'One extra light on every wake.','She has managed the walk up the gangplank in two pairs of old shoes.','The next person in line takes the shoes down to the water to fill them up.'],
  school:['A geography master',1,'Drive costs fall by one.','He has a lovely map of the country with all the expensive bits turned inside out.','“See how quickly we got here?” The map closes up like a cabbage leaf.'],
  rain:['A traveller in salt',2,'Two extra drive on wakes, but another light on every crossing.','His trunk is full of white slabs cut thin as a handkerchief. Each has to be held up to the light.','He holds a piece out over the water and lets it go. The little towers of salt come apart in an instant.'],
  crane:['A large white bird',1,'One extra drive on every wake.','You offer it a place in the forward cabin and it picks out a pole.','The bird takes off. All the houses ride a little higher.'],
  spit:['The whetstone man',2,'One more hull lost on each crossing. Double fare.','The first stone goes through the floor. He sits down hurriedly over the hole.','He puts an edge on your penknife for the trouble. The apple skin comes away in one piece.'],
  pool:['The second coxswain',1,'One hull less wear on each crossing.','Your own reflection sits down in the stern with a broad wooden oar.','It waves. With considerable effort you keep both hands at your sides.'],
  sky:['A ladder maker',1,'Add a lead change. Triple fare.','His ladder is soft as linen. There is a brass ring on each rung for a safer hold.','He pulls the ladder up behind him. After the last rung goes up you can see the sky again.']
}
export function startRound(s,t){
  const schedule=s.round||0
  t.packet={schedule,got:[],board:[],landed:[]}
}
export function guest(t){
  const p=t.packet,k=t.at
  if(!p||p.got.includes(k))return null
  const [name,size,skill]=people[k]
  const i=places.indexOf(k)
  let to=places[(Math.max(0,i)+1+p.schedule%9)%10]
  if(t.mail&&p.schedule%2===1&&k==='home')to='sky'
  const pay=(k==='spit'?2:k==='sky'?3:1)*(size+1)
  return {name,k,size,to,pay,skill}
}
function free(t){return t.seats-t.packet.board.reduce((v,x)=>v+x.size,0)}
export function board(c,add,t){
  const v=guest(t)
  if(!v)return
  add('packet','Take '+v.name+' to '+title(v.to),{group:'Passengers',hours:0,hint:v.size+' berth(s) · '+v.pay+' coin. '+v.skill,disabled:v.size>free(t)?'Not enough berths.':''},()=>{
    t.packet.got.push(v.k);t.packet.board.push(v)
    if(v.k==='home'||v.k==='sky')t.brakes++
    c.log(people[v.k][3]+' Fare to '+title(v.to)+' · '+v.pay+' coin.')
  })
}
export function manifest(t){
  const p=t.packet
  return [free(t)+'/'+t.seats+' berths free · '+p.landed.length+' landed. Return with at least one fare delivered. Riders still aboard at home get a refund.',
    p.board.map(v=>v.name+' → '+title(v.to)+' · '+v.skill).join('\n')].filter(Boolean).join('\n')
}
export function disembark(t,log){
  const p=t.packet
  if(!p)return
  for(const v of p.board)if(v.to===t.at){
    p.landed.push(v);log.push(people[v.k][4])
  }
  p.board=p.board.filter(v=>v.to!==t.at)
}
export function returnFare(c,t){
  const s=c.f.slip,p=t.packet
  const pay=p.landed.reduce((n,v)=>n+v.pay,0)
  const count=p.landed.length
  s.round=((s.round||0)+1)%18
  s.packetRecord=Math.max(count,s.packetRecord||0)
  s.stamps??=[]
  for(const v of p.landed)if(!s.stamps.includes(v.k))s.stamps.push(v.k)
  c.give('coin',pay);c.xp('heart',1)
  c.log(count+' landed. The sorter counts out '+pay+' coins.'+(p.board.length?' Others finish by the public ferry at no charge.':'')+' Personal best '+s.packetRecord+'. Destinations change next voyage.')
  if(count>=4&&!s.express){
    s.express=true;c.mark('express','Ran a four-stop passenger packet');c.give('fenBoat')
    c.log('Valla gives you a little folding boat for the shallow stretches of the road. For a moment it sits on the desk, rowing anxiously.')
  }
  if(!s.circuit&&places.every(k=>s.stamps.includes(k))){
    s.circuit=true;c.mark('circuit','Brought a fare home from every fen landing');c.give('fenFlag')
    c.log('The old red flag has opened its last flowers and put on a set of tiny seed heads. Take it with you. There will be a post office wherever you plant it.')
  }
}
export const waiting=s=>places.filter(k=>!s.stamps?.includes(k)).map(title).join(', ')
