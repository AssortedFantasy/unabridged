import {warehouse,notes,billStatus} from './road/carriers.mjs'
import {prizes,belfry,loftScene,protectedBy} from './road/belfry.mjs'
import {fresh} from './road/signals.mjs'
import {bells} from './road/replay.mjs'
import {locks,lockScene,waterLine,waterPrice} from './road/locks.mjs'
// Mane telegraph at Penny Fold or Longhair. road:choir tunes the Salt Sound;
// road:wireislands and road:post export roadHalter and roadPlait respectively.
// Exports places roadFold (off pass), roadKilns, roadHair, roadPool, roadCup,
// roadBreak, roadDive. Items roadBit, roadFan. Milestones road:merchant,
// road:bride, road:lover, road:reckoning, road:queen, road:canal, road:wild, road:courier.
const fold='roadFold', kilns='roadKilns', hair='roadHair', pool='roadPool', cup='roadCup'
const towns={
  [fold]: ['Penny Fold','A mile of muddy sheep pens opens out onto grass the colour of beer. Across the ditch a mounted patrol sits backwards in the saddle. The horses are looking for contraband.', [3,7,10,9]],
  [kilns]: ['The Red Kilns','Hundreds of mud ovens warm the standing army of the bay horses. At each chimney a little copper vane turns on a needle. That is how a sentry in the comfortable part of the barracks can tell if anyone is trying to get in.', [11,3,6,9]],
  [hair]: ['Longhair','The black mares of Longhair grow their manes through holes in the roofs. Human tenants upstairs sit on the tiles and comb the village. The girls in the belfry can already play three chords on a single plait.', [6,11,3,8]],
  [pool]: ['The Blue Pans','White ponies kick syrupy lake water from pan to pan. As it dries it sets into great blue slabs. Deep in the lake, banks of stone seats are filling up with fish.', [7,8,11,3]],
  [cup]: ['Cup of Kings','Four dry aqueducts end at the lip of a red sandstone bowl. The last queen lies in state under a sheet of beaten gold, each of her legs as long as an ordinary horse.', [9,10,8,11]]
}
const names=['fleece','tiles','bowstrings','blue salt']
const goods=[0,1,2,3]
const local=[fold,kilns,hair,pool]
const name=t=>towns[t][0]
const roads=[
  [fold,kilns,7,0],[fold,hair,9,1],[kilns,pool,10,2],
  [hair,pool,6,3],[kilns,cup,8,1],[pool,cup,11,0],[hair,cup,12,2]
]
const perils=[
 ['Wolf country','Two thin wolves drift along beside the train. Every time you look back there is another one.','Drive them off','blade','A spear butt on a hollow log makes the sound of a very big heart.','bread','Scatter bread for the crows. No wolf wants to be seen under a cloud of black wings.'],
 ['Hobble picket','Bay cavalry stretch a single horsehair across the track. Riding over it constitutes enlistment for life.','Pass as a discharged veteran','guile','You tell the sergeant you can still feel the leg on wet days. She waves you through, then counts your feet.','ink','Give the sergeant fresh ink. She can finally write the orders for her own discharge.'],
 ['Glass squall','A wall of grit comes whistling down from the old volcano. You can hear it whetting the grass.','Plot a course through the lulls','wild','Keeping a wet finger in the air you bring the whole train through. The nail on that finger will never be quite flat again.','cloth','Make blinkers for the beasts and veils for the people.'],
 ['Floating bridge','The bridge has sunk under a train of funeral carts. The mourners are quite drunk. They applaud as you take off your boots.','Rig the lead pontoon','craft','The bridge rises. A shoal of minnows falls out of the dead king’s beard.','rope','Tow the train with your own rope. The family send down a slice of cake.']
]
const hands={
  oto:['Oto','A retired bay charger. Counts as blade 4 and gets you through pickets. Wants his wedding shoes in Longhair.'],
  zet:['Zet','A comb girl with an excellent eye for a current. Counts as wild and craft 4. Wants to dive at the Blue Pans.']
}
const capacity=f=>3+f.wheels*2
const load=f=>f.cargo.reduce((a,b)=>a+b,0)+(f.mail?1:0)
const fair=h=>local[Math.floor(h/48)%4]
const close=h=>48-h%48
function quote(f,t,i,h){
  const surge=fair(h)===t && i===(local.indexOf(t)+2)%4
  const pressure=f.balance[t][i]
  const delta=Math.sign(pressure)*Math.max(0,Math.abs(pressure)-(Math.floor(h/24)-Math.floor(f.stamp[t][i]/24)))
  const base=towns[t][2][i]+delta+(surge?5:0)+(t===cup && f.rule==='queen'?3:0)+waterPrice(f,t,i)
  const low=Math.max(1,base-1)
  return {buy:low+(f.rule==='canal'?1:2),sell:low,delta}
}
const demand=h=>names[(local.indexOf(fair(h))+2)%4]+' at '+name(fair(h))
function risk(c,k){
  const {hand,rule}=c.f
  const skill=perils[k][3]
  const rank=Math.max(c.rank(skill), ((k<2 && hand==='oto')||(k>=2 && hand==='zet'))?4:0)
  return rule==='wild'||(k===1&&rule==='queen') ? 0 : Math.max(0,4-rank)
}
const crossing=(c,base,bags,a,b)=>Math.max(2,base+(bags>0||c.f.court==='arrears'?0:4)-(c.has('roadFan')?2:0)-Math.min(2,c.trait('speed'))-Number(protectedBy(c.f,a,b)))
// A detour can never save oats. Compare simple routes between the five
// towns, charging a bag on each leg just as travel does.
function estimate(c,to,due){
  if(!towns[c.at])return ''
  if(c.at===to)return 'At destination.'
  // Each crossing takes at least two ordinary hours. Maker of small hours
  // spends one charge per leg. Do not wind it again in a route forecast.
  const watch=c.job==='clock'?c.state.flags.path.charge:0
  let best=Infinity,via=[]
  function visit(t,path,hours){
    if(hours>=best)return
    if(t===to){best=hours;via=path;return}
    for(const [a,b,base] of roads){
      if(t!==a&&t!==b)continue
      const next=t===a?b:a
      if(next===c.at||path.includes(next))continue
      visit(next,[...path,next],hours+crossing(c,base,c.f.feed-path.length,t,next)-Number(path.length<watch))
    }
  }
  visit(c.at,[],0)
  const margin=due-c.hour-best
  return best+'h '+(via.length>1?'via '+via.slice(0,-1).map(name).join(', '):'direct')+' with current oats'+(watch?' and '+Math.min(watch,via.length)+'h from the watch':'')+', before delays'+(due==null?'.':margin<0?' · '+(-margin)+'h late.':margin===0?' · no time to spare.':' · '+margin+'h spare.')
}
function message(c){
  const m=c.f.mail
  return m?'Dispatch for '+name(m.to)+' · '+(m.due-c.hour)+'h left. '+estimate(c,m.to,m.due):''
}
const reports={
  queen:'Queen Lather buys for a standing army at the Cup. Pickets salute your train. The other roads still carry danger.',
  canal:'The four towns share the water and set a single coin spread on all trades. A horse too old to haul can still earn a living turning the lock wheels.',
  wild:'Wild herds patrol the roads. Every convoy crosses safely. Grass grows through the Cup and no horse will carry a royal dispatch again.'
}
function market(c,add){
  const {at:t,hour:h,f}=c
  const full=load(f)>=capacity(f)
  for(const i of goods) {
    const q=quote(f,t,i,h)
    const trade=dir=>{
      f.cargo[i]+=dir
      f.balance[t][i]=q.delta+dir
      f.stamp[t][i]=h
      if(dir<0){
        c.give('coin',q.sell)
        c.log('A buyer tests the '+names[i]+' with a front tooth and counts out '+q.sell+' coins.')
        if(f.arrived[i]){ f.arrived[i]--; f.sold++ }else{ c.log("Local resales do not count toward the ford fan."); return }
        if(f.sold===10){
          c.give('roadFan')
          c.mark('merchant','Ten lots sold on the horse roads')
          c.log('The factors give you a fan painted with every ford. You can plot the fast crossings now.')
        }
      }
      if(dir>0)c.log('The weighmaster adds a dab of hot tar to the binding of your '+names[i]+'.')
    }
    add('buy'+i,'Buy '+names[i]+' · '+q.buy,{group:'Freight',cost:{coin:q.buy},disabled:full?'Train full':undefined,hint:'Each lot shifts both prices by 1. They settle by 1 each midnight.'},()=>trade(1))
    if(f.cargo[i]) add('sell'+i,'Sell '+names[i]+' · '+q.sell+' ('+f.cargo[i]+')',{group:'Freight'},()=>trade(-1))
  }
  const group='Wagon yard'
  if(f.wheels<2) add('expand','Add a cart (+2 lots)',{group,cost:{coin:12+f.wheels*10,wood:1},hours:3},()=>{
    f.wheels++; c.xp('craft',2)
    c.log('You fit the tow pole into an iron eye. An old mule in the yard breaks into a tremendous operatic lament.')
  })
  add('work','Rub down the post horses',{group,hours:5,hint:'Earn 3 coins and a feed bag. Carry up to 3 bags. A bag saves 4h per crossing.'},()=>{
    c.give('coin',3); f.feed=Math.min(3,f.feed+1)
    c.log(c.pick(['The chestnut tells you where to scratch with deft flicks of the tail.','One little foal has a star on her forehead and the beginnings of a second.','A dapple grey falls asleep on your shoulder. When she wakes you have a very stiff neck.']))
  })
  if(f.feed<3&&f.court!=='arrears') add('feed','Load oats',{group,cost:{coin:1},hours:0,hint:'Save 4h next trip.'},()=>{
    f.feed++; c.log('You tuck the bag under the box seat.')
  })
  if(f.hand) add('leave','Pay off '+hands[f.hand][0],{group,hours:0,hint:'Rehire at their home.'},()=>{
    c.log(f.hand==='oto'?'Oto salutes and clatters away in the direction of the Kilns.':'Zet borrows a post pony and rides for Longhair with her combs singing in the wind.')
    f.hand=''
  })
  if(f.rule==='wild')return
  if(f.mail){
    if(t===f.mail.to) add('deliver','Deliver royal dispatch · 14 coins',{group,hours:0},()=>{
      f.mail=null; c.xp('guile',2); c.give('coin',14)
      c.mark('courier','Carried the scarlet satchel')
      c.log('The receiver cuts your satchel open. Inside is a long green stem with the head still on. “All right,” he says. “We can move the lambs.”')
    })
    return
  }
  const dest=t===cup?fold:t===fold?cup:t===hair?kilns:hair
  add('mail','Carry a dispatch to '+name(dest),{group,disabled:full?'Requires one free slot':undefined,hours:0,
    hint:'One slot for 21 hours. Earn 14 coins on time. Lose your 2 coin bond on expiry. '+estimate(c,dest,h+21),cost:{coin:2}},()=>{
    f.mail={to:dest,due:h+21}
    c.log('The postmistress clips a scarlet satchel to the side of your wagon and sets her watch.')
  })
}
function travel(c,add){
  const {f,at:t}=c
  for(const [a,b,base,k] of roads){
    if(a!==t&&b!==t)continue
    const dest=t===a?b:a
    const hours=crossing(c,base,f.feed,t,dest)
    const guard=protectedBy(f,t,dest)
    const danger=guard?0:risk(c,k)
    add('ride'+dest,'To '+name(dest),{group:'Horse roads',hours,
      hint:(danger?perils[k][0]+' ('+danger+'/6 chance of delay, bypass with '+c.item(perils[k][5]).name+'). ':guard?'Patrolled · clear, one hour saved. ':'Clear. ')+(f.court==='arrears'?'Free oats.':f.feed?'Uses 1 feed.':'Includes 4h grazing.')},()=>{
      f.arrived=f.cargo.slice()
      if(f.feed&&f.court!=='arrears') f.feed--
      c.log(c.pick(['Roadside shrines go by, each with its tuft of black tail hair tied in a different knot.','The cart tracks here are so deep the grass tickles your ankles from the box.','Grass gives way to knapped stone and back to grass. You pass a lark singing at eye level.']))
      if(c.rand(6)<danger){
        f.block={dest,k}
        c.move('roadBreak'); c.log(perils[k][1])
      }else{
        c.move(dest); c.log('You reach '+name(dest)+' in good order.')
      }
    })
  }
  if(t!==fold) add('home','Tow back to Penny Fold',{group:'Horse roads',hours:24,hint:'Safe. Surrender all lots and any dispatch to cover the tow.'},()=>{
    f.cargo=goods.map(()=>0); f.arrived=f.cargo.slice(); f.mail=null; c.move(fold)
    c.log('You hitch to the wool train. For a whole day the air fills with soft white fluff.')
  })
}
function obstacle(c,add){
  const {dest,k}=c.f.block
  const [,,verb,skill,success,item,fix]=perils[k]
  const finish=text=>{
    c.f.block=null; c.move(dest); c.log(text+' You reach '+name(dest)+'.')
  }
  add('waitout','Wait for the next convoy',{hours:9},()=>finish('You join a hundred wagons moving axle to axle.'))
  add('fix','Use '+c.item(item).name,{cost:{[item]:1}},()=>finish(fix))
  const damage=Math.max(1,7-2*c.rank(skill))
  add('force',verb,{hours:2,hint:'Lose '+damage+' health.',disabled:c.hp<=damage?'Too weak':undefined},()=>{
    c.hurt(damage); c.xp(skill,2); finish(success)
  })
  add('guide','Pay a pathfinder',{cost:{coin:4},hours:0},()=>finish('A barefoot child on a bicycle takes you a surprisingly short way around.'))
}
const track=[
  ['Starting gate','Sun falls in broken columns through the water. The stairs back up are behind you. A few last bets are still nailed to the rail.',[1,2]],
  ['Grandstand','An air pocket shivers under the canopy. Through the soft silt on the seats stand the ears of a thousand bronze spectators.',[0,3]],
  ['Finish line','A blind fish noses the tape. The judges are lying on their faces in the sand. Behind the dais a white tunnel slopes away.',[0,3,4]],
  ['Royal box','Here lies a horse in chains. Her teeth have worn almost through a golden bit. The little skull inside the helmet next to her is human.',[1,2]],
  ['Drain','An iron sluice painted with a white mouth. A sliding rod connects it to a bit socket. The current here is very strong.',[2]]
]
function diving(c,add){
  const f=c.f,d=f.dive
  function emerge(text){
    f.dive=null; c.move(pool); c.log(text)
  }
  function spend(n){
    d.air-=n
    if(d.air<0){
      emerge('Light goes out like a candle. The winchman winds you in by the waist and works your ribs like a bellows.')
      c.hurt(6)
    }
  }
  add('pull','Signal the winch · 2 air',{hint:'Return to the pans. Overdrawing air on any action costs 6 health.'},()=>{
    spend(2)
    if(f.dive)emerge('Two tugs on the line. You come up swinging between the legs of the derrick.')
  })
  for(const next of track[d.at][2]){
    const n=next===4?3:1
    add('swim'+next,'Swim to '+track[next][0]+' · '+n+' air',{},()=>{
      d.at=next; c.log('You pay out line and swim.'); spend(n)
    })
  }
  if(d.at===1&&!d.breath) add('breath','Breathe under the canopy (+4 air)',{},()=>{
    d.air+=4; d.breath=true; c.log('The air tastes of pipe tobacco. The canopy falls to tatters around your face.')
  })
  if(d.at===2&&!f.ring) add('ring','Take a judge’s seal · 2 air',{},()=>{
    f.ring=true; c.give('gem'); c.log('You pocket a smooth opal with a tiny stopwatch carved in reverse.'); spend(2)
  })
  if(d.at===3&&!f.bit) add('bit','Pry out the bit · 2 air',{},()=>{
    f.bit=true; c.give('roadBit'); c.xp('lore',2)
    c.log('Scratched on the underside in very fine letters, “I was first to drink. They rode me for thirty years. If you find me, let the lake out.”')
    spend(2)
  })
  if(d.at===3&&f.hand==='zet'&&!f.lover) add('mask','Lift the helmet for Zet · 1 air',{},()=>{
    f.lover=true; c.mark('lover','Let Zet meet her bride again'); c.xp('heart',2)
    c.log('She has sewn a veil of her own hair for the skull. A century ago she raced here with this woman, who tied her soul above flood level in a plait. Zet cuts off that last inch of hair. By the time you reach the shore she will be a day older.')
    spend(1)
  })
  if(d.at===4&&!f.open&&!f.rule) add('drain','Turn the bit · 1 air',{disabled:!f.bit?'Find the royal bit':undefined},()=>{
    f.open=true; c.mark('reckoning','Unsealed the lake under the Blue Pans')
    c.log('The mouth opens. From very far away you hear the breath of something immense. Water begins to move up the lost fifth aqueduct to the Cup. You could give the first drink to the wild horses.')
    spend(1)
  })
}
function people(c,add){
  const {f,at:t}=c
  const group='Travelling company'
  const who=t===hair?'zet':t===kilns?'oto':''
  if(who&&!f.hand) add('hire'+who,'Hire '+hands[who][0],{group,cost:{coin:4},hint:hands[who][1]},()=>{
    f.hand=who
    c.log(who==='oto'?'“I have been eleven times a pallbearer, all for the same groom. Humans. You look away for a minute.” He will marry a wild stallion if you can get him to Longhair.':'“I’m a hundred and seventeen, by another reckoning.” Zet sits beside you, busy with a knot. “How deep can you dive?”')
  })
  if(t===pool) add('dive','Dive to the racecourse',{group,hint:'Start with '+(f.hand==='zet'?10:7)+' air. Keep 2 to surface. Overdraw and lose 6 health.'},()=>{
    f.dive={at:0,air:f.hand==='zet'?10:7,breath:false}
    c.move('roadDive')
    c.log('You take a long breath. The last thing you hear on the way down is the sound of children counting.')
  })
  if(t===hair&&f.hand==='oto'&&!f.bride) {
    add('wedding','Forge wedding shoes for Oto',{group,cost:{iron:1},hours:3},()=>{
      f.bride=true; c.mark('bride','Stood up for Oto at Longhair'); c.xp('craft',3)
      c.log('The shoes are paper thin, to last just one dance. Oto wears them to shreds waltzing with a little yellow stallion in the street. His husband gives you the whistle by which you can call the wild herds to the Cup.')
    })
  }
  if(t===fold&&!f.heard) add('law','Ask why the patrol rides backwards',{group,hours:0},()=>{
    f.heard=true
    c.log('“Because the rider is a hat,” says the corporal. “You can tell a lot about a horse by his hat.” He takes his off to scratch. She introduces herself as Nan.\n\n“First horse to drink at the Cup rules till death. Each town owns one spring. Two will fill the bowl. Princess Lather is already standing in it.” Nan scratches an ear. “There used to be another way in. Ask a diver.”')
  })
  if(f.rule)return
  const i=local.indexOf(t)
  if(i>=0&&!f.votes.includes(t)){
    const need=(i+1)%4
    add('spring','Secure the spring at '+name(t),{group:'Succession',disabled:!f.cargo[need]?'Bring one lot of '+names[need]:undefined,hint:'Donate one lot of '+names[need]+'. Take two pledges to the Cup for Lather, three for the towns.'},()=>{
      f.cargo[need]--; f.arrived[need]=Math.min(f.cargo[need],f.arrived[need]); f.votes.push(t); c.xp('heart',2)
      c.log([
        'The tiles go on the school. No more will the children have to put their slates under their shirts when it rains. Nan signs for the Fold with one black hoof.',
        'In return for bowstrings the arsenal lets you have its spring. At the gate you see the commandant stringing a little mandolin.',
        'The old combers use blue salt to keep their fingers supple. They give you the deed with a twist of white hair still caught in the wax.',
        'The ponies take the fleece for the winter. In the margin of your deed a little map shows how to get to the grandstand for a breath of air.'
      ][i])
    })
  }
  if(t!==cup)return
  const decide=(id,label,disabled,hint,text)=>{
    add(id,label,{group:'Succession',disabled:disabled||undefined,hint,hours:4},()=>{
      f.rule=id
      if(id==='wild'&&f.mail){ f.mail=null; c.give('coin',2); c.log('The dispatch service closes and returns your bond.') }
      c.mark(id,label); c.xp('heart',3)
      c.log(text+'\n\n'+reports[id])
    })
  }
  decide('queen','Crown Lather',f.votes.length<2&&'Requires two spring pledges','Permanent. Higher bids at the Cup, free passage through pickets.',
    'The princess drinks. Her first decree retires all horses over twenty on full pay. Her second drafts every third foal. People climb the aqueduct to look for their children in the lists.')
  decide('canal','Split the Cup',f.votes.length<3&&'Requires three spring pledges','Permanent. Narrower trade spreads everywhere.',
    'You touch the chisel where three lines of wet meet. The Cup breaks in four. Lather watches her crown run out between her feet and into the barley. Within the year somebody will discover that a town upstream gets twice as much water as a town below.')
  decide('wild','Call the wild horses',!f.open?'Open the sluice under the Blue Pans':!f.bride?'Bring Oto from the Kilns to his wedding in Longhair':false,'Permanent. All roads safe. Ends dispatch service.',
    'You whistle. A yellow stallion gets one hoof on the lip, and behind him the whole plain rises up. The lake comes boiling into the Cup. Every horse drinks, so quickly and in such confusion that the judges try to count the reflections. By dusk the judges are drinking too.')
}
const start=['go:green','go:market','go:pass','go:roadFold']
const take=(...ids)=>ids.map(id=>'road:'+id)
const trip=t=>['road:ride'+t,c=>c.at==='roadBreak'?'road:force':'wait']
const first=[start,...take('buy0','feed','mail'),trip(kilns),'road:sell0','road:feed',trip(cup),'road:deliver']
const coalition=[start,'road:buy1','road:spring','road:work','road:work','road:work','road:work','road:work',
  trip(kilns),'road:buy2','road:spring']
