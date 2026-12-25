// Bodies store position relative to their own end. Convert to the floor's
// coordinates for simultaneous strikes and motion. Ring-outs beat grit.
import {body,common,decide,stride,record,remember,wind,row} from './wheel.mjs'
export const rivals={
  foot:{
    name:'Boarfoot',owner:'Madge Vale',limit:18,
    strip:['near:jab','ahead:right','yes:left'],
    story:'The gloves are old boots. Its owner Madge used to make a living announcing which train people had missed. She still has the voice.',
    told:'“At four they sent me out to stand on the kerb so the horse would get used to me. I’ve been standing in front of oncoming things ever since.”',
    win:'Madge rescues a heel out of the second row and holds up your arm. She makes your name last through three peals of applause.',
    hint:'Boarfoot always jabs when close. Brace to turn a blow back.'
  },
  nun:{
    name:'The Receiver',owner:'Sister Elm',limit:16,
    strip:['near:brace','middle:wait','ahead:right','yes:left'],
    story:'The infirmary races its litter carriers here to pay for clean linen. A tall sister in a tartan apron picks out the smashed lamps with a fork.',
    told:'“I’ve had the same bedpan under the same bed for eleven years. Yesterday somebody called it mine.”',
    win:'Sister Elm shakes hands on behalf of every sick person in the house and collects a considerable sum from your supporters.',
    hint:'A hook goes through a brace. On a tie, win by staying on centre for more beats.'
  },
  eel:{
    name:'Slipjaw',owner:'Ivory Lo',limit:16,
    strip:['near&guarded:hook','near:jab','reach&ready:punch','ahead&ready:jump','ahead:right','yes:left'],
    story:'Slipjaw’s teeth are filed from the platen of a defunct printing press. Ivory Lo still has a mark like a question on his thumb.',
    told:'“Printed a handbill on it once. Thirty injured the day the wages fell. Couldn’t get another job till I melted it.”',
    win:'Ivory gives you the print from the bout. On the reverse, names in reversed type show dimly under the grip of a tiny iron hand.',
    hint:'A spring punch reaches two. Slipjaw will hook a rival it saw brace. A counter from two spaces can keep it at that distance.'
  },
  stag:{
    name:'Ash Elk',owner:'Dame Ansel',limit:12,centre:true,
    strip:['near&guarded:hook','near:jab','middle:wait','west&ready:jump','east:left','yes:right'],
    story:'Dame Ansel has bought the chalk circle in the middle of the arena. The chalk, the floor under it and the very deep hole under the floor.',
    told:'“I do let other people stand on it. The tenant of my house is the man who built it. He’s always been very well treated.”',
    win:'A crack runs through the circle. Ansel leans over to watch a piece fall and does not hear them announce the winner.',
    hint:'Centre bout. The body with more beats spent in the middle wins before grit is counted. A ring-out still wins outright.'
  },
  echo:{
    name:'Two for a Penny',owner:'Pax and Poul',limit:20,
    strip:['near&lit:jab','near:brace:on','reach&ready:punch:off','reach:brace','ahead:right','yes:left'],
    story:'A pair of brothers run the same body. Pax writes all the tests. Poul has never read a word in his life. His job is deciding when to throw a punch.',
    told:'“We had a third one. It’s his voice on the score drum. The beat where he needed a breath is still there, if you count.”',
    win:'Pax goes to work on the strip with a pencil. Poul walks slowly over to Wool and whispers a suggestion in its ear.',
    hint:'It braces at two until its spring winds. Enter with your own spring spent to provoke a punch. Its lamp predicts a jab.'
  },
  thorn:{
    name:'Black Sugar',owner:'Old Palla',limit:22,
    strip:['reach&ready:punch','near&guarded:hook','near&!spent:brace','near:jab','reach:brace','ahead&ready:jump','ahead:right','yes:left'],
    story:'A long cage of blackened ribs with two gold springs in it, made from the remains of the first mechanical boxer. Palla sits inside, where the clock should go.',
    told:'“You know who they got in there before me? Little bits of everybody. If a child had a quick hand they paid for an hour with it.”',
    win:'A rib comes loose. You see the blue of Palla’s eye looking out. The cage opens very slowly. Palla puts her feet down on the floor and the entire gallery stands up.',
    hint:'Sugar reads your spring before choosing to brace. A spent spring is an invitation. A wound spring can set up a hook.'
  }
}
export const ladder=Object.keys(rivals)
export const boutRules='Nine stops, each body counts from its own end. A and B both walk + to approach. Strikes resolve before movement. A hit cancels movement and hooks. A brace reflects a jab or punch for 2 grit and a push. A hook swaps places and breaks a brace. Steps into an occupied landing fail. Leaps can pass over a rival. Win by ring-out, reducing grit to zero or leading on grit at time. Centre beats break ties.'
export const bout=({limit,centre})=>({t:1,limit,centre:!!centre,bots:[body(1),body(1,1)],school:[{},{}],trace:[],finished:false,heard:false})
const floor=b=>b.n?10-b.x:b.x
export function senses(s,p,b){
  const enemy=s.bots[1-b.n]
  const gap=10-enemy.x-b.x
  return {...common(b,s.t,9,s.heard),ahead:gap>0,near:Math.abs(gap)===1,reach:Math.abs(gap)<=2,
    guarded:enemy.last==='brace',spent:!!enemy.cd,losing:b.grit<enemy.grit,
    edge:enemy.x===1||enemy.x===9,hit:b.hit,badL:b.x<=1,badR:b.x>=9}
}
export function fight(s,p,strips){
  const [a,b]=s.bots, spots=s.bots.map(floor), gap=Math.abs(spots[0]-spots[1])
  const orders=s.bots.map((m,i)=>{
    const bits=senses(s,p,m)
    const d=decide(strips[i],bits)
    remember(s,i,bits,d)
    return d
  })
  const lead=s.bots.map((m,i)=>row(m,orders[i]))
  const notes=['',''],move=[0,0],push=[0,0], hurt=[0,0], hook=[false,false]
  const actual=s.bots.map((m,i)=>wind(m,orders[i])?orders[i].op:'spent')
  if(p.rig==='quick'&&a.cd===2)a.cd=1
  for(const [i,op] of actual.entries()){
    const j=1-i
    if(op in stride) move[i]=stride[op]*(i?-1:1)
    else if(['punch','jab','hook'].includes(op)){
      if(gap>(op==='punch'?2:1)) notes[i]=' missed'
      else if(op==='hook') hook[i]=true
      else if(actual[j]==='brace'){
        hurt[i]+=2;push[i]++;notes[i]=' reflected'
      }else{hurt[j]+=op==='jab'?2:3;push[j]++}
    }else if(!['ring','brace','wait'].includes(op)) notes[i]=op==='spent'?' unwound':' no effect'
  }
  const swap=hook.some((v,i)=>v&&!hurt[i])
  if(swap){
    for(let i=0;i<2;i++) if(hook[i]&&!hurt[i]) hurt[1-i]+=actual[1-i]==='brace'?3:1
    spots.reverse()
    notes[0]+=' swap'
  }else{
    const proposed=spots.map((x,i)=>{
      if(push[i]) return x+Math.sign(x-spots[1-i])
      const dest=x+move[i]
      if(dest<1||dest>9||dest===spots[1-i]){notes[i]+=' blocked';return x}
      return dest
    })
    if(proposed[0]===proposed[1]){
      notes[0]+=' clash';notes[1]+=' clash'
    } else spots.splice(0,2,...proposed)
  }
  for(const [i,m] of s.bots.entries()){
    m.x=i?10-spots[i]:spots[i]
    m.hit=hurt[i]>0
    m.grit=Math.max(0,m.grit-hurt[i])
    if(m.hit) notes[i]+=' −'+hurt[i]
    m.error=!!notes[i].match(/missed|effect|blocked|clash|unwound/)
    if(m.x===5) m.flags++
  }
  s.heard=actual.includes('ring')
  const [outA,outB]=s.bots.map(m=>m.x<1||m.x>9||!m.grit)
  if(outA||outB||s.t===s.limit){
    const grit=a.grit-b.grit, centre=a.flags-b.flags
    s.verdict=outA||outB?Number(outB)-Number(outA):Math.sign(p.centre?(centre||grit):(grit||centre))
    s.finished=true
  }
  record(s,lead.map((l,i)=>l+notes[i]))
}
export function boutView(s,p){
  const [a,b]=s.bots
  const coords=Array.from({length:9},(_,i)=>(i+1)+(a.x===i+1?'A':floor(b)===i+1?'B':'·')).join(' ')
  return coords+'   (B counts from right)\n'+s.bots.map((m,i)=>'AB'[i]+' · '+m.grit+' grit · '+m.flags+' centre · spring '+(m.cd||'ready')+(m.lit?' · lit':'')).join('\n')+
    (s.finished?'\n'+(s.verdict>0?'Win':s.verdict<0?'Loss':'Draw'):p.centre?'\nCentre beats take precedence.':'')
}
