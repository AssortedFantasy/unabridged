import {earned,leave,o,opt,place,March} from './common.mjs'
import {stars} from './outer.mjs'

// Birth on the moving plain. The fish can carry a little more than a
// hundredweight before it goes under. A bag of salt carries ten pounds
// but buys time in the buffeting wind. Round up the spare sail at noon.
const coast=[
  ['the tide pools',1,0,'You can see a row of little faces under the salt. The small ones stay with the reef until they can keep up with their mothers.'],
  ['the hot road',2,1,'A long stretch of blazing white. Here the women sing the names of fish taken in the old days for oil. At this speed you can only get through the first page.'],
  ['the cradle beds',1,2,'Flat circles of cut salt. A little hollow trampled out in the middle of each. Half the women disappear up to their knees.'],
  ['the red shallows',3,1,'You reach the bloody stretch where the old fish scrape their sides on the world. The oil of a thousand years comes to the surface in dark pools.'],
  ['the causeway',2,0,'A man walks the crest of the bank with two little boys. Every so often he flings out a fistful of yellow seed and they wave their arms to drive off the birds.'],
  ['the mother ground',1,1,'The stars are out on both sides of the world. For an instant there is no up or down and you could just as easily have taken off for the moon.']
]
const cargo=[
  ['the midwife',4,'Her sister is riding one fish ahead. The two of them have a bet on who will see the child first.'],
  ['the history',2,'A knotted leather string which would reach from one side of the plain to the other. Each knot is a whole family.'],
  ['the little brother',3,'He can’t have been more than five. He asks you if a man under the belly of a fish could see all the way down to the bottom of the stars.']
]
function saddle(c){
  c.f.ride={weight:0,bags:3,wind:3,strain:0,trip:0,taken:[],limit:10+Number(c.trait('haul')>=2)+Number(c.done('sail:accord')||March(c).quince==='tend')}
}
function load(r){return r.weight+r.bags}
function deck(r){
  return 'Aboard '+(r.taken.map(i=>cargo[i][0]).join(', ')||'nobody')+'. Load '+load(r)+'/'+r.limit+' including '+r.bags+' bags of salt · Breath '+r.wind+'/4 · Strain '+r.strain+'/5.\n\n'+coast.map(([label,wind,rough],i)=>(i===r.trip?'→ ':'')+label+' · '+wind+' breath, '+rough+' strain').join('\n')
}
function options(r,style){
  const [,wind,rough]=coast[r.trip]
  const heavy=load(r)===r.limit&&rough>0?1:0
  const spent=style==='ride'?wind:style==='skim'?0:Math.max(0,wind-1)
  const hurt=style==='ride'?rough+heavy:style==='skim'?2+heavy:0
  return {spent,hurt,breath:Math.min(4,r.wind-spent+(style==='skim'?3:1))}
}
function ride(c,style){
  const f=c.f,r=f.ride,{hurt,breath}=options(r,style)
  if(style==='salt')r.bags--
  r.strain+=hurt;r.wind=breath
  const [,,,msg]=coast[r.trip++]
  c.log(msg)
  if(r.strain>5){
    c.log('A shudder rolls down the great body. The fish turns over and drops you and your baggage in the shallows. The women pull you out and march you back along the beach.')
    c.move('orbitWrack');f.ride=null
  }else if(r.trip===coast.length){
    const first=!f.litter
    f.broughtAcross=[...(f.broughtAcross||[]),...r.taken];f.ride=null;f.litter=true;c.move('orbitWrack');c.xp('wild',first?3:1)
    c.log(first?'Just before daybreak the fish stops. The rider at the front of the line opens her mouth and puts out a sound that travels through the salt. All across the mother ground the grey fins turn yellow.\n\nBetween the feet of the woman behind you a very small fish lies on its side trying to hold its fin straight.':'This time you know where to look. People are standing on each other’s shoulders to be seen above the fins. A few yards from shore your passengers start to wave back.')
    if(r.taken.includes(2))c.log(first?'The little boy picks it up with both hands. The woman tells him it’s his sister.':f.wrackDeal==='host'?'The little boy has made a paper hat for his sister. Annie tries it on. A fin goes right through the crown. “Good,” he says, “that’ll keep it on.”':'A pale fin turns at the sound of the little boy’s voice. He puts his fingers under it and walks slowly up the beach, hand in hand with his sister.')
    if(r.taken.includes(1)){c.give('orbitLine');c.log('The women entrust you with a little of the history. One of the knots is a map of your own village.')}
    if(r.taken.includes(0)){c.give('orbitShawl');c.log('The midwife leaves her thick leather shawl on your shoulders. “You’ll be needing that when you cross the sand at Lo.”')}
    if(r.taken.length===3)c.mark('family','Carried a whole history across the salt of Wrack')
  }
}
function crossing(c,add){
  const f=c.f,r=f.ride
  if(!r.trip){
    for(const [i,[name,n,hint]] of cargo.entries()){
      if(f.broughtAcross?.includes(i))continue
      const on=r.taken.includes(i)
      opt(c,add,'load'+i,(on?'Set down ':'Take ')+name+' · '+n,()=>{
        if(on){r.weight-=n;r.taken=r.taken.filter(j=>j!==i)}
        else {r.weight+=n;r.taken.push(i)}
        c.log(hint)
      },{group:'Saddle',hint,disabled:!on&&load(r)+n>r.limit?'Unload something first':''})
    }
  }
  if(r.bags)opt(c,add,'drop','Drop a sack of salt',()=>{
    r.bags--;c.log('A white flower opens on the flat below.')
  },{group:'Saddle',hint:'Free one point of load.'})
  for(const [id,label] of [['ride','Ride the wind'],['skim','Skim low'],['salt','Scatter a sack']]){
    const {hurt,spent,breath}=options(r,id)
    add(id,label,{group:'Crossing',disabled:!r.taken.length?'Take at least one passenger or the history':id==='salt'&&!r.bags?'No salt':spent>r.wind?'Out of breath':'',hint:'Spend '+spent+' breath. End at '+breath+' breath and '+(r.strain+hurt)+' strain.'+(r.strain+hurt>5?' Throws you off.':'')},()=>ride(c,id))
  }
  opt(c,add,'clearSaddle','Start the crossing again',()=>{saddle(c);c.log('You take the plainer of the two saddles and move it a little further forward.')})
  leave(c,add,'orbitWrack','Go back to the anchorage','You take the narrow path between the fins.')
}
function plain(c,add){
  const f=c.f
  if(!f.litter||f.broughtAcross.length<3){
    const waiting=cargo.filter((_,i)=>!f.broughtAcross?.includes(i)).map(([name])=>name).join(' and ')
    opt(c,add,'mount',f.ride?.trip?'Resume the crossing':f.litter?'Go back for '+waiting:'Catch a salt fish',()=>{
      if(!f.ride)saddle(c)
      c.move('orbitRide')
      c.log(f.ride.trip?'You take up the reins again. The marks in the salt are still sharp.':f.litter?'A long way off, a head comes up at the sound of the saddle buckles. Behind you someone has already started to sing the names again.':'“Put your kneecap into the notch. No, the other one. Now you can’t fall off until she decides you’re going to.”\n\nYou don’t see the face of the woman giving the instructions until the fish turns a little and the great grey fin speaks again.')
    },{hint:f.litter?'Ferry those still waiting. Each makes the journey once.':'Take the whole family in one crossing for a deed, or come back for anyone left behind.'})
    if(!f.litter)return
  }
  if(!f.wrackDeal){
    add('host','Invite the sister to ride',{hint:'Take a fish off the salt. Gain a travelling companion and passage to Lo.'},()=>{
      f.wrackDeal='host';c.give('orbitFin')
      c.log('“Ride on what?” asks the small fish.\n\n“On me,” you say, before you’ve thought about it.\n\nFor the first week she rides in a pudding basin behind your ear. Very soon you have to take turns. She calls herself Annie.')
    })
    add('escortFish','Learn the passage by heart',{hint:'Leave the family on Wrack. Learn a route to Lo and a swift way back from it.'},()=>{
      f.wrackDeal='route'
      c.log('You memorise the course and take a mouthful of the salt. Someone slips a shoe into your hand. When you ask what it’s for they tell you that it was left with them centuries ago, to give to the first person who tasted the place. There is a little brass key stamped into the heel.')
    })
  }
  if(f.broughtAcross.includes(2)&&!f.boyWalk)add('shadowWalk','Show the boy the bottom of the stars',{},()=>{
    f.boyWalk=true;c.give('gem')
    c.log('The two of you lie down flat with your cheeks against the salt. For a long time there is only the white, coarse grain. Then in the dark as your eyes adjust you see a little boat. Two figures are fishing off the side. The small one slips and the big one catches him by the belt. Your companion, after due consideration, leaves them a jewel. He gives you the other one.')
  })
}
export const fish=o('sun1 mount drop drop load0 load1 load2 ride skim salt ride ride ride host shadowWalk')
export default {
  places:{orbitRide:place('On a travelling fish','With a full load each rough crossing adds one extra strain. Ride for the listed cost and recover 1 breath, skim to regain 3 for at least 2 strain, or scatter salt to avoid strain and spend 1 less breath. Over 5 strain you start again.')},
  items:{
    orbitLine:{name:'History of Wrack',desc:'A leather string holding the family record of a people older than their sun.',tags:'leather rope',slot:'charm',traits:{lore:2,heart:1}},
    orbitShawl:{name:'Midwife’s shawl',desc:'Every hem is weighted. For the great wind of the salt flats.',tags:'garment leather',slot:'back',traits:{fire:2,rain:2,warmth:2}},
    orbitFin:{name:'Annie of Wrack',desc:'A travelling fish that takes a rider. On Thursdays you carry her.',slot:'mount',traits:{sail:3,speed:2,wild:2}}
  },
  scene(c){if(c.at==='orbitRide')return deck(c.f.ride)},
  actions(c,add){
    if(c.at==='orbitWrack')plain(c,add)
    if(c.at==='orbitRide')crossing(c,add)
  },
  tests:[
    {name:'Come back for the brother',steps:[stars,o('sun1 mount load1 ride ride salt salt ride salt host mount load0 load2 ride out sun0 sun1 mount skim salt ride ride ride shadowWalk')],check:c=>c.f.broughtAcross.length===3&&!c.done('orbit:family')&&c.f.boyWalk&&c.count('orbitShawl')===1&&c.count('orbitLine')===1},
    {name:'the oldest knot',steps:[stars,fish],check:c=>c.done('orbit:family')&&c.has('orbitFin')},
    {name:'travelling light',steps:[stars,o('sun1 mount load1 skim skim skim mount load1 ride ride salt salt ride salt escortFish')],check:c=>c.f.wrackDeal==='route'}
  ]
}
