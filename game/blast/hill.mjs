// Six rows down Hill Street. Each row is a three-way junction. All
// projected changes are shown before steering, including the sky hazard.
import {apply,advance,lanes,lob,rain,forecast,status,body} from './physics.mjs'
import {calling,clothes,card,acquaintance} from './cast.mjs'
const row=[
 [
  ['Oyster bar',{speed:-1,gas:3,loot:'fish'},'Your ankles go out to either side. You slide the full length of the zinc counter. Behind you one hundred and twelve oysters shut simultaneously.'],
  ['Loading ramp',{speed:1,air:1},'The men loading the dray take away the ramp. You take it back. For a second or two they have to run beside the privy before they can let go.'],
  ['Fruit stall',{speed:1,scandal:2},'You get through the trestle without touching the fruit at all. You look back to make quite sure. An entire pyramid of melons is still there, six feet off the ground. Ah.','melon']
 ],
 [
  ['Butter slide',{speed:2,gas:1},'The privy goes sideways through a quarter ton of butter. A woman with a wooden paddle pats a little rose into the end of the skid.'],
  ['Low washing',{speed:-1,loot:'pants',scandal:1},'A sheet wraps itself round the house. As it comes off it takes a very good print of somebody sitting down to a great effort. In the middle of the print are two little handprints where you tried to push it off.'],
  ['Straight through Boots',{lead:2,breaks:1},'There is a boot over the door. You go in under it. You come out through a much smaller door with a boot over that as well, only this one has a leg in it.']
 ],
 [
  ['Decoy pond',{speed:-1,gas:2},'The ducks lift off. One of them makes a different noise from the others. It takes a hard line up into the air and turns over. You can see the price on the bottom.','duck'],
  ['Bed delivery',{guard:1,gas:1},'Two men carry a bed across the street upright. You go through the picture of a swan on the headboard and rescue a pillow with your teeth. Something white flips into the air after you.','pot'],
  ['Chapel steps',{speed:2,breaks:1,scandal:2},'You are said to have descended the chapel steps in an attitude of prayer. You can confirm that you were asking for something.']
 ],
 [
  ['The brass band',{gas:2,scandal:3,tip:2},'You take the middle out of a marching band. Both ends carry on round the square, still playing. Every fourth beat there is a complete silence where the big man with the drum ought to be.'],
  ['Fresh concrete',{speed:-2,scandal:2,loot:'brush'},'You leave an impression of the underside of the privy, right down to a small convex detail you would have bet rather heavily was tucked safely away. A man with a trowel marks the date.'],
  ['Rollo’s racing line',{lead:3,gas:1},'You put your knee against Rollo’s. “There are ladies present,” he hisses. A lady at the front stands up on a barrel and shouts, “BITE HIM ON THE ARSE!”']
 ],
 [
  ['Jump the drain',{speed:1,air:2},'You catch the near edge of the drain and come right up out of the seat. While you are away a man on the pavement has the cheek to try the handle.'],
  ['Outdoor pie oven',{breaks:1,gas:2,scandal:1},'A flurry of flour. A well-aimed shovel under the tail lifts you out. One of the big pies is coming with you.','pie'],
  ['A man on a ladder',{loot:'bell',speed:-1,tip:3},'The man has one foot in a bucket and the other in a bucket he has just made a serious mistake about. You go between them. He comes down the ladder as though practising a difficult step.']
 ],
 [
  ['Choir entrance',{speed:-1,scandal:-2,loot:'purse'},'A collection plate. A fine long carpet. A short discussion in several different voices about who on earth booked the plumbing.'],
  ['Bride’s entrance',{gas:2,scandal:3,loot:'bride'},'A pair of arms comes round you from behind. A very beautiful woman in white has decided to share your seat. A hot drop of her nose falls on your hand. They have put the wax figure directly in the sun.'],
  ['Side of the building',{lead:3,breaks:2},'At some point between the street and the top table you pass through a kitchen. You know this because the cook is still on one side of you beating the cutlets on the other.']
 ]
]
const high=[
 ['Signboard',{breaks:1,gas:2},'You read HAM & EGGS in reverse. The ampersand comes with you.'],
 ['High washing',{loot:'pants',scandal:2},'Yards and yards of lace. You come through the washing with the whole upper half of your body inside a pair of hand-embroidered bloomers. Somebody went to a great deal of trouble over the word MINE.'],
 ['Chapel bell',{breaks:1,speed:-1},'You go into the big bell and come straight out the other side. The bell seems to have taken it quite well. There is a sound like a small boy tapping a spoon against the rim of the world.','bell'],
 ['Gander in flight',{gas:2,scandal:1},'You smack a gander on the arse at forty miles an hour. He wheels and comes back, boiling with the certainty that it was on purpose.','goose'],
 ['Sail of a mill',{speed:2,scandal:3},'For three turns of the sail you get a perfect view of the town from above, from the side and from the perspective of a moderately astonished mole.'],
 ['Wedding window',{lead:2,gas:1,loot:'duck'},'You come down through a window showing a knight in the act of spearing a dragon. One piece of coloured glass remains in the lead. It is the knight’s mouth, going O.']
]
const quiet=['You pass over the heads of several men who have had training in looking straight ahead. One breaks.','For an instant the racket ceases. A shirt flaps by. Then the ground is back under you, doing its best.','From up here the gutters look clean.','A hat lifts off a bald man, adheres to the bottom of the privy for an instant and drops back onto his head. He carries on saluting.','You skim a weather vane. It now predicts wind from underneath.','You sail into the wedding through an opening which has only recently been an opening.']
const danger=[0,1,2,0,1,2]
const quick=['The first dozen yards','The washhouse bend','The church pond','The long straight','Two doors to go','The chapel of Saint Foy']
const names={lead:'lead',speed:'pace',guard:'brace',gas:'wind',breaks:'damage',air:'air',scandal:'scandal',tip:'coin'}
const show=d=>Object.entries(d).filter(([k])=>names[k]).map(([k,v])=>names[k]+' '+(v>0?'+':'')+v).join(', ')
function obstacle(i,lane,air){
  return air?(lane===danger[i]?high[i]:['Clear air',{},quiet[i]]):row[i][lane]
}
export function enterLunch(c){
  const r=c.f.race,q=clothes(c)
  r.stage='lunch';r.course=0;r.hush=0;r.clang=0;r.blame=0;r.respect=q.fancy||c.trait('speech')>=2?2:0;r.memory=c.past||'none'
  r.atTable=q.fancy||c.trait('speech')>=2
  c.log('A hundred and fifty faces turn towards you. The happy couple have asked for a few moments of absolute silence in memory of the bride’s first husband. Just outside the window a man you are almost certain is the bride’s first husband is getting up a ladder.')
  c.log(r.atTable?'The master of ceremonies takes one look at your outfit and moves a chair from the high table so you can park there. You are close enough to blow out the candles.':'They have put you behind a screen with the spare chairs and a very old dog. He can smell what’s coming. He goes outside.')
  c.log(acquaintance(c)[1])
}
function drive(c,lane,d,line){
  const r=c.f.race,q=clothes(c),i=r.row
  r.lane=lane
  if(line)c.log(line)
  apply(c,d)
  const [,base,prose,fall]=obstacle(i,lane,r.air>0),effect={...base}
  if(q.iron&&effect.breaks>0){
    effect.breaks--;effect.scandal=(effect.scandal||0)+1
    c.log('GONG. Your '+q.name('body')+' takes the knock. Both men at the betting post think a new race has begun.')
  }
  c.log(prose);apply(c,effect)
  if(fall)lob(c,fall)
  rain(c)
  if(!r.air&&r.speed===6&&effect.speed>0){
    r.flat++;c.log('A little piece of road catches fire. Rollo rides round it. You go lengthways through it.')
    apply(c,{lead:1,gas:1})
  }
  apply(c,{gas:1})
  if(i===2&&!r.laps){
    r.laps=true
    c.log(r.lead>0?'You look behind. Rollo is hitting his own thigh with the whip. Business is watching him do it.':'Business turns her head to look back at you. She has got hold of the whip and is hitting Rollo with it.')
  }
  advance(c)
  if(r.row===6)enterLunch(c)
}
export function roadScene(c){
  const r=c.f.race
  return quick[r.row]+' · '+(r.row+1)+'/6 · '+lanes[r.lane]+(r.air?' · airborne '+r.air:'')+'. '+status(r)+'\n\n'+
    'Ground: '+row[r.row].map(([x],i)=>lanes[i]+' '+x).join(' · ')+'. Overhead: '+high[r.row][0]+' '+lanes[danger[r.row]]+'. Incoming: '+forecast(r)+'.\n\n'+
    'Pace above 4 gains ground. Each beat adds 1 wind. At 8 the privy blows, loses a piece and jumps next beat. Still attached: '+body(r)+'. '+card(c)
}
export function roadActions(c,add){
  const r=c.f.race,q=clothes(c)
  const act=(id,label,lane,d,msg='',group='Hill Street',opt={})=>{
    const air=r.air>0||d.air>0
    const [name,e,,fall]=obstacle(r.row,lane,air)
    add(id,label,{group,hours:r.row===5?1:0,hint:[show(d),name+' '+show(e),fall?'Throws '+fall+' up for two beats.':''].filter(Boolean).join(' · '),...opt},()=>drive(c,lane,d,msg))
  }
  for(let lane=0;lane<3;lane++)if(Math.abs(lane-r.lane)<=1){
    const straight=lane===r.lane
    act('lane'+lane,(straight?'Keep ':'Steer ')+lanes[lane],lane,straight?{speed:1}:{})
  }
  act('blast','Blow the seat clean off the road',r.lane,{air:1,speed:1,gas:-3,scandal:1},q.sail?
    'You let out just enough to fill your '+q.name('back')+'. A seam running up the middle makes an extremely lifelike arse against the sky.':
    'A short, sharp report. The road goes down. Everything that was in your pockets comes up.',
    'Hill Street',{disabled:r.gas<3?'Need 3 wind.':''})
  act('brake',q.boot?'Stamp on both brakes':'Dig your heels in',r.lane,q.boot?{speed:-1,guard:2,gas:-1}:{speed:-2,guard:1},
    q.boot?'Sparks off the '+q.name('feet')+'. Both feet are now travelling considerably slower than the rest of you.':'Your trousers go on ahead, creating a small but rapidly widening problem.')
  if(!r.trade){
    const [name,label,d,story]=calling(c)
    add('trade',label,{group:name,hours:r.row===5?1:0,hint:'Once. Hold your lane. '+show(d)+'.'},()=>{
      r.trade=c.job||'none';drive(c,r.lane,d,story)
    })
  }
}
