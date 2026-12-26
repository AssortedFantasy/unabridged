// The White Flight uses race physics with a transferable scoring baton.
// Capped carries force all three birds into the race. Posts test the bearer
// after this call. A failed handoff still advances the packet at a price.
import {bells,bands,fly,newWing,counts,terrain,sign,table,signal} from './flight.mjs'
import {manifest} from './stair.mjs'
export const flights=[
  ['The cobbler’s last','012=12.0','--2---1-',64,'A pair of shoes light enough for the boy in the washing lines. A rival has a pair on the train.'],
  ['Glass eggs','22b.01=1','--=-1--=',65,'The shell has to be turned three times on the way. Two pigeons can keep it warm between them.'],
  ['Night medicine','c1.=2b10','-0-1-2-0',71,'The ridge women are expecting a bottle of whitethorn syrup. Look for a needle of fire in a white field.'],
  ['The little smuggler','.=1ca0b2','-.-.-.-.',70,'They charge by the pigeon at four tollgates. Go through alone and your papers will be stamped at the cheaper rate.'],
  ['Festival morning','b2a1c02=','0=1=2=0=',83,'A girl holds a yellow flag over the upper doors. She is passing it from hand to hand with a rhythm like the turning of millstones.'],
  ['Last cart home','==cb.20.','-01.2=1.',83,'Marn has nothing for you to take. Only an empty sleeve that smells of the last woman who wore it. The pigeons go quiet in the basket.']
].map(([name,road,posts,target,intro])=>({name,road,posts,target,intro}))
export const fresh=(birds,lines)=>({wing:birds.map(newWing),loads:[0,0,0],hand:0,lines,total:0,s:''})
export function leg(m,p,next,i){
  const a=p.s.length,v=fly(p.wing,m.road.slice(a),i),b=v[next],hand=p.wing[p.hand],from=p.wing[next]
  const jump=hand.h!==from.h,wire=jump&&p.lines>0
  const toll=jump&&!wire?7:0,x=m.posts[a],together=v.some((a,j)=>j!==next&&b.h===a.h)
  const hit=x==='='?together:x==='.'?!together:String(b.h)===x
  const bonus=hit?6:0
  const loads=p.loads.slice();loads[next]++
  return {wing:v,loads,hand:next,lines:p.lines-Number(wire),total:p.total+bonus+b.gain-toll,s:p.s+i,toll,wire,bonus}
}

