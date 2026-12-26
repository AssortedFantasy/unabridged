// A private line hub off Penny Stairs after grief:wake. All state in f.net,
// created only by opting in. :weave adds one road to Sedge, :canopy opens
// travel both ways and rotates the mare. No writes into other adventures.
import {door} from './common.mjs'
import {weave,loomScene,features} from './loom.mjs'
import {roster,rosterScene,sunday} from './roster.mjs'
import {jobs,visible,reward,mail} from './windows.mjs'
import {tools,pulleys,pulleyScene,start,cargo} from './pulleys.mjs'
export const hub='griefLines'
export const landing={name:'The lines at Penny Stairs',links:[],desc:'A black wheel at the height of Mara’s hand. A white wheel next to it. High above, a runner in an iron shoe crosses the space between the houses.'}
const item=(name,desc,slot,traits,tags)=>({name,desc,slot,traits,tags})
export const tackle={
  griefShuttle:item('Chair loom shuttle','Made to be used in one hand, the point as fine as a pen.','tool',{craft:1,focus:1},'tool wood'),
  griefSleeve:item('Tib’s waxed sleeve','Wear to keep dye off the lines at Penny Stairs.','back',{rain:2},'cloth waterproof'),
  griefGrips:item('Handles for the tubs','Bring these to work a second shift on the board.','tool',{might:1,haul:2},'tool wood'),
  griefBrake:item('Iron paperweight','Check a gust on the lines with the weight of old accounts.','offhand',{focus:2},'iron metal'),
  griefPeg:item('Penny Stairs silver peg','A very small chair hung between two fingers. Press your thumb against one wheel.','charm',{heart:2,craft:1},'metal silver'),
  griefWheel:item('The third wheel','A little turning wheel of horse bone, smooth enough to take a print.','charm',{spirit:2,wild:1},'bone relic'),
  griefShoes:item('The Preens’ slippers','Two feet that can stay in the same place.','feet',{warmth:2,stealth:2},'cloth garment'),
  griefLamp:item('All-night lamp','A match inside the base for the night shift.','offhand',{sight:2,focus:2},'light metal')
}
export function lineScene(c){
  const n=c.f.net
  if(n.run)return pulleyScene(c,jobs[n.run.key])
  if(n.page==='loom')return loomScene(n)
  if(n.board)return rosterScene(c)
  if(n.post)return jobs[n.post].end
  if(!n.cloth)return 'Mara has rigged a loom up to the arm of her chair. “I can get a letter all the way down to the slip, provided the letter weighs less than the wind. I mean to send a boot. Can you help me make something?”'
  return 'Cloth '+n.cloth+' · '+features(n.cloth)+'.'+(c.wears('griefSleeve')?' Waxed sleeve fitted.':'')+
    '\n'+(!n.results.latch?'Try the handle. Use the two wheels to send everything to its window, then lower it all together.':
      n.results.date?'A corner of the street is kept free for two people for seven minutes twice a day.':n.results.wage?(n.roster?'Time to send the good shoes up.':'Cover six Sunday shifts to give Gil and Lot the day together.'):
      'The little window at the top is open. You can see a bit of a pink ear.')+
    (c.done('bonfire:awake')&&!n.results.mare?' A line of black washing stretches into Kettle Country.':'')
}
function fresh(){
  return {page:'',cloth:'',draft:'',book:[],best:{},results:{}}
}
export function lines(c,add){
  const f=c.f
  if(c.at===door){
    if(c.done('grief:wake'))add('net','Work the lines with Mara',{hours:0,hint:'Weave cloth and run parcels between six windows. You can leave at any point.'},()=>{
      if(!f.net){
        f.net=fresh()
        c.log('“A few little jobs,” Mara said when she asked you. The few little jobs turn out to include getting the whole length of Penny Stairs joined up by rope, up to and including the attic in the tall house.\n\n“You’d be surprised how far you can get if somebody holds up one end for you.”')
      }else c.log('The line is as taut as ever.')
      c.move(hub)
    })
    return
  }
  if(c.at!==hub)return
  const n=f.net
  add('offLine','Go back to Penny Stairs',{hours:0,group:'Travel',hint:'Keep your work exactly where you left it.'},()=>{c.move(door);c.log('You lower the catch. Down below a very small hand pulls twice at the string.')})
  if(n.run)return pulleys(c,add,jobs[n.run.key],reward)
  if(n.post)return mail(c,add)
  if(n.board)return roster(c,add)
  if(n.page==='loom')return weave(c,add)
  if(n.results.mare&&c.items.bonfireBit)add('sedge','Go through the cloth to Sedge',{group:'Travel',hint:'A shortcut. Starts a fresh trail.'},()=>{
    c.move('bonfireYard')
    c.log('The little wheel goes round and so does the whole of Penny Stairs. You step over the stile and the smell of hot bracken comes back with a rush.')
  })
  add('loom',n.cloth?'Change the cloth':'Weave a harness',{hours:0,hint:'Four rows. Make a cover, a stronger harness or a hinge for the middle baskets.'},()=>{
    n.page='loom';c.log('A heap of rags sorted by colour and by feel. Mara holds up two of the threads and passes the shuttle under them.')
  })
  if(!n.cloth)return
  const t=tools(c)
  for(const k of visible(c)){
    const r=jobs[k]
    const need=k==='strike'&&!t.cross&&!t.black?'Needs a middle exchange or the mare. Weave three half turns.':''
    add('run'+k,r.title,{group:'On the lines',hours:0,disabled:need,
      hint:r.goods.length+' baskets · '+(r.par+t.extra)+' pulls · '+r.pay+' pennies, two more on time and clean.'+(r.tide?' Gusts.':'')+(r.dye?' Wet dye.':'')},()=>start(c,k,r))
  }
  sunday(c,add)
  if(n.results.latch)add('tallyNet','Read the line book',{hours:0,hint:'Best times, special wheels and other work.'},()=>{
    const rec=Object.entries(n.best).map(([k,v])=>jobs[k].title+' · '+v+' pulls')
    c.log(rec.join('\n')+'\n\nFitting a covered cloth or wearing Tib’s sleeve keeps off the dye. A hinge lets you exchange Wash and May. A working boat, an iron paperweight or Goose’s rope cradle can hold a check line against the wind.\n\nSettle the boat question for Bess. Try the Loft after two years. Visit Sedge in Kettle Country and give the black mare a voice to turn all four corners at once.')
  })
}
export function lineNote(f){
  if(!f.net)return ''
  const n=f.net
  const what=n.run?jobs[n.run.key].title:n.post?'A parcel is waiting for an answer.':n.board?'Finish the shift list.':!n.cloth?'Weave a harness.':!n.results.date?'Help Gil and Lot spend a day together.':''
  return what?' Lines at Penny Stairs · '+what:''
}
