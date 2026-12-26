// The first cattle decision yields three very different futures. A blind
// return auction, an insurance fraud or ageing wheels by riding them through ice.
import {at,side} from './river.mjs'
export const herdItems={
  glacierTeam:{name:'Matched grey span',slot:'mount',traits:{haul:4,might:2},tags:'mount cattle',desc:'They start on the same foot and stop to scratch one another’s backs.'},
  glacierHeifer:{name:'Nettle’s nurse',slot:'mount',traits:{heart:2,warmth:2},tags:'mount cattle',desc:'She half closes her eyes at the sight of a sweater.'},
  glacierTicket:{name:'Mere’s blue ticket',slot:'charm',traits:{guile:2,stealth:2},tags:'paper',desc:'The keeper of the cattle pens has stamped it with the wrong end of the stamp.'},
  glacierTruck:{name:'Truck of ice cheese',tags:'food dairy',value:6,desc:'A full wheel of sharp, white cheese. Give to the cook on the Oatcake for six servings.'},
  glacierKnife:{name:'Rind saw',slot:'hand',traits:{blade:2,craft:1},tags:'tool knife steel',desc:'A copper handle big enough to take in both hands, a blade like the first sliver of moon.'}
}
const lots=[
  ['Old Dung','A pedigree bull past his best. The smith wants him for his horns.'],
  ['Hettie','One of the two greys. Her yoke runs crooked without her sister.'],
  ['Roe','The nurse. She pricks her ears every time Coe makes a noise.'],
  ['Bonnet','The second grey. She has a bonnet.'],
  ['King','A pied bull calf, not three months old. He tacked himself onto the end of the line and nobody has the heart to put him out.']
]
const rival=[
  ['Hebe the baker',15,[5,6,2,7,4]],
  ['Brass the smith',13,[6,3,6,2,5]]
]
const bids=s=>rival.map(([,,w],j)=>Math.min(s.purse[j],w[s.i]+Number(s.i===3&&s.to[1]===j)*3+Number(s.i===4&&s.to[2]===j)*2))
const crimes=['Walked through the cut','Went down a hole','Sold to the cook','Still at pasture']
const checks=s=>[
  ['The gate boy remembers one more head than the cook saw.',s[0]===s[2]+1],
  ['Two halters came up empty on the drag. Just two.',s[1]===2],
  ['The cook’s bill covers two or three cattle.',s[2]===2||s[2]===3],
  ['Coe counts the grazing beasts in pairs. At least two pairs.',s[3]>=4&&s[3]%2===0]
]
// The Press and the lamp on Horse pass one another every six beats.
const press=59,lamp=50
const lit=t=>at(press,t)===at(lamp,t)
const printFace=t=>side(at(press,t))
function nextLight(f){
  let t=f.t
  while(!lit(t)||f.print===printFace(t))t++
  return 'Press · '+(printFace(t)==='sky'?'dry':'wet')+' copy in the light of the Horse lamp · '+printFace(t)+' · '+(t===f.t?'now':'beat '+t+' (in '+(t-f.t)+')')+'.'
}
const wheels=[
  ['Spring butter',3,2,1,'The woman on the steps wants something mild enough for a baby.'],
  ['Brass eye',1,4,2,'The keeper of the gold mask wants to hear it ring when she raps it with a nail.'],
  ['The high blue',2,4,3,'Four hours in the cold and two glimpses of air. A ropy, unctuous cheese that can climb the inside of a jar.'],
  ['Twice round',3,5,4,'For the wedding. Soft at the centre, harder outside. Twenty-four people are bringing knives.']
]
const marks=f=>f.rinds?.length||0
export function herdText(c){
  const f=c.f,s=f.auction
  if(f.p===76&&s){
    return [
      'Lot '+(s.i+1)+' · '+lots[s.i].join('. '),
      'Coe’s credit '+s.money+' · '+rival.map(([n],j)=>n+' '+s.purse[j]).join(' · ')+'. Highest bid pays its own price. They take ties. A rival with Hettie pays up to three extra for Bonnet. Roe raises their bid for King by two.',
      'Buy Hettie and Bonnet for a matched span, Roe for Nettle’s nurse or both if you can. The pens close after five lots. You can practise the sale again until you sign.',
      s.to.map((j,i)=>lots[i][0]+' → '+(j===2?'Coe':rival[j][0])).join(', ')
    ].filter(Boolean).join('\n\n')
  }
  if(f.p===55&&f.claim)return [
    'The insurance man has his foot in a pail. Mere thinks you have time to explain where all thirteen cattle went. Pick a line and shift one animal from the next line to it. The last takes from the first.',
    f.claim.map((n,i)=>crimes[i]+' '+n).join(' · '),
    checks(f.claim).map(([k,p])=>(p?'Agrees · ':'Disputed · ')+k).join('\n'),
    f.copy?'First copy · '+f.copy.join(' / ')+'. Can you make a different count agree with every witness?':'Coe puts a nail between the two sheets. “Do the two copies have to be the same?”'
  ].join('\n\n')
  if(f.appeal)return (f.print?'One impression taken. ':'Two counts for a single herd. ')+nextLight(f)+' Print both faces to clear Coe and keep the fee.'
  if(f.wheel){
    const {i,sun,dark,fold}=f.wheel,[n,s,d,k]=wheels[i]
    return n+' · daylight '+sun+'/'+s+' · cave '+dark+'/'+d+' · turns '+fold+'/'+k+'. Each beat counts the landing face. Cut anywhere once all counts match. Stop ageing before leaving the river.'
  }
  if(!f.hadCase&&f.outcome){
    return {milk:'The dairy at Tongue needs a rider for its first cheese.',fair:'At the cattle fair Coe has credit enough to buy back a little of the herd.',hide:f.p===55?'A man with a ledger stands on one leg at the rail. Mere is waiting for you to balance the account.':'An insurance man is after Mere on Cloud. Get to the Butcher before he gets his boot back.'}[f.confessed?'milk':f.outcome]
  }
  return ''
}
function auction(c,add){
  const f=c.f,s=f.auction,group='Return auction',z={group,hours:0}
  if(!s){
    if(f.closed)return false
    if(f.results){
      const [team,nurse]=f.results
      if(team||nurse)add('sign','Sign for '+[team&&'the greys',nurse&&'the nurse'].filter(Boolean).join(' and '),{group,hint:'Close the sale for good. Keep the new mounts.'},()=>{
        f.closed=true;f.results=null
        if(team)c.give('glacierTeam')
        if(nurse)c.give('glacierHeifer')
        c.mark('buyer','Bought back a family at the fair')
        c.log('Coe signs with each of her names, which takes some time. The auctioneer is wiping the board when Nettle comes over to him and pushes her forehead insistently under his elbow. “I never thought you were going to let her go,” he says.')
      })
    }
    add('bid','Try the bidding with Coe',{group,hint:'Five lots. Use her credit. No personal funds at risk.'},()=>{
      f.auction={i:0,purse:[15,13],money:22,to:[]};f.hadCase=true;f.results=null
      c.log('Coe has a fistful of small white tickets. “If I gave the man his money back,” she says, “I’d have to give him that stupid rosette as well.” She wants to buy back the two greys and the woman who nursed Nettle. Work it out with her before the hammer falls.')
    })
    return false
  }
  const prices=bids(s)
  for(let j=0;j<2;j++)add('read'+j,'Read '+rival[j][0],{group,hours:c.rank('guile')>=2?0:1,hint:'Learn the exact sealed bid.'},()=>{
    c.log(rival[j][0]+' has written '+prices[j]+' on the slate. The chalk mark is still fresh on a cuff.')
  })
  for(let amount=0;amount<=Math.min(s.money,11);amount++)add('offer'+amount,amount?'Bid '+amount+' tickets':'Let this one go',{group:amount<6?'Low bids':'High bids',hours:0},()=>{
    const j=amount>Math.max(...prices)?2:prices[1]>prices[0]?1:0,n=j===2?amount:prices[j]
    if(j===2)s.money-=amount
    else s.purse[j]-=n
    c.log(lots[s.i][0]+' to '+(j===2?'Coe':rival[j][0])+' for '+n+'.');s.to.push(j);s.i++
    if(s.i===5){
      f.results=[s.to[1]===2&&s.to[3]===2,s.to[2]===2];f.auction=null
      c.log('The hammer falls against Coe’s knee. '+(f.results.some(Boolean)?'Sign at the fair to keep '+[f.results[0]&&'the greys',f.results[1]&&'the nurse'].filter(Boolean).join(' and ')+', or try again.':'No pair and no nurse. Revise the bidding.'))
    }
  })
  add('walk','Put down the tickets',z,()=>{f.auction=null;c.log('Coe saves her tickets for another try.')})
  return true
}
function insurance(c,add){
  const f=c.f,s=f.claim,group='Insurance',z={group,hours:0}
  if(f.closed)return false
  if(!s){
    add('claim','Balance Mere’s account',z,()=>{
      f.claim=[2,4,4,3];f.hadCase=true
      c.log('Mere has put a pail of hot wax under the rail where the inspector likes to rest his foot. He has drawn up an inventory in duplicate. You have both copies. The damp one is in your handwriting.')
    })
    return false
  }
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    add('shift'+i,'Add one · '+crimes[i],{...z,hint:'Take from '+crimes[j]+'.',disabled:s[j]?'':'No cattle on the donor line.'},()=>{
      s[i]++;s[j]--;c.log(s[i]+' · '+crimes[i]+'.')
    })
  }
  const valid=checks(s).every(a=>a[1])
  if(!f.copy)add('copy','Put one copy aside',{...z,hint:'Keep these numbers. Try another account on the second sheet.',disabled:valid?'':'Resolve the disputed lines.'},()=>{
    f.copy=[...s]
    c.log('Coe hangs the sheet over the rail to dry. Through the paper you can see the stitching on the back of her glove.')
  })
  else add('compare','Take both accounts to the Press',{group,hint:'Use the Horse lamp on each face. Keep the fee and save the herd if both copies print. Give up the blue ticket.',disabled:!valid?'Resolve the disputed lines.':f.copy.every((n,i)=>n===s[i])?'Find a different count that fits.':''},()=>{
    f.copy=null;f.claim=null;f.appeal=true;f.target=press;f.face=''
    c.log('“You took my wages on a count like that,” the inspector says to Mere. “Three times.”\n\nThe boy on the Press will set the figures for you. To print them in salt ink, wait on the Press until the Lamp on Horse comes alongside. Print the wet copy in the cave and the dry one in the sky, in either order.')
  })
  add('file','Stamp the false declaration',{group,hint:'Protect Mere. Keep the blue ticket for guile and stealth.',disabled:valid?'':'Resolve the disputed lines.'},()=>{
    f.copy=null;f.claim=null;f.closed=true;c.give('glacierTicket');c.mark('fraud','Forged the count of the drowned herd')
    c.log('The inspector struggles out of the pail. He reads the sheet on one foot. On the way out he passes a large brown cow with a white streak on its forehead where the rain has got in. He takes his hat off to her.')
  })
  add('return','Name the sellers and pay back the fee',{group,cost:{coin:25},hint:'Clear Coe. The cattle go to Tongue for milk. Opens cheese riding.'},()=>{
    f.copy=null;f.claim=null;f.hadCase=false;f.confessed=true;c.mark('admit','Returned the price of the herd')
    c.log('The inspector rests a boot on his own knee. “It came out of my wages,” he says very quietly. “The last three lots came out of my wages as well.” He won’t take Coe’s name. Together you wash the paint off the cows.')
  })
  add('pail','Hide the papers',z,()=>{f.copy=null;f.claim=null;f.hadCase=false;c.log('Mere starts a fresh pail of wax. You’ll have to start again.')})
  return true
}
function expose(c,add){
  const f=c.f
  if(f.target!==press||f.face)add('press','Set the pilot to the Press',{group:'Insurance',hours:0},()=>{
    f.target=press;f.face='';c.log(nextLight(f))
  })
  if(f.p!==press)return
  const face=printFace(f.t)
  add('print','Print the '+(face==='sky'?'dry':'wet')+' copy',{group:'Insurance',hint:'Each face needs one impression. Riding a beat keeps you on the Press.',disabled:f.print===face?'Already printed on this face.':lit(f.t)?'':'Wait for the Lamp on Horse.'},()=>{
    if(!f.print){
      f.print=face
      c.log('The flame licks the paper. Alongside the cook’s bill a little column appears, every figure red. “Those are the deductions,” the boy says. “Leave a space for the other lot.”')
      return
    }
    f.appeal=false;f.print=null;f.hadCase=false;f.confessed=true;f.target=null;f.face=''
    c.mark('copies','Printed two accounts of one herd')
    c.log('Every copy of WATER RISING carries the two counts on the back. When the first one gets to the cattle fair, the auctioneer reads them out. He does voices. People send for chairs.\n\nThe company buys the silence of the inspector for three years’ back wages. He spends the first year buying thirteen brown cows for Tongue. “Finders keepers,” he says when you offer him the fee. Coe is already up to her elbows in milk.')
  })
}
export function mature(f,old,now){
  const w=f.wheel
  if(!w)return
  w[now==='sky'?'sun':'dark']++
  if(old!==now)w.fold++
}
function dairy(c,add){
  const f=c.f,w=f.wheel,group='Riding the rind'
  if(w){
    const [name,s,d,k]=wheels[w.i]
    if(w.sun===s&&w.dark===d&&w.fold===k)add('cut','Cut the '+name,{group,hint:'A truck of ice cheese. First recipe earns 5 coin.'},()=>{
      c.give('glacierTruck')
      if(!f.rinds.includes(w.i)){f.rinds.push(w.i);c.give('coin',5)}
      f.wheel=null;c.log('A faint whistle as the wire enters the cheese. '+wheels[w.i][4]+' The clerk puts a whole spare wheel in your hands.')
      if(marks(f)===4&&c.mark('rind','Aged four cheeses on the Pother')){c.give('glacierKnife');c.log('The dairy gives you its own saw, solemnly wrapped in a slice of bread.')}
    })
    add('skim','Send the curd back',{group,hours:0,hint:'Abandon this wheel. Start again at Tongue.'},()=>{f.wheel=null;c.log('Good for a pot of soup. Somebody always wants it.')})
    return
  }
  if(f.p!==85)return
  const wait=(28-f.t%18)%18
  for(const [i,[name,s,d,k]] of wheels.entries())add('age'+i,(f.rinds?.includes(i)?'Repeat ':'Start ')+name,{group,hours:wait+1,hint:s+' daylight, '+d+' cave, '+k+' turns exactly. Start after '+wait+' beats. No lift or long rides.'},()=>{
    f.t+=wait
    f.hadCase=true;f.rinds??=[];f.wheel={i,sun:0,dark:0,fold:0}
    c.log('The dairy is afloat on three kitchen tables tied at the legs. A cherry-handed woman presses the curd into its little travelling case. '+wheels[i][4])
  })
}
export function herd(c,add){
  const f=c.f
  if(f.appeal){expose(c,add);return false}
  if(f.outcome==='fair'&&f.p===76)return auction(c,add)
  if(f.outcome==='hide'&&f.p===55&&!f.confessed)return insurance(c,add)
  if(f.outcome==='milk'||f.confessed)dairy(c,add)
  return false
}
