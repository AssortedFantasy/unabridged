import { weather } from '../weather/climate.mjs'
import { total } from './plant.mjs'
import { towns,chose,trust,account } from './offices.mjs'

// Survey crossings cost ordinary time. Convoys travel the proven road in
// settlement watches. Travelling to an uncharted station by atlas remains valid.
const stages={
  bog:[
    ['The buried dyke','A broad swathe of greener pasture follows the bottom of the hill. Grass stands knee high where the old lane ought to be.','wild','sight','Probe for paving','The stick rings on a dressed stone. You mark a twisting line all the way to the far gate.'],
    ['An empty socket','One trace breaks on the pull up. The loose end flicks the driver across the cheek. He looks at the blood with a kind of surprise.','craft','focus','Splice the trace','An eye splice and an extra turn round the stick. There is barely a lump in the finished rope.'],
    ['Scouring day','Three crews of women armed with billhooks have laid a thorn hedge in the road. You have arrived in time for the annual clearing of the common drain.','heart','speech','Organise the shift','The wagon teams take the trees and the walkers root out the old hedge. By sunset the ditch runs yellow and swift.']
  ],
  river:[
    ['The soundings','Wet rings on the piling, all the way up to the deck. The ferry hand says the channel is new since the last convoy but the lead line is in the other boat.','lore','sail','Find the current','You keep a splinter of wood ahead of the boat and go by the way it turns.'],
    ['An unexpected lord','The landing stages have fallen into the hands of a self-appointed sheriff. He puts the price of the far bank up a little every time you look at it.','guile','speech','Demand a sealed tariff','The sheriff has a seal but he sends back to his boat twice for someone who can write. Eventually you write it for him.'],
    ['Tangled lines','Two vessels cut loose from the tow and run across the bow. In the heavy water near the bank the ropes rise and fall like a pod of feeding whales.','blade','might','Cut across the grain','You plant your foot on the wet cord and slice while it is taut. The end whistles past your ear.']
  ],
  pass:[
    ['The drift','Only the tops of the marker posts are visible. The third one moves a little as you watch. Then you see an arm come up out of the snow.','wild','warmth','Go down on a rope','A young shepherd in a felt jacket, still holding the hood of his dog. The dog is in better shape than any of you.'],
    ['Summer bridge','The pack ice is a different colour where the narrow stream runs under it. Close in you can hear gravel moving on the bottom.','lore','focus','Test the ice with water','You pour out a cup. The water holds a moment over the thickest ice. A line of little frozen pools marks the way across.'],
    ['The summit cairn','A line of carts has stopped. No one will go past the cairn without adding a stone, and no loose stones are left on the summit.','craft','dig','Split the capstone','The old stone fractures like honeycomb. More than enough for everybody.']
  ],
  steppe:[
    ['A running herd','Two hundred mares are coming down the wind with their heads up. The earth moves in the bed of the wagon.','wild','speed','Turn with the leaders','The first mares turn into the wind with you. Most of the rest follow.'],
    ['Salt right','A line of horsemen stand on the horizon out of bowshot. The driver is certain they mean to ask for a share of the salt.','heart','speech','Send out an interpreter','They want to water at the same place. They have seen your flags and think you are collecting the tax.'],
    ['A small war','The next well is held by six boys with long pikes. A twine rope with half a dozen oyster shells stretches between them. The shells rattle a warning.','blade','stealth','Lift the sentries','The three at the back are fast asleep. The others go home when they see the water buckets.']
  ]
}
export const climateAt=(c,i,hour=c.hour)=>weather(c,towns[i].region||towns[i].place,hour)
export function loadLimit(c) {
  const L=c.f.line
  return 5+Math.floor(Math.max(0,c.trait('haul')))+Number(chose(L,'harness'))*3+Math.floor(total(c,'wild','might')/4)
}
export function length(L,i) {
  const r=L.stations[i]
  return Math.max(1,towns[i].length-(r.road>=2?1:0)-(i===7&&chose(L,'strip')?2:0)-(i===6&&chose(L,'dry')?1:0))
}
function conditions(c,i) {
  const w=climateAt(c,i),L=c.f.line,r=L.stations[i],t=towns[i]
  const exposure=w.storm?3:w.wet||w.frost||w.heat?2:w.fog?1:0
  const dress=w.snow||w.frost?c.trait('warmth'):w.wet?c.trait('rain'):w.heat?c.trait('fire'):w.fog?c.trait('sight'):0
  const works=r.road+(i===1&&w.rain&&chose(L,'common')?3:0)+(t.grade==='pass'&&chose(L,'summit')?2:0)
  return {w,exposure:Math.max(0,exposure-works-Math.floor(dress)),works}
}
export const climateText=w=>w.season+' · '+w.kind+' · '+w.temp+'° · wind '+w.direction+' '+w.wind
export function depart(c,i) {
  const L=c.f.line
  L.van={to:i,from:L.here,step:0,miles:length(L,i),food:loadLimit(c),cart:5,
    aid:0,notes:0,incident:c.rand(3)}
  c.log('Each animal gets its morning ration and a place in the line. The passenger book is a folded sheet with '+towns[i].name+' written on the outside.')
}
export function returnTo(c) {
  const L=c.f.line
  L.here=L.van.from;L.at=L.van.to;L.page='branch';L.van=null
  c.log('A short cut along the old road. The empties rattle on the way home.')
}
function check(c) {
  const L=c.f.line,v=L.van,i=v.to,r=L.stations[i],t=towns[i]
  const {w,exposure}=conditions(c,i)
  const event=stages[t.grade][v.incident]
  const [,,skill,trait]=event
  const target=Math.max(1,2+Math.floor(i/3)+exposure-r.road-v.notes)
  const score=total(c,skill,trait)
  return {L,v,i,r,t,event,w,exposure,target,score}
}
export function crossingText(c) {
  const {t,v,event,w,exposure,target,score}=check(c)
  return [
    t.name+' · '+(v.miles-v.step)+' stages left · cart '+v.cart+'/5 · provisions '+v.food+' · local goodwill '+v.aid,
    climateText(w)+' · exposure '+exposure+'. Next six hours · '+climateAt(c,v.to,c.hour+6).kind+'.',
    event[0]+'. '+event[1],
    event[2]+' + '+event[3]+' · '+score+'/'+target+'. At zero provisions you can forage or take damage. At zero cart turn back. Equipment can change on the road.'
  ].join('\n\n')
}
function finish(c,loss,steps,text,xp,good=false) {
  const {L,v,t,i,r}=check(c)
  v.cart-=loss
  if(v.food<1)c.hurt(3)
  else v.food--
  if(good)v.aid++
  c.log(text)
  if(xp)c.xp(xp,2)
  if(v.cart<=0||c.hp<=0) {
    c.log('The convoy cannot carry on. The survey is abandoned.');returnTo(c);return
  }
  v.step+=steps;v.notes=0;v.incident=(v.incident+1)%3
  if(v.step>=v.miles) {
    if(!r.survey) {
      r.survey=true;trust(r,1)
      c.mark('map'+i,'Mapped the high road to '+t.name)
      c.log('The line on the map now runs cleanly from '+towns[t.parent].name+' to '+t.name+'. '+t.intro)
    }
    trust(r,Math.min(2,v.aid))
    if(v.aid>=2){r.supply++;c.log('Two families remember you well enough to lend a cart. One supply held here.')}
    L.here=i;L.at=i;L.page='branch';L.van=null
    account(L,'Survey reached '+t.name+'.')
    c.log('A track of white dots on the map. “We’ll be wanting the rate for the big loads,” says '+t.head+'.')
  }
}
export function travel(c,add) {
  const {v,r,event,score,target,exposure}=check(c)
  const [,,skill,trait,name,line]=event
  const hunger=v.food?'One provision.':'Three damage for lack of food.'
  add('clever',name,{hours:2,group:'Road party',hint:'Safe passage, goodwill and practice. '+hunger,disabled:score<target?'Need '+target+' '+skill+' + '+trait+' or study':''},()=>{
    finish(c,0,1,line,skill,true)
  })
  add('pace','Take the long way',{group:'Road party',hours:5,hint:'Cart loses '+(exposure>1?2:1)+'. '+hunger},()=>{
    finish(c,exposure>1?2:1,1,'Down the bank and up again on the other side. An iron tyre runs loose on the stony ground.','wild')
  })
  add('guide','Hire local guides',{group:'Road party',hours:2,cost:{coin:2},hint:'Safe passage and goodwill. '+hunger},()=>{
    finish(c,0,1,'You make room for two local hands up front. By midday they are singing.','heart',true)
  })
  if(v.step+1<v.miles) {
    const loss=Math.max(1,3+exposure-Math.floor(total(c,'guile','speed')/3))
    add('double','Drive a double stage',{group:'Road party',hours:3,hint:'Cart loses '+loss+'. '+hunger},()=>{
      finish(c,loss,2,'The traces hum and the little wagon in the rear comes down on one wheel.','guile')
    })
  }
  add('readground','Study the ground',{group:'Camp',hours:2,hint:'Reduce the test by two for this stage. Weather can change.'},()=>{
    v.notes+=2;c.log('A stake set against the shadow of the wheel. An hour later you measure the new angle.')
  })
  if(v.food<loadLimit(c))add('graze','Forage by the road',{group:'Camp',hours:3,hint:'Gain '+(1+Math.floor(total(c,'wild','sight')/3))+' provision.'},()=>{
    v.food=Math.min(loadLimit(c),v.food+1+Math.floor(total(c,'wild','sight')/3))
    c.log('A small meal for each of you and an armful of roadside hay for the animals.')
  })
  if(v.cart<5) {
    add('fixcart','Replace a wheel',{group:'Camp',hours:1,cost:{wood:1},hint:'Restore the cart fully.'},()=>{v.cart=5;c.log('You tuck a handful of grass behind the hub cap to keep the grit out.')})
    add('mendcart','Bind the split rim',{group:'Camp',hours:3,hint:'Restore two cart.'},()=>{v.cart=Math.min(5,v.cart+2);c.log('The bindings will hold for another mile or two.')})
  }
  add('abandon','Return to the starting office',{hours:2,group:'Travel'},()=>returnTo(c))
}
