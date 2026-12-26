// From high. descent:line / mouth / clear (rescues), glove / glass (5/15 seals),
// wings (all clean flights). Optional cragLace in bag adds a second hook.
// harrow / ambulance / flags for flights. recall (all three young birds) can
// bring Harrow home alive and screen a barrage once per field on later flights.
// deepBathysphere, deepHorn, cragPlumb
// in the bag fit the bell, bellows, keel respectively. state can be bought
// out even after its mark, so check f.deal for the current report.
// clapper / net / whole for the seine. snow freezes the committed plan at
// Old Gant; town counts all families, roofs saves all, rebuilt repairs losses.
import {cabin,turn,choose,count,depth,fledglings} from './descent/wreck.mjs'
import {holds} from './descent/holds.mjs'
import {tests} from './descent/replay.mjs'
import {fleetItems,airActions,airScene,hangar} from './descent/sortie.mjs'
import {court,courtScene} from './descent/hearing.mjs'
import {netItems,netMenu,seineActions,seineScene} from './descent/seine.mjs'
import {modelScene,valleyActions} from './descent/snow.mjs'
const items={
  ...netItems,
  ...fleetItems,
  descentGauntlet:{name:'Falconer’s gauntlet',desc:'The iron birds have iron feet.',slot:'offhand',tags:'armor leather steel',traits:{guard:1,focus:1,wild:1}},
  descentGlass:{name:'Bess’s turning glass',desc:'Look under a door, over a hill or around any sharp bend.',slot:'tool',tags:'glass tool',traits:{sight:3,guile:1}},
  descentMantle:{name:'White wing coat',desc:'Fifteen pairs of white wings sewn to blue wool.',slot:'back',tags:'wool feather garment',traits:{speed:3,haul:2,warmth:2}},
  descentLure:{name:'Tom’s leather rabbit',desc:'Whirl the lure on its cord to imitate a running hare.',slot:'tool',tags:'tool bait leather',traits:{wild:2,stealth:1}}
}
const places={
  descentGant:{name:'Old Gant',links:[],desc:'Eight roofs in a deep fold of the mountain. A great white brow of snow about to blink.'},
  descentPool:{name:'The square river',links:[],desc:'Clouds under the water. A boat at each corner of the net.'},
  descentSky:{name:'The little Merlin',links:[],desc:'Five controls under a single hand. The gun flashes are visible a long way off.'},
  descentCrane:{name:'The kite winch',links:['high'],desc:'A royal falcon carrier has gone beak first into the glacier. MERLIN, in gold, ten feet high. In a window a long way down a drop of tea has been falling from a spoon for seven years.'},
  descentHold:{name:'Aboard the Merlin',links:[],desc:'You see every fall before it happens. Only the one that brings everyone out will stick.'}
}
function briefing(c){
  const f=c.f,n=count(f)
  if(f.tab==='seine')return 'Choose a tide. Each fleet needs two boats, one at either corner of the net. Bring in the young before the water falls away. Finishing a tide opens the next course.'
  if(!n)return '“Turn the ship by the compass,” says Bess at the winch. “What you point to becomes the floor. Get my boy into the net. I’ll reel you both in.”\n\nThe first cabin is just below the ice. Bess can show you the way on the diagram.'
  if(f.tab==='repeat')return 'Revisit a cabin to recover its seal. Take it without hooks in the listed number of falls or fewer for a white wing. You can earn both together.'
  const next=holds.map((_,i)=>depth(i)).find(d=>d>n)
  return [n+'/15 cabins clear · '+f.proofs.length+' seals · '+f.wings.length+' white wings',next?'Next deck opens at '+next+' cabins.':'',f.rig?'A fall waits in '+holds[f.room].name+'. Entering another cabin replaces it.':'',
    f.rescue[3]&&!f.recalled?'Tom’s young birds · '+f.birds.length+'/3. '+(f.birds.length===3?(f.rescue[14]?'Fly the young birds together at the winch.':'Rescue Tam to fly the birds together.'):'Keep F alive through rescue. Replays count.\nStill inside · '+fledglings.filter(i=>!f.birds.includes(i)).map(i=>holds[i].name).join(' · ')):'',
    !c.state.bag.cragLace?'Guides at Broom Hut on Mount Tod can teach you a braid that holds a second hook.':'The Tod braid holds a second hook.'].filter(Boolean).join('\n')
}
export default {
  id:'descent',title:'The Last Stoop',guide:{at:'high',text:'Go down to the kite winch and turn a wrecked flying palace on its side to get the passengers out.'},
  items,places,needs:['deep'],
  init:()=>({rescue:{},proofs:[],wings:[],birds:[],recalled:false,rig:null,room:-1,tab:'',page:false,air:null,crashes:0,best:{},harrow:false,signatures:[],deal:'',taming:'',witness:-1,seine:null,sails:{},clean:[],snow:null}),
  scene(c){
    if(c.at==='descentGant')return modelScene(c)
    if(c.at==='descentPool')return seineScene(c)
    if(c.at==='descentSky')return airScene(c)
    if(c.at==='descentHold')return cabin(c)
    if(c.at==='descentCrane')return courtScene(c.f)||briefing(c)
  },
  actions(c,add){
    if(c.at==='descentGant')return valleyActions(c,add)
    if(c.at==='descentPool')return seineActions(c,add)
    if(c.at==='descentSky')return airActions(c,add)
    if(c.at==='descentHold')return turn(c,add)
    if(c.at!=='descentCrane')return
    const f=c.f
    if(f.tab)add('close','Back to the winch',{hours:0},()=>{f.tab='';c.log('Bess gives you the handles.')})
    if(!f.tab||f.tab==='repeat')choose(c,add)
    hangar(c,add)
    netMenu(c,add)
    court(c,add)
    valleyActions(c,add)
  },
  journal(c){
    const f=c.f,n=count(f)
    if(n||f.rig)return 'Kite winch, Windward Steps · '+n+'/15 cabins · '+f.proofs.length+' seals · '+f.wings.length+' white wings.'+(f.rig?' Suspended in '+holds[f.room].name+'.':'')+(f.air?' Flight in progress.':f.rescue[14]&&!f.harrow?' Hunt Harrow.':'')+(n>=3&&!f.deal?' Statements at the stove · '+f.signatures.length+'/6.':'')
  },
  tests
}

