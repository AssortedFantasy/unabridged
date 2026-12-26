// curse:dog/hare/eel/goat/bell/rook. flags.curse.results[k] is 'loose' for
// severed knots or 'tight' for intact ones. Clean wax rehearsals can earn
// curseIvory without changing the family. curseBook is strictly opt-in.
import {cases} from './curse/cases.mjs'
import {home,table,petitions,tableScene} from './curse/petitions.mjs'
import {write,line,library,bonuses,after} from './curse/book.mjs'
import {tests} from './curse/routes.mjs'
import {carve,creations,meeting,destination,margin} from './curse/kin.mjs'
import {dreaming,dream} from './curse/dream.mjs'
import {open,twinScene,twins} from './curse/houses.mjs'
import {coat,echo,field,quarry,runScene,trail,trophies} from './curse/loose.mjs'

const desk='curseDesk'
const bed='curseBed'
const places={
  [quarry]:{name:'The Fourth Tooth',links:[],desc:'The six houses throw their shadows a long way out into the world. The people in them are going about their business.'},
  curseHouses:{name:'A House on Each Bank',links:[],desc:'When you stand in the middle of the bridge you can hear the same little clock ticking at either end.'},
  [bed]:{name:'Under the Bed',links:[],desc:'The underside of the table. The letters of the houses are written backwards. Small hands go in and out of the slats.'},
  [home]:{name:'Mother Dight’s Rookery',links:['still'],desc:'A red brick house between the two banks of Stillwater. There is a proper roof over the old woman and a sloping roof over the birds and a stretch of open sky over the bed where you will sleep.'},
  [table]:{name:'The Six Houses',links:[home],desc:'A room scarcely larger than the table. A tin label on the handle says LIFT BY THE EDGES. Wax houses A, B, C, D, E, F in a circle, with a lit candle in each.'},
  [desk]:{name:'The Red Lectern',links:[home],desc:'A little piece of wood polished to a high gloss by the wrists of people writing very long sentences.'}
}
const items={
  ...trophies,
  curseHem:{name:'Hem of the double dress',desc:'While worn, a paying release from your red book gives at least a three-tooth gift.',slot:'body',tags:'cloth magic garment',traits:{heart:2,spirit:2}},
  curseShoe:{name:'Shoe from the seventh house',desc:'Wear with the red book for a second paying release in the same day.',slot:'feet',tags:'garment magic leather',traits:{speed:2,luck:2}},
  ...creations,
  curseBook:{name:'The red book of bites',desc:'Write at the Red Lectern near Stillwater. Wear this book to wake the curse. Take it off to put the curse to sleep.',tags:'paper book magic leather',slot:'back'},
  curseIvory:{name:'Witch ivory',desc:'A curse’s tooth. Bring it to Mother Dight at Stillwater.',tags:'bone jewel magic',value:5},
  curseWax:{name:'Dog wax',desc:'Still warm. Use for stronger wards at the Six Houses.',tags:'wax oil magic',value:3}
}
function init(){
  return {
    met:false,petition:'',hunt:null,proof:null,results:{},clean:{},wax:false,rig:'',
    draft:null,vow:null,power:0,paid:0,copy:'',proved:{},broken:'',ring:0,
    dream:null,room:'',carvings:[],won:{},names:[],mate:'',twins:'',pledge:'',
    stair:0,record:{},step:null,undo:[],extra:0,
    caught:false,field:null,change:0,night:0,sleep:0,lesson:0,loosen:false
  }
}
function scene(c){
  const f=c.f
  if(c.at===quarry)return runScene(c)
  if(c.at==='curseHouses')return twinScene(c)
  if(c.at===bed)return dreaming(f)
  if(c.at===table)return tableScene(c)
  if(c.at===desk)return f.broken?'A tear right through the middle of your sentence.':f.results.dog?library(c):'The woman writing here looks up, sees your empty hands and goes on writing. Take a petition to the Six Houses first.'
  if(c.at===home){
    if(!f.results.dog)return '“If a curse had no teeth,” says Mother Dight, “you’d keep it for a pet. Well, I can show you how.” Start with the whistling boy in the Six Houses.'
    return Object.keys(f.results).length+'/6 petitions sealed. Rehearse the old fates for ivory. Write your own curse at the Red Lectern. '+(destination(f)||(Object.keys(f.results).length>=3?'There is somebody underneath your bed.':''))
  }
}
function actions(c,add){
  const f=c.f
  if(f.broken||c.at===quarry)field(c,add,line(c))
  if(c.at==='curseHouses'){
    twins(c,add)
    add('bridge','Go back over the bridge',{group:'Return',hint:'Keep the walkers in place.'},()=>{
      c.move(home);c.log('You can hear both clocks from here.')
    })
    return
  }
  if(c.at===bed){
    dream(c,add)
    add('rise','Climb out of the bed',{group:'Return',hint:'Keep this dream waiting.'},()=>{c.move(home);c.log('A cold draught under your shirt. You are back in the house.')})
    return
  }
  if(f.won.nest)meeting(c,add)
  if(c.at===table)petitions(c,add)
  if(c.at===desk&&f.results.dog){write(c,add);margin(c,add)}
  if(c.at===home){
    carve(c,add)
    if(open(c))add('pair','Visit the house on each bank',{hint:'Help the little girl go home. Move two people at once.'},()=>{
      c.move('curseHouses');c.log('The two houses sit as close to the water as a pair of old ducks.')
    })
    if(Object.keys(f.results).length>=3)add('below','Look under your bed',{hint:'Follow the children into their dreams.'},()=>{
      c.move(bed)
      c.log(c.mark('under','Found the other half of the house')?'A woman your age with your face looks back at you. She starts violently. The hand she had extended toward you turns quickly palm up to hide the knife. “You might have said you were coming.”':'You lift the corner of the quilt.')
    })
    if(!f.met)add('meet','Ask who minds the children',{hours:0},()=>{
      f.met=true;c.log('“Every day somebody on one side of this river wishes ill on somebody on the other. And every morning I get into my punt and go out and pick up the babies. What did you think a curse was before it grew teeth?”\n\nShe gives you a wooden rook and shows you the door to the Six Houses. “Wax first. When you like how it’s gone we press it into the world.”')
    })
    if(f.results.dog)add('family','Read the household book',{hours:0},()=>{
      c.log(Object.entries(f.results).map(([k,v])=>cases[k][v]).join('\n\n'))
    })
  }
}
function journal(c){
  const f=c.f
  if(!f.met&&!f.petition&&!f.results.dog)return
  return [
    Object.keys(f.results).length+'/6 petitions at the Six Houses near Stillwater.',
    destination(f)||(Object.keys(f.results).length>=3?'Look under your bed in the rookery.':''),
    open(c)&&!f.record[5]?'Visit the house on each bank from the rookery.':'',
    f.hunt?'A hunt is waiting.':f.proof?'Seal or melt the last hunt.':'',
    line(c),trail(c),
    f.ring>c.hour?'Bell · +2 Spirit, +2 Focus for '+(f.ring-c.hour)+' hours.':''
  ].filter(Boolean).join(' ')
}
export default {
  id:'curse',title:'The Teeth of Ill Will',guide:{at:'still',text:'Fly a wooden rook for Mother Dight. Catch the curses that cross the river and put one to work under your own skin.'},
  init,places,items,scene,actions,journal,tests,
  bonuses(c){
    const t=bonuses(c)
    if(!c.f.caught)return t
    const extra=coat(c)
    for(const [k,n] of Object.entries(t||{}))extra[k]=(extra[k]||0)+n
    return extra
  },
  after(c,a,p){
    after(c,a,p)
    if(c.f.caught)echo(c,a,p)
  }
}
