// The Louse That Ate Sunday. Milestones parasite:lawn, :wash, :wake,
// :vows, :ferry are live rescues. :brood after three, :frost, :shore,
// :hands plus :fair / :shifts / :private settle the calendar.
// Sunday lace (parasiteLace) is silk. Optional help from deep and marrow.
// :house settles the domestic sale. One active return to the Acre from a bed.
// Each frame belongs solely to this game. Leaving pauses even a stolen beat.
import {rescues} from './parasite/rescues.mjs'
import {stock,starting,house,crossing,awake} from './parasite/acre.mjs'
import {gears,gearStock,gearInit,gearsMenu,resolution,tune,canMute,canEdit,laws,recordText} from './parasite/works.mjs'
import {controls,view} from './parasite/play.mjs'
import {tests} from './parasite/tests.mjs'
import {saleInit,sale,saleText,returnDoor} from './parasite/sale.mjs'
const scenes={...rescues,...gears}
function lead(f){
  if(!f.kept.lawn)return 'Rescue Doss from the Sunday picnic.'
  if(awake(f)<3)return 'Rescue '+(3-awake(f))+' more group'+(awake(f)===1?'s':'')+' to hatch the eggs.'
  if(!f.kept.hands)return 'Inside the works · '+(!f.kept.frost?gears.frost.name:!f.kept.shore?gears.shore.name:gears.hands.name)+'. Daughter · '+tune(f)+'.'
  return laws[f.kept.hands.law]+'. '+(awake(f)<5?'There are people still caught in the old clock.':'All five Sundays returned.')
}
export default {
  id:'parasite',title:'The Louse That Ate Sunday',
  guide:{at:'bone',text:'At the Widow’s Acre a clock has stolen forty-six years of Sundays. Become a louse and trade the habits of the people inside.'},
  places:{
    parasiteAcre:{name:'The Widow’s Acre',links:['bone'],desc:'Hedges cut to the height of a sewing chair. Beyond them, the last brass wheel of a village clock sticks out of a hill. An old woman sits with her ear to a tooth.'},
    parasiteTeeth:{name:'Between ticks',links:[],desc:'Seven teeth of bright brass. Left to right, 1 to 7.'}
  },
  items:{...stock,...gearStock},
  init:()=>({...starting(),...gearInit(),...saleInit()}),
  scene(c){
    const f=c.f
    if(c.at==='parasiteTeeth'&&f.run)return view(c,scenes[f.run.key])
    if(c.at!=='parasiteAcre')return
    if(f.panel==='auction'||f.panel==='house')return saleText(c)
    if(f.panel==='encore')return recordText(f)+' Current daughter · '+tune(f)+'.'
    if(f.panel==='residents')return (f.picnic==='wives'?'Mardy and Doss have brought out the extra chair.':f.picnic==='strangers'?'Doss lives in a room of her own now. She comes on Tuesdays.':'Doss and Mardy were married on Saturday. It has been forty-six years since their wedding for Mardy, one night for Doss.')+(f.boat?' The sick boat '+f.boat+' is tied up at the hedge.':'')
    if(f.panel==='eggs')return 'First bite · '+tune(f)+'. '+(c.done('marrow:workvisitor')?'Sedge keeps every edit.':canEdit(c)?'Rewrite one note at a time.':'For one edit, save the Pen on the ice, bring lore + focus 7 or sing a chorus inside Ard.')+' New opening movements come from Pip’s nest, the brides’ lesson, Post home in bed, the cellar Key and the people of Ard.'
    if(f.panel)return 'A daughter starts with your last movement and repeats your bites. Numbers are bodies in order. A dot means coast. Choosing a tune resets edits.'
    if(!f.kept.lawn)return '“I’m Mardy. My village sold all its Sundays for food. On the last one they took my wife as well. She’d be just there under the spout of the kettle.”\n\nOn the end of a silver pin she shows you a flat white louse. “This kind eats habits. It can trade the way two people move. When it goes into the clock you’ll be able to steer.”'
    return lead(f)+(f.run?' Paused · '+scenes[f.run.key].name+'. Starting another scene replaces it.':'')+
      (awake(f)>=3&&!f.kept.hands&&!canMute(c)?' To skip a daughter’s bite once, speak with the sexton after the wake, carry a pressure pearl or reach heart + focus 6.':'')
  },
  actions(c,add){
    const f=c.f
    returnDoor(c,add)
    if(c.at==='parasiteAcre'){
      if(sale(c,add))return
      if(f.panel==='eggs'||f.panel==='encore')return gearsMenu(c,add)
      if(!house(c,add))gearsMenu(c,add)
    }
    if(c.at==='parasiteTeeth'){
      if(!f.run)return add('out','Climb out of the clock',{hours:0},()=>c.move('parasiteAcre'))
      const s=scenes[f.run.key],accept=rescues[f.run.key]?crossing:resolution
      controls(c,add,s,(r,b)=>accept(c,add,r,b,s),canMute(c))
    }
  },
  journal(c){
    const f=c.f
    if(f.run||f.kept.lawn)return 'Widow’s Acre off the Rib Roads. '+(f.run?'Paused · '+scenes[f.run.key].name+'. ':'')+lead(f)+(f.door?' Return bed at '+c.place(f.door).name+'.':'')+(f.auction?' The family sale is paused.':'')
  },
  tests
}
