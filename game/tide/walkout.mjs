// The Bell Wives' stoppage. A dispute occupies six LOCAL watches. Only
// permanent deals actually spend or earn marks. A certificate, once won,
// cannot be lost on a later attempt. The ferry moves before the bailiffs.
import {walk,place,portName,market,pay,cheer,repair,wanted,start,t} from './sea.mjs'

const needed=[2,3,3,2]
const patrol=[[0,1],[2,3],[0,2],[3,1],[0,3],[1,2]]
const pairs=x=>x.map(portName).join(' and ')
const owners=['Pale chapel','Roan savings bank','Scald infirmary','Vesper lifeboats']
const bonus=[
  'Open the gates of Pale. If you own it already, gain a company and full mood.',
  'Every three sea turns, obtain a free mailbag and 1 spirit at Roan.',
  'Every three sea turns, recover all spirit and six hull at Scald.',
  'Once per Crown attack, the Vesper lifeboats can delay the squadron a sea turn from the chartroom.'
]
const tell=[
  'The bell keeper’s wife keeps one good dress for his funeral. She has worn it eleven times. She will not wear it a twelfth. “When we put him down he comes up with a different face. I want to know who it is I’m washing for.”',
  'A woman with a pair of wire cutters lets you into a back room lined in old carousel mirrors. “For each ferry token they give a child to ride in the belly of the horse, I have to sign my house over to them. I’ve got five children and one house.”',
  'The boy mates on Lemon Prison had a game. Each would invent some new symptom and see how long it took the surgeon to certify him fit for duty. The record was half an hour for a head that had dropped off in a stiff breeze.',
  'The palace paid its divers a penny for every dead king they brought up. They brought up the first thirteen and discovered that the rest were made of salt. The last two men came up with their own hands bandaged in their mouths.'
]
const finish=[
  'A line of little bells runs the length of the cliff. Each ship on entering taps out the name of its master. The last one takes the better part of an hour. His mother gave him every name in the book.',
  'The new bank issues one ferry ticket to every child on the day it is born. The first baby across the river puts hers in her mouth and gums all the gold leaf off it.',
  'Nurse Benn locks the men from the insurance office in the old pest house for observation. “We need to know if this condition can be passed on to the young.”',
  'As the last of the statues dissolves, the boatmen pour the brine into the sea again. The lifeboats practise all through the white night, bending the blades of their oars.'
]
const voices=[
  'The first woman stands on the hatch and ties a strip of white rag round her arm. The same white flies from a washing line high up the cliff.',
  'The countinghouse opens for business in the usual way. Outside, somebody turns the key.',
  'Every cook on the waterfront takes her largest ladle out into the street. There is a fine rolling thunder on the lids of the pots.',
  'The bailiffs put out another boat. Beside the tiller sits a man holding a little model of a house. All the windows are lit.',
  'A black wreath passes from hand to hand among the office clerks. It comes out of the window in pieces.',
  'The clock runs down in the office above the stairs. The boy who winds it every morning is asleep on a coil of rope, his head on Petty’s knee.'
]
export function beginStop(f){
  // Lock the assistance in at launch. It does not take stores or favours.
  const relief=f.shares==='equal'||f.school
  return {n:0,seat:0,dest:0,food:needed.map((_,i)=>2+Number(relief||f.gov[i]?.rule==='feast')),
    open:[false,false,false,false],won:[0,0,0,0],
    cover:needed.map((_,i)=>!!f.spy[i]?.ally||!!f.gov[i]?.garrison),
    double:!!f.society||f.claim.filter(n=>n===2).length>=2}
}
const won=(d,i)=>d.won[i]>=needed[i]
const count=d=>needed.filter((_,i)=>won(d,i)).length
const next=i=>(i+1)%4
const prev=i=>(i+3)%4
export function strike(d,kind,index){
  const x={...d,n:d.n+1,seat:d.dest}
  for(const key of ['food','open','won','cover'])x[key]=d[key].slice()
  if(kind==='call'||kind==='both')x.open[index]=true
  if(kind==='both'){x.open[next(index)]=true;x.double=false}
  if(kind==='feed')for(const i of [index,next(index)])x.food[i]+=2
  const block=[],worked=[],empty=[],saved=[]
  for(let i=0;i<4;i++){
    if(!x.open[i]||won(d,i))continue
    if(!x.food[i]){empty.push(i);x.open[i]=false;continue}
    if(patrol[d.n].includes(i)&&i!==x.seat){
      if(x.cover[i]){saved.push(i);x.cover[i]=false}
      else{block.push(i);x.open[i]=false;continue}
    }
    x.food[i]--;x.won[i]++;worked.push(i)
    if(won(x,i))x.open[i]=false
  }
  const msg=[['Closed',worked],['Broken',block],['No food',empty],['Covered by locals',saved]]
    .filter(([,ids])=>ids.length).map(([word,ids])=>word+' · '+ids.map(portName).join(', ')).join('. ')
  return {x,msg:msg||'No closed shifts'}
}
const earned=f=>f.tickets.filter(Boolean).length
const bonds=f=>f.widows.filter(x=>x==='mutual').length
function ring(c,result){
  const f=c.f,{x,msg}=result
  f.stoppage=x
  c.log(voices[x.n-1]+' '+msg+'.')
  if(x.n<6&&count(x)<4)return
  const fresh=needed.map((_,i)=>i).filter(i=>won(x,i)&&!f.tickets[i])
  for(const i of fresh)f.tickets[i]=true
  f.stoppage=null
  c.log('The meeting breaks up. '+count(x)+' of four offices shut long enough to surrender their bonds. '+(fresh.length?'New certificates · '+fresh.map(portName).join(', ')+'. Visit those ports from the chartroom to decide their future.':'No new certificates. Old ones stand.')+' Negotiate a new stoppage whenever you like.')
  if(fresh.length)c.xp('heart',2)
  if(count(x)===4&&!f.walked){
    f.walked=true;c.mark('stoppage','Stopped every bell office on one tide')
    c.give('tideLadle')
    c.log('The whole sea is quiet. After the first hour the bell wives ask if anybody knows a song. The cooks give you a ladle blackened in the strike kitchen.')
  }
}
function board(c,add){
  const f=c.f,d=f.stoppage
  if(!d){
    add('walkOut','Call a six-watch stoppage',{group:'Bell wives',hint:'Win certificates for harbour relief. Keep earlier wins. No cost, no sea turns.'},()=>{
      f.stoppage=beginStop(f)
      c.log('“They only pay us for the men who drown,” says the keeper’s wife. “So we keep them down in bells and bring them up under different names. Do you know how much the insurers make on each of those names?”\n\nShe spreads out the list. “Close an office long enough and the house passes to the widows. Two bailiffs will try to break the lines. Get your ferry between us and one of them.”')
    })
    market(c,add,'widowRules','Ask about allies',()=>c.log('Equal shares or a school in the hold gives every district a third meal. A public kitchen does the same locally. An ally from the signal loft or a garrison will block one raid at home. Reinstating two sailors in the claims registry lets you call two neighbouring lines together once.'),{group:'Bell wives'})
  }else{
    for(const i of [prev(d.seat),d.seat,next(d.seat)])if(d.dest!==i)market(c,add,'guardHouse'+i,'Aim ferry at '+portName(i),()=>{
      d.dest=i;c.log('The ferry will cover '+portName(i)+' at the bell.')
    },{group:'Lifeboat ferry',hint:'Set the guard before ringing. One harbour along the ring or stay. Protects a line from the bailiffs.'})
    const offer=(kind,i,label,group)=>{
      const result=strike(d,kind,i)
      add('stop'+kind+i,label,{group,hint:'Ring one watch. '+result.msg+'.'},()=>ring(c,result))
    }
    for(let i=0;i<4;i++){
      if(won(d,i)||d.open[i]||!d.food[i])continue
      offer('call',i,'Walk out at '+portName(i),'Stop the bells')
      if(d.double&&!won(d,next(i))&&!d.open[next(i)]&&d.food[next(i)])offer('both',i,'Call '+pairs([i,next(i)]),'Sailors’ society · once')
    }
    for(let i=0;i<4;i++)if(!won(d,i)||!won(d,next(i)))offer('feed',i,'Two meals each · '+pairs([i,next(i)]),'Strike kitchen')
    offer('watch',0,'Keep the lines out','Stop the bells')
    market(c,add,'breakStrike','Call off this stoppage',()=>{
      f.stoppage=null;c.log('The women put the white scraps away for another day. No new certificates.')
    },{group:'Bell wives',hint:'Lose progress on these six watches only.'})
  }
  walk(c,add,'strikeDoor','Go back to the caisson barge','tideDredge','The ferryman takes you to the barge. The clock in the office waits.')
}
function office(c,add){
  const f=c.f,i=f.port
  if(!f.tickets[i])return
  const group=owners[i]
  if(f.widows[i]){
    if(f.widows[i]==='mutual'&&(i===1||i===2)){
      const waits=f.reliefWatch[i]+3-f.watch
      add('reliefHouse',i===1?'Collect the post at the bank':'Visit the infirmary',{group,hint:bonus[i],disabled:waits>0?'Return after '+waits+' sea turns':''},()=>{
        f.reliefWatch[i]=f.watch
        if(i===1){
          f.papers++;cheer(f,1)
          c.log('The teller gives you a mailbag and the news that you have a small but very healthy savings account. One spirit.')
        }else{
          cheer(f,6);repair(f,6)
          c.log('The night shift have taken the ship apart in their spare hours and put it back together with clean sheets in every berth. Full spirit and six hull.')
        }
      })
    }
    return
  }
  if(!f.widowVisit[i]){
    market(c,add,'interviewHouse','Hear the claim on '+owners[i],()=>{
      f.widowVisit[i]=true;c.log(tell[i]+' The insurance office will buy the certificate back for ten marks. The wives are offering a share of what they build.')
    },{group:'Bell wives',hint:'Choose later whether to sell this bond or found a mutual.'})
    return
  }
  const sign=(key,label,hint,effect)=>add(key,label,{group,hint:hint+' Permanent.'},()=>{
    f.widows[i]=key;effect()
    if(bonds(f)===4){
      c.mark('mutual','Turned all four insurance houses over to the bell wives')
      f.favors.push('Bell wives','Bell keeper')
      c.log('For a week there is an argument over what to do with the last of the money. At the end of it the women buy a house big enough for everybody to come home to at once. Two favours in the chartroom.')
    }
  })
  sign('mutual','Set up the mutual',bonus[i],()=>{
    if(i===0){
      if(f.gov[0]){f.gov[0].mood=5;f.gov[0].garrison++}
      else f.gates[0]=true
    }
    c.log(finish[i]+' '+bonus[i]);c.xp('heart')
  })
  sign('broker','Sell to the insurers','Gain 10 marks. Reduce pursuit by two. Forfeit this mutual.',()=>{
    pay(f,10);wanted(f,-2)
    c.log('They take down the house sign after dark. By breakfast another bell is hanging in the doorway and a little queue of men have formed under it. Some are carrying bundles of freshly washed clothes.')
  })
}
function scene(c){
  const f=c.f
  if(c.at!=='tideWalkout')return
  const d=f.stoppage
  if(!d)return 'Bonds '+earned(f)+'/4. Visit each port from the chartroom to settle.\n\n'+owners.map((s,i)=>s+' · '+(f.widows[i]|| (f.tickets[i]?'awaiting you':'held by the insurers'))).join('\n')
  return 'Watch '+(d.n+1)+'/6. Ferry '+portName(d.seat)+' → '+portName(d.dest)+'. Bailiffs at '+pairs(patrol[d.n])+'.'+(d.n<5?' Next · '+pairs(patrol[d.n+1])+'.':'')+
    '\n\n'+needed.map((goal,i)=>portName(i)+' · '+d.won[i]+'/'+goal+' · '+(won(d,i)?'won':(d.open[i]?'out':'working')+' · '+d.food[i]+' meals'+(d.cover[i]?' · local cover':''))).join('\n')+
    '\n\nAim the ferry, then ring by calling a line, feeding a pair or waiting. Each line stays out for one closed shift per meal until empty or broken by a bailiff. Closed shifts still count. Win all four together for the cooks’ prize.'
}
const clean=[start,t('barge liftringer heave2 heave5 heave8 coastLift coastLift coastLift lifthorse coastLift coastLift heave8 coastLift heave5 coastLift coastLift wives walkOut')]
const strikeAll=[clean,t('stopcall0 guardHouse3 stopcall3 guardHouse0 stopcall1 guardHouse1 stopcall2 stopfeed0 guardHouse2 stopfeed1 strikeDoor offBarge map')]
const mutual=i=>t('port'+i+' interviewHouse mutual '+(i===1||i===2?'reliefHouse ':'')+'chart')
export default {
  places:{tideWalkout:place('The Bell Wives’ Room','Four insurance houses in a ring. A little ferry with an enormous funnel. From a line strung across the room hang the coats in which men have been buried at sea.')},
  items:{tideLadle:{name:'Strike kitchen ladle',slot:'offhand',traits:{heart:2,guard:1,haul:1},tags:'metal iron tool',value:14,desc:'A thousand people fed off the bright side. A hundred others heard the dark side on the boiler house gates.'}},
  init:()=>({tickets:[false,false,false,false],widows:['','','',''],widowVisit:[false,false,false,false],reliefWatch:[-3,-3,-3,-3],stoppage:null,walked:false}),
  scene,
  tests:[
    {name:'a six-watch walkout with one ferry',steps:[strikeAll,[0,1,2,3].map(mutual)],check:c=>c.done('tide:mutual')&&c.f.papers===1&&c.f.gates[0]&&c.f.watch===2&&c.has('tideLadle')},
    {name:'a broker at the bank',steps:[strikeAll,t('port1 interviewHouse broker')],check:c=>c.f.widows[1]==='broker'&&c.f.chest>=20},
    {name:'break a picket and return',steps:[clean,t('stopcall1 strikeDoor wives stopcall2 stopwatch0 stopwatch0 stopwatch0 stopwatch0 walkOut breakStrike')],check:c=>!c.f.stoppage&&!c.f.tickets[1]}
  ],
  actions(c,add){
    const f=c.f
    if(c.at==='tideDredge'&&Object.keys(f.latched).length>=2)walk(c,add,'wives','Meet the bell wives','tideWalkout','The women sit with their backs to the warm wall of a boiler. Half of them are wearing black. You recognise the husbands of three of them on the barge.')
    if(c.at==='tideWalkout')board(c,add)
    if(c.at==='tideHarbour')office(c,add)
    if(c.at==='tideMap'&&f.widows[3]==='mutual'&&f.threat!=null&&!f.rescueDelay)market(c,add,'delayFleet','Send the Vesper lifeboats',()=>{
      f.rescueDelay=true;f.due++;c.log('The lifeboats fly a distress flag off the headland. A whole squadron has to turn back to help. One extra sea turn before the attack.')
    },{group:'Bell wives',hint:'Delay the threatened attack for one sea turn. Once per attack.'})
  }
}
