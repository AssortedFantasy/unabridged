// From high. descent:line / mouth / clear (rescues), glove / glass (5/15 seals),
// wings (all clean flights). Optional cragLace in bag adds a second hook.
import {cabin,turn,choose,count,depth} from './descent/wreck.mjs'
import {holds} from './descent/holds.mjs'
import {tests} from './descent/replay.mjs'
const items={
  descentGauntlet:{name:'Falconer’s gauntlet',desc:'The iron birds have iron feet.',slot:'offhand',tags:'armor leather steel',traits:{guard:1,focus:1,wild:1}},
  descentGlass:{name:'Bess’s turning glass',desc:'Look under a door, over a hill or around any sharp bend.',slot:'tool',tags:'glass tool',traits:{sight:3,guile:1}},
  descentMantle:{name:'White wing coat',desc:'Fifteen pairs of white wings sewn to blue wool.',slot:'back',tags:'wool feather garment',traits:{speed:3,haul:2,warmth:2}},
  descentLure:{name:'Tom’s leather rabbit',desc:'Whirl the lure on its cord to imitate a running hare.',slot:'tool',tags:'tool bait leather',traits:{wild:2,stealth:1}}
}
const places={
  descentCrane:{name:'The kite winch',links:['high'],desc:'A royal falcon carrier has gone beak first into the glacier. MERLIN, in gold, ten feet high. In a window a long way down a drop of tea has been falling from a spoon for seven years.'},
  descentHold:{name:'Aboard the Merlin',links:[],desc:'You see every fall before it happens. Only the one that brings everyone out will stick.'}
}
function briefing(c){
  const f=c.f,n=count(f)
  if(!n)return '“Turn the ship by the compass,” says Bess at the winch. “What you point to becomes the floor. Get my boy into the net. I’ll reel you both in.”\n\nThe first cabin is just below the ice. Bess can show you the way on the diagram.'
  if(f.tab==='repeat')return 'Revisit a cabin to recover its seal. Take it without hooks in the listed number of falls or fewer for a white wing. You can earn both together.'
  const next=holds.map((_,i)=>depth(i)).find(d=>d>n)
  return [n+'/15 cabins clear · '+f.proofs.length+' seals · '+f.wings.length+' white wings',next?'Next deck opens at '+next+' cabins.':'',f.rig?'A fall waits in '+holds[f.room].name+'. Entering another cabin replaces it.':'',
    !c.state.bag.cragLace?'Guides at Broom Hut on Mount Tod can teach you a braid that holds a second hook.':'The Tod braid holds a second hook.'].filter(Boolean).join('\n')
}
export default {
  id:'descent',title:'The Last Stoop',guide:{at:'high',text:'Go down to the kite winch and turn a wrecked flying palace on its side to get the passengers out.'},
  items,places,
  init:()=>({rescue:{},proofs:[],wings:[],rig:null,room:-1,tab:'',page:false}),
  scene(c){
    if(c.at==='descentHold')return cabin(c)
    if(c.at==='descentCrane')return briefing(c)
  },
  actions(c,add){
    if(c.at==='descentHold')return turn(c,add)
    if(c.at!=='descentCrane')return
    const f=c.f
    if(f.tab)add('close','Back to the winch',{hours:0},()=>{f.tab='';c.log('Bess gives you the handles.')})
    if(!f.tab||f.tab==='repeat')choose(c,add)
  },
  journal(c){
    const f=c.f,n=count(f)
    if(n||f.rig)return 'Kite winch, Windward Steps · '+n+'/15 cabins · '+f.proofs.length+' seals · '+f.wings.length+' white wings.'+(f.rig?' Suspended in '+holds[f.room].name+'.':'')
  },
  tests
}

