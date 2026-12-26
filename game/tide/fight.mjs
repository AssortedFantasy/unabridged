import {afloat,cheer,collect,dayAtSea,divides,escortName,fleet,grantPort,has,market,pay,place,ready,repair,ship,vessels,wanted} from './sea.mjs'

import {windStart} from './gauge.mjs'

// Combat lives entirely in a sortie. The enemy announces a manoeuvre, the
// player moves and fires first, the enemy checks the NEW range. A fight
// consumes one sea turn when it ends, irrespective of the number of rounds.
const bands=['Alongside','Close','Far','Horizon']
const targets={
  dispatch:['Green Ribbon','fox',6,3,6,'out reach in gun out reach','A mail brig from Vesper, under orders to throw the bags overboard before surrender. Her master is already standing on one.'],
  slaver:['The Undertaking','nurse',8,5,8,'in gun in board out gun','A grey transport with the windows nailed shut. A woman on the foredeck is trying to throw you a small knife with a piece of paper wrapped round the handle.'],
  merchant:['Four Baskets','ram',7,4,9,'out out reach in in gun','A market ship carrying warm fruit and a fortune in spice. Two grim little swivel guns on the quarterdeck are being loaded with the weights off a set of scales.'],
  hunter:['Bad News','whip',10,6,10,'hook board in gun reach out','A hunting packet. The master keeps the figureheads of his victims jutting up through the deck, like the last few people in a sinking crowd.'],
  fort:['Land battery','pot',11,6,9,'reach gun raise gun reach raise','Stone walls behind a line of stakes. A pair of iron jaws hangs over the only gap.'],
  reply:['The Letter of the Law','wall',12,7,12,'raise reach in gun hook board','A squadron in battle order. On every mast the same signal. DISPOSSESS.'],
  shade:['Yesterday’s Knife','glass',16,8,15,'raise gun in reach hook board','The very ship you sailed in on, approaching you with your own colours raised. You can see a small figure reading your orders.'],
  admiral:['Little Mercy','wall',20,10,21,'raise reach reach in hook board','Seven great stern galleries, one above the other. All down the sides of the ship the maindeck guns come out together, as if a great red fruit were splitting.']
}
const orders={
  out:'Run out one range. At the horizon she escapes.',
  in:'Close one range. A ram alongside hits for 3.',
  gun:'Broadside for 4 at close or alongside.',
  reach:'Long guns for 3 at far or horizon.',
  raise:'Brace against shot. Reduce hull damage by 3.',
  hook:'Throw irons. Pull you alongside from close or far.',
  board:'Board alongside for 5 hull and 1 spirit.',
  mercy:'Lower the guns to recover 2 hull.'
}
const signals={gun:'gun',chain:'raise',in:'in',out:'out',brace:'raise',load:'reach',board:'board',sweep:'hook',flare:'mercy',snipe:'reach',press:'in'}
const echo=(f)=>f.echo?.length?f.echo.map(id=>signals[id]||'gun'):['in','gun','raise','reach']
const target=s=>s.name||targets[s.key][0]
const move=s=>s.moves[s.round%s.moves.length]
const knows=c=>c.f.sortie?.listen||c.f.scout||c.f.captain==='glass'||has(c,'sailLens')||c.done('sail:charted')
const command=c=>c.f.spirit+(afloat(c.f,'whip')?2:0)+(c.f.captain==='gull'?2:0)+(c.rank('blade')>=3?1:0)+(c.f.boardLaw?1:0)
const need=s=>s.hands+Math.ceil(s.hp/3)
const prize=f=>f.sortie
const classOf=s=>s.type||targets[s.key][1]
const opposition=s=>Math.max(0,s.hands)
function shot(f,s){
  return (s.r<=1?4:afloat(f,'pot')?4:2)+(f.captain==='ash'?1:0)+(s.loaded?2:0)+(f.guns?1:0)
}
export function engage(c,key,opts={}){
  const f=c.f
  const [, ,base,hands,value,seq,opening]=targets[key]
  const fort=key==='fort',power=opts.power||0,soft=opts.soft||0
  const hp=Math.max(3,base+power-soft)
  const moves=key==='shade'?echo(f):seq.split(' ')
  const s={key,hp,max:hp,hands:Math.max(1,hands+Math.floor(power/2)-Math.floor(soft/2)),value:value+power,back:c.at,r:opts.range??2,
    moves,round:0,cool:0,loaded:afloat(f,'glass'),orders:[],frozen:0,fort,...opts}
  f.sortie=s
  if((f.scout || c.done('sail:pilot'))&&!fort)s.r=1
  windStart(c,s)
  c.move('tideFight')
  c.log('“Clear for action.” The surgeon folds a chart and puts it under a short table leg.\n\n'+(s.opening||opening))
}
export function attack(c,add,id,title,key,opts={},hint='',disabled='',group='Cruise'){
  add(id,title,{group,hours:2,disabled:disabled||ready(c.f),hint:hint+' One sea turn.'},()=>engage(c,key,opts))
}
function finish(c,won){
  const f=c.f,s=prize(f)
  if(won){
    f.wins++
    if(s.sunk&&['dispatch','slaver','merchant','hunter'].includes(s.key))f.foundered[s.key]=true
    if(afloat(f,'nurse')){repair(f,3);cheer(f,1)}
    if(!['shade','admiral'].includes(s.key))f.echo=s.orders.slice(-6)
    c.mark('smoke','Won a sea fight on the Knife Tide')
    c.xp('blade',2)
  }
  if(s.key==='reply'&&won) {f.threat=null;wanted(f,-3)}
  if(s.key==='shade'&&won){f.mirror=true; c.mark('mirror','Outsailed yesterday’s self')}
  if(s.key==='admiral'&&won){f.lastBattle=true; c.mark('admiral','Broke the line of the Returning Fleet')}
  if(s.key==='fort'&&won&&!f.gov[s.port])f.gates[s.port]=true
  if(s.key==='dispatch'&&won&&!s.sunk){f.papers++;f.postWon=true;c.log('You rescue a sealed mailbag. Use it at the signal loft in any of the four ports.')}
  if(s.key==='slaver'&&won&&!s.sunk){f.freed++;cheer(f,1);c.log('You pry out the last nail. The surgeon asks each passenger where they’d like to go. By the time she gets to the last one the hold is empty. They’ve all signed on.') }
  if(s.key==='merchant'||(s.key==='dispatch'&&f.letter)||s.key==='fort'){
    wanted(f,s.key==='merchant'?2:1)
    if(f.letter&&s.key!=='fort'){f.letter=false;c.log('You have broken the terms of your commission. The Admiralty strikes your name from the list.')}
  }else if(s.key==='hunter'||s.key==='slaver'){
    if(f.letter&&won){pay(f,3);f.services++;c.log('The admiral’s factor pays the three-mark bounty.')}
    wanted(f,-1)
  }
  if(s.key==='reply'&&!won)f.due=f.watch+1
  const next=f.hull<=0||!f.spirit?'tideSlip':s.back
  f.sortie=null; c.move(next)
  dayAtSea(c)
  if(next==='tideSlip')c.log('A timber lighter brings the Little Knife home to Rimhaven. Have the hull caulked and settle with the crew before sailing again.')
}
function fail(c,why){
  cheer(c.f,-1)
  c.log(why+' You make off under a spare sail. One spirit lost.')
  finish(c,false)
}
function secure(c,sunk){
  const f=c.f,s=prize(f)
  s.sunk=sunk
  if(!sunk)f.captures++
  c.move('tidePrize')
  c.log(sunk?(s.fort?'The wall slides down the cliff in one piece. A little gun, still loaded, fires as it hits the water.':'Her bow goes down. The stern rises for a long time. The gunner is still saluting you when the water takes him.'):'First one musket, then another, clatters on the deck. A child in a coat full of buttons walks up to you and offers you the keys.')
}
function scene(c){
  const f=c.f,s=prize(f)
  if(!s)return
  if(c.at==='tidePrize')return target(s)+' · '+(s.sunk?'Wrecked':'Taken')+'. '+fleet(f)
  if(c.at!=='tideFight')return
  return target(s)+' · Hull '+s.hp+'/'+s.max+' · Hands '+opposition(s)+' · '+bands[s.r]+' · Round '+(s.round+1)+'/9.\n'+fleet(f)+'\n\nEnemy · '+orders[move(s)]+(knows(c)?' Next · '+orders[s.moves[(s.round+1)%s.moves.length]]:'')+'\nGuns '+(s.cool?'reloading':s.loaded?'double charged':'ready')+' · Board '+command(c)+' against '+need(s)+'. You move first. A tie boards successfully.'+(s.frozen?' Enemy rigging fouled for '+s.frozen+' orders.':'')
}
function enemy(c,act){
  const f=c.f,s=prize(f),m=move(s)
  let hit=0,news=''
  const brace=act==='brace'
  if(s.blind)news='An order goes up in the smoke. Nobody answers it.'
  else if(s.frozen&&['in','out','hook'].includes(m))news='The fallen rigging catches under her bow. She can’t manoeuvre.'
  else if(m==='out'){
    if(s.r===3)return fail(c,'Her topsails sink below the horizon.')
    s.r++;news='She wears away.'
  } else if(m==='in'){
    if(s.r>0){s.r--;news='She closes.'}
    else hit=3
  } else if(m==='hook'&&s.r<=2){
    if(!brace){s.r=0;news='A storm of iron brings the ships crashing alongside.'}
    else news='Your people chop the hooks loose.'
  } else if(m==='board'&&s.r===0){
    hit=5
    if(!brace)cheer(f,-1)
  } else if(m==='gun'&&s.r<=1)hit=4
  else if(m==='reach'&&s.r>=2)hit=3
  else if(m==='mercy'){s.hp=Math.min(s.max,s.hp+2);news='The carpenter is at work on her bow.'}
  else if(m==='raise')news='She takes shelter.'
  else news='Her order misses its moment.'
  if(s.frozen)s.frozen--
  if(hit){
    hit=Math.max(0,hit-(brace?4:0)-(s.pad?4:0)-(afloat(f,'wall')?1:0))
    f.hull=Math.max(0,f.hull-hit)
    news=hit?'The impact lifts you off your feet. Lost '+hit+' hull.':'The shot lodges in the extra timbers.'
  }
  s.pad=false;s.blind=false
  c.log(news)
  s.round++
  if(f.hull<=0)return fail(c,'Water over the pumps. You strike the colours.')
  if(!f.spirit)return fail(c,'The hands have had enough.')
  if(s.round>=9)return fail(c,'Darkness separates you.')
}
function play(c,id) {
  const f=c.f,s=prize(f)
  s.orders.push(id)
  if(s.cool)s.cool--
  let damage=0,news=''
  if(id==='gun'){
    damage=shot(f,s)
    s.loaded=false;s.cool=1
    news='Fire runs the length of the ship.'
  }
  if(id==='chain'){
    s.hands=Math.max(0,s.hands-3); s.frozen=2;s.cool=1
    news='A linked pair of balls scissors through the rigging. Three hands lost to repairs. Manoeuvres blocked for two orders.'
  }
  if(id==='in'||id==='press'){
    s.r=Math.max(0,s.r-(id==='press'?2:1))
    news='You fill every scrap of canvas.'
    if(!s.r&&afloat(f,'ram')){damage=3;news+=' Little Aunt puts her beak through the planking.'}
  }
  if(id==='out'){
    s.r=Math.min(3,s.r+(afloat(f,'fox')?2:1))
    news='The helm goes over. White water pours through the scuppers.'
  }
  if(id==='brace')news='Men and women lean together behind the hanging cables.'
  if(id==='load'){s.loaded=true;news='The powder boy leaves the lid off the box for exactly one heartbeat.'}
  if(id==='flare'){s.flare=true;s.hands=Math.max(0,s.hands-2);news='The stolen recognition signal goes up. Two hands leave their posts to wave.'}
  if(id==='board'){
    c.log('You go over on a fishing line and land with a knee on the hatch.')
    return secure(c,false)
  }
  if(damage){
    damage=Math.max(0,damage-(!s.blind&&move(s)==='raise'?3:0))
    s.hp-=damage
    news+=' '+damage+' enemy hull lost.'
  }
  c.log(news)
  if(s.hp<=0)return secure(c,true)
  enemy(c,id)
}
function fighting(c,add){
  const f=c.f,s=prize(f)
  const order=(id,label,hint,disabled='',group='Orders')=>market(c,add,id,label,()=>play(c,id),{group,hint,disabled})
  if(s.r>0)order('in','Close one range',afloat(f,'ram')?'Ram on contact for 3 damage.':'Get alongside to board.')
  if(s.r>1&&afloat(f,'fox'))order('press','Close two ranges','The brig tows the line.')
  if(s.r<3)order('out',afloat(f,'fox')?'Open two ranges':'Open one range','Dodge close guns or break contact.')
  const needs=s.cool?'Reloads after another order':''
  order('gun','Fire broadside · '+Math.max(0,shot(f,s)-(!s.blind&&move(s)==='raise'?3:0)),'At zero hull the prize is wrecked. Guns need one order to reload.',needs)
  order('chain','Cut their rigging','Subtract 3 hands. Stop movement for two orders, including this one.',needs)
  if(!s.loaded)order('load','Double charge','Next broadside gains 2 damage. Also reloads.')
  order('brace','Brace for impact','Prevent 4 hull damage, spirit loss and grappling this round.')
  const reach=afloat(f,'whip')?1:0
  order('board',s.fort?'Storm the wall':'Take by boarding','Win intact if boarding strength meets hands + one per three remaining hull.',s.r>reach?'Reach '+bands[reach].toLowerCase():command(c)<need(s)?'Weaken their hands or hull':'')
  if((f.papers||f.scout)&&!s.flare) order('flare','Hoist a false signal','Use once this fight. Costs no papers. Reduce enemy hands by two.','','Stratagem')
  market(c,add,'retreat','Break off the action',()=>fail(c,'You drop a curtain of sail between the ships.'),{group:'Withdrawal',hint:'Lose 1 spirit. Ends the turn. Commission and pursuit consequences still apply.'})
}
function disposal(c,add){
  const f=c.f,s=prize(f),id=classOf(s),net=divides(f,s.value).net
  const choice=(key,label,hint,effect,disabled='')=>add(key,label,{group:'Disposition',hint,disabled},()=>{
    effect(); finish(c,true)
  })
  if(s.fort){
    choice('occupy','Seat your own governor','Take the harbour. Mood 2. Gain 6 marks before shares.',()=>{
      grantPort(c,s.port,'occupied');collect(c,6)
    })
    if(!s.sunk)choice('elect','Hold a quayside election','Take the harbour with mood 4.',()=>{
      grantPort(c,s.port,'elected');c.xp('heart',2)
    })
    choice('sack','Strip the armoury','Leave the gates open for a later takeover. Divide '+s.value+' marks. Gain 2 pursuit.',()=>{
      collect(c,s.value);wanted(f,2);c.give('iron',2)
      c.log('You leave the portraits hanging and take everything that might fire a ball.')
    })
    return
  }
  if(s.sunk) {
    choice('salvage','Lower the boats for salvage','Divide half the value. '+(s.castlemon?'Survivors already aboard.':f.mercy?'Give up two marks to rescue survivors.':'Leave the survivors. Gain 1 pursuit.'),()=>{
      collect(c,Math.max(2,Math.ceil(s.value/2)-(f.mercy&&!s.castlemon?2:0)))
      if(s.castlemon){
        c.log('A barge of clear timber arrives with the last boat.')
        if(s.key==='slaver')readKnife(c)
      }
      else if(f.mercy){cheer(f,1);f.rescued++;c.log('One of the men you fish out of the wreckage has a live kitten under his hat.')}
      else {wanted(f,1);c.log('An empty barrel bumps against the ladder. Someone looks down and takes the ladder in.')}
    })
    if(!s.castlemon)choice('rescue','Take aboard every survivor','Recover 3 spirit. Reduce pursuit by 2. No salvage.'+(s.key==='slaver'&&!f.timebook?' Find the woman with the knife.':''),()=>{
      f.rescued+=2;cheer(f,3);wanted(f,-2)
      c.log('The boats go back and back until there’s only wreckage in the water. A woman who was trying to kill you an hour ago comes up on deck and asks for a mop.')
      if(s.key==='slaver')readKnife(c)
    })
  } else {
    if(!f.keels.includes(id))choice('commission','Enrol '+escortName(id),'Take the '+vessels[id][1]+' as an escort. '+vessels[id][3]+' Pay 1 spirit in lieu of shares.',()=>{
      ship(f,id);cheer(f,-1)
      c.log('A new name on the stern. '+escortName(id)+(afloat(f,id)?' takes her place in line.':' waits in reserve.'))
    })
    choice('auction','Send the prize to auction','Keep '+net+' of '+s.value+' marks after shares.',()=>{
      c.log('A knock of the mallet. Her captain takes off his hat.'); collect(c,s.value)
    })
    choice('parole','Release ship and company','Recover 2 spirit. Reduce pursuit by 2 and gain a favour in the ports.'+(s.key==='slaver'&&f.timebook<2?' Demand the timebook for Scald.':''),()=>{
      cheer(f,2);wanted(f,-2);f.favors.push(id)
      c.log('The two crews part after a short, awkward meal. A folded note on your plate gives a name and an address ashore.')
      if(s.key==='slaver'&&f.timebook<2){
        f.timebook=2
        c.log('The woman on the foredeck points with her knife at the captain’s stool. “He sits on it.” Before he gets his ship back he has to stand up and deliver the timebook. Every day worked under the fifty roofs of Scald is punched through a sheet of tin. Take it there.')
      }
    })
  }
}
// Scald timebook: 1 = know the pressure catch, 2 = have the punched tin,
// 3 = used at the sheds. The same case is fitted to every prison transport.
function readKnife(c){
  if(c.f.timebook)return
  c.f.timebook=1
  c.log('The woman from the foredeck is still gripping her knife. You have to unwind the paper through her fingers. Three little drawings of a ship, perfectly level.\n\n“Every transport carries a copy of the timebook. All the days they stole from us at Scald. The catch opens in two fathoms, coming up. Look for my thumbprint. I did six summers.”\n\nOn the caisson barge, pass through 2 / 2 / 2 while raising the Undertaking. Bring the book to the fifty roofs.')
}
export default {
  places:{
    tideFight:place('The fighting top','At the foot of the mast, a boy waits with a slate to count the rounds. There is room on it for nine.'),
    tidePrize:place('After the guns','A little wind comes through the smoke carrying the smell of wet oak. The purser stands at the rail with a book and a piece of string.')
  },
  scene,
  actions(c,add){
    const f=c.f
    if(c.at==='tideFight')return fighting(c,add)
    if(c.at==='tidePrize')return disposal(c,add)
    if(c.at!=='tideCruise')return
    for(const key of ['slaver','hunter','dispatch','merchant']){
      const [label,id,hp,hands,value]=targets[key]
      const danger={slaver:'Lawful. Recover the prisoners if boarded.',hunter:'Lawful. Lower pursuit.',dispatch:'Steal mail by boarding. Breaks a commission.',merchant:'Gain 2 pursuit. Breaks a commission.'}
      attack(c,add,key,'Hunt '+label,key,{},hp+' hull · '+hands+' hands · '+value+' marks · '+vessels[id][1]+'. '+danger[key])
    }
  },
  tests:[]
}
