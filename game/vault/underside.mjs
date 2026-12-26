// The second village shares the mountain's coordinates, never its room objects.
// Freeze conditions at launch. Replay whistles, not snapshots, for undos.
import {around,pos,gate,intact} from './rules.mjs'
export const names=['Brass','Pepper']
const point=s=>(+s[1]-1)*5+s.charCodeAt(0)-65
const coords=s=>s?s.split(' ').map(point):[]
const xy=xs=>xs.map(pos).join(' ')||'none'
const direction={N:-5,W:-1,E:1,S:5}
export const whistles={...direction,Z:0}
const turn={N:'N',S:'S',W:'E',E:'W',Z:'Z'}

export const runs={
  key:{
    label:'The key in the dog',rows:4,wind:9,people:'C3 D3',walls:'B2 E3',vents:'D2',spring:'B3',
    text:'There are two people where the wind-up key ought to be. A little woman with a broom and someone in a round hat. Hit the high notes to get the dog down there. Low ones to bring it back.',
    end:'The woman sweeps her way out on the common table. “Where’s the rest of the street?” She introduces herself as Quince, of the old Smallbeer. The round hat tips itself politely. There’s nobody under it.\n\nRind gives you a dog whistle with two holes in it. “My husband carved that dog the year before we married. Always said it could hear things.”',
    mark:'Woke the tin dog of Smallbeer',
  },
  frost:{
    label:'The cold frames',rows:4,wind:13,pair:true,people:'A4 E4',walls:'C2 C3 B3 D3',vents:'A3 E3',spring:'C4',
    text:'Two children on the far sides of the allotments. At night they reach through the glass to each other and the roots of the beans grow round their hands. Pepper, a dog out of the second hill, winds the other way from Brass.',
    end:'The children are taller than Quince now. A bean set in the palm of one has come up in the other. They ask to see the sun separately.\n\nBrass and Pepper stand nose to nose. Sutt gets down on his hands and knees and starts to count the teeth.',
    mark:'Brought the bean children into the sun',
  },
  bolt:{
    label:'Bolt Street',rows:5,wind:17,people:'D5',walls:'A4 B4 D4 E4',pads:'B3',bars:'C4',stones:'D3',spring:'A2',vents:'B5',rat:'A5',
    text:'At the end of Bolt Street there’s a potter sitting among seven hundred cups. He has made one for each day since he got back to find the iron bar across his door. Put the stone on the treadle and mind the rat.',
    end:'On the table the potter puts the cups into rows. Seven hundred tiny measures, each one brimful of a different day’s rain. He teaches the children to tell the weather by dipping in a grass blade. Now he wants stronger legs on the dog.',
    mark:'Unbolted a street in Smallbeer',
  },
  well:{
    label:'Bell at the bottom',rows:6,wind:21,pair:true,people:'C6 E4',walls:'C2 A5 B5 D5 E5 D3',pads:'B4',bars:'C5',vents:'A3 C4 E2',spring:'A6 D6',rat:'B6',
    text:'A bell without a clapper lies at the bottom of the well. An old woman and her sister work in shifts to ring it with a shoe. The one on the right has stopped eating. Leave a dog to hold the gate.',
    end:'Nobody at the table can hear a thing. Sutt points to the bell on the dog’s collar. There are two women inside, swinging away with their shoes. When they stop, the conversation comes back. It has been going on for years.',
    mark:'Put the voice back into a bell',
  },
  hall:{
    label:'The smaller common table',rows:7,wind:20,pair:true,people:'B7 D7 C3',walls:'B2 D2 A4 B4 D4 E4 C6',pads:'A3 E3',bars:'C4',stones:'B3 D3',vents:'A2 E2 B5 D5',spring:'B6 D6',rat:'C7',
    text:'Another hill on another table. Four more dwarves leaning over it. One of them is carving a little dog out of the end of a spoon. He lifts it up for you to see. It has two holes in its back for a whistle.',
    end:'You put the four dwarves on the table and for the first time in living memory Smallbeer is all here. Sutt in his long white beard stoops over Sutt with his ears still pink. The boy puts both hands to his face. “Did I make her happy?”\n\nRind waves the men away. She lies down with her chin to the wood. It takes her until supper time to answer that properly.',
    mark:'Showed Smallbeer to its younger self',
  },
  heart:{
    label:'Inside a tin heart',rows:7,wind:24,pair:true,people:'A7 E7',walls:'C2 A4 B4 D4 E4 C6',pads:'C1',bars:'C4',vents:'B2 D2 B5 D5',spring:'A6 E6',rat:'C7',
    text:'On the underside of every heart is a small red door. Here there are two porters. One keeps the blood going round, the other fetches it back in a little shovelful at a time. Both would very much like a holiday.',
    end:'A mechanical sound from inside your chest. A dog is going round in excited circles between your left lung and your right. Rind tugs a loose thread and out come a pair of very small porters carrying a single bag between them.\n\nThe red door is on a hinge of living clay. You could set that in a real building.',
    mark:'Got inside the heart of a tin dog',
  },
}
export const order=['key','frost','bolt','well','hall']
export function prepare(c,id,mail){
  const f=c.f,s=id==='mail'?mail:runs[id]
  const pair=!!s.pair,bonus=Number(c.done('vault:piece3'))*4+Math.min(2,Math.floor(c.rank('wild')/4))
  const safe=[],tracks=[]
  for(const [i,r] of f.rooms.entries()){
    if(intact(r)&&r.wet<3){
      safe.push(i)
      if(r.rails)tracks.push(i)
    }
  }
  const initial={
    id,rows:s.rows,wind:s.wind+bonus,people:coords(s.people),walls:coords(s.walls),
    pads:coords(s.pads),bars:coords(s.bars),stones:coords(s.stones),
    vents:coords(s.vents).filter(i=>!safe.includes(i)),spring:coords(s.spring),
    rat:s.rat?point(s.rat):-1,tracks,doors:[],pair,
    dog:pair?[gate,gate]:[gate],load:pair?[0,0]:[0],paths:pair?[[gate],[gate]]:[[gate]],
    power:f.kennel.power,turn:0,notes:[],taken:[],passed:false,service:s.service||'',stained:false,
  }
  return {initial,code:[],mode:'both',flip:true,now:structuredClone(initial)}
}
const open=s=>s.pads.every(i=>s.dog.includes(i)||s.stones.includes(i))
const floor=(s,i)=>i>=0&&i<5*s.rows&&!s.walls.includes(i)&&(!s.bars.includes(i)||open(s))
function move(s,j,d){
  const p=s.dog[j],q=p+d
  if(!d||!around(p).includes(q)||!floor(s,q))return
  if(s.stones.includes(q)){
    const t=q+d
    if(!around(q).includes(t)||!floor(s,t)||s.stones.includes(t)||s.dog.includes(t))return
    s.stones[s.stones.indexOf(q)]=t
    s.notes.push('Stone to '+pos(t)+'.')
  }
  s.dog[j]=q
  s.paths[j].push(q)
  if(s.people.includes(q)&&s.service==='fragile'){
    s.people=s.people.filter(i=>i!==q)
    s.notes.push(names[j]+' left a glass letter.')
  }else if(s.people.includes(q)&&s.service!=='registered'){
    s.load[j]++
    s.people=s.people.filter(i=>i!==q)
    s.notes.push(names[j]+' found a passenger.')
  }
  if(q===gate&&s.load[j]){
    s.notes.push(names[j]+' brought '+s.load[j]+' home.')
    s.load[j]=0
  }
  if(!s.taken.includes(q)&&(s.spring.includes(q)||s.tracks.includes(q))){
    const n=s.spring.includes(q)?4:1
    s.wind+=n;s.taken.push(q);s.notes.push('+'+n+' wind.')
  }
}
function hunt(s){
  if(s.rat<0)return
  // It pursues the loudest clockwork by shortest path. Gate is out of reach.
  if(s.turn%2===0){
    const seen=new Set([s.rat]),queue=[[s.rat,s.rat]]
    for(const [here,first] of queue){
      if(s.dog.includes(here)){s.rat=first;break}
      for(const x of around(here)){
        if(x!==gate&&floor(s,x)&&!s.stones.includes(x)&&!seen.has(x)){
          seen.add(x);queue.push([x,here===s.rat?x:first])
        }
      }
    }
  }
  if(s.dog.includes(s.rat)||s.stones.includes(s.rat)){
    if(s.dog.includes(s.rat)){s.wind-=3;s.stained=true;s.notes.push('The rat bit through 3 wind.')}
    else s.notes.push('You drove the rat off with a stone.')
    s.rat=-1
  }
}
export function step(prev,cmd){
  const s=structuredClone(prev)
  s.notes=[];s.turn++;s.wind--
  if(cmd==='cry'){
    s.rat=-1;s.notes.push('Bark! The rat scuttles away.')
    s.power--
  }else if(cmd==='turn'){
    if(s.pair){
      s.dog.reverse()
      for(const [j,i] of s.dog.entries())s.paths[j].push(i)
      // Swap the harnesses, keeping the passengers with their original dog.
      for(const [j,i] of s.dog.entries())if(i===gate&&s.load[j])s.load[j]=0
    }
    s.power--;s.notes.push('The two collars trade places.')
  }else if(cmd==='pull'){
    for(const [j,i] of s.dog.entries()){
      if(i!==gate){s.dog[j]=gate;s.paths[j].push(gate);s.load[j]=0}
    }
    s.power--;s.notes.push('A long white hand gathers the dogs back to the table.')
  }else{
    const [a,b]=cmd
    move(s,0,whistles[a])
    if(s.pair)move(s,1,whistles[b])
  }
  if(s.service==='registered')for(const i of s.people){
    const middle=i%5===2,j=i%5>2?1:0
    if(middle?!s.dog.every(p=>p===i):s.dog[j]!==i)continue
    s.load[j]++
    s.people=s.people.filter(x=>x!==i)
    s.notes.push(names[j]+' signed for a passenger.')
  }
  hunt(s)
  if(!(s.turn%2))for(const x of s.dog)if(s.vents.includes(x)){s.wind-=2;s.stained=true;s.notes.push('Steam at '+pos(x)+' costs 2 wind.')}
  s.passed=!s.people.length&&!s.load.some(Boolean)
  return s
}
export function command(run,k){
  return (run.mode==='pepper'?'Z':k)+(run.mode==='brass'?'Z':run.flip?turn[k]:k)
}
export function rewind(run){
  run.code.pop()
  run.now=run.code.reduce(step,run.initial)
}
export function summary(s){
  return s.dog.map((x,j)=>names[j]+' '+pos(x)+(s.load[j]?' ('+s.load[j]+' aboard)':'')).join(' · ')+' · '+s.wind+' wind'+(s.rat>=0?' · Rat '+pos(s.rat):'')
}
export function describe(run){
  const s=run.now,rooms=[]
  for(let n=1;n<=s.rows;n++){
    const cells=[]
    for(let i=(n-1)*5;i<n*5;i++){
      const parts=[]
      if(i===gate)parts.push('home')
      if(s.dog[0]===i)parts.push('Brass')
      if(s.dog[1]===i)parts.push('Pepper')
      if(s.rat===i)parts.push('rat')
      if(s.people.includes(i))parts.push(s.service==='fragile'?'letter':'person')
      if(s.stones.includes(i))parts.push('stone')
      if(s.pads.includes(i))parts.push('plate')
      if(s.bars.includes(i))parts.push(open(s)?'open':'bar')
      if(s.walls.includes(i))parts.push('wall')
      if(s.vents.includes(i))parts.push('steam')
      if(!s.taken.includes(i)&&(s.tracks.includes(i)||s.spring.includes(i)))parts.push(s.spring.includes(i)?'+4':'+1')
      if(parts.length)cells.push(pos(i)+' '+parts.join('/'))
    }
    rooms.push(cells.join(' · ')||'Level '+n+' clear')
  }
  const lead=[summary(s),'Whistle '+(s.turn+1)+' · '+(s.pair?run.mode==='both'?run.flip?'Mirror east and west':'Both alike':run.mode==='brass'?'Only Brass':'Only Pepper':'Solo')+
    (s.vents.length&&s.turn%2?' · Steam burns now':'')+(s.power?' · '+s.power+' collar charges':'')]
  if(s.wind<=0||s.turn>=48)lead.push('Out of travel. Undo or wind up again.')
  else lead.push('A–E left to right, 1–'+s.rows+' top to bottom. Unlisted squares clear. '+
    (s.service==='registered'?'Brass collects west, Pepper east. Both dogs together collect the passenger in column C. Return to C1.':
      s.service==='fragile'?'Leave glass at each address. No return. '+(s.stained?'Cracked.':'Unbroken · avoid steam and rat bites.'):'Bring everyone to C1.')+' Still out · '+xy(s.people)+'.')
  return lead.join('\n\n')+'\n\n'+rooms.join('\n')
}
