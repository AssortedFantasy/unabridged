// Glass Marches → mazeHouse. maze:mouth opens the ferry and :well gives
// mazeBell. :pens (mazeMitts) / :wild (mazeShoes) is the calves’ first landing.
// f.voyages keeps cargo union, landing list and best beat count for each route.
// Paused board and kit are local snapshots. Time elsewhere never steers Madder.
import {legs} from './maze/legs.mjs'
import {boardActions,boardScene} from './maze/board.mjs'
import {onboard,got,waiting,navigation,course,paused,ferryScene,finish} from './maze/ferry.mjs'
import {tests} from './maze/replays.mjs'

export default {
 id:'maze',title:'A Bed in Madder',tests,
 guide:{at:'glass',text:'Find a missing girl in a red cellar. Follow a giant burrowing worm through the drowned glassworks.'},
 places:{
  mazeHouse:{name:'The red cellar steps',links:['glass'],desc:'Endle has a bedroom at the top of the steps, a kitchen on the half landing and a pew beside the trapdoor. He has been expecting something a very long time.'},
  mazeRun:{name:'Under the glass',links:[],desc:'The galleries are marked in chalk. North is up, west is left. A square of blank stone for each # and a nail in the floor for each dot.'},
  mazeTrain:{name:'Whalebone Common',links:[],desc:'A row of narrow houses under a low red sky. The sky pulses. An inn sign says GOOD BEDS, NO FLAMES. Through the balustrade you can see the polished roots of teeth.'}
 },
 items:{
  mazeBell:{name:'Bell from the well',desc:'Heard through nine yards of rock. A handprint a child made in the mould fits the heel of your palm.',tags:'bronze metal tool',slot:'tool',traits:{sight:2,spirit:1}},
  mazeShoes:{name:'Swim shoes of the deep wards',desc:'Webbed boots that spread wide to steer in a flood.',tags:'leather waterproof',slot:'feet',traits:{speed:1,rain:2,sail:1}},
  mazeMitts:{name:'Folt’s calving gloves',desc:'Soft leather with iron strips down the thumbs to throw off a snapping jaw.',tags:'leather iron',slot:'offhand',traits:{guard:1,wild:2}}
 },
 init:()=>({rig:'plain',voyages:{},menu:'',run:null,home:''}),
 scene(c){
   if(c.at==='mazeHouse')return onboard(c.f)?'At low tide a tongue the width of a drawbridge rolls out over the steps. A woman in a pilot’s cap leans over the rail.':'“Edda went down for her mother,” Endle says. “There’s a worm under the glass. Lives on songbirds. If you see the bird, give it to her. If you see the girl, bring her back.”'
   if(c.at==='mazeTrain')return ferryScene(c)
   if(c.at==='mazeRun')return boardScene(c)
 },
 journal(c){
   const f=c.f
   if(f.run)return 'Crossing in progress. Resume from the red cellar steps in the Glass Marches or inside Madder.'
   if(!onboard(f))return
   if(f.home)return 'The calves live '+(f.home==='D'?'in the deep wards':'in hillside pens')+'. Repeat soundings in Whalebone Common to recover lost passengers and effects.'
   return 'Board Madder at the red cellar steps in the Glass Marches. Next · '+waiting(f).map(k=>legs[k].name).join(', ')+'.'
 },
 actions(c,add){
   const f=c.f
   if(c.at==='mazeRun')return boardActions(c,add,finish)
   if(c.at==='mazeHouse'){
     if(!onboard(f)){
       if(!paused(c,add))course(c,add,legs.cellar)
     }else{
       add('board','Board Madder',{hours:0},()=>{
         f.menu='';c.move('mazeTrain');c.log('“Mind the jump,” says Folt. You step over the lower lip and into the street.')
       })
       if(f.run)paused(c,add)
     }
   }
   if(c.at!=='mazeTrain'||navigation(c,add))return
   add('land','Step out at the cellar',{group:'Travel',hours:0},()=>{
     c.move('mazeHouse');c.log('The mouth opens, and there is sunlight on the cobbles.')
   })
 }
}
