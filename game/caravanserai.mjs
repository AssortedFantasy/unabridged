// Public entry sun → caravanserai0. Cliff levels 1–9, beach 10. No global clock.
// Marks beach, haul, cliff, class, school, crew/paid, ark, freight, colony.
// caravanseraiRing and caravanseraiSaddle cross over to the horse roads.
import {root,places,walk,steps,menu,wired} from './caravanserai/cliff.mjs'
import {inn,innText} from './caravanserai/inn.mjs'
import {winch,hoistText,route,routeText,load} from './caravanserai/hoist.mjs'
import {gardens,gardenText} from './caravanserai/gardens.mjs'
import {tests} from './caravanserai/replay.mjs'
import {launch,sound,soundInit,soundScene,soundActions} from './caravanserai/sound.mjs'
import {prepare,ascentText,lift} from './caravanserai/ascent.mjs'

const items={
  caravanseraiSun:{name:'Sun stirrup',desc:'Sized for a house. At the two inns it admits you to the summer circuit of the Sorrel Sea.',slot:'mount',traits:{haul:4,speed:2,wild:1},tags:'bronze'},
  caravanseraiTile:{name:'Blue door tile',desc:'Glaze the colour of a window at the end of a long tunnel.',tags:'tile clay ceramic blue',value:6},
  caravanseraiHat:{name:'Hurdle’s patrol hat',desc:'The brim has two very precise holes for a pair of ears.',slot:'head',traits:{speech:2,guile:1},tags:'felt garment'},
  caravanseraiChalk:{name:'Mud chalk',desc:'For drawing temporary roads between moving schoolrooms. Ring three roads at the common post.',slot:'tool',traits:{lore:1,craft:1},tags:'chalk clay'},
  caravanseraiCork:{name:'Tooth-marked cork',desc:'A calf’s first word. The three marks mean I am here.',tags:'wood'},
  caravanseraiFloat:{name:'Island pack',desc:'Stitched from three blankets of oilskin, buoyant even full of salt.',slot:'back',traits:{haul:2,sail:2,rain:2},tags:'leather waterproof'},
  caravanseraiBell:{name:'Walking bell',desc:'A low, carrying note. The horse people know its meaning.',slot:'charm',traits:{wild:2,speech:1},tags:'bell bronze'},
  caravanseraiOar:{name:'Prize paddle',desc:'The blade is a handspan shorter than usual. The same length as a calf’s first step.',slot:'hand',traits:{sail:3,speed:2},tags:'wood tool'},
  caravanseraiBoots:{name:'Wall shoes',desc:'Felt on the inside, rough fish skin outside. The soles flex both ways.',slot:'feet',traits:{speed:1,stealth:1},tags:'leather felt'},
  caravanseraiSlate:{name:'School slate',desc:'Thirty little drawings of the same little beach. The sun is different in each one.',slot:'offhand',traits:{heart:1,focus:1},tags:'stone art'},
  caravanseraiDates:{name:'Black dates',desc:'Eat on the cliff for six health.',tags:'food fruit sugar',value:2},
  caravanseraiSaddle:{name:'Pepper’s pack saddle',desc:'A salt-stained pad with four broad straps and a letter pocket under the left flap.',slot:'mount',traits:{haul:3,speed:1},tags:'leather wool'},
  caravanseraiHook:{name:'Key to the great brake',desc:'A blackened hook made to catch a moving chain. The crew will now hold six excess for you.',slot:'tool',traits:{might:2,craft:1},tags:'iron tool'},
  caravanseraiHoney:{name:'Cliff honey',desc:'Almost colourless. Eat at a landing for eight health.',tags:'honey food medicine',value:3},
  caravanseraiShell:{name:'New oyster shell',desc:'The new lip of the shell is as clear as a window. The older half is solid rock.',tags:'shell stone',value:6},
  caravanseraiGlow:{name:'Spider lantern',desc:'A little yellow light on a strand of silk, cold to the touch.',slot:'offhand',traits:{sight:2,stealth:1},tags:'silk tool'},
  caravanseraiPlume:{name:'Spoonbill plume',desc:'A splash of morning on your hat. The pilots on Tin Beach can read a road by it.',slot:'head',traits:{wild:1,sail:2},tags:'feather pink'},
  caravanseraiBelt:{name:'Brake crew harness',desc:'Worn to a shine by the weight of the entire desert road.',slot:'body',traits:{guard:2,haul:2},tags:'leather garment'},
  caravanseraiRing:{name:'Blue Pans bird ring',desc:'Taken at Black Fig from a bird of the horse kingdoms. Five teeth stamped in silver.',tags:'silver metal'}
}
const init=()=>({
  ...soundInit(),
  page:'',visited:[0],line:[null,null,null],up:'empty',down:'empty',extra:0,braced:[],runs:0,moved:{},
  pool:[0,0,0],mats:[false,false,false],valve:[0,0,0],life:[false,false,false],lens:0,picked:0
})
function actions(c,add){
  if(c.at===sound)return soundActions(c,add)
  if(!places[c.at])return
  const f=c.f,i=Number(c.at.slice(root.length))
  if(f.page==='ascent')return lift(c,add)
  if(!f.page){
    if(i===10){launch(c,add);prepare(c,add)}
    if((!i||i===10)&&f.sky)add('summer','Ride the islands to the Sorrel Sea',{hours:3,hint:'One way. A summer crossing brings eight herbs once per new haul.'},()=>{
      c.move('steppe')
      if(f.harvest!==f.runs){f.harvest=f.runs;c.give('herb',8);c.log('The spring garden on Turnstone’s back gives you a handful of herbs.')}
      c.log('The house bearers part into two columns to let you pass. For a moment the long grass makes a green sea and the beasts are islands again.')
    })
    if((!i||i===10)&&(f.homeHerd===3||f.arrivals.includes('mare'))&&c.state.flags.road)add('tunnel','Take the animal road to the Blue Pans',{hours:f.arrivals.includes('mare')?2:4,hint:'Follow the fresh water into the horse kingdoms.'},()=>{
      c.move('roadPool');c.log('The cow walks ahead, parting the curtains of mineral silk. Through a little blue hole in the salt you step into another country.')
    })
    menu(c,add,'winch','Work the hoist','winch',wired(f)?steps(f)+'. Pair loads or run water down the line.':'Look at the cable route and the gardens.')
    if(i>=7&&i<=9)menu(c,add,'beds','Tend the gardens','beds','Control evaporation and split the ballast water at this ledge.')
    inn(c,add,i);walk(c,add,i)
    return
  }
  if(f.page==='winch')winch(c,add)
  if(f.page==='route')route(c,add)
  if(f.page==='beds'){
    gardens(c,add,i)
    menu(c,add,'toWinch','Return to the hoist','winch','Plan a run to water the gardens.')
  }
  if(f.page==='up'||f.page==='down')load(c,add)
  menu(c,add,'back','Back to the landing','','Put down the signal flags. Both loads stay booked.')
}
function scene(c){
  if(c.at===sound)return soundScene(c)
  if(!places[c.at])return
  const f=c.f,i=Number(c.at.slice(root.length))
  if(f.page==='ascent')return ascentText(c)
  if(f.page==='beds')return gardenText(f)
  if(f.page==='route')return routeText(c)
  if(f.page)return hoistText(c)
  return (!i&&f.inn?'On the new sign · '+f.inn+'.\n':'')+innText(c,i)+'\n\nLine · '+steps(f)+'.'+(wired(f)?' Hauls '+f.runs+' · gardens '+f.pool.join('/')+'.':' Walk to Tin Beach to commission the road.')
}
function journal(c){
  const f=c.f
  if(f.visited.length<2)return
  if(!wired(f))return 'At Ibis Gate, follow the road through the Inn of the Long Drop. Walk down all three tiers to Tin Beach.'
  return steps(f)+' · '+f.runs+' hauls. '+(!f.moved.cradle?'Raise the school hammock from Tin Beach.':!f.moved.tel?'Aunt Tel is waiting to ride the hoist.':!f.arrears?'The brake crew waits at the rim.':f.arrears==='crew'?'The crew owns the road.':'The crew has its wages.')+(f.colony?' The spoonbills are home.':' Gardens '+f.pool.join('/')+'.')+
    (f.voyage&&!f.homeHerd?' Punt at Tin Beach · '+(f.breach?'bring cow and calf to the same shore.':'move Kettle to D4.'):'')+
    (f.homeHerd&&!f.sky?' First ascent at Tin Beach · make one haul and bring the three islands to A1.':'')
}
export default {
  id:root,title:'Inn of the Long Drop',needs:['road'],guide:{at:'sun',text:'Walk down through a cloud, balance two caravans on a cable and find the lake at the bottom of the desert.'},
  items,places:{...places,[sound]:{name:'The Salt Sound',desc:'The boat rides a finger’s breadth of fresh water floating on a lake of heavy brine.',links:[]}},init,actions,scene,journal,tests
}
