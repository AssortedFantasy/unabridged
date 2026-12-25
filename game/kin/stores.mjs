// Physical relief runs. Life in the Yearwood also depends on the people
// who work the river. A loaded pannier only advances when delivered by hand.
import {weather} from '../weather/climate.mjs'
import {homes} from './people.mjs'
import {count,attend,goodwill,grant,place} from './care.mjs'

export const stores='kinStores'
export const depot={name:'The Second Bag',links:['kinPost'],
  desc:'There are two bags on the old trestle. One contains everything a doctor might need. The other is open and entirely empty. On the flap someone has written, “What must they leave undone to let us in?”'}
const requests=[
  {
    title:'One desk short',supply:'coreBoard',other:'corePaper',
    ask:'Els has to send the smallest class home on the day of your call. Their desk has been shifted into the house for the two people who sit down and take notes. “They walk three miles to get here,” she says. “We could tell them beforehand, I suppose. It’s just that I don’t like to turn them away at the door.”',
    owned:'You work a long board into the gap between two windows. The little ones sit at the new desk with their backs to the wall. They learn to draw a very good likeness of a travelling doctor.',
    shared:'You fold a bundle of pads. On the day of a call the pupils take a page each and go out to copy the letters on the road signs. Their first collection includes six spelling mistakes.',
    outcome:'The youngest pupils put up a little sign for the visiting service. A pencil means a family wants a call. A rubber means somebody has already been.',
  },
  {
    title:'A foregone shift',supply:'coreHead',other:'coreCake',
    ask:'Pett’s mother has been holding the end of a line steady for her when she goes to give evidence about the year. Recently they have had to fetch the old woman by cart. Pett would rather miss a meeting than ask for that again.',
    owned:'Cas fits the new head to the bench and puts the line through the socket. It holds. They walk the full length of the shed together and back again, for the pleasure of seeing it still there.',
    shared:'The carter agrees to stand at the line himself in exchange for fodder. His mule gets to spend the afternoon with her head in a warm stable. Pett’s mother has a new caller on the way home.',
    outcome:'The women know everyone who has had to give up a shift. When one must leave the shed, a pair of hands can always be found to cover the next turn.',
  },
  {
    title:'In sight of the bank',supply:'coreCanvas',other:'coreSheet',
    ask:'From the high bank you can see the entire length of Monday. Heth shows you a spot beside the soap kettle. “If someone sits there to tell you anything at all, the whole of the street can tell you who it was.”',
    owned:'You hang a canvas screen on the outboard side. There is soon a second use for it. Behind its wall of shade the barge cat has produced six perfect black kittens.',
    shared:'A clean sheet is taken down and a spare run up in its place. Wallis explains that you can have as many consultations as you like if you don’t mind holding them on washing day.',
    outcome:'There is a floating waiting room on the river now. You can get on with a basket at one end and off with clean linen at the other.',
  },
  {
    title:'The open ledger',supply:'coreWax',other:'coreDye',
    ask:'Odo shows you a page of household names. Under each is a line for money owed. “We print the tickets at the same time as the notices of a visit. Yesterday a little girl came for one and was sent home with the other.”',
    owned:'Each household chooses a mark for its own sealed notes. Odo spends the evening cutting the stamps from soft wood. There are several cats and a very fine picture of a gate.',
    shared:'You set the day’s bills in violet and the visit times in black. From now on a child can ask for the right piece of paper without giving a name.',
    outcome:'Odo has designed a form that folds into its own envelope. In the middle is a box for what the patient would like to change about your last visit.',
  },
  {
    title:'Which way is the road?',supply:'coreMap',other:'coreLamp',
    ask:'There is a long stretch of road behind the wagons where the stones all look alike. Pip waited most of the night at the wrong turning for a visitor who never came. “She was there,” he says. “I could hear her singing to keep herself awake.”',
    owned:'You and Pip go to each turning and put a number beside it on the chart. When he holds it up to the sun the river shows through clear and strong even under the roads.',
    shared:'A small lamp hangs at the turnoff. The donkey insists on being brought outside to see it lit. At a certain distance its shape is exactly that of the sun on his forehead.',
    outcome:'The players leave signs in the bends of the road. Keep to the light and you can find the next house even when the season has moved.',
  },
]
const terms=['School desk','Bench stop','Private screen','Folded records','Marked road']
const effects=[
  'Children at the school look in on the next house after a calm round.',
  'Gain a fund on every calm round.',
  'Paying for seasonal relief costs one fund less.',
  'Each unnamed pattern now earns an extra study leaf.',
  'Begin a ribbon anywhere with one extra move.',
]
const w=c=>weather(c,'orchard')
const outside=c=>w(c).wet||w(c).frost||w(c).heat
const protectedBy=c=>w(c).wet?c.trait('rain'):w(c).frost?c.trait('warmth'):w(c).heat?c.trait('fire'):1
const carry=c=>Math.max(0,(outside(c)?2:1)-Number(c.trait('haul')>=2)-Number(outside(c)&&protectedBy(c)>0))
const cost=(c,i,j)=>{
  const d=requests[i],key=j?d.other:d.supply
  return {[key]:1}
}
const packed=c=>c.f.load
const needed=(c,i)=>[requests[i].supply,requests[i].other].map(k=>c.item(k).name).join(' or ')
export function storeScene(c) {
  const f=c.f,b=packed(c),i=f.request
  if (b) return 'Destination · '+homes[b.i].name+'. '+c.item(b.key).name+' is packed. Deliver by hand, or unpack here without loss.'
  if (i>=0) return requests[i].ask+'\n'+effects[i]
  return [
    w(c).kind+' · '+carry(c)+' h to lash a load in this weather. Rain gear, warmth or fire protection can help in bad conditions. Haul 2 saves an hour.',
    'One delivery per household. Each creates a permanent local service.',
    ...requests.map((r,j)=>place(j)+' · '+(f.outreach[j]?terms[j]+' ready':needed(c,j))),
  ].join('\n')
}
export function storeActions(c,add) {
  const f=c.f,group='The second bag'
  const b=packed(c),i=f.request
  if (b) {
    add('unload','Unpack the second bag',{group,hours:0},()=>{
      c.give(b.key)
      f.load=null
      c.log('You fold the carrying straps back into the lining. There will be another chance.')
    })
    return
  }
  if (i>=0) {
    for (const j of [0,1]) {
      const k=j?requests[i].other:requests[i].supply
      add('lash'+j,'Pack '+c.item(k).name.toLowerCase(),{group,cost:cost(c,i,j),hours:carry(c),
        hint:(j?'Shared arrangement · +2 trust and 1 fund.':'Permanent fitting · +1 trust and 3 funds.')+' Deliver at '+homes[i].name+'.'},()=>{
        f.load={i,key:k,j}
        f.request=-1
        c.log('The second bag comes down heavily beside the first. At '+homes[i].name+' someone is going to get a little of their time back.')
      })
    }
    add('put','Consider another request',{group,hours:0},()=>{
      f.request=-1
      c.log('Back on the hook it goes.')
    })
    return
  }
  for (const [j,t] of requests.entries()) if (!f.outreach[j]) add('readbag'+j,place(j)+' · '+t.title,{group,hours:0,hint:needed(c,j)+'. '+effects[j]},()=>{
    f.request=j
    c.log(t.ask)
  })
  if (f.outreach.some(Boolean)) add('works','Read the new arrangements',{group,hours:0},()=>{
    c.log(f.outreach.map((v,j)=>v?terms[j]+' · '+effects[j]:'').filter(Boolean).join('\n'))
  })
  if (count(f)) {
    if (!f.rack) add('kit','Make a field kit',{group:'Supply bench',cost:{corePeg:1,coreTow:1,corePaper:1},
      hint:'Equip in the tool slot for a complete first reading and an extra move.'},()=>{
      f.rack=true
      c.give('kinFrame')
      c.xp('craft',2)
      c.log('The pegs mark the four directions of the year. Fold up the paper and the whole thing fits in the pocket of your coat.')
    })
    if (c.has('coreRusk')||c.has('coreCure')) {
      const k=c.has('coreCure')?'coreCure':'coreRusk'
      add('mealbag','Pack provisions for the round',{group:'Supply bench',cost:{[k]:1},disabled:f.picnic?'Already packed.':'',
        hint:'Send one more visitor on the next seasonal turn.'},()=>{
        f.picnic=true
        c.log('A long walk is shorter with something in your pocket for the road home. One more household can be seen on the next round.')
      })
    }
  }
}
export function drop(c,add,i) {
  const f=c.f,b=f.load
  if (!b||b.i!==i) return
  const r=requests[i]
  add('handover','Bring in the second bag',{group:'Access to care',hint:effects[i]+' Clears 2 drift.'},()=>{
    f.outreach[i]=b.j?'shared':'owned'
    goodwill(f.houses[i],b.j?2:1)
    grant(f,b.j?1:3)
    attend(f,i,2)
    f.load=null
    c.xp('heart',2)
    c.log((b.j?r.shared:r.owned)+'\n\n'+r.outcome+' '+effects[i])
    if (f.outreach.every(Boolean)) {
      c.mark('doors','Found time for every household in the Yearwood')
      c.give('kinStrap')
      c.log('From the five doors five scraps of leather come back. Pett has worked them into one broad strap. You can carry both bags on it comfortably.')
    }
  })
}
