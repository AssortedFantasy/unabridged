// curse:dog/hare/eel/goat/bell/rook. flags.curse.results[k] is 'loose' for
// severed knots or 'tight' for intact ones. Clean wax rehearsals can earn
// curseIvory without changing the family. curseBook is strictly opt-in.
import {cases} from './curse/cases.mjs'
import {home,table,petitions,tableScene} from './curse/petitions.mjs'
import {write,line,library,bonuses,after} from './curse/book.mjs'
import {tests} from './curse/routes.mjs'

const desk='curseDesk'
const places={
  [home]:{name:'Mother Dight’s Rookery',links:['still'],desc:'A red brick house between the two banks of Stillwater. There is a proper roof over the old woman and a sloping roof over the birds and a stretch of open sky over the bed where you will sleep.'},
  [table]:{name:'The Six Houses',links:[home],desc:'A room scarcely larger than the table. A tin label on the handle says LIFT BY THE EDGES. Wax houses A, B, C, D, E, F in a circle, with a lit candle in each.'},
  [desk]:{name:'The Red Lectern',links:[home],desc:'A little piece of wood polished to a high gloss by the wrists of people writing very long sentences.'}
}
const items={
  curseBook:{name:'The red book of bites',desc:'Write at the Red Lectern near Stillwater. Wear this book to wake the curse. Take it off to put the curse to sleep.',tags:'paper book magic leather',slot:'back'},
  curseIvory:{name:'Witch ivory',desc:'A curse’s tooth. Bring it to Mother Dight at Stillwater.',tags:'bone jewel magic',value:5},
  curseWax:{name:'Dog wax',desc:'Still warm. Use for stronger wards at the Six Houses.',tags:'wax oil magic',value:3}
}
function init(){
  return {
    met:false,petition:'',hunt:null,proof:null,results:{},clean:{},wax:false,rig:'',
    draft:null,vow:null,power:0,paid:0,copy:'',proved:{},broken:'',ring:0
  }
}
function scene(c){
  const f=c.f
  if(c.at===table)return tableScene(c)
  if(c.at===desk)return f.broken?'A tear right through the middle of your sentence.':f.results.dog?library(c):'The woman writing here looks up, sees your empty hands and goes on writing. Take a petition to the Six Houses first.'
  if(c.at===home){
    if(!f.results.dog)return '“If a curse had no teeth,” says Mother Dight, “you’d keep it for a pet. Well, I can show you how.” Start with the whistling boy in the Six Houses.'
    return Object.keys(f.results).length+'/6 petitions sealed. Rehearse the old fates for ivory. Write your own curse at the Red Lectern.'
  }
}
function actions(c,add){
  const f=c.f
  if(c.at===table)petitions(c,add)
  if(c.at===desk&&f.results.dog)write(c,add)
  if(c.at===home){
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
    f.hunt?'A hunt is waiting.':f.proof?'Seal or melt the last hunt.':'',
    f.broken?'Repair the curse at the Red Lectern.':line(c),
    f.ring>c.hour?'Bell · +2 Spirit, +2 Focus for '+(f.ring-c.hour)+' hours.':''
  ].filter(Boolean).join(' ')
}
export default {
  id:'curse',title:'The Teeth of Ill Will',guide:{at:'still',text:'Fly a wooden rook for Mother Dight. Catch the curses that cross the river and put one to work under your own skin.'},
  init,places,items,scene,actions,bonuses,after,journal,tests
}
