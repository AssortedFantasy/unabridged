// Public: hungerpit:home OR hungerpit:dairy permanently place Lark.
// :town meets Pip, :eye wakes Goodwife, :victor wins, :lamp / :wing /
// :kitchen open civic services. Only r is expedition-local.
// huntSinew, huntMilk and feastLunch are optional imports.
import {podState,guides,guideText} from './hungerpit/brood.mjs'
import {family,cast,homeTalk,lineStatus} from './hungerpit/family.mjs'
import {lanes} from './hungerpit/field.mjs'
import {lip,fall,back,actions,scene,after,abandon} from './hungerpit/fall.mjs'
import {tests} from './hungerpit/routes.mjs'
const places={
  [lip]:{name:'The Shears',links:['red'],desc:'A meadow cut clean in two. Under the rim of turf, a pit so wide that the opposite bank is blue with distance. Bits of land go on falling into it. A woman in a patched white smock holds a gate open on nothing.'},
  [fall]:{name:'The falling pasture',links:[],desc:'A scrap of hillside held together by living roots. The world goes up all round you.'},
  [back]:{name:'The town on Goodwife',links:[],desc:'The ground swells and flattens. Houses take in their washing as they crest each hill. On the highest point in town, a wooden screw press with room for a hundred men on the beam.'}
}
const items={
  hungerpitConch:{name:'The pound’s trumpet',desc:'The old nurserymen would as soon cut off a hand as blow it. At the Rill basket line it makes a gentler sound.',tags:'shell horn instrument',slot:'hand',traits:{spirit:2,heart:1,sail:2},value:42},
  hungerpitAmber:{name:'Bee amber',desc:'A cold hard lump of light. Sell at the Shears or burn under a runner’s kettle.',tags:'amber resin fuel yellow gem',value:3},
  hungerpitPearl:{name:'Snail pearl',desc:'A hard white grain that spoils a perfectly good snail pie. Prized for whistling at the Shears.',tags:'gem pearl shell white',value:5},
  hungerpitHorn:{name:'Plated shell',desc:'Flexible as stiff leather. Grows on grazing snails.',tags:'shell material armor',value:4},
  hungerpitVane:{name:'Weathercock of Goodwife',desc:'The rooster tries to crow at every live star he sees.',tags:'metal tool',slot:'tool',traits:{sight:2,sail:2,luck:1},value:26},
  hungerpitSail:{name:'Varnished wings',slot:'back',desc:'Painted straight on to the wind. Cross the shaft of the Shears in one move.',traits:{speed:2,sail:2},tags:'silk cloth waterproof',value:28},
  hungerpitCake:{name:'Star cake',desc:'Eat for 7 health or pack one at the Shears. Best held by the little bones.',tags:'food ration fish',value:6},
  hungerpitCoat:{name:'Shepherd’s scales',desc:'Rows of thin white shell stitched to a thick felt smock. The sleeves carry the rules of survival.',tags:'cloth armor shell',slot:'body',traits:{wild:1,guard:2,fire:1},value:19},
}
const init=()=>({...family(),...podState(),r:null,record:0,falls:0,returns:0,drift:null,supply:'',whistle:false,
  home:false,pip:false,city:false,dairy:false,runs:0,wins:0,shared:false,drove:false,school:false,wing:false,pantry:false,awake:false})
