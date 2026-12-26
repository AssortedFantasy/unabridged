// Glass Marches → mazeHouse. maze:mouth opens the ferry and :well gives
// mazeBell. :pens (mazeMitts) / :wild (mazeShoes) is the calves’ first landing.
// f.voyages keeps cargo union, landing list and best beat count for each route.
// maze:depths links under ↔ mazeTrain. maze:upper gives mazePin.
// Paused board and kit are local snapshots. Time elsewhere never steers Madder.
import {legs} from './maze/legs.mjs'
import {boardActions,boardScene} from './maze/board.mjs'
import {onboard,waiting,navigation,course,paused,ferryScene,finish} from './maze/ferry.mjs'
import {tests} from './maze/replays.mjs'
import {tableScene,tableActions,startTable} from './maze/table.mjs'
import {mail,deliver} from './maze/mail.mjs'
import {tagStart,tagScene,tagActions} from './maze/tag.mjs'

export default {
 id:'maze',title:'A Bed in Madder',tests,needs:['crypt'],
 guide:{at:'glass',text:'Find a missing girl in a red cellar. Follow a giant burrowing worm through the drowned glassworks.'},
 places:{
  mazeHouse:{name:'The red cellar steps',links:['glass'],desc:'Endle has a bedroom at the top of the steps, a kitchen on the half landing and a pew beside the trapdoor. He has been expecting something a very long time.'},
  mazeRun:{name:'Under the glass',links:[],desc:'The galleries are marked in chalk. North is up, west is left. A square of blank stone for each # and a nail in the floor for each dot.'},
  mazeTable:{name:'The long table',links:[],desc:'One trestle right down the middle of the street. The crockery has a lip of soft green rubber to stop it skating when Madder turns.'},
  mazeHill:{name:'The bell grounds',links:[],desc:'Rows of goalposts sticking up out of the earth. A little company of boys are trying to carry the bell on the end of a rope.'},
  mazeTrain:{name:'Whalebone Common',links:[],desc:'A row of narrow houses under a low red sky. The sky pulses. An inn sign says GOOD BEDS, NO FLAMES. Through the balustrade you can see the polished roots of teeth.'}
 },
 items:{
  mazePin:{name:'High quays badge',tags:'tin metal',slot:'charm',traits:{haul:2,speech:2},desc:'A punched badge for the directors of the salt works. Once a warrant to requisition a wagon.'},
  mazeBit:{name:'Buckle from the calf’s bit',tags:'metal brass',slot:'charm',traits:{speed:2,wild:1},desc:'A little chewed on one side. The calves come back of their own accord now.'},
  mazeTooth:{name:'Bridge tooth',tags:'bone ivory',slot:'back',traits:{might:2,guard:1},desc:'A section of ivory from the bridge under the Bronze City.'},
  mazeFruit:{name:'Tongue raspberry',tags:'fruit food berry red',value:4,desc:'White at the tip, otherwise the colour of arterial blood.'},
  mazeSun:{name:'School sunrise',tags:'mirror glass',slot:'charm',traits:{sight:3,warmth:1},desc:'A reflection on the end of a wire. The children learned to tell time by the length of its shadow.'},
  mazeSilk:{name:'Birth caul mantle',tags:'red cloth silk',slot:'back',traits:{fire:2,rain:1},desc:'Spun by the blind young on the way out of the egg.'},
  mazeWhistle:{name:'Tul’s hare whistle',tags:'bone tool',slot:'tool',traits:{wild:1},desc:'Call a finder on the mail runs to trace a path to every load. Works from your pack.'},
  mazeStamp:{name:'Lost property stamp',tags:'paper',value:3,desc:'Redeem at the inn in Whalebone Common for tea money.'},
  mazeCoat:{name:'Postmaster’s coat',tags:'cloth garment',slot:'body',traits:{speed:2,haul:2,guard:1},desc:'Big inside pockets for letters to the buried wards.'},
  mazeBell:{name:'Bell from the well',desc:'Heard through nine yards of rock. A handprint a child made in the mould fits the heel of your palm.',tags:'bronze metal tool',slot:'tool',traits:{sight:2,spirit:1}},
  mazeShoes:{name:'Swim shoes of the deep wards',desc:'Webbed boots that spread wide to steer in a flood.',tags:'leather waterproof',slot:'feet',traits:{speed:1,rain:2,sail:1}},
  mazeMitts:{name:'Folt’s calving gloves',desc:'Soft leather with iron strips down the thumbs to throw off a snapping jaw.',tags:'leather iron',slot:'offhand',traits:{guard:1,wild:2}}
 },
 init:()=>({rig:'plain',voyages:{},menu:'',run:null,home:'',...startTable(),...tagStart(),drift:null,posts:0,served:0,guild:[]}),
 scene(c){
   if(c.at==='mazeHouse')return onboard(c.f)?'At low tide a tongue the width of a drawbridge rolls out over the steps. A woman in a pilot’s cap leans over the rail.':'“Edda went down for her mother,” Endle says. “There’s a worm under the glass. Lives on songbirds. If you see the bird, give it to her. If you see the girl, bring her back.”'
   if(c.at==='mazeTrain')return ferryScene(c)
   if(c.at==='mazeTable')return tableScene(c)
   if(c.at==='mazeHill')return tagScene(c)
   if(c.at==='mazeRun')return c.f.run?boardScene(c):'The tide has withdrawn from the galleries. A ladder leads up to Endle’s kitchen.'
 },
 journal(c){
   const f=c.f
   if(f.run)return 'Crossing in progress. Resume from the red cellar steps in the Glass Marches or inside Madder.'
   if(!onboard(f))return
   if(f.home)return 'The calves live '+(f.home==='D'?'in the deep wards':'in hillside pens')+'. '+(f.sealed?'Mail delivered '+f.served+'. Guild orders '+(f.guild.join(', ')||'none')+' of abc, bca and cab.':'Draw up a ferry charter at the long table in Whalebone Common.')
   return 'Board Madder at the red cellar steps in the Glass Marches. Next · '+waiting(f).map(k=>legs[k].name).join(', ')+'.'
 },
 actions(c,add){
   const f=c.f
   if(c.at==='mazeRun'){
     if(f.run)return boardActions(c,add,f.run.id==='drift'?deliver:finish)
     return add('ladder','Climb to the red cellar',{hours:0},()=>{c.move('mazeHouse');c.log('The trapdoor swings open.')})
   }
   if(c.at==='mazeTable')return tableActions(c,add)
   if(c.at==='mazeHill')return tagActions(c,add)
   if(c.at==='under'&&c.done('maze:depths'))add('deepRide','Take Madder to the glassworks',{group:'Travel'},()=>{
     f.menu='';c.move('mazeTrain');c.log('On the black beach a tongue lies waiting for passengers. There are even seats.')
   })
   if(c.at==='glass'&&f.meal==='door')add('tea','Ride with Edda to Whalebone Common',{},()=>{
     f.menu='';c.move('mazeTrain');c.log('You rattle down the hill together in a tin cup on a chain, and land in a drift of warm air.')
   })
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
   if(f.meal==='door')add('hillside','Ride with Edda to the Glass Marches',{group:'Travel'},()=>{
     c.move('glass');c.log('Edda hangs a second cup on the chain. The weight of the milk coming down lifts you both into the daylight. “One thing about having two houses,” she says. “I always get breakfast twice.”')
   })
   if(c.done('maze:depths'))add('deepPort','Sail to the Lantern Sea',{group:'Travel'},()=>{
     c.move('under');c.log('Three lanterns go by and then a high white wave. The sand here is wet to the touch.')
   })
   if(c.done('crypt:jaw')&&c.items.cryptPeg)add('jaw','Ride to the Bridge of Teeth',{group:'Travel',hint:'Enter the refuge at 2B2 in the Long Funeral.'},()=>{
     c.move('crypt2B2');c.log('The railings of a bridge go by at eye level. Edda helps you up the last three rungs.')
   })
   mail(c,add)
   if(f.home)add('hill','Play bell tag with the calves',{hours:0,hint:'Win the bell and race home. A turn each, a course full of traps.'},()=>{
     c.move('mazeHill');c.log('Ten small children lift a bell by the cord. A long tail curves round it.')
   })
   add('table','Take a place at the long table',{hours:0,hint:'Dinner with Edda, passenger business and the ferry charter.'},()=>{
     f.table='';c.move('mazeTable');c.log('Edda pulls out the chair next to hers.')
   })
   if(f.meal==='room'&&c.hp<c.maxHp)add('bed','Rest in Endle’s spare bed',{hint:'Recover all health.'},()=>{
     c.heal(c.maxHp);c.log('Hot tea and a quilt. A pair of boots by the door you can get into without bending.')
   })
   if(c.has('mazeStamp'))add('stamp','Redeem a stamp for 3 coins',{hours:0,cost:{mazeStamp:1}},()=>{
     c.give('coin',3);c.log('The innkeeper irons the stamp onto the back of an old envelope.')
   })
   add('land','Step out at the cellar',{group:'Travel',hours:0},()=>{
     c.move('mazeHouse');c.log('The mouth opens, and there is sunlight on the cobbles.')
   })
 }
}
