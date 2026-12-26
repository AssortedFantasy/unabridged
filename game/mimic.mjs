// Entry rim → mimicBeach. mimic:lot1…6, :lot8, :lot9 permanently recover
// the named furniture. :whole awards mimicClasp. :dream0…5 wake the sleepers,
// :land/:sea choose the home of Pomfret. :runner/:ghost for delivery under customs.
// sailLens copies the glass, sailPeal substitutes for the dinner bell. Neither spent.
// :witness opens the sea church at fittings, :pair awards mimicSpurs.
// :church opens it by diving, :road grants mimicFlowers and brass salvage.
// :debut earns a night booking in treasure. :lot2 and :whole also cue performers there.
import {lots,pieces,goods} from './mimic/cargo.mjs'
import {begin,ship,shipScene} from './mimic/ship.mjs'
import {sleep,house,bedroom,nights} from './mimic/dreams.mjs'
import {charter} from './mimic/charter.mjs'
import {contractDoor,hearing,hearingScene} from './mimic/contract.mjs'
import {bottomDoor,underScene,bottom} from './mimic/bottom.mjs'
import {tests} from './mimic/replays.mjs'

// Other adventures can sometimes return to a remembered place after a job ends.
const jobs={mimicFitting:'talk',mimicBottom:'dive',mimicShip:'run',mimicHouse:'night'}
const finished=c=>jobs[c.at]&&!c.f[jobs[c.at]]

