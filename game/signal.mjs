// signal:duplex (transmit), :life (first rescue), :flash (Ivo), :street
// (all eight), :complete (all outtakes). kiteGlass works in both directions.
// :stay stops the shot. :reply plus :lamp, :photograph or :airship opens
// signalTown. orbit:mouths grants split heads & early photographic entry.
import {plateState,negative,negativeScene} from './signal/image.mjs'
import {controls,scene} from './signal/receiver.mjs'
import {tests} from './signal/replays.mjs'
import {fieldPlaces,fieldItems,fieldState,field,fieldScene,talents,lead} from './signal/field.mjs'

export default {
  id:'signal',title:'Vanishing Street',needs:['orbit'],
  guide:{at:'frost',text:'Walk out to Sleet Four and answer a distress call from a street with no planet under it.'},
  places:{
    ...fieldPlaces,
    signalNegative:{name:'Inside the photograph',links:[],desc:'Fine grains of silver on the palms of your hands. When you rub them together something changes in the distance.'},
    signalTown:{name:'Vanishing Street',links:[],desc:'A row of houses on the ice, all the doors open. A net behind each door to catch the post.'},
    signalHut:{name:'Sleet Four',links:['frost'],desc:'A whale lookout on the end of a pier. Every time the tower light sweeps over the ice, a shoal of flowers comes up through the floorboards. Tove weeds with one hand and keeps the other on a big brass dial.'}
  },
  items:{
    ...fieldItems,
    signalShoes:{name:'Signed walking shoes',slot:'feet',tags:'leather',traits:{speed:3,heart:1,spirit:2},desc:'Signed underneath by eight people who are learning how to walk again.'},
    signalPear:{name:'Moon pear seed',slot:'charm',tags:'seed',desc:'A child drew the whole sky on the inside of the shell.',traits:{heart:2,spirit:2}},
    signalWicker:{name:'Pearwood basket',slot:'back',tags:'wood',desc:'Puts out long roots over water. Rises in the wind.',traits:{haul:3,sail:2}},
    signalEye:{name:'Flash camera',slot:'tool',tags:'glass tool',traits:{sight:3,focus:1},value:22,desc:'A lens that opens like a flower. Tove has taken the flash powder out.'}
  },
  init:()=>({...fieldState(),negative:plateState(),sign:'',line:'',heard:[],saved:[],best:{},outtakes:[],boost:false,amp:false,plates:[],tape:''}),
  bonuses:talents,
  scene(c){
    if(c.at==='signalNegative'||c.at==='signalTown')return negativeScene(c)
    if(c.f.roster||c.at!=='signalHut')return c.f.saved.length>=2?fieldScene(c):undefined
    if(c.at==='signalHut'&&c.f.sign)return scene(c.f)
  },
  actions(c,add){
    if(c.f.sign)negative(c,add)
    if(c.f.saved.length>=2&&(c.at!=='signalHut'||!c.f.line))field(c,add)
    if(c.f.roster)return
    if(c.at!=='signalHut')return
    const f=c.f
    if(!f.sign){
      add('start','Take the spare headphones',{hours:0,input:{label:'Your call sign',initial:'Minnow',limit:22}},answer=>{
        f.sign=answer||'Minnow'
        c.log('“This is '+f.sign+', reading you.” You hear a handbell and a voice saying, “Last orders, ladies, the sun’s going out.” A few minutes later it says the same thing.\n\n“It’s a town,” says Tove. “Going round and round in a belt of dust. They’re still sending their addresses. Here. Fit a plate under the two high points and I’ll turn it up.”')
      })
      return
    }
    controls(c,add)
    if(!f.line&&!f.amp&&c.items.kiteGlass)add('amp','Wire in a Lightning root',{group:'Bench',cost:{kiteGlass:1},hint:'From the kite docks. Add a single pin to the tuner and an optional extra echo.'},()=>{
      f.amp=true;c.log('The glass grows a network of branching silver veins. A tiny third shoe opens on the tuner.')
    })
  },
  journal(c){
    const f=c.f
    if(f.sign)return 'Sleet Four off the Pale Reach · '+f.heard.length+'/8 tuned · '+f.saved.length+'/8 through · '+f.outtakes.length+'/8 outtakes. '+(f.heard.length<2?'Tune two lines to transmit. ':f.saved.length<4?'Rescue four to find the eighth carrier. ':!f.negative.final&&f.saved.includes('station')?'Look into the photograph. ':'')+lead(c)
  },
  tests
}