function rim(c,add){
  const f=c.f
  homeTalk(c,add);guides(c,add)
  for(const [rig,label,hint] of [
    ['raft','Push off on a root raft','Six roots, one shell.'],
    ['herder','Lead a snail herd over',(f.home||f.dairy?'Four snails.':'Four snails, catch Lark free.')+(!f.drove?' Reach town with four, no boiled snails or starvation, to train racers.':' Four pull as fast as a stoat.')+(f.school?' One shell.':'')],
    ['hunter','Fly with a stoat','One stoat to eat snails and fend off kites.']
  ])add(rig,label,{group:'Enter the pit',hint:hint+' You can die here. Cut loose to escape without your cargo.'},()=>{
    cast(c,rig)
    c.move(fall)
    c.log('At first the drop knocks your breath out. After a while it is like riding a slow horse. A small snail grazes the shadow of your boot.\n\nOne job before steering. Read the sleeve for supper rules. The pasture keeps falling while you sleep.'+(!f.home&&!f.dairy?' Lark is in the Shaft at ring 6. Take her through supper to the lift at 9.':''))
  })
  if(!f.asked)add('gilly','Talk to Gilly at the gate',{hours:0},()=>{
    c.log(f.home?'“She’s expecting somebody. Every day she stands here till sundown. Have you seen a boy down there?”':f.dairy?'Gilly smooths the hair at her temples. “It was a nasty job for one little boy to have, looking after a cow all on his own. Is he managing?”':'“My son used to keep Lark on the hill down there. When it went, I took a job cutting pastures for the crews. I’ve put more men over this edge than all the generals in the West.” She licks her thumb to get the clover seeds off it. “Bring her up to me. The boy will follow.”')
  })
  if(!f.supply){
    for(const [id,label,pack] of [['bread','a loaf','bread bag'],['hungerRye','a flood loaf','flood loaf'],['hungerpitCake','a star cake','hay chest'],['feastLunch','an Apron lunch','hay chest'],['huntMilk','Cradle milk','hay chest']]){
      if(c.state.bag[id]||id==='bread')add('pack'+id,'Pack '+label,{cost:{[id]:1},hint:pack==='flood loaf'?'Once next fall, restore all roots, +4 clover and +3 fullness.':pack==='hay chest'?'Once next fall, refill fullness, heal 5 and gain 3 clover.':'Once next fall, +4 fullness and +2 roots.'},()=>{
        f.supply=pack
        c.log('You stow it in a '+pack+' in the lee of the tallest tuft and check the lid twice.')
      })
    }
  }
  const lumps=c.count('hungerpitAmber')
  if(lumps)add('sell','Sell all bee amber',{cost:{hungerpitAmber:lumps},hint:'Three coin each.'},()=>{
    c.give('coin',3*lumps)
    c.log('Kettle smiths hold the cakes up to the sky to see if they contain the sun.')
  })
  if(f.returns){
    add('coat','Stitch a plated smock',{cost:{hungerpitHorn:2,cloth:1},hint:'Body · guard 2, wild 1, fire 1.'},()=>{
      c.give('hungerpitCoat');c.xp('craft',2);c.log('The shoulders have to go on last. Turn the plates down so the rain runs off.')
    })
    if(!f.whistle){
      const gut=c.state.bag.huntSinew
      add('whistle','String a pearl whistle',{cost:gut?{huntSinew:1,hungerpitPearl:1}:{rope:1,hungerpitPearl:2},hint:'Permanent.'+(f.home||f.dairy?'':' Catch Lark for free.')+' Call a fresh stoat once each fall.'},()=>{
        f.whistle=true;c.xp('craft',2)
        c.log('The sound goes up and up till only the stoats can hear it.')
      })
    }
  }
}
export default {
  id:'hungerpit',needs:['hunger','mud'],title:'The Falling Pasture',guide:{at:'red',text:'At the Shears, ride a falling hillside into a bottomless pit in search of Gilly’s lost cow.'},
  places,items,init,tests,
  scene(c){
    const f=c.f
    if(c.at===lip)return (guideText(f)+' '+lineStatus(c)+' '+(f.home?'Lark is home. A draught of milk starts every fall at full belly.':f.dairy?'Lark lives at the town dairy.':'Gilly’s cow is caught in the Shaft at ring 6. Get her to the kiln wind at 9.')+' The town is at 12. No roots means death. The trip is free.'+(f.supply?' Packed · '+f.supply+'.':'')+(f.drift?' Castaway pasture · '+lanes[f.drift.lane]+' at '+f.drift.at+'.':'')).trim()
    if(c.at===fall||c.at===back)return scene(c)
  },
  actions(c,add){
    if(c.at===lip)rim(c,add)
    else if(c.at===fall||c.at===back)actions(c,add)
    if(c.has('hungerpitCake')&&c.hp<c.maxHp)add('eat','Eat star cake (+7 health)',{hours:0,group:'Essentials',cost:{hungerpitCake:1}},()=>{
      c.heal(7);c.log('You spit out the bones one at a time. They glow for a moment in your palm.')
    })
  },
  after, defeat(c,at){if(at===fall||at===back)abandon(c)},
  journal(c){
    const f=c.f
    if(!f.falls)return
    return 'The Shears in Kettle Country · deepest ring '+f.record+'. '+(!f.home&&!f.dairy?'Lark waits in the Shaft at 6. ':'')+(!f.city?'Reach the town at 12.':!f.awake?'Feed Goodwife nine live stars and weigh in at 24.':'Star runs '+f.runs+' · victories '+f.wins+'. Sail beyond 24 after weighing in.')
  }
}
