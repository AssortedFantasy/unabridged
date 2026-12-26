// A year here is the same four 14-day seasons as the rest of the world.
// The one resident has an unchanging stride and haunts eight hot springs.
// Week marks, colour, depth and every scar are recorded independently.
import {weather} from '../weather/climate.mjs'
export const home='giantShale',sea='giantDeep'
export const dirs=['N','NE','E','SE','S','SW','W','NW']
export const names=['Broken Cone','Salt Cleft','Dawn Rock','The Stairs','Rain Teeth','Cataract','Sunken Ice','Black Gate']
export const stains=['brick dust','green silk','tar']
export const baits=['a red rag of liver','a silver blade','a pulse of light']
export const short=['liver','silver','light']
export const circle=n=>(n%8+8)%8
export const day=h=>Math.floor(h/24)
export const week=h=>Math.floor(h/168)
export const clock=h=>Math.floor(h/6)%4
export const year=h=>Math.floor(h/1344)
export const water=c=>weather(c,'coast')
export const known=(c,k)=>c.f.fit.includes(k)
export const equipped=(c,k)=>c.f.boat?.fit.includes(k)



export const distance=(from,to)=>Math.min(circle(to-from),circle(from-to))
export const compass=i=>dirs[i]+' · '+names[i]
export const date=h=>'Year '+(year(h)+1)+', week '+(week(h)%8+1)+', day '+(day(h)%7+1)+', '+['dark','dawn','noon','dusk'][clock(h)]
export function personality(c){
  // Fixed at creation of a save, independent of other rolls and tests.
  const n=c.state.seed>>>0
  return {head:circle(n*5+3),step:[3,1,-3,-1][Math.floor(n/5)%4],bite:n%3,temper:Math.floor(n/3)%5,octave:(n*7+9)%11}
}
export function haunt(c,h=c.hour){
  const p=personality(c)
  return circle(p.head+p.step*week(h))
}
export function food(c,i){
  return (i+Math.floor(i/2)+personality(c).octave)%3
}
export function depth(c,i){
  return 2+(i*i+personality(c).temper+i)%3
}
export function set(c,h=c.hour){
  const i=c.f.boat?.i??0
  return [0,1,0,-1][(clock(h)+i)%4]
}
export const change=d=>d===1?'down one':d===-1?'up one':'level'
export function hungry(c,h=c.hour){
  return day(h)%7>=2&&day(h)%7<=3&&week(h)!==c.f.shy
}
export function jump(c,key,message){
  c.f.tab=key;c.log(message)
}
export function note(c,key,text){
  if(!c.f.saw[key]){c.f.saw[key]=true;c.log(text)}
}
export function label(n){return n>0?'+'+n:String(n)}
export function span(hours){
  const days=Math.floor(hours/24),years=Math.floor(days/56)
  return [years?years+(years===1?' year':' years'):'',days%56?days%56+(days%56===1?' day':' days'):'',hours%24?hours%24+'h':''].filter(Boolean).join(' ')||'less than an hour'
}
export function field(c){
  const f=c.f
  const closest=f.closest===99?'':f.closest===0?' · reached the leader':' · closest '+f.closest+' lengths'
  return f.start?'Since the first mark · '+span((f.end||c.hour)-f.start)+' · '+f.trips+' crossings · '+f.drops+' drops · '+f.takes+' takes · '+f.sets+' hooks set'+closest+' · '+f.wrecks+' boats lost.':''
}
export function rank(c,k,t){
  return c.baseRank(k)+Math.min(3,Math.max(0,c.trait(t)))
}
export function initial(){
  return {start:0,lastYear:0,trips:0,boat:null,tab:'',fit:[],made:[],ready:false,prep:0,drops:0,takes:0,sets:0,wrecks:0,
    shy:-1,saw:{},sounded:{},tracks:[],stride:0,anchor:null,pricks:0,clefts:0,cut:0,glimpses:0,closest:99,
    pages:[],read:{},take:null,fight:null,landing:null,end:0,returned:0}
}
export function setLog(c,reason){
  const f=c.f
  f.pages.unshift(date(c.hour)+' · '+reason)
  f.pages=f.pages.slice(0,8)
}
export const shellScene=c=>{
  const w=water(c)
  return date(c.hour)+' · '+w.season+' · '+w.kind+' · wind '+w.direction+' '+w.wind+'.'
}
export function sight(c){
  const f=c.f
  if(f.released)return 'A crooked piece of iron hangs in the door of the shed. At high tide the little stones at the foot of the slip begin to move.'
  if(f.end)return 'The knife marks in the door stop halfway across a plank. The last one is darker than the others. Salt has come out of the wood in the shape of your hand.'
  if(f.sets>=4)return 'A little ridge has grown across your palm. Close your hand and a tunnel just the diameter of the line remains in it.'
  if(f.wrecks)return 'There is a frame on the shingle, a line of pale ribs and little black gaps where the pegs have been pulled. You think you recognise it. You go closer and know the marks of your own saw.'
  if(f.glimpses)return 'The piece of water you can see from here has been the wrong size ever since you came home.'
  if(f.drops>3)return 'The hair along your right arm has been worn off up to the elbow. That’s the arm that rests on the rail.'
  return 'At the back of a little hook of black shale is an old hauling slip. Two stumps of hard wood, a slope worn smooth between them. Beyond the glassy little breakers the water is already deep.'
}