export const flightInit=()=>({night:null,records:Array(flights.length).fill(0),postbag:0,mash:false,delivery:''})
const hasPack=c=>c.has('derbyPacket')
const arrived=f=>flights.filter((m,i)=>f.records[i]>=m.target).length
const forecast=(m,k)=>Array.from(m.road.slice(k),(x,i)=>terrain(x)+(m.posts[i+k]==='-'?'':' / '+terrain(m.posts[i+k]))).join(' · ')
const measure=q=>q.wing[q.hand].name+' '+bands[q.wing[q.hand].h]+' '+sign(q.wing[q.hand].gain)+(q.wire?' · line':'')+(q.toll?' · toss −7':'')+(q.bonus?' · stamp +6':'')+' → '+q.total
const how='All three birds move to the same race bell. Only the chosen carrier scores. Pass freely at the same height before the call. Throwing across heights spends a line, then costs 7 yards a throw. Each bird carries at most three times. At a slash the second condition gives the carrier 6 more yards. Reach the target in eight calls.'
export function nightScene(c){
  const f=c.f,r=f.night
  if(!r)return [arrived(f)+'/6 White Flights · '+manifest(f).map(b=>b.name).join(', ')+'.',
    'School team unless changed at the Thirteenth Stair. Lines for high throws · '+lineCount(c)+'.',
    hasPack(c)&&c.state.flags.ranch?'Carry the packet to the White Drove dog school at Cross Sticks. No deadline.':'',f.delivery].filter(Boolean).join('\n\n')
  const m=flights[r.k],p=r.stack.at(-1)
  return [m.name+' · '+p.total+'/'+m.target+' · '+p.lines+' lines · '+(8-p.s.length)+' calls left.',
    table(p.wing)+'\nCarries left · '+p.wing.map((b,i)=>b.name+' '+(3-p.loads[i])).join(' · '),
    'Packet on '+p.wing[p.hand].name+' · next '+p.wing[r.pick].name+'.',
    'Course / stamp · '+forecast(m,p.s.length),
    p.s?'Rung · '+signal(p.s):'',r.help?how:''].filter(Boolean).join('\n\n')
}
const lineCount=c=>Number(c.done('ranch:drove'))+Number(c.done('ranch:winter'))+Number(c.f.mash)+Number(c.done('derby:supper'))+Number(c.done('derby:terms'))
export function nightGate(c,add){
  const f=c.f
  if(f.race)return
  const open=c.done('ranch:drove')||c.done('derby:pea')||c.done('derby:supper')
  add('night','Enter the White Flight',{group:'Series',hours:0,
    hint:'Race three birds carrying one packet to the chalk valley. Free entry.',
    disabled:open?'':'Win the Pea Cup, serve the long table or earn the White Drove whistle at Cross Sticks.'},()=>{
    c.move('derbyRelay');c.log('A packet on a scarlet string hangs between two birds. Moss has a piece of black thread tied round each wrist. “Watch the exchange,” he says.')
  })
}
function finish(c,r,q){
  const f=c.f,m=flights[r.k],first=f.records[r.k]<m.target
  f.night=null
  f.records[r.k]=Math.max(q.total,f.records[r.k])
  f.delivery=m.name+' · '+q.total+'/'+m.target+'. '
  if(q.total<m.target){
    f.delivery+='The express got in first. You can try again.'
    c.log(f.delivery);return
  }
  const pay=first?8:3
  c.give('coin',pay)
  f.delivery+='First home for '+pay+' coin.'
  if(first){
    c.xp('wild',2)
    c.mark('whiteflight','Beat the express with three pigeons')
  }
  if(!hasPack(c)&&c.state.flags.ranch){
    c.give('derbyPacket')
    f.delivery+=' Take a packet of roof seed to the White Drove dog school at Cross Sticks.'
  }
  c.log(f.delivery)
  if(arrived(f)===6&&c.mark('lastcart','Brought the last packet over the chalk')){
    c.give('derbySleeve')
    c.log('It is an ordinary blue sleeve. At every stitch a different hand has taken over the sewing. Marn puts her arm through. For a moment a row of women extends down the lane with their arms round one another’s shoulders.')
  }
}
export function night(c,add){
  const f=c.f,r=f.night
  add('roof','Go back to the race roof',{hours:0,group:'Oyster Street'},()=>{c.move('derbyRoof');c.log('The sound of washing flapping in the dark.')})
  if(!r){
    flights.forEach((m,k)=>{
      const lock=k>=3&&arrived(f)<3
      add('launch'+k,m.name+' · '+m.target+(f.records[k]?' · best '+f.records[k]:''),{group:'White Flight',hint:forecast(m,0),
        disabled:lock?'Beat the express on each of the first three routes.':''},()=>{
        f.night={k,pick:0,stack:[fresh(manifest(f),lineCount(c))],help:true};f.mash=false
        c.log(m.intro)
      })
    })
    if(!f.mash){
      const feed=c.state.bag.ranchOats?'ranchOats':'rope'
      add('line','Prepare an extra line',{group:'White Flight',cost:{[feed]:1},hint:'One more free high throw next flight. Oats for a helper or a rope.'},()=>{
        f.mash=true;c.log('A schoolboy holds the line in his teeth and walks backwards off the roof.')
      })
    }
    return
  }
  const p=r.stack.at(-1),m=flights[r.k]
  for(const [j,bird] of p.wing.entries()){
    if(p.loads[j]===3||j===r.pick)continue
    add('carry'+j,'Send '+bird.name+' next',{group:'Select carrier',hours:0,hint:p.wing[p.hand].h===bird.h?'Free handoff.':p.lines?'Use a line at the next bell.':'Throw costs 7 on the next bell.'},()=>{r.pick=j})
  }
  counts(p.s).forEach((n,i)=>{
    if(!n)return
    const q=leg(m,p,r.pick,i)
    add('air'+i,bells[i]+' ×'+n+' · '+measure(q),{group:'Ring for the flock',hours:0,hint:table(q.wing)},()=>{
      c.log(measure(q)+'.')
      if(q.s.length===8)finish(c,r,q)
      else{
        r.stack.push(q)
        if(q.loads[r.pick]===3)r.pick=q.loads.findIndex(x=>x<3)
      }
    })
  })
  if(p.s)add('retake','Undo a handoff and call',{group:'White Flight',hours:0},()=>{
    r.pick=p.hand;r.stack.pop();c.log('“From the last roof again.”')
  })
  add('airhelp',r.help?'Put away the flight rules':'Read the flight rules',{group:'White Flight',hours:0},()=>{r.help=!r.help})
  add('foldair','Recall the whole team',{group:'White Flight',hours:0,hint:'Discard the race. Prepared line is spent.'},()=>{
    f.night=null;c.log('The packet comes down neatly on its own. The birds have already gone in to eat.')
  })
}
