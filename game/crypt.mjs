// The Long Funeral. Fixed entrances crypt1A1 (ruin), crypt3A4 (under).
// Room numbers and prose in crypt/atlas.mjs. Directed fields and logistics in
// stone.mjs. Add events to lives.mjs. Item ID = ct + the named key in goods.
// Stable deeds crypt:peace/war, :drive, :music, :age, :oldest, :witness,
// :stone/air/garden, :hard. These choices never reset for a new expedition.
// Ghost duets and custom crossings live in crypt/flights.mjs.
import {here,places,id,ages,tier,code,title} from './crypt/atlas.mjs'
import {items,bonuses,on,wake} from './crypt/goods.mjs'
import {base,join,menu,page,arrive,enter,retreat,pressure} from './crypt/base.mjs'
import {spread,stateText,camp} from './crypt/stone.mjs'
import {directions,works,fieldText,portals} from './crypt/ways.mjs'
import {study,useText,shelf,kits,workcamp} from './crypt/field.mjs'
import {warStart,occupied,battle,battleText,guards,sentinel} from './crypt/war.mjs'
import {dispatch,embassyText,guilds,news,errands} from './crypt/peace.mjs'
import {lives,links,storyStart,storyText,storyLead,abroad} from './crypt/lives.mjs'
import {endStart,fallText,lateLead,ending} from './crypt/oldest.mjs'
import {suggestion,mapActions} from './crypt/nav.mjs'
import {tests} from './crypt/tests.mjs'
import {flightStart,flightText,flightMenu,flightActions} from './crypt/flights.mjs'
import {duetTests} from './crypt/duetTests.mjs'
import {jawStart,jawMenu,jaw,jawText} from './crypt/jaw.mjs'
import {coachStart,busStop,coachText,coach} from './crypt/coach.mjs'

