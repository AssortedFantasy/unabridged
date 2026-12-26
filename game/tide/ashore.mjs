import {cheer,has,market,pay,place,start,t,wanted} from './sea.mjs'
import {recruit} from './loft.mjs'

function agree(c,id,msg){
  const f=c.f,i=f.port
  f.local[i]=id
  if(f.gov[i])f.gov[i].mood=5
  c.xp('heart',2)
  c.log(msg+' The signal loft here will be easier to enter.'+(f.gov[i]?' Local mood rises to 5.':''))
  if(f.local.every(Boolean))c.mark('locals','Made a name on every wharf')
}
const stories=[
  ['The seventh painting','“They paint out the names every year. Now tell me why the whitewash is always deeper than the names and shallower than last year’s whitewash. Go on.” Mave presses a jar to your ear. “Every year they cut them again. From inside.”'],
  ['The day Roan changed sides','“The customs men stole the iron from our dead. Helmets and spoons and everything. They made a lovely little fortune. Then on the anniversary of the battle every gun in the port walked up here by itself, got in the river and floated away.”'],
  ['A shell for a summer','“When Mother went into the sheds they gave me a bucketful. Put one in the pail every morning, they said, and when you’ve filled it she’ll be finished. The man with the bag comes and takes a handful out every evening.”'],
  ['Leave denied','“I had an hour’s leave before the battle. A hundred years I’ve had it, going on a hundred and forty. Some of the lads have their whole leave to come. The ones with long memories, they’re in a bad way.”']
]
function pale(c,add){
  const f=c.f
  if(!f.listened)add('jar','Ask the jar for a name',{},()=>{
    f.listened=true
    c.log('A small voice with an enormous echo. “Able Seaman Breeze, served on the penny frigate Glory, rated as a volunteer although I have made my position quite clear.” Mave lifts the lid. “He’s not dead, you understand. He’s just on the other side of the day.”')
  })
  else if(!f.local[0]){
    add('cutNames','Cut Breeze a door',{hours:5,hint:'Gain a shell horn. Send one sailor home.'},()=>{
      agree(c,'door','You follow the shape of the letters with the point of a chisel. At the last stroke an arm reaches out, seizes the chisel and pulls a very thin man after it. “For my wife,” he says, handing you a shell. “No, wait. She’ll have had enough of the sea.”')
      c.give('tideHorn')
    })
    add('paperNames','Print the entire roll',{hint:'Spend ink or show a copy of the muster. Receive two favours.',cost:f.seenRoll?{}:{ink:1}},()=>{
      agree(c,'print','The list runs to eleven hundred sheets. At the far end of the harbour a printer is teaching a crowd to shout the names in unison. At the near end, hands are already coming through the wall.')
      f.favors.push('Pale','Glory')
    })
  }
}
const weights=[2,3,4,5]
function roan(c,add){
  const f=c.f
  if(f.local[1])return
  const net=f.scrap.reduce((s,i)=>s+weights[i],0)
  for(const [i,label] of ['cap','cup','boot','shield'].entries()){
    const held=f.scrap.includes(i)
    market(c,add,'magnet'+i,(held?'Release ':'Catch ')+label+' · '+weights[i]+' lb',()=>{
      if(held)f.scrap=f.scrap.filter(n=>n!==i)
      else f.scrap.push(i)
      c.log(held?'It drifts downstream a little way and then comes circling back.':'The magnet leaps out of your hand. A rusty '+label+' hangs on the end of the chain.')
    })
  }
  add('hoist','Raise the memorial guns',{disabled:net===8?'':'Balance the 8 lb counterweight',hint:'Win the foundry for the fleet. Gain two hull capacity and two iron.'},()=>{
    f.arsenal=true;f.hull+=2;c.give('iron',2)
    agree(c,'foundry','The guns rise in a long, dripping column like soldiers on parade. A very old iron pot brings up the rear. They march into the foundry. The new master will cast plates for your hull if you can persuade the pot to go back to being a pot.')
  })
  if(net>=9)add('scrap','Sell the caught iron',{hint:'Keep 8 marks. The memorial stays under water.'},()=>{
    pay(f,8)
    agree(c,'iron','A company of children offers you a purse of old coins. With the end of a pole they prod the iron away. Downstream two more children are spreading a net outside the factory gates.')
  })
}
function scald(c,add){
  const f=c.f
  if(f.timebook===1)market(c,add,'pressure','Read the scrap from the knife',()=>{
    c.log('The woman has scratched two little lines above each of the three air bags. On the caisson barge, raise a wreck of the Undertaking through 2 / 2 / 2. Or board one and demand the book for parole.')
  })
  if(f.timebook===2){
    const local=f.local[2]
    const gates=!local&&!f.gov[2]&&!f.gates[2]
    const benefit=gates?'Open Scald to surrender without pursuit.':local==='settle'?'Recover your 3 marks and earn a favour. The cook stays.':'Earn a favour and remove 2 pursuit.'
    add('timebook',local?'Claim the missing wages':'Discharge the fifty roofs',{hint:benefit},()=>{
      f.timebook=3
      c.mark('timebook','Restored the stolen summers at Scald')
      c.log('A little girl puts a shell into each hole on her mother’s page. By the end of the first row the bucket is empty. By the end of the second, the man with the bag is bringing her shells.')
      if(!local)agree(c,'days','One by one, the foremen bring the fifty keys down to the beach. Nobody goes near the locks. The doors have all been open for years.')
      if(gates){
        f.gates[2]=true
        c.log('The guard on the sea gate looks for his own mark in the book. “Ah,” he says. He takes off his belt and hangs it on the gate. You can accept the surrender in the harbour.')
      }else{
        f.favors.push('Timekeepers')
        if(local==='settle'){
          pay(f,3)
          c.log('The cook has you open your mouth. Three marks under your tongue, cold as ice. “Did you think I’d let you pay for a meal in my house?” Her kitchen owes you a favour.')
        }else{
          wanted(f,-2)
          c.log('By sundown the paymaster has acquired a personal escort of a hundred sailors. They have unfurled your wanted posters to add up their back pay on the blank side. One favour, pursuit down two.')
        }
      }
    })
  }
  if(!f.local[2]){
    add('strike','Raise the sheds in a strike',{hint:'Stop the boilers. Gain two favours and 2 pursuit.',disabled:f.freed||f.gov[2]||has(c,'sailPeal')?'':'Board a prison ship intact, govern Scald or carry the silver whistle'},()=>{
      agree(c,'strike','One by one the pillars of steam collapse. In the sudden, appalling quiet you hear somebody crying. The child is pouring out the bucket. Her mother is on her knees trying to catch every shell as it falls.')
      wanted(f,2);f.favors.push('Scald','Salt')
    })
    add('settle','Buy the whole family’s time',{hint:'Spend 3 marks. Gain a packet of brine and the cook’s services.',disabled:f.chest<3?'Need 3 marks':''},()=>{
      pay(f,-3);c.give('salt',3)
      agree(c,'settle','It takes till evening to get a receipt. The mother cooks at the boilers. She salts you a little packet of ice for the road. “I’ll come out to the ship and see you right, every time you call.”')
    })
  }
  if(f.local[2]==='settle')add('stew','Eat with the cook',{hours:3},()=>{
    cheer(f,2);c.heal(6)
    c.log('It takes her two tries to get the spoon all the way down to the bottom of the pot. The hands eat until they can’t bend over.')
  })
}
function vesper(c,add){
  const f=c.f
  if(f.local[3])return
  add('send','Find the pensioner a ferry',{hint:'Send him to the free ports. His old commission counts as a bounty.',disabled:f.favors.length||f.exiles?'':'Offer asylum by law or spend a favour'},()=>{
    if(!f.exiles)f.favors.pop()
    f.services++
    agree(c,'ferry','The old man puts his fiddle into the hands of a woman in the boat. He has had a long time to think what he wants to do first on the other side. “Get me a checked shirt,” he says. “Blue, if there’s one.”')
  })
  add('listen','Spend the hour with him',{hours:1,hint:'Learn an old naval salute that weakens the admiral.'},()=>{
    agree(c,'salute','You sit through the performance in its entirety. At the end he bows to a spot in the empty street. “There he goes. Two fingers on the brim, one on the eye. If you ever have to fight him, give him that. He always stops to count.”')
  })
}
export default {
  items:{tideHorn:{name:'Shell of the Glory',desc:'A volunteer’s parting present. Heard distinctly on both sides of the Knife Tide.'}},
  init:()=>({scrap:[],heard:[false,false,false,false]}),
  scene(c){
    if(c.at!=='tideStreet')return
    const f=c.f,i=f.port
    if(f.local[i])return [
      f.local[0]==='door'?'Breeze has taken up painting on his own account. He does the sky very well.':'On Sunday the cliff is covered with families teaching one another to read.',
      f.local[1]==='iron'?'The foundry has a new owner, aged eleven.':'At each noon tide the memorial guns fire a silent salute.',
      f.local[2]==='days'?'A girl is teaching the former gate guard to count. She pays him a shell for every mistake.':f.local[2]==='strike'?'Low grass has begun to grow between the tiles of the cooling floor.':'Outside the sheds somebody has planted fifty little shells in the pattern of a heart.',
      f.local[3]==='salute'?'He knows you now. As soon as you appear on the steps he begins to play.':'The old man’s place has been taken by a young woman selling checked shirts.'
    ][i]
    if(i===1&&f.heard[i])return 'The memorial guns rest on a balance. Match the counterweight to free them. Magnet · '+f.scrap.reduce((s,j)=>s+weights[j],0)+'/8 lb.'
  },
  actions(c,add){
    if(c.at!=='tideStreet')return
    const f=c.f,i=f.port,[title,msg]=stories[i]
    if(!f.local[i])market(c,add,'history'+i,title,()=>{
      f.heard[i]=true;c.log(msg)
    })
    if(f.heard[i])[pale,roan,scald,vesper][i](c,add)
  },
  tests:[
    {name:'stories of the four harbours',steps:[start,t('map port0 streets history0 jar cutNames harbour chart port1 streets history1 magnet1 magnet3 hoist harbour chart port2 streets history2 settle stew harbour chart port3 streets history3 listen')],check:c=>c.done('tide:locals')&&c.f.arsenal},
    {name:'the tide goes out',steps:[start,t('map port0'),recruit,t('streets history0 jar paperNames harbour chart port1 streets history1 magnet2 magnet3 scrap harbour chart port3 streets history3 send')],check:c=>c.f.services===1}
  ]
}