const dive=[...take('dive','swim1','breath','swim3','bit')]
const wildTrip=[start.slice(0,2),'buy:iron',start.slice(2),trip(kilns),'road:hireoto','rest',trip(cup),trip(hair),'road:wedding','rest',trip(pool),dive,...take('swim2','swim4','drain','pull'),'rest',trip(cup),'road:wild']
function journal(c){
  const f=c.f
  if(f.rule||f.heard||f.mail||f.bill||f.votes.length||f.hand||f.bit||f.callers)return [
    message(c),billStatus(c,estimate),waterLine(f),
    f.callers?'Mane telegraph in every wagon yard · '+f.belfry.length+' watches served.'+(f.patrol?' Rehearsal paused at beat '+f.patrol.beat+'.':''):'',
    reports[f.rule]||'Penny Fold beyond the pass. '+f.votes.length+' springs pledged. Take two to the Cup to crown Lather or three to break the bowl. '+(f.open?'The fifth mouth runs. '+(f.bride?'Call the herds at the Cup.':'Oto at the Kilns knows the wild horses.'):'Divers at the Blue Pans know another way.')
  ].filter(Boolean).join('\n')
}
export default {
  id:'road', title:'The Five Mouths',needs:['path'],
  guide:{at:'pass',text:'Lead a freight train out of Penny Fold, dive into a drowned racecourse and settle the succession of the horse kingdoms.'},
  places:{
    ...Object.fromEntries(Object.entries(towns).map(([id,[name,desc]])=>[id,{name,desc,links:id===fold?['pass']:[]}])),
    roadBreak:{name:'The broken column',desc:c=>perils[c.f.block.k][1],links:[]},
    roadDive:{name:'The drowned racecourse',desc:c=>track[c.f.dive.at][1],links:[]}
  },
  items:{
    ...prizes,
    roadBell:{name:'Through bell',slot:'charm',tags:'bell bronze',traits:{speed:1,speech:1},desc:'Three shippers guarantee passage with this little bronze bell.'},
    roadFan:{slot:'offhand',tags:'map chart',traits:{sight:1,haul:1},name:'Ford fan',desc:'A folding chart of the horse kingdoms. Saves two hours on every crossing.'},
    roadBit:{tags:'gold metal key',slot:'tool',traits:{sight:2},name:'Gnawed gold bit',desc:'The first queen left a message. Let the lake out through the white mouth beneath the finish line.'}
  },
  init:()=>({
    ...fresh(),
    cargo:[0,0,0,0], arrived:[0,0,0,0], feed:0, wheels:0, hand:'', sold:0, mail:null, block:null, dive:null,
    depot:false,hearing:0,bill:null,court:'',turns:0,votes:[],rule:'',heard:false,bit:false,lover:false,bride:false,open:false,ring:false,
    balance:Object.fromEntries(Object.keys(towns).map(t=>[t,[0,0,0,0]])),
    stamp:Object.fromEntries(Object.keys(towns).map(t=>[t,[0,0,0,0]]))
  }),
  // Brew, form and path adjust trip duration before this hook. Quote at
  // the adjusted arrival hour so a saved hour can catch a closing fair.
  modify(c){
    if(!towns[c.at])return
    return a=>{
      if(!a.id.startsWith('road:ride'))return
      const dest=a.id.slice('road:ride'.length)
      a.hint+=' Bids on schedule · '+goods.map(i=>names[i]+' '+quote(c.f,dest,i,c.hour+a.hours).sell).join(', ')
    }
  },
  actions(c,add){
    if(c.at==='roadBreak')return obstacle(c,add)
    if(c.at==='roadDive')return diving(c,add)
    if(!towns[c.at])return
    if(c.f.lockside===c.at)return locks(c,add,quote)
    if(c.f.loft)return belfry(c,add,quote)
    warehouse(c,add,load,capacity,estimate)
    if(c.f.depot&&c.state.flags.exchange?.open)return
    if(belfry(c,add,quote))return
    travel(c,add); market(c,add); people(c,add)
    if(c.f.rule==='canal')locks(c,add,quote)
  },
  scene(c){
    const {f,at:t,hour:h}=c
    if(t==='roadBreak')return 'Bound for '+name(f.block.dest)+'. '+message(c)+' '+billStatus(c,estimate)
    if(t==='roadDive')return track[f.dive.at][0]+' · '+f.dive.air+' air. Keep 2 for the winch.'
    if(!towns[t])return
    if(f.lockside===t)return [lockScene(c),message(c),billStatus(c,estimate)].filter(Boolean).join('\n')
    if(f.loft)return [loftScene(c,quote),message(c),billStatus(c,estimate)].filter(Boolean).join('\n')
    const stock=goods.filter(i=>f.cargo[i]).map(i=>f.cargo[i]+' '+names[i]).join(', ')
    if(c.f.depot&&c.state.flags.exchange?.open)return (stock||'No freight loaded')+' · '+load(f)+'/'+capacity(f)+' lots\n'+message(c)+'\n'+notes(c,estimate)
    return 'Freight '+load(f)+'/'+capacity(f)+(f.sold<10?' · imports sold '+f.sold+'/10 for ford fan':'')+' · '+(stock||'no goods')+' · feed '+f.feed+'/3'+(f.hand?' · '+hands[f.hand][0]:'')+'. '+message(c)+' '+billStatus(c,estimate)+
      '\n\nFair premium (+5) on '+demand(h)+' for '+close(h)+'h. Next, '+demand(h+48)+'. '+(f.rule==='canal'?waterLine(f):f.rule?reports[f.rule]:'Spring pledges '+f.votes.length+'/4. The crown waits at the Cup of Kings.')
  },
  tick(c,from,to){
    if(c.f.mail&&c.f.mail.due<to){
      c.f.mail=null; c.log('The scarlet satchel comes unstitched at the appointed hour. Your bond is forfeit.')
    }
  },
  journal,
  tests:[
    ...bells(coalition,trip,dive,wildTrip),
    {name:'clockmaker lands the dispatch on the last stroke',seed:9,steps:[
      'path:past','path:pastmill','path:traincraft','path:takeclock','path:use',start,'road:mail',
      c=>message(c).includes('21h via The Red Kilns')&&message(c).includes('no time to spare')?'road:rideroadKilns':'wrong estimate',
      'road:rideroadCup','road:deliver'],check:c=>c.done('road:courier')&&c.hour===33&&c.state.flags.path.charge===1},
    {name:'ford fan',steps:[start,'road:work',Array.from({length:3},()=>[
      'rest',take('buy0','buy0'),trip(kilns),take('sell0','sell0','buy1','buy1'),
      'rest',trip(fold),take('sell1','sell1')
    ])],check:c=>c.has('roadFan')&&c.f.sold===12},
    {name:'local resale',steps:[start,'road:buy0','road:sell0'],check:c=>!c.f.sold&&c.count('coin')===11},
    {name:'express',steps:first,check:c=>c.done('road:courier')&&c.f.sold===1},
    {name:'bond lost',steps:[start,'road:mail','rest','rest','rest'],check:c=>!c.f.mail},
    {name:'army',steps:[coalition,trip(cup),'road:queen'],check:c=>c.f.rule==='queen'},
    {name:'dispatch after the coronation',steps:[coalition,trip(cup),'road:queen','road:mail'],check:c=>journal(c).includes('Dispatch for Penny Fold')&&journal(c).includes('via The Red Kilns')&&journal(c).includes('Queen Lather')},
    {name:'feed only on the first leg',steps:[start,'road:feed','road:mail'],check:c=>message(c).includes('19h via The Red Kilns')&&message(c).includes('2h spare')},
    {name:'towns',steps:[coalition,'rest',trip(pool),'road:buy0','road:spring','rest',trip(cup),'road:canal'],check:c=>c.f.rule==='canal'},
    {name:'veil',steps:[start,trip(hair),'road:hirezet',trip(pool),dive,'road:mask','road:pull'],check:c=>c.f.lover&&c.at===pool},
    {name:'first drink',steps:wildTrip,check:c=>c.f.rule==='wild'&&c.has('roadBit')}
  ]
}
