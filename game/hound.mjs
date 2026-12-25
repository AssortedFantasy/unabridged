// The black hound at the inn offers a map-making campaign. Earlier deeds
// change route availability, tolls, rescue options and the people on the road.
import {draw,train} from './hound/train.mjs'
import {roads,known} from './hound/roads.mjs'
import {helped,passengers} from './hound/caravan.mjs'
import {report,pursuit,march} from './hound/pursuit.mjs'
import tests from './hound/routes.test.mjs'

const title='The black road'
const welcome=c=>Object.keys(c.state.seen).length>=5||Object.keys(c.state.marks).length>0
function camp(c,add){
  const f=c.f
  if(!f.name){
    if(c.at==='inn'&&welcome(c))add('wake','Wake the hound under the settle',{hours:0,hint:'Follow a road that remembers the people lost in the Reversal.'},()=>{
      f.name='Sail'
      c.log('The hound comes out from under the settle a little at a time. After the tail comes quite a lot of light, and the noise of coach wheels.\n\n“I’d wondered where that road went,” says the innkeeper. “We used to have a daughter.”\n\nOn one side of the collar you can just make out the name Sail. On the other there is a little brass handle.')
    })
    return
  }
  if(!roads[c.at])return
  for(const {a,b} of f.lines)if(a===c.at||b===c.at){
    const k=a===c.at?b:a
    add('short'+k,'Shortcut to '+c.place(k).name,{group:'Travel',hours:0},()=>{
      c.move(k);c.log('You step through a knot in the grass. A little rope burn on your thumb is all you have to show for the distance.')
    })
  }
  if(f.end==='river'&&known(c,c.at)&&c.at!=='inn')add('ford','Walk the common road to the Fox',{group:'Travel',hours:0},()=>{
    c.move('inn');c.log('Sail is waiting with your slippers.')
  })
  add('board','Board the black carriage',{group:'Travel',hours:0,hint:f.trips?'Arrange the roads you know.':'Enter the road inside Sail’s collar.'},()=>{
    f.home=c.at; f.tab='road'
    c.move('houndCoach')
    c.log(f.boarded?'The carriage tips a little under your weight.':'The carriage is lined in black fur. On the floor a tiny road runs straight to the inn garden. Another goes to the green. You can pick them up and fit them together as easily as pieces of a child’s puzzle.\n\nThere’s someone running after you. A painted girl in a painted dress. Invite her in.')
    f.boarded=1
  })
  if(c.at==='inn'&&(f.people[0]||f.people[3]===2)&&c.day!==f.collected)add('profit','Collect the travellers’ share',{hours:0,hint:'Once per day.'},()=>{
    if(f.people[0]===1)c.give('ink')
    if(f.people[0]===2)c.give('coin',4)
    if(f.people[3]===2)c.give('iron')
    f.collected=c.day
    c.log('There is a little parcel behind the counter. A fox in red paint on the wrapping paper.')
  })
  if(c.at==='inn'&&f.end==='king'&&c.day>=f.payday)add('pension','Draw the black road pension',{hours:0},()=>{
    f.payday=c.day+7;c.give('coin',45);c.log('Forty-five coin. Someone has had to practise making a paw print at the bottom of the receipt.')
  })
  if(c.at==='orchard'&&f.end==='trees'&&c.day!==f.pick)add('fruit','Bring in the apple harvest',{hours:2},()=>{
    f.pick=c.day;c.give('houndFruit',8);c.give('wood',4)
    c.log('Sail catches the first apple in mid-air and spends the rest of the afternoon trying to bury it.')
  })
  pursuit(c,add)
}
export default {
 id:'hound',title,
 guide:{at:'inn',text:'Wake the hound after a deed or five places. Build routes from familiar roads. Lead the lost army home.'},
 places:{houndCoach:{name:'The black carriage',links:[],desc:'It is always just before sunrise on the road behind the dog.'}},
 items:{
  houndToken:{name:'Brass return ticket',desc:'The punched holes form a little constellation. A gift from the lost.',tags:'ticket brass jewel',slot:'charm',traits:{heart:1,speed:1}},
  houndMedal:{name:'Campaign medal',desc:'The pin is fastened to the front so it can be worn inside a pocket.',slot:'charm',traits:{guard:1,speech:2},tags:'metal medal brass'},
  houndHeart:{name:'The road in winter',desc:'A long black cloak. The hem is always half a mile behind you.',slot:'back',traits:{warmth:4,speed:4,vigor:6,wild:1},tags:'cloth cloak wool'},
  houndFruit:{name:'Pike apple',desc:'Pale yellow with a dark red core.',tags:'food fruit seed',value:3}
 },
 init:()=>({name:'',boarded:0,home:'inn',tab:'road',road:[],scent:[],trips:0,visited:[],lines:[],page:0,people:{},guest:null,offer:null,ice:null,asked:0,war:0,start:0,battle:false,orders:[],rescue:{},harm:0,talk:0,end:'',pick:0,payday:0,collected:0}),
 scene(c){if(c.at==='houndCoach')return draw(c)},
 actions(c,add){if(c.at==='houndCoach')train(c,add);else camp(c,add)},
 tick:march,
 journal(c){
   const f=c.f
   if(!f.name)return
   const active=f.guest??f.offer
   const task=active!=null?passengers[active][0]+'. '+passengers[active][1]:helped(f)<7?'Invite another passenger from the black carriage.':'All seven parties have found homes.'
   return [task,report(c)].filter(Boolean).join('\n')
 },
 tests
}
