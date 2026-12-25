import {names,home,districts,free,deny,pay,income,open,show,owned,friends,sum,liking,seq} from './town.mjs'

const bills=[
 ['The penny ceiling','Cap rents at 3. End penalties and bonuses from tariffs.','The lady of the Long Mirror has forty yards of curtains cut down and made into pockets. Each holds exactly three faces.'],
 ['The wet sleeve','Washers earn 3 more per shift. Lower three floors earn 3 more at settlement.','Min marches down the public stair in a new pair of boots. She carries the old pair by their laces over a shoulder. A hundred people walk behind her under a banner sewn from old cuffs.'],
 ['A public lift','Open travel between all six floors to everyone.','It takes half an hour for the first passenger to arrive. An old lady who has always wanted to look down her own chimney.'],
 ['A soft landing','The city covers half your total insurance claims, rounded down.','The chamber fills with the quiet hiss of feathers settling into a gigantic bolster. A handler at the door asks for volunteers.'],
 ['A fresh page','Cancel all outstanding personal loans and bank debt on passage.','Paper dogs all over the city put their noses to the moon and howl. When the sound dies down, their coats are pure white.'],
 ['The public purse','Move 4 faces from each top-floor household to its opposite in the Well every rent night.','The upper air takes on a silver sheen. In the Well the hens begin to lay money.']
]
const instincts=[
  (f,i)=>!f.deeds.includes(i) && home(f,i)<=2,
  (f,i)=>home(f,i)<2 || i===6,
  (f,i)=>home(f,i)<2 || i===8,
  (f,i)=>!!f.cover[i] || [1,4,7,8].includes(i),
  (f,i)=>!!f.loans[i] || [0,1,2,4].includes(i),
  (f,i)=>home(f,i)===0 || [3,5,6].includes(i)
]
function reason(f,k,i) {
  if(f.paths[i]===2) return 'proxy'
  if(f.proxies[i]) return 'pledge'
  if(f.trust[i]>=3) return 'friend'
  if(f.reign===2 && home(f,i)===0 && f.trust[i]>=0) return 'street mandate'
  if(f.trust[i]>=0 && instincts[k](f,i)) return 'interest'
  return ''
}
function count(f,k) {
  return names.filter((_,i)=>reason(f,k,i)).length
}
const privileges=[
  'Sponsor your own tenants for one face each.',
  'Well households with nonnegative trust support your bills.',
  'Two extra beats on every parcel run.',
  'Pass two laws per quarter.'
]
const mandate = f=>[
  ['Keeper of rents',owned(f)>=3,'Hold three deeds.'],
  ['Speaker for the street',friends(f)>=6 || sum(f.places)>=3,'Win six friends or give away three streets.'],
  ['Master of trades',f.mastery.every(x=>x>0),'Deliver three parcels in one run, make an exact fit and sign three policies at once.'],
  ['First minister',sum(f.laws)>=3,'Pass three bills.']
]
export function skyScene(c) {
  const f=c.f
  if(f.menu==='vote') {
    const k=f.motion
    return bills[k][0]+' · '+count(f,k)+' of 12. Seven votes required. Standing proxies and friends support every bill. A pledge lasts until rent night.\n'+
      names.map((name,i)=>name+' ('+(reason(f,k,i)||'against')+')').join(' · ')
  }
  return (f.reign?'You hold the seal as '+mandate(f)[f.reign-1][0]+'. '+privileges[f.reign-1]:'The silver chair is empty. Choose a mandate to succeed the Elector, or build a majority first.')+
    '\nPassed: '+(bills.filter((_,k)=>f.laws[k]).map(x=>x[0]).join(', ')||'none')+'.'+(f.reign===4?'':' One successful motion per quarter.')
}
export function sky(c,add) {
  const f=c.f
  bills.forEach(([title,text],k)=>{
    if(f.laws[k]) return
    add('move'+k,title+' · '+count(f,k)+'/12',{...free,group:'Propose a bill',disabled:(f.reign===4?f.extraBallot:f.ballot)===f.season+1?'No more votes this quarter':'',hint:text},()=>{
      f.motion=k; open(f,'vote')
    })
  })
  if(!f.reign) mandate(f).forEach(([office,ok,qualification],k)=>{
    add('chair'+k,'Stand as '+office,{group:'The silver chair',hours:2,disabled:ok?'':qualification,hint:'Open the treasury. Choose once for life. '+privileges[k]},()=>{
      f.reign=k+1
      c.mark(['keeper','speaker','trades','minister'][k],'Elected '+office)
      c.mark('elector','Took the silver chair in Twelve Towers')
      c.give('maskSeal')
      c.log('They dress you in the oldest conceivable garment. You find it is your first working shirt, now stiff with silver. Under the left armpit a man with no face hands you a tiny key.')
    })
  })
  if(f.reign) show(f,add,'vault','Open the treasury','vault','Look beneath the square mile.',0,'The silver chair')
}
export function vote(c,add) {
  const f=c.f,k=f.motion
  for(let i=0;i<12;i++) {
    if(reason(f,k,i)) continue
    const fee=f.reign===1&&f.deeds[home(f,i)]===12?1:Math.max(1,4+home(f,i)-Math.floor(c.rank('heart')/3)-Number(c.trait('speech')>=2))
    const group=i<6?'Left benches':'Right benches'
    add('pledge'+i,'Court '+names[i]+' · '+fee+'f',{
      group,hint:'Sponsor until rent night. Keep their confidence and trust.',disabled:deny(f,fee)},()=>{
      pay(f,fee,i)
      f.proxies[i]=1; c.log(names[i]+' nods to the clerk of the house.')
    })
    if(f.tips[i])add('threat'+i,'Threaten '+names[i],{
      group,hint:'Secure a pledge until rent night. Spend 1 confidence and lose 1 trust.'},()=>{
      f.tips[i]--; liking(c,i,-1); f.proxies[i]=1
      c.log('You only have to whisper the first few words. '+names[i]+' takes a seat on your side of the aisle, as far from you as possible.')
    })
  }
  add('pass','Call the division',{group:'Vote',disabled:count(f,k)<7?'Need seven votes':'',hint:bills[k][1]+' Permanent.'},()=>{
    if(f.ballot===f.season+1)f.extraBallot=f.season+1
    f.ballot=f.season+1; f.laws[k]=1
    if(k===4) {f.loans.fill(0);f.debt=0}
    c.mark('law'+k,bills[k][0]+' passed in Twelve Towers')
    if(sum(f.laws)===6) c.mark('session','Passed the six laws of the Mile')
    c.log(bills[k][2]); c.xp('heart',2); open(f,'sky')
  })
}