function beach(c){
  const f=c.f
  if(!f.started)return 'A sea boot is hopping along the wet sand. Every so often it stops to take a little seawater in through the eyelets. Someone has tied a label to its laces. “Good left boot. No other wanted.”'
  const goodsHome=Object.keys(f.saved).map(i=>lots[i].name).join(', ')
  return (goodsHome?'Ashore · '+goodsHome+'.':'')+
    (f.run?' Boarding paused.':f.open?'':f.saved[8]?' Bring home '+(3-pieces(f))+' more '+(pieces(f)===1?'pieces.':'piece.'):pieces(f)>=2?' Bring the wedding bed home.':pieces(f)?' Bring the wedding bed and one more piece home.':'Bring the wedding bed and two other pieces home.')+
    (f.open?'\n'+(f.night?'A dream waits inside you.':f.home?'Pomfret is '+(f.home==='land'?'settled on the beach.':'taking passengers.'):'Next night · '+nights[f.day].name+'.')+' Customs order · '+f.order.map(k=>goods[k]).join(', ')+'.':'')
}
function shore(c,add){
  const f=c.f
  if(!f.started){
    add('foot','Put your foot in the boot',{hint:'Learn to live as an object.'},()=>{
      f.started=true
      c.log('The boot tries you on. Both of you agree the fit is poor. “Now you try,” says the boot. You imagine the shape of a good strong shoe. You imagine being useful. When you open your eyes the sky is a long way up.\n\n“Good. My name is Marna. Out there is the Bank of Plenty. She carries the contents of Pomfret to auction every night. When they sold that village they didn’t know the furniture was alive. Don’t go in looking like a man. They check the pockets.”')
      c.mark('foot','Learnt to live as a left boot')
    })
    return
  }
  if(f.run)add('resume','Return to the Bank',{hours:0},()=>{c.move('mimicShip');c.log('You lace yourself up.')})
  else{
    add('board','Board the Bank of Plenty',{hint:'Boot steps across or along. Rug moves diagonally. Take living furniture and ordinary parcels to 7.'},()=>begin(c))
    if(f.open)add('customs','Smuggle an order past customs',{hint:'Shorter boarding, lower suspicion limit. Deliver the three parcels for 9 coin, 15 and soft shoes if unseen.'},()=>begin(c,true))
  }
  if(f.night)add('resumeNight','Go back to sleep',{hours:0},()=>{c.move('mimicHouse');c.log('The floorboards settle.')})
  else if(f.open&&!f.home)add('night','Become a house · '+nights[f.day].name,{hint:'Carry a sleeper to safety. Undo any roll before waking.'},()=>sleep(c))
  else if(f.home)add('charter','Take on two sleeping passengers',{hint:'A fresh crossing for 6 coin plus unused steps.'},()=>sleep(c,charter(c)))
  contractDoor(c,add)
  bottomDoor(c,add)
  if(f.home==='land'&&f.breakfast!==c.day)add('breakfast','Call at the wedding kitchen',{hint:'Once per day. Two loaves, a herb and 6 health.'},()=>{
    f.breakfast=c.day;c.give('bread',2);c.give('herb');c.heal(6)
    c.log('One of the seven hundred is working the oven. The great slope behind the house is trying very hard to stay still while the bread rises.')
  })
  if(f.home==='sea')for(const place of ['jade','bone','sun']){
    add('ferry'+place,'Ride Pomfret to '+c.place(place).name,{},()=>{
      c.move(place);c.log('Everyone puts out a sheet on the line at the same time. The island moves.')
    })
  }
  add('marna','Ask Marna about the watch',{hours:0},()=>c.log('“Inspection goes round in a circle, from 5 to 1 then clockwise back to 5. Be the same thing twice when he looks. If you must change in front of him, start cold. Standing still takes two off suspicion. Eat a parcel if you need to lose it all. A smoked lens from the Pear Sea lets you copy a glass. A silver boatswain’s whistle calls the inspector to dinner.”'))
  if(pieces(f))add('household','Listen to your furniture',{hours:0},()=>c.log(Object.keys(f.saved).map(i=>lots[i].name+' · '+lots[i].power).join('\n')+(f.open?'\nIn a dream you can use one trick from the horse, veil, trolley or bell. The tea urn gives you an extra step.':'')))
}
export default {
  id:'mimic',title:'The Bed That Went to Sea',
  guide:{at:'rim',text:'Follow a live boot to Furniture Beach and smuggle a village off an auction ship in your mouth.'},
  places:{
    mimicBeach:{name:'Furniture Beach',links:['rim'],desc:'At the low end of Rimhaven the tide brings in tables and chairs. A high black auction ship turns slowly on its anchor.'},
    mimicShip:{name:'Bank of Plenty',links:[],desc:'Every knock of the sale hammer brings the inspector to another room.'},
    mimicFitting:{name:'The divers’ fitting',links:[],desc:'Four signatories. A man, a woman, a diver and a right boot. The saddler holds the hammer.'},
    mimicBottom:{name:'The harbour floor',links:[],desc:'The shadows of the boats flick across the bottom like leaves.'},
    mimicHouse:{name:'The sleeping house',links:[],desc:'Wind fills your curtains. On the other side of the windows the sea goes by.'}
  },
  items:{
    mimicFlowers:{name:'Walking primrose',desc:'Grown in the eyelet of a boot that has walked everywhere.',slot:'charm',tags:'herb flower seaweed',traits:{wild:2,heart:1}},
    mimicSpurs:{name:'Spurs from the sea bed',desc:'The last enforced mile left these little spurs entirely covered in silver weed.',slot:'feet',tags:'metal silver garment',traits:{speed:2,rain:2}},
    mimicClasp:{name:'Gangway hinge',desc:'A hinge for the back of your head. You can swallow things twice your size.',slot:'back',tags:'metal brass tool',traits:{haul:2,guile:1}},
    mimicSoles:{name:'Customs slippers',desc:'The delicate slippers of someone who was never there.',slot:'feet',tags:'felt cloth garment',traits:{stealth:2,speed:1}},
    mimicChain:{name:'Sisters’ chain',desc:'Well chain with a ring of brass on it. One end is always in the water.',slot:'tool',tags:'iron metal rope',traits:{sail:2,dig:1}},
    mimicWrit:{name:'Dead writ',desc:'The paper has lost its appetite for little dogs.',slot:'offhand',tags:'paper',traits:{speech:2,lore:1}}
  },
  init:()=>({started:false,saved:{},trips:0,run:null,best:0,orders:0,day:0,night:null,crossings:0}),
  scene(c){
    if(finished(c))return 'The work here is done. Marna is waiting on the beach.'
    if(c.at==='mimicBottom')return underScene(c)
    if(c.at==='mimicFitting')return hearingScene(c)
    if(c.at==='mimicShip')return shipScene(c)
    if(c.at==='mimicBeach')return beach(c)
    if(c.at==='mimicHouse')return bedroom(c)
  },
  actions(c,add){
    if(finished(c)){
      add('backBeach','Return to Furniture Beach',{hours:0},()=>{c.move('mimicBeach');c.log('A left boot skips away down the sand.')})
      return
    }
    if(c.at==='mimicBottom')bottom(c,add)
    if(c.at==='mimicFitting')hearing(c,add)
    if(c.at==='mimicBeach')shore(c,add)
    if(c.at==='mimicShip')ship(c,add)
    if(c.at==='mimicHouse')house(c,add)
  },
  journal(c){
    const f=c.f
    if(!f.started)return
    const lead=f.home?'Pomfret '+(f.home==='sea'?'sails.':'settled.')+' Orders delivered '+f.orders+'. Dream fares '+f.crossings+'.':
      f.open?'Take the house to sea · '+nights[f.day].name+'.':'Copy the wedding bed in 8 and any two others. Bring them to 7.'
    const paused=[f.run&&'boarding',f.night&&'dream',f.talk&&'fitting',f.dive&&'dive'].filter(Boolean)
    return 'Furniture Beach, Rimhaven · '+pieces(f)+'/8 ashore. '+lead+(paused.length?' Resume · '+paused.join(', ')+'.':'')
  },
  needs:['treasure'],tests
}
