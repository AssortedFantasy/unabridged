// At ruin. waking:taste gives wakingPip, waking:ear gives wakingWax,
// waking:third gives wakingGlove, waking:gone steals the audience.
// waking:crowd gives wakingHat. waking:down opens a diary concert after
// dream:reed. dream:playbill links wakingStall to dreamStage both ways.
// No time passes between impulses. A paused slide survives ordinary travel.
import {pieces,opened} from './waking/pieces.mjs'
import {mind,mindScene,lessons,stageName} from './waking/lesson.mjs'
import {chase,raceScene,rescued} from './waking/chase.mjs'
import {brim,status,observe,bonuses} from './waking/brim.mjs'
import tests from './waking/tests.mjs'
const scenes=[
  'Linnet is taking bets. Can she put a lemon in that enormous open palm? Under her barrow, in the dust, she’s written NOT TO THINK OF A LEMON.',
  'The fingers are picking one another’s pockets. Three centuries of pigeon grit rain down on the lemon cart. Find out whose hand this was.',
  'The lips of the knight are moving very fast. Linnet climbs up to hear. “He’s counting teeth,” she calls down. “I think he’s missing one.”',
  'You can move both the hand and the face. The unconquered part of this knight is the inch of air between them.',
  'Linnet sets the knight two exercises in petty theft. Above her head the great empty sleeve is beginning to fill with wind.',
  'The square is full. Even the bells have come out of their tower for a better look.'
]
export default {
  id:'waking',title:'The Thirteenth Reflex',needs:['dream'],
  guide:{at:'ruin',text:'At the lemon stall, try being an involuntary impulse in the hand of a stone knight.'},
  places:{
    wakingStall:{name:'The lemon stall',links:['ruin'],desc:'Under the thirteenth knight at Saint Orra’s Keep. A cart with little yellow wheels. The faint smell of lightning about to strike.'},
    wakingMind:{name:'Before I know it',links:[],desc:c=>pieces[c.f.play]?.title||'A light behind closed eyes.'},
    wakingRun:{name:'In the lining of the glove',links:[],desc:'A far-off race comes round the corner at you. You are in front.'},
  },
  items:{
    wakingPip:{name:'The hundred and fifteenth pip',desc:'All the yellow of a lemon, ready to spring.',tags:'seed fruit'},
    wakingHat:{name:'Hat of a hundred heads',desc:'All the hats in the world worn at once. A new face for every tilt of the brim.',slot:'head',tags:'garment cloth',traits:{guile:1,speech:2}},
    wakingChain:{name:'The winter fair braid',desc:'A pair of rings travel up and down a fine plait of hair. The winner gets to watch.',slot:'charm',traits:{heart:1,spirit:2,luck:1}},
    wakingGlove:{name:'Madam Rye’s hunting glove',desc:'For taking a runner by the ear without leaving a mark.',slot:'offhand',tags:'leather garment',traits:{guile:1,stealth:2}},
    wakingWax:{name:'An ear in wax',desc:'Things heard under things. You can move one square at a time in the knight.',slot:'head',tags:'wax',traits:{focus:2,speech:1}}
  },
  init:()=>({play:'',solved:{},under:{},verses:{},archive:false,habits:'',saves:{},old:{},diary:{},vows:[]}),
  after:observe,bonuses,
  scene(c){
    const f=c.f
    if(c.at==='wakingMind')return mindScene(f)
    if(c.at==='wakingRun')return raceScene(f)
    if(c.at==='wakingStall'&&f.solved.trick&&!f.archive)return rescued(f)===3?
      status(f):
      'In the knight’s pocket the noise of a market, a country fair, a drowning city. Lead a chase to bring people out. '+rescued(f)+' hundred of three hundred safe.'
    if(c.at==='wakingStall')return f.archive?'Faint cuts in the palm. '+(f.solved.trick&&c.done('waking:ear')&&!c.done('waking:braid')?'Return to a duet and listen for the two rings.':'Three undertones will teach you to move one square at a time.'):scenes[opened(f)]
  },
  actions(c,add){
    if(c.at==='wakingMind')mind(c,add)
    if(c.at==='wakingStall'||c.at==='wakingRun')chase(c,add)
    if(c.at==='wakingStall'){brim(c,add);lessons(c,add)}
  },
  journal(c){
    const f=c.f
    if(c.done('waking:crowd')&&!f.play)return 'Lemon stall · '+status(f)
    if(f.play)return 'Lemon stall, Saint Orra’s Keep · '+pieces[f.play].title+' · '+f.steps+' moves.'
    if(f.solved.sour)return 'Lemon stall, Saint Orra’s Keep · '+(stageName[opened(f)]||(rescued(f)===3?'The audience is safe.':'Get the audience back.'))+' · '+Object.keys(f.under).length+' of 12 undertones.'
  },tests
}