const clocks=[
  ['One hour each',[6,6,6,6,6,6],'equal','Start every household with equal cash once. Earn the glass level.',
   'The little hands on the clocks stand at six. All over the city, for a moment, the laundress and the lord have exactly the same length of afternoon. You spend yours with Min on a step, picking the stones out of your shoes.'],
  ['The long evening',[0,0,0,6,12,18],'night','Collect a one-time 56 faces. Earn the night crown.',
   'It is still tea time in the orchard when the chimneys go black at noon. At the uppermost window a woman holds her son against her shoulder, rocking him back and forth. You can watch for a very long time. He never quite grows up.'],
  ['The turn of the year',[12,10,8,4,2,0],'turn','Reverse the household fortunes once. Earn the backward watch.',
   'The boy on stilts reaches out a hand and catches the last drop of sunshine. The clocks go off in the wrong order. Out of the dripping Well sails a whole street of children in baskets, holding on to the rims with steady hands.']
]
export function vaultScene(c) {
  const f=c.f,v=f.vault
  if(!v) return 'Down the keyhole, a man without a face tends six clocks. Their hands are made of human hair. “There are thirty-six hours in the city day. Where do you think we get the long summer evenings up here?”\n'+
    (f.ending?'The clock remembers '+f.ending+'. You may try another pattern.':'Sign an order to redistribute the hours. Each pattern can be made once.')
  return 'Treasury · '+v.left+' strokes left. Transfer 2, 4 or 6 hours to a neighbouring floor. The Well and the Mile touch.\nAim: '+clocks[v.k][1].join(' / ')+'\nNow: '+v.now.join(' / ')+'\nTap open at '+v.at+' · '+districts[v.at]+'.'
}
export function vault(c,add) {
  const f=c.f,v=f.vault
  if(!v) {
    clocks.forEach(([title,goal,id,prize],k)=>{
      if(c.done('mask:'+id)) return
      add('plan'+k,title+' · '+goal.join('/'),{group:'Orders to the keeper',hint:prize},()=>{
        f.vault={k,now:[0,2,4,8,10,12],at:5,left:6+Number(c.has('maskKey'))+Number(c.has('maskRoll')),extra:0}
        open(f,'clockwork')
        c.log('The keeper winds the clocks in order of importance. At the last one he lets out a tired little whistle.')
      })
    })
    return
  }
  for(let i=0;i<6;i++) if(i!==v.at && v.now[i]) add('tap'+i,'Open '+i+' · '+districts[i],{group:'Source floor',...free},()=>{v.at=i})
  for(const step of [-1,1]) {
    const j=(v.at+step+6)%6
    for(const n of [2,4,6]) add('send'+(step>0?'Up':'Down')+n,'Send '+n+' to '+j,{group:'Pipes',
      disabled:!v.left?'No strokes left':v.now[v.at]<n?'Not enough hours here':''},()=>{
      v.now[v.at]-=n; v.now[j]+=n; v.left--
      c.log('The keeper of the clocks taps a pipe with his ring. '+districts[j]+' grows a little brighter.')
      const [title,goal,id,,outcome]=clocks[v.k]
      if(v.now.every((x,i)=>x===goal[i])) {
        if(v.k===0) {
          const total=sum(f.pockets)
          f.pockets=f.pockets.map((_,i)=>Math.floor(total/12)+Number(i<total%12))
        } else if(v.k===1) income(c,56)
        else {
          const loose=f.order.map(i=>f.pockets[i]).reverse()
          f.order.forEach((i,k)=>{f.pockets[i]=loose[k]})
        }
        c.mark(id,title); c.give(['maskLevel','maskCrown','maskWatch'][v.k])
        c.log(outcome); c.xp('lore',3)
        f.ending=title; f.vault=null; open(f,'vault')
        if(clocks.every(x=>c.done('mask:'+x[2]))) {
          c.mark('hours','Made every arrangement of the city day')
          c.log('“Now that you know the job,” says the keeper, and puts on a hat. He takes the afternoon off. Nobody can say which afternoon it is.')
        }
      }
    })
  }
  if(v.extra<2) add('extend','Pay for another stroke',{group:'Overtime',disabled:deny(f,5),hint:'5 faces. Twice per order.'},()=>{
    pay(f,5);v.extra++;v.left++
  })
  add('reset','Recall this order',{...free,group:'Overtime',hint:'Start again with the original hours.'},()=>{
    f.vault=null; open(f,'vault')
  })
}
