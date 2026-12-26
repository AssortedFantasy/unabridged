// Permanent landmarks: hostages:roses, :moult (districts assigned).
// :wardsAtCups opens gaol/foster, :kinMail brings a reply from their aunt.
// :school enables free casts at Broken Cups.
// :kernel records a winter palace anchored by gaolCup. The road to court is optional.
import {flightScene,flightActions,launch} from './hostages/flight.mjs'
import {rites} from './hostages/rites.mjs'
import {friends,errands} from './hostages/friends.mjs'
import {liftActions,liftScene} from './hostages/lift.mjs'
import {afterScene,afterActions,afterLead,afterItems} from './hostages/after.mjs'
import {winterActions,winterLead,winterScene,winterRoad} from './hostages/winter.mjs'
import {postalActions,postalScene} from './hostages/post.mjs'
import {tests} from './hostages/tests.mjs'
const start='hostagesPins'
function lead(f){
  if(f.run)return 'Resume the flight on the ledge at the Two Pins.'
  if(f.sky)return [afterLead(f),winterLead(f)].filter(Boolean).join(' ')
  return (!f.fair?'Fly the Rose Lane at the Two Pins.':!f.lace||!f.horse?'Fly '+[!f.lace?'the drowned staircase':'',!f.horse?'the wedding ride':''].filter(Boolean).join(' and ')+' at the Two Pins.':'Plan the lift at the Two Pins. Finish errands before pulling the pins.')+
    (f.askE&&!f.debriefE?(f.visitE?' Give Eren her sample.':' Take Eren’s buckets to the Windward Steps.'):'')+
    (f.askB&&!f.debriefB?(f.visitB?' Give Bay the reply.':' Ask for Bay at the Last Court.'):'')
}
const status=f=>'Trust · Eren '+f.E+' / Bay '+f.B+' · Friendship '+f.ties+' · Backing · Kestel '+f.K+' / Latch '+f.L
export default {
  id:'hostages',needs:['gaol'],title:'The Two Pins',
  guide:{at:'frost',text:'At the Two Pins teach two royal hostages to fly with a single wing apiece.'},
  places:{
    hostagesPins:{name:'The Two Pins',links:['frost'],desc:c=>c.f.sky?'On one side of the ledge, the blue valley. On the other a single white quill goes up and up into the clouds.':'Two thin castles pin a white mountain to the ice of the Pale Reach. The Kestel banner bears a warhorse rampant, the Latch banner a woman spinning. On a ledge between the two hangs a pair of enormous wings.'},
    hostagesAloft:{name:'The country aloft',links:[],desc:'Looking straight down through a crack in the road you see a ship far below you, turning its sails. The paving stones stir and settle with the wingbeat.'},
    hostagesVale:{name:'The green vale',links:[],desc:'A bird-shaped valley where a mountain used to be. Grass grows so fast that the paths close nightly. The river is still making up its mind.'}
  },
  items:{
    hostagesPost:{name:'Post horn of the two kingdoms',desc:'Five high notes for the king, five low notes for the people on foot.',tags:'horn tool',slot:'tool',traits:{speech:2,speed:2}},
    hostagesQuill:{name:'Great quill',slot:'mount',traits:{speed:2,warmth:2},tags:'feather',desc:'A light stroke of the fringe sends it skimming across country.'},...afterItems
  },
  init:()=>({E:0,B:0,ties:1,K:0,L:0,plan:[],run:null}),
  scene(c){
    const f=c.f
    if(f.final&&c.at===start&&f.post?.open)return postalScene(c)
    if(f.final&&c.at===start&&f.winter)return winterScene(c)
    if(f.sky&&[start,'hostagesAloft','hostagesVale'].includes(c.at))return status(f)+'\n\n'+afterScene(c)
    if(c.at!==start)return
    if(!f.join)return 'Eren of Kestel and Bay of Latch were given to each other’s enemies at the age of eight. Now twenty, they come here once a year for the flight that proves to both countries that their heirs are alive. Their instructor has gone over the edge.'
    return status(f)+'\n\n'+(f.run?flightScene(c,rites(c)[f.run.k]):f.draft?liftScene(c):lead(f)+(f.vowE&&!f.lace?' You promised Eren the voice.':'')+(f.vowB&&!f.horse?' You promised Bay the ring.':''))
  },
  actions(c,add){
    const f=c.f
    if(f.sky){
      if(f.final&&c.at===start){
        if(f.post?.open)return postalActions(c,add)
        if(!f.run)postalActions(c,add)
        winterActions(c,add)
        if(f.run)return
      }
      if(f.final)winterRoad(c,add)
      if([start,'hostagesAloft','hostagesVale'].includes(c.at))afterActions(c,add)
      return
    }
    if(c.at!==start){if(f.join)errands(c,add);return}
    if(!f.join)return void add('join','Take the instructor’s reins',{hours:0},()=>{
      f.join=true;c.log('A small, cross woman comes up a ladder. “I retire,” she announces, and hands you the reins.\n\nEren straps the left wing across her back. Bay takes the right. They are joined at the wrists by a cord of spun gold. “Tell one of us to go up or down,” says Bay. “The other one comes along when the cord gets tight. Eren, show them the scars.”')
    })
    if(f.run)return flightActions(c,add,rites(c)[f.run.k])
    if(f.draft)return liftActions(c,add)
    for(const [k,d] of Object.entries(rites(c))){
      if(f[k]||(!f.fair&&k!=='fair'))continue
      add(k,'Fly · '+d.title,{group:'The flying ledge',hint:d.job+' Free retries until you accept.'},()=>{
        launch(c,k);c.log('They run into thin air. You have a rein in each hand and a very fine view of the ground.')
      })
    }
    if(f.horse&&f.lace)add('model','Plan the lift',{hours:0,group:'The flying ledge',hint:'Try a division of the kingdoms. You can come back before committing.'},()=>{
      f.draft=true
      c.log('Both watchtowers bend. A blink takes half a mile of snow. You are looking into the eye of a swan, and she is looking back.\n\nThe old instructor breaks open the mountain model in the schoolroom. Seven towns strung on a golden cord. “We have one wing on each side, one hook on each wing. Everything on the cord will go with her unless you put it down. These two” — she points to the pilots — “are the only ones who can pull the pins.”')
    })
    friends(c,add)
  },
  journal(c){if(c.f.join)return lead(c.f)},
  tests
}