const init=()=>({...base(),...warStart(),...guilds(),...storyStart(),...endStart(),...flightStart(),...jawStart(),...coachStart()})
function note(c,n,field) {
  const f=c.f,x=field[n]
  const line=[ages[tier(n)][0],stateText(x),'Lamp '+f.light+(f.hood?' hooded':''),'Dread '+f.pressure+'/12']
  if(f.quiet)line.push('Next step protected')
  return join(line)
}
function scene(c) {
  const f=c.f,n=here(c)
  if(n===undefined)return
  const field=spread(f),x=field[n]
  const lines=[note(c,n,field)]
  if(f.encounter)lines.push(battleText(c,x))
  else if(f.panel==='flights')lines.push(flightText(c))
  else if(f.panel==='jaw')lines.push(jawText(c,field))
  else if(f.panel==='coach')lines.push(coachText(c))
  else if(f.panel) {
    if(['map','row','column'].includes(f.panel))lines.push(suggestion(c,field,true))
    if(f.panel==='row')lines.push(ages[f.zone][0]+' · choose a row.')
    if(f.panel==='column')lines.push(ages[f.zone][0]+' · row '+(f.row+1)+'.')
    if(f.panel==='convoys'||f.panel==='accord')lines.push(embassyText(c,field))
    lines.push(fieldText(c,field),useText(c,field))
  } else {
    lines.push(suggestion(c,field),storyText(c,field),embassyText(c,field),fallText(c))
    if(occupied(f,n)&&n!==79)lines.push(guards[n][0]+' controls the close finds. I can fight here or keep walking.')
    if(n===0&&!f.read.includes('rules'))lines.push('The handbook on the wall has directions. A scratched cross marks the Cut Stair at 1D4. The Rope barracks are south at 1A2.')
    if(n===44)lines.push('The lantern boy traces a path to the Mothers at 3C1. “Find the City of Keels first, up at 3B1. The hoist runs all the way up to 1A4.”')
  }
  return lines.filter(Boolean).join('\n\n')
}
function actions(c,add) {
  const f=c.f,n=here(c)
  if(n===undefined) {
    if(f.visits) {
      abroad(c,add);errands(c,add)
      if(f.cut===c.at)ending(c,add)
    }
    return
  }
  const field=spread(f)
  if(f.encounter)return battle(c,add,field[n])
  if(f.panel) {
    add('back','Back to the room',{group:'Expedition',hours:0},()=>page(c))
    switch(f.panel) {
      case 'coach':return coach(c,add,field)
      case 'jaw':return jaw(c,add,field)
      case 'flights':return flightActions(c,add,field)
      case 'map': case 'row': case 'column': return mapActions(c,add,field)
      case 'wall':case 'works':case 'sources':return works(c,add,field)
      case 'camp':return workcamp(c,add,field)
      case 'pack':case 'cache':return kits(c,add)
      case 'relics':return shelf(c,add)
      case 'convoys':case 'accord':return dispatch(c,add,field)
    }
  }
  directions(c,add,field)
  study(c,add,field,occupied(f,n))
  sentinel(c,add,n)
  dispatch(c,add,field)
  lives(c,add,field)
  ending(c,add)
  portals(c,add,field)
  links(c,add)
  flightMenu(c,add,field)
  jawMenu(c,add)
  busStop(c,add)
  menu(c,add,'map','map','Survey and pin a route','Mark a room by age, row and column. The pin follows changes to the dungeon.','I find my place on the old survey.')
  menu(c,add,'works','works','Work on the ground','Break walls, shut sluices, carry power or change the sources.','I run the cord round an iron hook.')
  menu(c,add,'pack','pack','Lamp and protection','Save light, use fuel or protect a crossing.','I turn the lamp over and look through the little window.')
  menu(c,add,'cache','tools','Tools and salvage','Make gear and supplies or sift the room again.','I shake the little hammer loose from the loops of the pack.')
  menu(c,add,'camp','camp',camp(f,n)?'Rest and work at the refuge':'Build a refuge or tend the ground','Clear Dread in shelter. Filter smoke or water. Plant and harvest.','I push a foot against the boards to feel where they give.')
  menu(c,add,'relics','relics','Book of relics · '+f.found.length+'/34','Locations, awakenings and powers.','The binding has gone stiff in the damp.')
  if(f.issued.some(i=>!f.stolen.includes(i)&&!f.given.includes(i)))menu(c,add,'convoys','freight','Freight book','Find a convoy, see where the road is cut or send it on.','I lay a finger on each of the rumbling little wagons.')
  add('rope','Pull the blue cord',{group:'Expedition',hint:'Return to '+c.place(f.entry===44?'under':'ruin').name+'. No loss. The roads stay changed.'},()=>retreat(c))
}
export default {
  id:'crypt',title:'The Long Funeral',places,items:{
    ...items,
    cryptParasol:{name:'Paper parasol of the drowned bride',tags:'paper waterproof',slot:'offhand',traits:{rain:3,heart:1},desc:'The bride and the lamp boy made it in the back of the night coach.'},
    cryptRingCoach:{name:'Coach inspector’s ring',tags:'silver metal',slot:'charm',traits:{focus:2,speed:1,haul:1},desc:'Two loops of silver for the strings at the stops.'},
    cryptPeg:{name:'Iss’s bridge peg',tags:'iron tool',slot:'tool',traits:{might:2,dig:2},desc:'A little piece of the last brace under the breathing bridge.'},
    cryptSnail:{name:'Pearl snail',tags:'shell',slot:'charm',traits:{luck:1},desc:'Eats through the pins of bronze gates. Keep in your pack.'},
    cryptChalk:{name:'Loy’s door chalk',tags:'chalk tool',slot:'tool',traits:{dig:2,focus:1},desc:'The bridge engineer showed me where to draw the hinge. Cross a stone wall on a sounding beneath the Glass Marches.'},
    cryptBowl:{name:'The singers’ bowl',tags:'ceramic tool',slot:'offhand',traits:{heart:1,spirit:2},desc:'Water in this bowl sings in the twelve voices of the Cut Stair.'}
  },init,tests:[...tests,...duetTests],bonuses,scene,actions,
  guide:{at:'ruin',text:'Follow the blue rope below Saint Orra’s Keep. Dig through five buried ages and learn why the first funeral never ended.'},
  after(c,a,old) {
    const prev=Object.hasOwn(places,old.at),n=here(c),f=c.f
    if(n===undefined&&!prev)return
    if(old.at!==c.at) {
      f.panel='';f.encounter=null
      if(n!==undefined) {
        if(!prev)enter(c,n)
        else arrive(c,n)
      }
    } else if(f.encounter&&a.id==='rest') {
      f.encounter=null
      c.log('At the first sign of sleep the challenge dissolves. The enemy recovers too.')
    }
  },
  defeat(c,where) {
    if(!Object.hasOwn(places,where))return
    c.f.losses++
    c.f.encounter=null;c.f.panel=''
    c.log('Blue cord between my teeth. I remember that much. My pack has made the journey with me.')
  },
  journal(c) {
    const f=c.f
    if(!f.visits)return
    return join([f.seen.length+'/80 rooms, '+f.found.length+' relics ('+f.awake.length+' awake).',f.target>=0&&'Pin '+title(f.target)+'.',
      f.flight?'Cut Stair score paused. Ring at a refuge.':f.flights.length===6&&!c.done('crypt:jaw')&&'Builders at the Bridge of Teeth, 2B2.',
      lateLead(c),storyLead(f),news(f)])
  }
}
