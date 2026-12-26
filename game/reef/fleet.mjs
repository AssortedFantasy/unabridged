import {active} from './port.mjs'
import {passenger,waiting,embark,goldRun} from './passenger.mjs'
import {bar,captains,clans,clanNames,favor,gift,has,needs,open,panel,pay,politics,stock,totem} from './common.mjs'

// The sea is a voyage, not a world clock. Each bend is a complete, saved
// cross-section of the reef. The player chooses a lane before the encounter.
const lanes=['Shore','Channel','Ocean']
const hex={
  green:['Palm shade','Gain two wind and repair one hull.'],
  wreck:['Half wreck','Search the sail loft or strip the rudder.'],
  reef:['Red coral','Lose two hull unless you spend two wind or have a shallow keel.'],
  patrol:['Toll galley','Pay, talk or fight the local patrol.'],
  trader:['Clove boat','Escort, trade or take the cargo.'],
  fog:['Singing fog','Spend wind, lose your way or follow a leaf.'],
  spring:['Fresh spring','Fill a barrel or call up a drowned friend.'],
  tomb:['Ancestor buoy','Moor in the current to hear the old sea.'],
  net:['Turtle net','Cut a trapped animal loose or help the fishers.']
}
const goods={
  cloves:['Cloves',8,{rice:3}],
  sail:['Square sail',5,{wood:3}],
  bell:['Diving bell',12,{honor:3}],
  tar:['Blue pitch',6,{pitch:3}],
  water:['Spring water',3,{rice:2}],
  eggs:['Turtle eggs',5,{rice:4}],
  coins:['Tax silver',10,{honor:2}],
  map:['Painted chart',9,{honor:2,pitch:1}]
}
const rigs=[
  ['Skin canoe','No coral damage. Light frame, three hull and two cargo spaces.'],
  ['Rice barge','Six hull and four cargo spaces. Starts with two wind.'],
  ['Flying proa','Four hull, three cargo spaces and six wind. Dodging costs no wind.']
]
const upgrades=[
  ['plate','Fit a shell belt',{pitch:3},'Two more hull on departure.'],
  ['dart','Add a bow chaser',{wood:3,pitch:1},'One more damage on a clear shot.'],
  ['locker','Lash on a cask',{wood:2,rice:2},'One more place in the hold.'],
  ['sail','Carry a storm jib',{wood:2,pitch:2},'Two extra wind at launch.']
]
const prizes=['a blue funeral ribbon','a wheel of green iron','a pair of glass ears']
function vessel(c,target) {
  const f=c.f,kind=f.chart
  const [name]=rigs[kind]
  const hull=[3,6,4][kind]+(f.arm.includes('plate')?2:0)+Number(totem(2,f))
  const wind=[4,2,6][kind]+(f.arm.includes('sail')?2:0)+Number(has(f,'pilot'))+Math.min(3,c.trait('sail'))+Number(!!f.loft)
  const cap=[2,4,3][kind]+Number(!!f.slip)+Number(f.arm.includes('locker'))+Number(c.trait('haul')>=3)
  const arms=1+Number(f.arm.includes('dart'))+Number(has(f,'gunner'))
  const map=f.quests[2]==='map'||active(f,'college')||c.done('fen:afloat')||c.rank('lore')+c.trait('sight')>=6
  return embark(f,{kind,name,hull,max:hull,wind,cap,arms,target,crew:f.crew,map,cargo:[]})
}
const load=f=>f.hold.map(k=>goods[k][0]).join(', ')||'empty'
const ship=t=>t.name+' · hull '+t.hull+'/'+t.max+' · wind '+t.wind+' · shot '+t.arms+' · crew '+t.crew+' · hold '+t.cargo.length+'/'+t.cap
const short=t=>t.cargo.length===t.cap?'Hold full. Clear a space first.':''
const wind=(t,n)=>t.wind<n?'Need '+n+' wind.':''
// An older save may have paid off the patrol after starting a fight.
// Don't advance twice from that bend when the battle ends.
const advance=t=>{if(t.event)t.step++;t.event=''}
const heading=(t,i)=>Math.abs(t.lane-i)
const channel=['green','trader','wreck','patrol','tomb']
function begin(c,target) {
  const f=c.f
  const course=channel.map(middle=>{
    const pool=Object.keys(hex).filter(k=>k!==middle)
    const draw=()=>pool.splice(c.rand(pool.length),1)[0]
    return [draw(),middle,draw()]
  })
  f.rice-=2
  f.trip={...vessel(c,target),lane:1,step:0,event:'',course,deckhand:false,spent:false,battle:null}
  f.passenger=null
  c.move('reefSea')
  c.log('The pilot pulls up the line. The lead has a fragrant smear of nutmeg on its base. In five bends you will be at '+['the Mourning Roads','the Stump Fort','the upside-down harbour','the white boundary'][target]+'.')
}
function home(c,why,success=false) {
  const f=c.f,t=f.trip
  goldRun(c,success)
  if(!success)t.cargo=[]
  f.hold.push(...t.cargo)
  f.trip=null
  c.move('reefJetty')
  c.log(why+(t.cargo.length?' Cargo landed — '+t.cargo.map(k=>goods[k][0]).join(', ')+'. Sell it or allot it to the harbour here.':''))
}
function hit(c,n) {
  const f=c.f,t=f.trip
  t.hull-=n
  if(t.hull>0)return false
  if(f.grove==='wild'&&!t.deckhand) {
    t.deckhand=true
    t.hull=2
    c.log('A branch thrusts up through the floorboards. A green stranger pushes the split timbers together with her heels. Two hull restored.')
    return false
  }
  home(c,'Water comes over the rail. You are still hanging on to the steering oar when the fishers haul you out of the sea. The cargo is lost. The crew will float the ship off at low water.')
  return true
}
const patterns=[
  ['brace','fire','reach','fire'],
  ['reach','fire','brace','fire'],
  ['fire','brace','fire','reach'],
  ['fire','reach','fire','brace','fire']
]
const enemyText={
  brace:'Shields up. Shots do no harm.',
  fire:'Fire. Two hull at risk.',
  reach:'Grapples. Lose two wind.'
}
function engage(c,boss) {
  const t=c.f.trip
  const hp=boss?t.target===3?8:5:3
  t.battle={hp,boss,turn:0,close:false,edge:0}
  c.log(boss?'The flagship runs out sweeps. A row of bronze teeth appears under the water.':'The galley backs across your bows. A figure in a yellow hood orders the men to loose the covers.')
}
function turn(t){const p=patterns[t.target];return p[t.battle.turn%p.length]}
function victory(c) {
  const f=c.f,t=f.trip,enemy=t.target,boss=t.battle.boss
  c.xp('blade',3)
  t.battle=null
  if(!boss) {
    if(enemy!==3)favor(f,enemy,-1)
    if(!short(t))t.cargo.push('coins')
    c.log('The yellow hood drops into the water. The watch go after it with a hooked pole. You have the channel to yourself.'+(enemy===3?'':' The '+clans[enemy]+' will remember.'))
    advance(t)
    return
  }
  f.honor+=3
  if(enemy===3) {
    f.leviathan=true
    c.mark('throat','Sailed through the throat of a sea wall')
    c.give('reefTooth')
    home(c,'There is no ship behind the bronze teeth. The creature that has been eating the islands is a mile of white masonry, still alive with builders, swimming against the tide. You lift one tooth and the whole length goes motionless. The empty stretches on the map begin to fill in. Bring the tooth to the red wall at Jade.',true)
    return
  }
  f.taken[enemy]++
  favor(f,enemy,-2)
  if(!short(t))t.cargo.push('bell')
  c.mark('privateer','Took a pirate flagship off Jade')
  home(c,'The flagship turns turtle. You pull every man and woman out of the water and set them on the beach to dry. One prisoner gives you '+prizes[enemy]+' to return to the captain. You have won a place at their table by force. The clan loses two regard.',true)
}
function fight(c,add) {
  const f=c.f,t=f.trip,b=t.battle,move=turn(t)
  const go=panel(add,'Engagement')
  const shot=move==='brace'&&!b.astern?0:t.arms+b.edge
  const play=(id,label,hint,qty,disabled='')=>go(id,label,hint,()=>{
    let hurt=0,story=''
    const dodged=id==='slip',defended=id==='guard'
    const flank=id==='board'&&b.close
    if(id==='shoot') {
      hurt=shot
      story=!hurt?'The stone glances out to sea.':move==='brace'?'The shields are still facing the bow. Your shot takes the rudder clean off.':'The recoil knocks the cooking pot off its hook.'
      b.edge=0
    }
    if(id==='aim') {
      b.edge+=2
      story='The gunner counts the swell. The range closes by a hair.'
    }
    if(id==='guard') {
      story='You run wet mats up the stays. The crew lie flat on their backs.'
    }
    if(dodged) {
      t.wind-=qty;hurt=b.astern?0:1
      story=b.astern?'You keep station in the wash, under the sweep of their guns.':'You slip under the enemy stern, raking the steering bench with gravel.'
    }
    if(id==='board') {
      b.close=true
      if(flank)hurt=Math.min(5,1+t.crew+Number(c.rank('blade')>=3))
      story=flank?'Bare feet slap down on the enemy deck. The hard part is staying upright.':'Your hook catches under the rail. One long pull and the ships lie cheek to cheek.'
    }
    // Only flagships have a protected steering bench. Once the crew ducks,
    // staying in their wake evades attacks but cannot keep dealing damage.
    b.astern=dodged&&b.boss
    b.hp-=hurt
    let harm=0
    if(!dodged&&!defended&&b.hp>0) {
      if(move==='fire')harm=2
      if(move==='reach') {
        b.close=true
        t.wind=Math.max(0,t.wind-2)
        story+=' Their grapples pull you close. Two wind lost.'
      }
    }
    if(defended&&move==='fire')t.wind+=1
    b.turn++
    c.log(story+(hurt?' Enemy loses '+hurt+'.':'')+(harm?' They fire for two hull.':''))
    if(b.hp<=0)victory(c)
    else if(harm)hit(c,harm)
  },disabled)
  play('shoot','Fire the chaser','Hit for '+shot+(b.astern?' past shields':'')+'. Uses any aim bonus.',0)
  play('aim','Take aim','Bank +2 for your next shot.',0)
  play('guard','Raise wet mats','Block all harm. Gain one wind if fired on.',0)
  const price=t.kind===2?0:1
  play('slip',b.astern?'Stay in their wake':'Rake and slip past',(b.astern?'Evade without damage.':'Deal one and evade.'+(b.boss?' Get behind their shields.':''))+' Costs '+price+' wind.',price,wind(t,price))
  play('board',b.close?'Storm the rail':'Grapple the ships',b.close?'Hit for '+Math.min(5,1+t.crew+Number(c.rank('blade')>=3))+' through shields.':'Close for boarding.',0)
}
function landfall(c,add) {
  const f=c.f,t=f.trip,i=t.target
  const land=panel(add,'Landfall')
  if(i===3) {
    land('teeth','Sail inside the teeth','Fight the wall. Eight enemy hull.',()=>engage(c,true))
    if(c.has('reefLamp')&&c.has('reefLeaf'))land('lure','Lure the wall into its own wake','Use a lamp fruit and compass leaf to disorient the creature.',()=>{
      c.log('You set the leaf turning in its own reflection. The bronze teeth open. The first bites down on the last.')
      t.battle={boss:true}
      victory(c)
    },'',1,{reefLamp:1,reefLeaf:1})
  } else {
    land('visit','Exchange names on the beach','Peaceful landing. Gain one regard and meet the clan at the moot.',()=>{
      favor(f,i,1)
      f.ready[i]=true
      f.honor++
      c.xp('heart',2)
      home(c,[
        'The Widows pass a bowl of hot water from hand to hand. When the last man dips his fingers in, they tell you whose body it washed. You give them a name in return.',
        'A line of canoes lies on the old parade ground like so many peapods. Each time the gong sounds, the prisoners climb out and the guards climb in.',
        'Above your head, beneath a great dome of air, the Divers hang their hammocks upside down. The children learn to fly here before they learn to walk.'
      ][i],true)
    })
    land('raid','Take on the flagship','Fight five enemy hull. Victory gives three renown, a trophy and an audience. Lose two regard.',()=>engage(c,true))
    if(t.cargo.includes('cloves'))land('sell','Sell the cloves at the quay','Sell one load for 14 coins. Gain one regard and an audience.',()=>{
      t.cargo.splice(t.cargo.indexOf('cloves'),1)
      c.give('coin',14)
      favor(f,i,1)
      f.ready[i]=true
      home(c,'The crowd smell you coming half a mile off. Fourteen silver pieces roll into the little hollow of the scale.',true)
    })
  }
  land('tack','Turn back with your cargo','No meeting or fight.',()=>home(c,'The land breeze carries you away while the shore is still dark.',true))
}
function encounter(c,add) {
  const f=c.f,t=f.trip,i=t.target,e=t.event
  const act=panel(add,hex[e][0])
  function option(id,name,hint,story,fn=()=>{},disabled='',cost={}) {
    act(id,name,hint,()=>{
      c.log(story)
      fn()
      if(f.trip)advance(t)
    },disabled,1,cost)
  }
  const take=(key,text,story,fn,disabled='')=>option('load'+key,'Take '+goods[key][0].toLowerCase(),text,story,()=>{
    t.cargo.push(key);fn?.()
  },short(t)||disabled)
  switch(e) {
    case 'green':
      option('shade','Moor in the shade','Recover one hull and two wind.','Black fruit keeps splashing down beside the boat. The hull swells a little tighter in the fresh water.',()=>{t.hull=Math.min(t.max,t.hull+1);t.wind+=2});return
    case 'wreck':
      take('sail','Dry it for sale or salvage three wood.','The whole forward sail is still folded in its box.')
      take('tar','Recover three pitch back home.','You knock a stopper out of the rudder post. The blue liquid runs thick and cold.')
      option('strip','Patch your own vessel','Recover two hull.','You nail a dead woman’s door over the sound of running water.',()=>{t.hull=Math.min(t.max,t.hull+2)})
      break
    case 'reef':
      option('over','Cross the coral',t.kind===0?'The canoe clears the reef.':'Take two hull damage.','A long white line unrolls under your feet.',()=>{if(t.kind!==0)hit(c,2)})
      option('skirt','Sail around','Spend two wind.','A cut through the silver sea. The line of breakers falls behind.',()=>t.wind-=2,wind(t,2));return
    case 'trader':
      take('cloves','Trade one wind for cloves.','You take the clove boat in tow for the length of the headland. They pass a sack across.',()=>t.wind--,wind(t,1))
      option('escort','See the boat safely through',i===3?'Gain two coins.':'Gain one regard and two coins.','The merchant makes you steer between two rocks that look from here like a single stone. A passage opens at the last moment.',()=>{
        if(i<3)favor(f,i,1)
        c.give('coin',2)
      })
      take('coins',i===3?'Seize the payroll.':'Seize the payroll. Lose two regard.','The merchant watches you take her crew’s wages. She has a very good look at your face.',()=>{if(i<3)favor(f,i,-2)})
      break
    case 'fog':
      option('compass','Follow a compass leaf','The wet leaf survives. Recover one wind.','Every fine hair along the blade points due north. You hold very still.',()=>t.wind++,!c.has('reefLeaf')?'Grow a red pond flower.':'')
      option('sing','Answer the fog','Lose two wind.','The chorus fall silent as soon as you hear your own voice in it.',()=>t.wind-=2,wind(t,2))
      option('drift','Sound with the keel','Lose one hull.','The wood groans. Something groans back.',()=>hit(c,1));return
    case 'patrol':
      act('fight','Stand and fight','Three enemy hull. Victory costs one regard locally.',()=>engage(c,false))
      if(t.rider?.kind!=='night'&&(i===3||f.rep[i]>=2||c.rank('guile')>=3||has(f,'tongue')||c.rank('heart')+c.trait('speech')>=5))option('flag','Run up friendly colours','Pass without payment.','The watch officer returns the salute backwards. You have passed on the wrong side of the flag.')
      if(c.has('reefLamp'))option('dark','Go by night with a lantern fruit','Use the fruit to slip through.','The light floats away with the tide. The galley follows.',()=>{},'',{reefLamp:1})
      option('pay','Pay the pilot','Pass without a fight.','Three coins in a soft hand. A baton comes down and the sweeps rise.',()=>{},'',{coin:3})
      option('run','Force the boom','Spend three wind.','The boom passes between the hulls like a needle.',()=>t.wind-=3,wind(t,3));return
    case 'spring':
      take('water','Two rice when issued.','A perfectly round column of fresh water rises out of the salt.')
      option('friend','Call out a lost sailor’s name','Gain one crew for this voyage.','A woman climbs over the stern. The water is still running out of her ears when she takes the bow line.',()=>t.crew++)
      break
    case 'tomb':
      take('map','Bring the family chart home.','Your pilot recognises a peculiar mark on the column. A ship laid on its side. Inside the carving is a chart made of skin.')
      option('ancestor','Tie a ribbon to the buoy','Two renown.','You tie the ribbon level with the flotsam left by the highest tide. No ancestor will have to stoop to read your name.',()=>f.honor+=2)
      break
    case 'net':
      option('rescue','Cut the net away','Gain two wind in the wake of the turtle.','The animal turns once under the hull to breathe, filling the sail with a smell of dark weed.',()=>t.wind+=2)
      take('eggs','Feed four families on return.','The fishers lift a bowl of pale eggs into the shade. Under the wet canvas you can hear a faint ticking.')
  }
  option('pass','Pass by','Keep on course.','The wake closes behind the stern.')
}
export function seaScene(f) {
  const t=f.trip
  if(!t)return 'A shore boat waits for stragglers.'
  const lines=[ship(t)+'. Cargo — '+(t.cargo.map(k=>goods[k][0]).join(', ')||'empty')+'.']
  if(t.battle) {
    const b=t.battle
    lines.push('Enemy hull '+b.hp+' · '+(b.close?'close':'distant')+' · aim +'+b.edge+'. Their move — '+(b.astern&&turn(t)==='brace'?'Shields up. You can shoot past them.':enemyText[turn(t)])+' You act first.')
    if(b.astern)lines.push('Astern. Fire through shields, or stay here to evade without hitting. Any other manoeuvre lets you rake again.')
  } else if(t.event)lines.push(hex[t.event].join(' · '))
  else if(t.step===5) lines.push(['White cloth hangs from every yard in the Mourning Roads.','Three shots sound from a fort in the stump of a mangrove.','The harbour gates lead straight down into a well.','The wall rolls over. Someone has painted eyes on the underside.'][t.target])
  else {
    lines.push('Bend '+(t.step+1)+'/5 · '+lanes[t.lane]+'. Changing lanes costs one wind per lane.')
    for(const [j,row] of t.course.slice(t.step,t.step+(t.map?3:1)).entries())lines.push('Bend '+(j+t.step+1)+' — '+row.map(k=>hex[k][0]).join(' / '))
  }
  return lines.join('\n\n')
}
function sail(c,add) {
  const t=c.f.trip,act=panel(add,'Ship')
  if(!t){act('lost','Catch the shore boat','Return to the jetty.',()=>{c.move('reefJetty');c.log('A long slow journey home.')});return}
  if(t.battle)fight(c,add)
  else if(t.event)encounter(c,add)
  else if(t.step===5)landfall(c,add)
  else for(const [i,name] of lanes.entries()) {
    const key=t.course[t.step][i],n=heading(t,i)
    act('lane'+i,name+' · '+hex[key][0],n+' wind. '+hex[key][1],()=>{
      t.lane=i;t.event=key;t.wind-=n
      c.log('The leadsman calls '+(i+1)+' fathoms and a half. '+hex[key][1])
    },wind(t,n))
  }
  if(c.has('silkFlag')&&!t.battle)act('gust','Open a wind flag','Recover four wind.',()=>{
    t.wind+=4
    c.log('The flag tears itself free. The sail claps hard enough to send the terns tumbling out of the air.')
  },'',0,{silkFlag:1})
  if(t.cargo.length)act('drop','Throw over '+goods[t.cargo.at(-1)][0].toLowerCase(),'Lose the newest cargo and recover one wind.',()=>{
    t.cargo.pop();t.wind++
    c.log('Relieved of the weight, the bow sits higher in the water.')
  })
  act('abort','Abandon the voyage','Return to harbour. Lose all cargo.'+(t.rider?.kind==='kin'?' Lose your guide and one regard with the '+clans[t.rider.house]+'.':t.rider?' Lose the payroll.':''),()=>home(c,'You leave the cargo on a sandbank and come home light.'))
}
function unload(c,add) {
  const f=c.f,act=panel(add,'Cargo')
  const item=f.hold[0]
  if(!item)return
  const [name,n,bundle]=goods[item]
  act('cash','Sell '+name.toLowerCase(),n+' coins.',()=>{
    f.hold.shift()
    c.give('coin',n)
    c.log('A row of scales tilts in unison. The high bid is '+n+' coins.')
  })
  act('issue','Issue '+name.toLowerCase(),stock(bundle)+'.',()=>{
    f.hold.shift();gift(f,bundle)
    c.log('The purser lays the goods out on a chalk line. The harbour receives '+stock(bundle)+'.')
  })
  if(f.hold.length>1)act('sort','Move to back of queue','Handle the next consignment first.',()=>{
    f.hold.push(f.hold.shift())
    c.log('Two small boys roll the first cask aside and sit on it.')
  },'',0)
}
export function fleetScene(c) {
  const f=c.f,v=f.trip||vessel(c)
  return bar(f)+'. '+politics(f)+'.\n\n'+ship(v)+'.'+(v.map?' You can see three bends ahead.':'')+
    (f.hold.length?'\n\nWaiting to unload — '+load(f)+'.':'')+(f.trip?'\n\nYour crew are holding station at bend '+Math.min(5,f.trip.step+1)+'.':'')
}
export function fleet(c,add) {
  if(c.at==='reefSea'){sail(c,add);if(c.f.trip)passenger(c,add);return}
  if(c.at!=='reefJetty'||!c.f.founded)return
  const f=c.f,launch=panel(add,'Voyage')
  if(f.trip) {
    launch('resume','Rejoin your ship','Resume at the same bend.',()=>{c.move('reefSea');c.log('The pilot gives you back the tiller.')})
    return
  }
  unload(c,add)
  passenger(c,add);waiting(c,add)
  if(!f.loft) {
    const cloth=c.tagged('canvas').find(k=>!c.item(k).slot)
    const rig=panel(add,'Sail loft')
    const work=c.rank('craft')+c.trait('focus')>=5||c.done('cloth:weaver')
    const cost=cloth?{[cloth]:1}:work?{cloth:2}:{cloth:3,rope:1}
    rig('loft','Recut the working sails','All launches gain one wind. Canvas replaces plain cloth. Craft and focus 5 or the five weaves save a rope and cloth.',()=>{
      f.loft=true;c.give('reefStrap')
      c.xp('craft',2)
      c.log('The sailmaker lays a line along the floor and gives it a little slack in the middle. “When the yard bends the belly takes up.” She shows you how to push a needle through six layers with a sailmaker’s palm. Keep the palm. Every ship you launch gains one wind.')
    },'',3,cost)
  }
  for(const [i,name] of [...clans,'The white boundary'].entries()) {
    if(i===3&&(!f.truce||f.leviathan))continue
    launch('sail'+i,'Sail for '+name,'Two rice. Five bends, then choose peace or battle. Cargo at risk.'+(f.informants?.[i]?' Your observer adds two wind at launch.':''),()=>begin(c,i),f.hold.length?'Unload first.':needs(f,{rice:2}))
  }
  const yard=panel(add,'Fleet')
  for(const [i,[name,hint]] of rigs.entries())if(i!==f.chart)yard('rig'+i,'Commission '+name.toLowerCase(),hint,()=>{
    f.chart=i
    c.log('The yard hands drag the hull down a greased slope. You can change vessels again before sailing.')
  },i!==0&&!active(f,'yard')&&!(c.has('fenBoat')&&i===2)?'Build a working yard. A folding coracle also unlocks the proa.':'')
  for(const [k,name,cost,hint] of upgrades)if(!f.arm.includes(k))yard('arm'+k,name,stock(cost)+'. '+hint,()=>{
    pay(f,cost);f.arm.push(k)
    c.log('The master shipwright stamps your token. Every hull you take out will carry the improvement.')
  },!active(f,'yard')?'Need a working boat yard.':needs(f,cost),2)
}
