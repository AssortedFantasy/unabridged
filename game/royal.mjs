// Sky → royalRail. royalPool opens onto fell on landing. elected0..4 follow
// ring.names, elected5 means council. land persists even after repairs. whole
// and royalPlume require all five birds safe with all cargo. No global timer.
import {roll,election,titles} from './royal/ring.mjs'
import {papers,letters,diving,fly} from './royal/dive.mjs'
import {poolScene,poolActions,poolJournal} from './royal/pool.mjs'
import {tests} from './royal/tests.mjs'
import {post} from './royal/charter.mjs'
export default {
 id:'royal',title:'The Swans of Vair',needs:['hall','kite'],
 guide:{at:'sky',text:'Manage a royal election on five flying palaces before the swans that carry them dive into a grave.'},
 places:{
   royalRail:{name:'The Swan Rail',links:['sky'],desc:'A hundred snowy miles of feathers, so close you can see water globes rolling along the shafts. Between the palaces on the five great backs, footbridges rise and fall like lacemakers’ fingers.'},
   royalPool:{name:'The Queens’ Pool',links:[],desc:'Five white mountains breathe in their sleep. Where a webbed foot went into the hill there is a lake. Below you in the reeds, people are already putting up houses.'}
 },
 items:{
   royalScales:{name:'Live scales of Vair',slot:'body',tags:'silver armour metal',traits:{guard:3,blade:1,rain:2},value:23,desc:'Overlapping silver leaves. They close up tight at a touch.'},
   royalRings:{name:'Six-token rings',slot:'charm',tags:'silver metal',traits:{heart:2,luck:2},value:20,desc:'Two small rings on a string, just big enough for a bird’s feet.'},
   royalGlove:{name:'Dara’s fencing gauntlet',slot:'offhand',tags:'leather silver',traits:{blade:2,guard:2,focus:1},value:23,desc:'The silk lining smells of vinegar.'},
   royalSwitch:{name:'Elder practice sword',slot:'hand',tags:'wood stick',traits:{blade:2,wild:1,speed:1},value:10,desc:'The blade is beginning to put out little green buds.'},
   royalSpurs:{name:'White hound spurs',slot:'feet',tags:'silver metal',traits:{speed:3,guard:1},value:13,desc:'Two dogs that run at your heels.'},
   royalMat:{name:'Travelling doormat',slot:'back',tags:'reed cloth',traits:{haul:3,rain:2},value:12,desc:'It rolls itself up when a guest comes to call.'},
   royalSpade:{name:'Prior’s folded spade',tags:'tool iron',slot:'tool',traits:{dig:3,spirit:2},value:16,desc:'The blade springs open in sacred ground.'},
   royalVeil:{name:'Veil of the two queens',tags:'silk garment',slot:'head',traits:{guile:2,stealth:2},value:25,desc:'Worn in turn by the two queens of Vair.'},
   royalCrown:{name:'Divided crown of Vair',tags:'gold precious',slot:'head',traits:{speech:3,heart:1,might:1},value:35,desc:'A hinge above each ear for the horns of a prior.'},
   royalPlume:{name:'Pinion of the first swan',tags:'feather wing sail white',slot:'back',traits:{speed:2,sail:2,spirit:1},value:20,desc:'A white feather long enough to serve as the mast and sail of a very small ship.'},
   royalLoop:{name:'Bridge clerk’s loop',tags:'cord tool',slot:'tool',traits:{focus:2,guile:1},value:8,desc:'A loop of horsehair that pulls a hundredweight of bridge and picks the lock of a letter case.'}
 },
 init:()=>({stage:0,plan:'',ruler:5,aim:-1,chooser:false,sent:[],lesson:false,harness:false,root:false,dive:null,wreck:[],drop:-1,hara:false,
   panel:'',ask:0,found:[],depo:['','','','',''],pin:false,missed:false,solved:false,verdict:'',
   ride:null,marriage:'',tokens:0,lessonBoard:null,drills:0,schooled:false,
   inHouse:false,draft:'000',charter:'',whip:-1,mail:'',scales:false,collected:0,jobs:0}),
 scene(c){
   const f=c.f
   if(c.at==='royalPool')return poolScene(c)
   if(c.at!=='royalRail')return
   if(!f.stage)return 'Queen Hara is dead. By nightfall her swans will follow her into the earth, carrying the kingdom with them. A woman in clogs has climbed out of the signal cage to ask whether you know how to rig an election.'
   if(f.stage===1)return 'Each bell, one palace votes for its guest, replacing any old vote. The other four guests trade places in pairs. No palace votes twice in a row. Three standing votes elect a ruler. Otherwise a council rules. You can undo until you ring for real.\n\n'+roll(f)
   if(f.stage===2)return papers(f)
   if(f.stage===3)return diving(f)
   return 'The bridges lie across the bracken. A queue of people are waiting to make their first acquaintance with a tree.'
 },
 actions(c,add){
   const f=c.f
   if(f.mail)post(c,add)
   if(c.at==='royalPool'){poolActions(c,add);return}
   if(c.at==='fell'&&f.stage>=4){
     add('pool','Follow the swans to the Queens’ Pool',{},()=>{c.move('royalPool');c.log('A white hillside lifts its head to let you pass.')});return
   }
   if(c.at!=='royalRail')return
   if(!f.stage)add('clerk','Take the bridge clerk’s loop',{hint:'Plot seven bells. Nothing advances while you’re away.'},()=>{
     f.stage=1;c.give('royalLoop')
     c.log('“Edra. I take care of the swans. I’ll make you a deal. Give us a government before the birds smell the grave and I’ll teach you to fly.”\n\nShe slips a horsehair loop over your finger. The bells are yours. In the deep curve of a wing you can see a party of black figures carrying something long and narrow out of a door.')
   })
   else if(f.stage===1)election(c,add)
   else if(f.stage===2)letters(c,add)
   else if(f.stage===3)fly(c,add)
   else add('pool','Descend to the Queens’ Pool',{},()=>{c.move('royalPool');c.log('You walk down a spill of white feathers to the lake.')})
 },
 journal(c){
   const f=c.f
   if(!f.stage)return
   if(f.stage===1)return 'Set the bells on the Swan Rail off the Blue Stair. '+f.plan.length+'/7 set. Ask about a claimant to see possible wins.'
   if(f.stage===2)return titles[f.ruler]+' · Send letters and prepare the dive on the Swan Rail.'
   if(f.stage===3)return 'Return to the Swan Rail to '+(f.dive.turn===8?'land.':'fly layer '+(f.dive.turn+1)+'/8.')
   return [poolJournal(c),f.mail?'Read the royal warrant at '+c.place(f.mail).name+'.':''].filter(Boolean).join(' ')||undefined
 },tests
}
