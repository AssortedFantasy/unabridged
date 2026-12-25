// Refuse both a salaried practice and a household compact. Steal the
// four hours nobody owns at the end of each public season. There is no
// passive timer. Spend the hours ONLY on Saturday or bank them for later.
import {homes} from './people.mjs'
import {place,ease,attend,goodwill,grant} from './care.mjs'
import {nickname} from '../core/street.mjs'

export const extra='kinSaturday'
export const holidayPlace={name:'Saturday Twice',links:[],
  desc:'Between one stroke of the bell and the next, a hot street full of people in their best clothes. Everybody here has been paid for the day. Nobody here is going to work.'}
export const saturdayState=()=>({taken:false,balance:0,visits:[],expense:-1,noise:0,headline:'',room:'',grand:false})
const fees=[2,3,2,1,3]
const events=['The bare arm','The five-hour bed','The laundry stakes','Stop press','The inside of the sun']
const people=[
  'Els has pinned her sleeve up above a formidable biceps. “They used to bar me from the fair on account of my position. Apparently a child could lose faith in education if it saw the headmistress take money off the champion arm wrestler of Lorn.” She puts an elbow down on the barrel. “Who’s first?”',
  'Pett and Cas have locked themselves in the good bedroom over the ropewalk. The whole shed rings every time the headboard hits the wall. The two of them would appreciate your seeing that they are left absolutely, entirely and for once in their married lives gloriously alone.',
  'The laundry barge and an empty revenue cutter are drawn up side by side at the bend. Heth has a crew of eighteen women on loan from the washhouse. “We’ll have their shirts,” she says. The revenue captain takes his off and shakes it at her.',
  'Plum Six has space on the front page for one more very good lie. At the font Odo is trying to put thirty-two exclamation marks into a line meant for six. Your face has already been cut into a pearwood block. All you have to do is say what you did.',
  'The Painted Sun is giving a show for an audience of one. They have built a great yellow lantern round the stage. The paying customer must stand inside it. “You have to want something quite badly,” says Sil. “If you’re not sure we can lend you a list.”',
]
const guests=['Els','Pett and Cas','Heth','Plum','Sil']
const fameCost=c=>c.fame>=25?1:0
const ticket=(c,i)=>Math.max(1,fees[i]-Number([
  c.past==='siege'||c.job==='ward'||c.done('core:mouth'),
  c.past==='mill'||c.job==='house'||c.done('core:kiss'),
  c.past==='field'||c.job==='ford'||c.done('core:tun'),
  c.past==='cell'||c.job==='folio',
  c.past==='court'||c.past==='chart'||c.job==='oracle',
][i]))
const open=c=>c.f.saturday
export function glimpse(c) {
  const t=open(c)
  if (t.taken) return 'Saturday Twice · '+t.balance+' stolen hours · '+t.visits.length+'/5 invitations kept. Ringing the bell adds 4 hours.'
  if (c.f.houses[5].files.length&&!c.f.pact) return 'A boot sticks out from under the council table. Somebody is sawing through the floor from below.'
  return ''
}
export function startSaturday(c,add) {
  const f=c.f,t=open(c),group='Under the table'
  if (!f.houses[5].files.length||f.pact||f.debate) return
  if (!t.taken) {
    if (!t.room) add('boot','Follow the man under the table',{group,hours:0,hint:'Hear an alternative to writing a practice charter. You can still decline.'},()=>{
      t.room='open'
      c.log('The fellow sawing through the floor is the clerk who gave you the bag. He has tied on a spotted neckcloth. He is drunk on the prospect of getting off early.\n\n“Every season the bell takes four hours out of all our lives. Doctor Mere had them in her pocket. Now you do. We can give them to the practice, or you can let me put a gate in down here. I know where there’s a whole Saturday going spare.”')
    })
    else {
      add('steal','Give the hours to Saturday',{group,
        hint:'Permanent. Give up the charter and formal supper for a hidden street, private invitations and the carnival board. Keep ordinary calls and rounds.'},()=>{
        t.taken=true
        t.balance=5
        t.room=''
        c.mark('stolen','Stole a second Saturday for the Yearwood')
        c.move(extra)
        c.log('The heel of your boot catches the bell rope. The first stroke starts. You fall through, leaving your bag hanging on the nail.\n\nThe clerk is waiting at the bottom, neckcloth flapping, with cold beer in both hands. “It’s a big town!” he yells. “We’ll have to drink some of it standing up!”')
      })
      add('situp','Come back up for air',{group,hours:0,hint:'Keep the choice open.'},()=>{
        t.room=''
        c.log('“If I’m gone when you get back, put your foot in the hole and kick hard.”')
      })
    }
    return
  }
  add('down','Slip into Saturday Twice',{group,hours:0,hint:t.balance+' borrowed hours available. The five invitations spend these instead of world time.'},()=>{
    c.move(extra)
    c.log('Down the hole and out into broad daylight. The same note is still sounding in the bell.')
  })
}
export function saturdayScene(c) {
  const t=open(c),i=t.expense
  if (i<0) return [
    glimpse(c),'See one patient through a follow-up before calling on their house here. Visits spend stolen hours. You can return to the Round House freely.',
    t.headline?'Special edition · '+t.headline:'',
    t.visits.length===5&&!t.grand?'The street has run out of street. Everybody is walking up the walls.':'',
  ].filter(Boolean).join('\n')
  return events[i]+' · '+t.balance+' h in reserve.\n'+people[i]+(t.room?'\n'+t.room:'')
}
function settle(c,i,line,goods,noise=1) {
  const f=c.f,t=open(c)
  t.expense=-1
  t.noise+=noise
  t.room=''
  t.visits.push(i)
  attend(f,i,3)
  goodwill(f.houses[i],1)
  // A visitor due for a follow-up can be found here without counting
  // those stolen hours in the living world.
  const q=f.houses[i].active
  if (q?.due) q.due=c.hour
  for (const [k,v] of Object.entries(goods)) c.give(k,v)
  c.xp('heart',2)
  c.log(line+'\n\n'+guests[i]+' · 3 drift cleared, 1 trust gained. You take '+Object.entries(goods).map(([k,v])=>v+' × '+c.item(k).name).join(', ')+'.')
}
function school(c,add) {
  const t=open(c),group=events[0]
  if (!t.room) {
    add('arm','Offer Els your arm',{group,hours:0},()=>{
      const strong=c.rank('blade')+c.trait('might')>=5||c.job==='edge'
      t.room=strong?'You have her three inches from the boards. She leans in until you are nose to nose. “Do it if you can.”':'Your knuckles are scraping the top of the barrel. Els is grinning like a wolf.'
      t.upper=strong
      c.log(t.room)
    })
    add('bookie','Take bets against the champion',{group,hours:0,hint:'Back the schoolmistress. Double your winnings with Guile 4.'},()=>{
      settle(c,0,'The champion of Lorn rolls up his sleeve and holds it out for the crowd to examine. Els takes his hand. Half a second later there’s a barrel stave flying through the air and the champion is trying to get his elbow out of a tub of pickles.',{coin:c.rank('guile')>=4?24:12},3)
    })
    return
  }
  if (t.upper) add('beat','Put her arm down',{group,hours:0,hint:'Claim the purse and her training weight.'},()=>{
    settle(c,0,'You have time to see the absolute fury in her face as her hand hits the wood. By the time she stands up it has turned into a roar of pleasure. She wants another bout. She wants ten. She is already putting the names of her brothers down on the slate.',{coin:14,iron:2},3)
  })
  add('elbow','Pull the bung out with your free hand',{group,hours:0,hint:'Take the whole barrel out from under you. Keep the beer.'},()=>{
    settle(c,0,'The staves burst outwards. Both of you sit down hard. A column of beer goes straight up the headmistress’s nose. She is laughing too much to breathe. The umpire calls a draw and a thunderous new sport is born.',{coreBrown:4},4)
  })
}
function yard(c,add) {
  const group=events[1]
  add('shoo','Tell every caller precisely where to go',{group,hours:0,hint:'Lose one trust at the school for keeping the inspector of ropes waiting.'},()=>{
    goodwill(c.f.houses[0],-1)
    settle(c,1,'The inspector comes, the cooper comes, a man with an extraordinary moustache comes to deliver a new hinge. You see them off in order of importance. At the end of five glorious hours two ravenous women appear in the door and order enough hot food to keep a plough team moving for a month.',{rope:3,coreHare:2})
  })
  add('swing','Take the orders yourself',{group,hours:0,hint:'Moving the entire queue costs another borrowed hour. Free for a joiner, millwright or keeper of open doors.',
    disabled:!open(c).balance&&!['house','join'].includes(c.job)&&c.past!=='mill'?'Need one more borrowed hour.':''},()=>{
    if (!['house','join'].includes(c.job)&&c.past!=='mill') open(c).balance--
    settle(c,1,'You put a trestle up at the far end and take orders for everything from fishing line to a stage rope thirty fathoms long. At five o’clock Cas appears at the top of the ladder wearing a sheet round her shoulders. “Don’t take another unless you’re bloody well staying to help.”',{coreNet:2,coin:9},2)
  })
}
function barge(c,add) {
  const group=events[2],t=open(c)
  if (!t.room) {
    add('oars','Take the stroke oar',{group,hours:0,hint:'Read the other crew. River guides and holders of the Orr chart can see their turn coming.'},()=>{
      t.inshore=c.rand(2)===0
      const sight=c.has('coreMap')||c.job==='ford'||c.trait('sight')>=2
      t.room='One bend to go. The cutter is turning across your bow. '+(sight?'Their wash will be '+(t.inshore?'inshore.':'in the middle.'):'Stay clear of the wash for the purse. You can also foul both crews in a spectacular finish.')
      c.log(t.room)
    })
  } else {
    for (const [id,name,lane] of [['bank','Cut under the willows',true],['middle','Hold the middle',false]]) add(id,name,{group,hours:0,hint:'Win 25 coin if you miss the wash. Otherwise keep only your shirt.'},()=>{
      const win=lane!==t.inshore
      settle(c,2,win?'For the last thirty strokes you have no idea who is ahead. The noise when you cross the line clears up the matter. The revenue captain tries to keep his trousers. The women vote against it.':'The boat hits a wall of wake. The entire port watch goes overboard to push. By the time the barge makes the landing the hot drinks have been drunk and the winning shirts have been hung up on the wrong boat.',win?{coin:25,coreSheet:1}:{cloth:1},win?3:1)
    })
    add('foul','Turn broadside and block the river',{group,hours:0,hint:'Trade the purse for the spectacle.'},()=>{
      settle(c,2,'The great white sheet which goes up in place of a sail catches the cutter round the funnels. The boats go over the line backwards, revolving slowly. People on both shores are diving into the river to be part of it.',{coreCanvas:2},5)
    })
  }
}
function press(c,add) {
  const group=events[3],t=open(c)
  add('libel','Make yourself the scandal',{group,hours:0,input:{label:'What does the headline say?',initial:nickname(c)+' eats four customs officers',limit:64},
    hint:'Printed on your return visits. Known faces sell twice as many copies.'},answer=>{
    t.headline=answer||nickname(c)+' eats four customs officers'
    settle(c,3,'“'+t.headline+'!” By the time the ink is dry the first edition has been contradicted by both political factions and endorsed by an archbishop. Plum has never sold so many papers.',{coin:10+10*fameCost(c),corePaper:3},4)
  })
  add('nobody','Print the scandal without a face',{group,hours:0,hint:'A source of fine ink and a new supply of practice funds.'},()=>{
    t.headline='Whatever happened in there is none of your business'
    grant(c.f,6)
    settle(c,3,'They run a square of perfect black above the fold. Everyone who buys a copy claims to know exactly who was there and how far it went. The offended parties put up six funds to keep the second edition off the street.',{ink:4,coreDye:2})
  })
}
function sun(c,add) {
  const t=open(c),group=events[4]
  if (!t.room) {
    add('want','Tell Sil what you want',{group,hours:0,
      input:{label:'What do you want?',initial:'To have far too much',limit:54}},answer=>{
      t.room=answer||'To have far too much'
      c.log('“'+t.room+'.” Sil clicks her fingers. From under the floor, above the roof and behind your own eyes, three voices take it up. The whole lantern begins to rise.')
    })
    return
  }
  add('more','Stay in the lantern',{group,hours:0,hint:'Spend the remaining hours for two coin apiece and the players’ coat.'},()=>{
    const n=t.balance
    t.balance=0
    settle(c,4,'For '+(n+1)+' hours you have exactly what you wanted. It keeps coming. At intervals a voice orders you to turn round so the people at the back can see your face. At last you step out backwards into the hot street, wrapped in somebody else’s coat.',{coreJacket:1,coin:2+2*n},4)
  })
  add('everyone','Break open the lantern',{group,hours:0,hint:'Everybody gets one turn. All houses lose 2 drift.'},()=>{
    homes.forEach((_,i)=>ease(c.f,i,2))
    settle(c,4,'The first person into the light is a man who wants to know how it feels to be a great big horse. The lantern kicks the roof off its hinges. The second person wants a roof. You leave them to it.',{coreLamp:3},5)
  })
}
export function onSaturday(c,add) {
  const f=c.f,t=open(c),group='Saturday Twice'
  add('climb','Climb back to the bell',{group:'Travel',hours:0,hint:'Return to the Round House. Keep any unfinished invitation.'},()=>{
    c.move('kinRound')
    c.log('The end of the note hits you like a brass pan in the face. You climb out from under the table.')
  })
  if (t.expense>=0) return [school,yard,barge,press,sun][t.expense](c,add)
  for (const [i,r] of events.entries()) if (!t.visits.includes(i)) {
    const price=ticket(c,i)
    add('visit'+i,place(i)+' · '+r,{group,hours:0,
      disabled:!f.houses[i].files.length?'Complete a call at '+homes[i].name+'.':price>t.balance?'Ring the seasonal bell for more hours.':'',
      hint:'Spend '+price+' borrowed hours. Clear 3 drift here and bring any pending follow-up forward.'},()=>{
      t.balance-=price
      t.expense=i
      c.log(people[i])
    })
  }
  if (!t.grand&&t.visits.length===5) add('finale','Turn the street upside down',{group,hours:0,hint:'Claim the Board of places and three coin for every point of noise ('+t.noise+').'},()=>{
    t.grand=true
    c.give('kinTable')
    c.give('coin',t.noise*3)
    c.mark('blaze','Spent a second Saturday to the last halfpenny')
    c.log('You put your back against the end of the street and push. It goes over a lot easier than you expected. A thousand pairs of feet come hammering down on the underside of the Round House table. The councillors hit the floor in a tangle of legs and papers.\n\nIt is by a country mile the most successful public meeting in living memory. You get the board out of the wreckage and '+t.noise*3+' coin in gate money. Keep the board for the journey back.')
  })
  if (t.grand) add('bottle','Bottle another Saturday',{group,hours:0,disabled:t.balance<4?'Need four borrowed hours.':'',
    hint:'Spend 4 hours for two bottles of brown ale and a full meal.'},()=>{
    t.balance-=4
    c.give('coreBrown',2)
    c.heal(c.maxHp)
    c.log('Hot sausages, a boot full of cider and two bottles to take home. The sun hasn’t moved an inch.')
  })
}
