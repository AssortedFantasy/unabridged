import {attack} from './fight.mjs'
import {cheer,has,market,pay,place,repair,start,t,territory,walk} from './sea.mjs'
import {recruit} from './loft.mjs'

// The fourteenth of May advances only on the six bell actions, never on
// wall time. One entire previous performance plays back alongside this one.
// Saved cities remember enough to meet the player on future repetitions.
const towns=['Ladder','Bridal','Fathom']
const pair=[
  ['from the lower town','upper','Cut the high cable','The cable parts under your knife. The whole staircase of houses leans out over the sea. You have just time to catch the first loose pot.'],
  ['on the sea wall','lower','Haul the low cable','The capstan men throw their weight on the bars. Down on the water the stretched cable begins to hum.'],
  ['in the long kitchen','soak','Flood the kitchens','You knock the plug out of the sea wall. The water comes in with a terrible whistling. A row of clean bowls slides down the length of the room.'],
  ['at the chapel door','open','Unbar the chapel','The bridal party start for the door before you have the first bar clear. So many hands reach up to help you it takes only a moment.'],
  ['by the red light','red','Show a red lamp','Inside its red glass the lamp makes a noise like a sleeper drawing breath. A line of coloured water runs away over the sea.'],
  ['by the white light','white','Show a white lamp','White fire pours out of the hole in the rock. A hundred and fifty pale faces look up at you from under the water.']
]
const result=[
  ['The cliff goes into the sea with all its little wooden houses and the long staircase that joined them. One door swings shut with a surprisingly loud bang.','The houses come down like beads on a string. At the foot of the cliff each one floats off on its own sill. The door of the first opens. A man in a nightcap hands you a plate of hot rolls.'],
  ['The fire goes up inside the church. For the space of a breath the outline of every man and woman, dancing hand in hand, shows through the walls.','The dancers stream out of the chapel and jump from table to table over the flooded floor. As the last one steps clear, the fire falls from the roof and hisses out in a foot of salt water.'],
  ['The signal guns answer one another in the dark. A ship comes in on the wrong light, through the harbour and straight into the wall of the school.','The two lights meet on the sea and make a road. Up out of it comes a whole lighthouse, trailing chains like a lady at a ball. She bends her head and opens a door for the children.']
]
const friends=[
  ['Caspar Spring','“We built the city on the cliff because nobody could get at it from the sea. Took them a year to figure out they could get at it from the top.” He pours out two cups of tea. You watch the second cup fill up. Its owner is the person you were last time.','“I know where the admiral keeps his battle orders. In the cuffs of his shirt. There’s a laundress on that ship who owes me a favour.”'],
  ['Edy Dove','The bride is a captain nearly eighty years old. Her husband is on the other side of the line, a few minutes younger. “I’ve waited a good long time for a dance,” she says. “The worst of it is thinking what he must have done with the rest of his evening.”','“If you see an old gentleman in his wedding clothes, ask him to wait a little. There’s a very small matter of a war to be seen to.”'],
  ['Blue Kitt','She has the shoes off every one of the schoolchildren lined up on the steps, smallest first. “After a while I stopped pretending it would be all right. I read them the funny stories first and I save the sad ones for if we have time.”','She is sitting on the stairs with her boots off, reading to herself. “You know,” she says, rubbing the bridge of her nose, “I never got to the end of this one.”']
]
const sites=['tideLadder','tideBride','tideFathom']
const bellName=['First light','Falling tide','Noon','Long shadows','Sunset','Last bell']
const job=id=>id==null?'no action':pair[id][2]
const awake=f=>f.spy.some(s=>s.read)||f.seenRoll||f.governor||territory(f)>0||f.postWon
export const saved=f=>f.cities.filter(Boolean).length
function report(f){
  const hour=f.hourglass, town=Math.floor(hour/2)
  return 'Fourteenth of May · '+bellName[hour]+' ('+(hour+1)+'/6). At bell '+(town*2+2)+' · '+towns[town]+' needs both crews.\nYour previous day · '+(f.memory.length?f.memory.map((id,i)=>(hour===i?'→ ':'')+job(id)).join(' / '):'none yet')+'.\nRescued · '+(towns.filter((_,i)=>f.cities[i]).join(', ')||'none')+'.'
}
function perform(c,id){
  const f=c.f,h=f.hourglass,town=Math.floor(h/2)
  f.perform.push(id)
  const before=f.memory[h]
  if(before!=null)c.log('Another you, '+pair[before][0]+'. '+pair[before][3])
  if(id!=null)c.log(pair[id][3])
  else c.log('You keep your hands in your pockets and watch the sky.')
  if(h%2){
    const good=(id===h&&before===h-1)||(id===h-1&&before===h)
    if(!f.cities[town]){
      c.log(result[town][Number(good)])
      if(good){
        f.cities[town]=true;c.xp('lore',2)
        if(saved(f)===3)c.mark('fourteenth','Kept three cities alive on a day that never was')
      }
    } else c.log('At '+towns[town]+' they know what to do now. Two crews run out to meet the danger.')
  } else if(id!=null)c.log('Too soon. The watch restore everything to its former state. The next bell is the dangerous one.')
  if(++f.hourglass===6){
    f.memory=f.perform; f.perform=[]; f.hourglass=0; f.rounds++
    c.log('A gull flies backwards the length of the harbour. The whole sky goes black like a lighted paper between finger and thumb. Once again the sun is just clear of the water. Another you is walking a few steps behind.')
  }
}
function plan(c,add,i){
  const f=c.f,h=f.hourglass
  add('bell','Watch one bell',{group:'Bells',hint:'Record no action. Previous self still acts.'},()=>perform(c,null))
  for(const n of [i*2,i*2+1]){
    const [,id,label]=pair[n]
    add(id,label,{group:'Bells',hint:'Needed at bell '+(i*2+2)+'. '+(f.memory[h]===n?'Your other self is already doing this.':'Requires both actions simultaneously.')},()=>perform(c,n))
  }
  add('citizen'+i,'Speak to '+friends[i][0],{group:'Ashore',hours:0},()=>{
    c.log(friends[i][f.cities[i]?2:1])
    if(f.cities[i]&&!f.gifts[i]){
      f.gifts[i]=true
      if(i===0){f.spyOrders=true;c.log('You can now read the admiral’s orders. He will begin your battle short of four hull.')}
      if(i===1){c.give('tideRing');c.log('The captain entrusts you with a ring for her husband. He lives in a little room under a bell at Vesper.')}
      if(i===2){c.give('tideBook');c.log('She hands you a book. The last page has a diagram of an alternative to the admiral’s guns. Ask about it at the muster.')}
    }
  })
  walk(c,add,'line','Return to the red line','tideLine','There is nothing but a great sheet of red water between you and the next place along the coast.')
}
function line(c,add){
  const f=c.f
  for(const [i,site] of sites.entries())walk(c,add,'city'+i,'Land at '+towns[i],site,[
    'You climb from landing to landing, ducking every few steps to clear the washing. The topmost house is already pulling away from the rock.',
    'The captains of forty galleys are dancing together under one roof. A long way up in the rafters a little tongue of fire licks the carved feathers of a bird.',
    'The school is built across the harbour mouth on three great black rocks. Each year they send their oldest out with the fleet. Nobody has left for a very long time.'
  ][i])
  market(c,add,'theory','Read the ship’s log',()=>{
    c.log('14 May. The first time I cut the high cable at the second bell I drowned the lot of them. The next morning I hauled the low one instead, same bell. There I was up on the cliff as well, cutting the high one. Each house floated free.\n\nThere are six bells in this day. Ladder goes at two, Bridal at four, Fathom at six. Get one job done on the dangerous bell. Live through to the end of the day. Come round again and do the other job at the very same bell. You can go between cities without ringing a bell.\n\nThe signature is yours.')
  })
  if(!f.mirror)attack(c,add,'shadow','Challenge the other Little Knife','shade',{soft:saved(f)*2},'She repeats your last winning sequence of orders. Each city saved reduces her hull by 2. Board to keep her as an escort.')
  if(f.mirror||saved(f))walk(c,add,'muster','Attend the muster of pirates','tideMuster','The delegates make a circle on the deck. A cabin boy with a white flag stands in the middle.')
  walk(c,add,'today','Cross back to the living sea','tideDeck','The pause between two heartbeats ends. Petty lets go of the rail. The fourteenth will wait for you.')
}
export const bothDays=t('city0 citizen0 bell upper line city1 bell soak line city2 bell red line city0 bell lower citizen0 line city1 bell open citizen1 line city2 bell white citizen2 line')
export const before=[start,t('map port0'),recruit,t('chart deck yesterday')]
export default {
  places:{
    tideLine:place('The fourteenth of May','On the other side of the red line the water is striped with the reflections of three towns. A chipped cup hovers in the air beside you. The drop of tea hanging from its lip is still hot.'),
    tideLadder:place('Ladder • The floating parish','This is what happens when a hundred retired captains all want the same house with an uninterrupted view. The keel of the one above is the ridgepole of the one below. Two great cables carry the whole weight of the town.'),
    tideBride:place('Bridal • The long kitchen','On the feast of the founding of Bridal, the oldest citizens of this pirate city marry at public expense. The kitchen runs the whole length of the chapel. There is a smell of burning in the pipes.'),
    tideFathom:place('Fathom • The school of lights','A blackboard sunk into each rock, and above the blackboard a light. There are lamps enough here to write the whole history of the world in signals. All are dark.'),
    tideMuster:place('The muster of pirates','On a carpet of old flags a great chart of the sea lies weighted down by cups. In the corner somebody has drawn a little box round the fourteenth of May.')
  },
  items:{
    tideRing:{name:'Edy’s ring',desc:'Take it to the steps of the Admiralty at Vesper. The other half of the inscription is on the groom’s finger.'},
    tideBook:{name:'Blue Kitt’s reader',desc:'The Alphabet of Naval Signals. In the back a diagram of a tide made out of people.'}
  },
  init:()=>({cities:[false,false,false],gifts:[false,false,false],hourglass:0,rounds:0,perform:[],memory:[]}),
  scene(c){
    if(c.at==='tideLine'||sites.includes(c.at))return report(c.f)
  },
  actions(c,add){
    const f=c.f
    if(c.at==='tideDeck'&&awake(f))walk(c,add,'yesterday','Look for the fourteenth of May','tideLine','You hang a red rag over the lantern. A gull flies backwards past your ear. You step through the space it leaves.')
    if(c.at==='tideLine')line(c,add)
    const i=sites.indexOf(c.at)
    if(i>=0)plan(c,add,i)
    if(c.at==='tideMuster')walk(c,add,'line','Return to the red line','tideLine','A sea of arms goes up in farewell.')
    if(c.at==='tideStreet'&&f.port===3&&has(c,'tideRing'))add('groom','Find Edy’s husband',{},()=>{
      c.take('tideRing');f.married=true;c.give('gem')
      c.log('The door under the bell is too low for you to stand up in. You deliver your message on one knee. A man in a coat cut in a style you have seen only in paintings comes to the door. “She’s late,” he says with immense satisfaction. “The bachelor in the flat upstairs owes me five shillings.” He goes up for the money and brings you back a little piece of the wedding cake, turned to crystal.')
    })
  },
  tests:[
    {name:'the six bells',steps:[before,t('theory'),bothDays,t('today map port3 streets groom')],check:c=>c.done('tide:fourteenth')&&c.f.married&&c.has('tideBook')},
    {name:'prize out of time',steps:[before,bothDays,t('shadow in chain brace chain board commission')],check:c=>c.f.line.includes('glass')}
  ]
}