// Each shore hears a quadrant of the old rim. The animal follows exactly
// the same stride as it did on the boat. Never reset the clock on release.
const shores={
  giantShale:['Put your hand on the left stump','focus','For half an hour your arm goes numb. Then, distinctly, the little double tap of a take. A moth walks up the smooth wood between your fingers. You hold perfectly still.'],
  jade:['Stand under the flood gates','wild','All along the estuary the mud turns over. Through your toes you feel a movement like a long shiver going up the back of the country. The little crabs come out of their holes to eat.'],
  ink:['Read the sand under the pier','sight','A long furrow opens in the wet sand. For a minute it has the shape of a backbone with all the fine bones in place. A boy running to fetch his sister puts a heel through the end of the tail.'],
  frost:['Listen through the frozen falls','spirit','The first great stroke travels up through the glass and comes out into the air. A second. Then, much too close on it, a third. You climb up to the tower to hear it again. The echo comes from a white place in the ice the exact shape of an ear.']
}
const shoreAt=(c,h)=>Object.keys(shores)[Math.floor(haunt(c,h)/2)]
export function sounds(c){
  const f=c.f
  if(!f.released||f.heard.length===4)return
  return 'Follow the pulse. Now at '+c.place(shoreAt(c,c.hour)).name+'. Unheard · '+Object.keys(shores).filter(k=>!f.heard.includes(k)).map(k=>c.place(k).name).join(', ')+'.'
}
export function echoes(c,add){
  const f=c.f,k=c.at
  if(!Object.hasOwn(shores,k)||f.heard.includes(k))return
  const [action,trait,line]=shores[k]
  let h=c.hour
  while(shoreAt(c,h)!==k)h=(week(h)+1)*168
  if(h>c.hour){
    add('listen','Wait on the bank for the deep pulse',{scheduled:true,hours:h-c.hour,hint:'Pass '+span(h-c.hour)+' everywhere. Then '+action.toLowerCase()+' for +1 '+trait+'.'},()=>{
      c.log('You find a place out of the wind and arrange a small pile of pebbles, one for each day.')
    })
    return
  }
  add('echo',action,{hours:1,hint:'Recognise the stroke of the fish. Permanent +1 '+trait+'.'},()=>{
    f.heard.push(k)
    c.log(line)
    if(f.heard.length===4){
      c.mark('echoes','Heard the great fish from all four shores')
      c.log('You know the length of the pause now. You can take your hand away, walk a little way up the bank and put it down on the earth again just as the next stroke comes through.\n\nThis time you let it go by.')
    }
  })
}
export function bonuses(c){
  if(c.f.released)return Object.fromEntries(c.f.heard.map(k=>[shores[k][1],1]))
}
export function first(c){
  const act=({
    siege:'You have stood in water like this waiting for the order to move. For a second or two you are standing at attention again.',
    chart:'You lay two fingers on the chart. The last soundings are in a little crowd just inside the edge. Beyond, exactly the width of your hand in white paper.',
    mill:'You feel the vibration first in the soles of your feet. Something going round, under a load. Except that there is nothing out there to go round.',
    field:'You know that an acre looks very small indeed from one end if there is nothing growing in it. The water has that look.',
    cell:'The oldest of the brass scales they made you use put a little notch in your thumbnail. Without thinking about it you put the notch against the horizon.',
    court:'You hear a note at the bottom of your singing range. You get most of the way through a breath before you realise your mouth is closed.'
  })[c.past]||'You put your hand against one of the stumps. There is a faint pulse in it. You change hands. It’s still there.'
  const peg=c.done('angle:sail')?'You had a fine long view of the sea from inside that black wing on the Orr. There was a dark place on the other side of the stars. The same width.':'At arm’s length you can cover the whole thing with the width of the nail on your little finger.'
  c.log(act+'\n\nWell out beyond the last line of birds a strip of water lifts, holds for the length of a breath and settles. '+peg+'\n\nA small cold weight gathers in the pit of your stomach. All the way back up the beach, even while you’re putting your boots on, you see it over and over. The way the head stayed almost perfectly still while the rest of it went underneath.')
}
const years=[
 'A gull has made a nest in the bucket that you hung under the eaves to catch the drips. There is just enough left of the old twine to reach the ground.',
 'You get as far as the road this time. Somebody has filled the hole by the turning with a load of white stone. For a minute you can’t think which way to go. You turn back.',
 'In the long pane of the little hand glass there are two lines running down from the wing of your nose. You push the skin up with the ball of your thumb. When you let go they fill at once with salt water.',
 'A fine red root has passed through the eye of the needle you dropped the first summer. You leave the two growing together.',
 'The left hand has forgotten how to release the line quickly. Three days with a cord running over a stump before you can drop it cleanly without looking.',
 'The bucket has gone to a heap of black staves round a full-grown bush. You put your fingers round the stem. Your fingertips meet behind it.',
 'You suddenly remember the word for the bit of skin between your fingers. For a good part of a morning you go round naming the parts of your hand.',
 'Somebody has written directions to the slip on the back of a bill for lamp oil. Turn left at the bush. You remember hanging the bucket there.',
 'There is a second set of cuts on the inside of the door, low down. Somebody has been measuring a child here. The top mark is level with the latch.',
 'A young woman comes down to ask if the old boatbuilder is still alive. You give her a hand with the broken seat. It comes to you halfway through the work who she meant.'
]
export function anniversary(c){
  const f=c.f
  if(!f.start||f.end)return
  const n=Math.floor((c.hour-f.start)/1344)
  if(n<=f.lastYear)return
  f.lastYear=n
  c.log('Year '+(n+1)+' on the slip. '+(years[n-1]||[
    'You take another shaving off the door. A thin line of light comes through. You go and look for another board.',
    'You buy a new knife. It is the same pattern as the old one. Laid side by side on the step, one blade is nearly twice the width of the other.',
    'On the other side of the bay a roof catches the sun. You can still pick out the one red tile. To thread the needle now you have to hold it at arm’s length.',
    'A boy comes round selling bait. You show him how to turn the hook so it comes free of the rag. He shows you a better way.'
  ][(n-years.length-1)%4]))
}
export const sky=[
 'The water has no surface in the dark. The thin salt smell comes and goes according to which way the boat swings.',
 'Grey first in the seams between the boards. By the time the sun gets clear of the rim you can see the individual hairs on your wrist.',
 'The light goes in where the water lies flat between waves. For brief periods it is possible to look straight down.',
 'A last hard curl of yellow under the cloud. All round it the sky has taken on the pink of the inside of a mouth.'
]
export const topography=[
 'A long piece of the lip has come off here. It must have hit on its back. You can hear the trapped air still coming out of it in slow great bubbles.',
 'A layer of white water under the clear. A heavy thing entering it seems to hang for a moment and then suddenly become very heavy indeed.',
 'Before daylight the tip of something shows through. It takes some time to establish that this is the top of a hill by the way the waves break across it.',
 'Every few yards the colour deepens by a shade, a very straight boundary. As if you could walk down there one tread at a time.',
 'Jets of hot water at odd intervals. A smell of coins on the tongue and the little hairs on the back of your arm standing up in the steam.',
 'For a hundred yards the water is moving almost vertically. At the edge of the disturbance thin weeds stream straight down like the tail of a kite.',
 'The lead comes up white with cold, so cold that the skin of your fingers sticks to it. You rub it dry and keep it in your armpit.',
 'Two lines of rock just below the surface. A smooth black ribbon of water between them, long enough to stretch both arms out and lose the ends in the haze.'
]
export function crossing(c){
  const f=c.f
  if(f.wrecks>0&&!f.saw.afterWreck){
    f.saw.afterWreck=true
    return 'At every small sound you turn and look at the new seam. A bead of water hangs there, hard as the head of a nail. It has not grown in six days.'
  }
  return ([
    'It is three days since you saw a bird. All the stars have moved a little further apart. The first sign you have come to the right place is a ring of tiny hot bubbles between the blades of the oars.',
    'The first night you sleep across the thwart. The second you get your own shape back in the floor of the boat and sleep twelve hours without moving. By the sixth you are waking up to the click of the current on the pin.',
    'It is a funny thing how the sounds go one by one. The last to go, long after you’ve lost sight of the coast, is the faint rush of pebbles down a wet beach.',
    'North by a cut on the edge of a board. South by the little nail you drove in when you could still see the light. By the time the wood swells round it you’ve got the sea to yourself.'
  ])[Math.min(3,f.trips-1)]
}

