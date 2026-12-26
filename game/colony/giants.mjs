// The beast has two clocks. His skin heaves in five beats, his dreams
// on a seventeen-cellar escapement below ground. Neither uses world time.
import {buy,need,collect,trace,unlock} from './common.mjs'
const beat=['inbreath','tick bite','still','shiver','outbreath']
const force=[1,0,0,-3,-1]
const stations=[
  'A brown tick in a red waistcoat stamps your climbing papers.',
  'A dozen rope ladders go up into the yellow light.',
  'You cross the bald place left by a winter wound. There is a tavern in the scar.',
  'Three fleas with packs on their backs pass you going the other way.',
  'The wind carries the smell of a whole acre of wet fruit.',
  'An empty booth, a rope, a bell. You have reached the ferry across the cheek.',
  'An old red feather is caught among the hairs. You can see the warm place where it came from.',
  'You climb a bridge made from the whiskers of a cat.',
  'A letter from a lover on a different animal is pinned to the last tree.',
  'The first sound you hear is your own heart, striking sharply against the great slow one.'
]
function height(f,n,anchor=false){
  const wind=anchor?0:force[f.wind]
  return Math.min(9,Math.max(f.pin||0,f.ridge+n+wind))
}
function climb(c,add){
  const f=c.f, pay=buy(c,add), group='Through the pelt'
  if(f.ear){
    add('up','Take the cheek ferry',{group:'Travel'},()=>{c.move('colonyEar');c.log('The boatman steps over the abyss and brings the whole boat with him.')})
    return
  }
  const move=(id,label,step,fatigue,anchor,price={},extra=()=>{})=>{
    const next=height(f,step,anchor), cost=fatigue+Number(!anchor&&f.wind===1)
    pay(id,label,price,{group,hint:'Reach '+next+'/9. '+(cost>0?'Spend '+cost+' grip.':'Gain '+(-cost)+' grip.'),disabled:need(f.grip<cost,'Rest under a hair.')},()=>{
      f.grip=Math.min(5,f.grip-cost); f.ridge=next; f.wind=(f.wind+1)%beat.length
      extra()
      c.log(stations[next])
      if(next===9){
        f.ear=true; c.mark('ear','Climbed to the ear of August'); c.move('colonyEar')
        c.log('The boatman ties the upper end of the ferry rope. You can come straight here from the warm forest now.')
      }
    })
  }
  move('climb','Climb two hairs',2,1,false)
  move('spring','Spring like a flea',4,3,false)
  move('huddle','Rest under a hair',0,-2,true)
  move('pin','Anchor a line',1,0,true,{silk:1},()=>f.pin=f.ridge)
  if(f.beasts.dusk==='friend'&&!f.light)move('moon','Ride the moth',3,0,true,{},()=>f.light=true)
  if(f.buckTea&&!f.tea)move('sip','Follow the drover’s feather',4,0,true,{},()=>f.tea=true)
}
const syllables=['hoof','rain','heart']
const dream=[
  ['“What fell on my back before the road?”','rain hoof','A drop of water turns slowly against the sky. A hoof comes down through it. You were in the drop.'],
  ['“When the year was whole I galloped to a double drum, and after that I heard myself alive.”','hoof hoof heart','The drumbeat of a gallop fills the sail. The wind behind it is warm. The ground tears away beneath you.'],
  ['“The last thing I knew was that I lived. Then water closed over me. Then nothing. Then I lived again.”','heart rain heart','“Oh,” he says. “You have come the whole way to speak to me.” He says it again and again. A single drop of water falls out of the eye. It hangs from the lowest lash, waiting.']
]
function ear(c,add){
  const f=c.f, group='The bone telephone'
  add('down','Ride back to the forest',{group:'Travel'},()=>{c.move('colonyHide'); c.log('There is a seat for a traveller on the buckle of the boatman’s belt.')})
  if(f.echoes.length<dream.length){
    const [,answer,msg]=dream[f.echoes.length]
    for(const k of syllables)add(k,'Tap '+k,{group,hours:0},()=>{
      f.notes.push(k)
      const text=f.notes.join(' ')
      if(text===answer){
        f.echoes.push(text); f.notes=[];c.log(msg); c.xp('lore')
        if(f.echoes.length===3){c.mark('listen','Spoke to the beast under the oak');unlock(c,'comb')}
      }else if(!answer.startsWith(text)){
        f.notes=[]; c.log('The bone shudders and falls quiet. Start the answer again.')
      }else c.log('The bone hums back. '+text+'.')
    })
    return
  }
  add('tear','Cross the eyelid',{group:'Travel'},()=>{c.move('colonyEye');c.log('You wait for him to blink. He does so with great care.')})
  if(!f.buck){
    add('ask','Ask why he is standing still',{group},()=>{
      f.promise=true
      c.log('“I was going down to drink. There was a woman carrying a child across the road. Just where I meant to put my foot. I asked the trees for one more moment.”\n\nYou tell him how much time has gone by on this side of his eyelid. “Has she got across?”\n\nYou tell him about the city.\n\n“Oh,” he says. “There must be another road.”')
    })
    if(f.promise){
      buy(c,add)('span','Rig a bridle from oak to oak',{silk:5,grit:3},{group,hours:3,hint:'Permanent. Wake him and guide his foot clear. Ride from his ear to the Red Cantons. The city forgoes the spring.'},()=>{
        f.buck='span';c.mark('step','Gave the buck a place to put his foot')
        c.log('The whole city hauls on the line. When the buck feels the tug he turns out of his step. His hoof comes down in the small white space on the other side of the coin.\n\nIt is a long time before the noise stops. A woman comes out of the nursery to see if it is safe. The buck catches his breath.\n\n“Her granddaughter,” you tell him.\n\nAt the river he drinks for an hour.')
      })
      add('dream','Teach his shadow to walk',{group,disabled:need(!f.bells,'Wind the seventeen cellars below Sixpence.'),hint:'Permanent. He stays asleep. Draw water here once per watch from the spring his shadow brings back.'},()=>{
        f.buck='dream'; c.mark('shade','Walked beside the shadow of August')
        c.log('The first step takes the shadow into the dark ground. By the last it is a long thin animal drinking at the river in the moonlight. When it returns its tongue is wet. A tiny spring opens in the shadow of the coin.\n\nThrough the bone under your feet you hear the buck swallow. His hoof is still in the air.')
      })
    }
  }else if(f.buck==='span')add('ride','Ride to the Red Cantons',{group:'Travel'},()=>{
    c.move('vine'); c.log('He shakes you out of his ear into a haystack. By the time you reach the ground you are human size.')
  })
  else add('springwater','Bottle shadow water',{group,hours:2,disabled:need(f.drank===f.clock,'Run a watch between visits.'),hint:'Gain two dew and a draught of rose dew.'},()=>{
    f.drank=f.clock; f.bin.dew+=2; c.give('colonyDrop')
    c.log('The water has the exact temperature of moonlight. When you stop the bottle a little of the night is caught inside.')
  })
}

// Dial in the buried city. A stroke jumps, a rest winds the spring.
// Reverse without spending a stroke. Three strikes must hit exactly.
const bells=[5,13,2]
const rung=[
  'The first rank of workers lifts its little hammers. Seventeen summers of roots have grown between the fingers.',
  'The whole of the second rank stands up. Every one is wearing the face of a different king.',
  'A hammer comes down on a bronze tongue. The queen, on the face of the new coin, puts a finger to her lips.'
]
function deep(c,add){
  const f=c.f, group='The root clock'
  add('ladder','Climb to Sixpence',{group:'Travel'},()=>{c.move('colonyNest');f.menu='home';c.log('The ladder still hangs down through the hole in the chair.')})
  if(!f.bells){
    for(const jump of [2,3,5])if(f.last!==jump){
      const next=((f.next+jump*(f.reverse?-1:1)+17)%17)
      add('strike'+jump,'Jump '+jump+' → '+next,{group,disabled:need(f.lift.length>=4,'Reset this passage.'),hint:'Land on '+bells[f.notesDone.length]+' within four jumps. The same spring cannot fire twice in a row.'},()=>{
        f.next=next; f.last=jump; f.lift.push(jump)
        if(next===bells[f.notesDone.length]){
          c.log(rung[f.notesDone.length]); f.notesDone.push(next); f.lift=[];f.last=0;f.reverse=false
          if(f.notesDone.length===bells.length){
            f.bells=true; c.mark('bells','Started the seventeen-year clock')
            c.xp('lore',3); trace(c,'root','An engraver puts the last corner of a date on your thumb.')
            c.log('A small figure in an apron clambers down from the last desk. “We can get your money ready in seventeen years. Will you be wanting it sent back?”')
          }
        }else c.log('You land in cellar '+next+'. The attendant hands you a root for the journey.')
      })
    }
    add('reverse','Reverse the escapement',{group,hours:0,hint:'Switch direction without using a jump.'},()=>{
      f.reverse=!f.reverse; c.log('The spring winds itself the other way.')
    })
    add('reset','Start this passage again',{group,hours:0},()=>{
      f.next=f.notesDone.at(-1)||0;f.last=0;f.reverse=false;f.lift=[]
      c.log('A clerk retrieves you in a little basket on a string.')
    })
    return
  }
  if(!f.proof)add('proof','Ask how to mint a year',{group},()=>{
    f.proof=true
    c.log('“You take a day that has been spent. You grind it down to the moment the year turned. Then you hit it with something very heavy.”\n\nThe engraver has the same eyes as the queen. “We sent the money up a long time ago. It takes ages to fall through all those roots. I expect she’s forgotten whose pocket to put it back in.”')
  })
  if(f.minted&&!f.memory)add('restore','Print the date in full',{group,disabled:need(!f.proof,'Speak to the engraver first.'),hint:'Take the proof to the queen.'},()=>{
    f.memory=true
    c.log('Under the four scraps a year appears, seventeen years from the day the roads came back. There is a name round the rim. IVET LARK. And scratched into the metal with a pin, PLEASE BUY BREAD.')
  })
  if(!f.minted)add('parts','Find the other impressions',{group,hours:0},()=>{
    c.log('A flag on the cut face, the bell at the dairy, the cup from the wreck race, a clock wound under the city. The apprentice scratched the date on everything she touched.')
  })
  if(!f.advance)buy(c,add)('credit','Borrow tomorrow’s wages',{cap:1},{group,hint:'Take 8 coin. Repay one per pearl sold at the mint until settled.'},()=>{
    f.advance=true;f.debt=8;c.give('coin',8); c.log('You sign on a dotted line. Halfway across you find yourself following your own handwriting.')
  })
  buy(c,add)('jewel','Sell a brood pearl',{pearl:1},{group,hint:f.debt?'Five coin now. One goes towards the advance.':'Six coin.'},()=>{
    c.give('coin',f.debt?5:6)
    if(f.debt&&!--f.debt)c.log('The engraver crosses out your name with evident regret. “We had got used to you.”')
    else c.log('The pearl rolls along the edge of a great iron ruler and drops into the melting pot.')
  })
}
const parade=[
  ['A girl with flour up her sleeves. She comes to the oak to look for a penny dropped by her sister. The coin is in the grass, just out of reach.', 'hand','She brushes your thumb. Much later a print of a hand will appear on the wall of the nursery.'],
  ['A baker with a face you have seen on a coin. He is listening at the hollow of the tree. The children’s voices are below him.', 'sound','A single note makes the bark tremble. He falls to his knees and starts to dig.'],
  ['Two sisters at the mouth of a hole. One has a loaf under her arm. The other is still small enough to hide in the crust.', 'bread','They break the loaf together. On opposite sides of a single crumb they can look each other in the eye.']
]
function eye(c,add){
  const f=c.f, group='The island in the tear'
  add('lash','Walk down the lash',{group:'Travel'},()=>{c.move('colonyEar'); c.log('Your hands dry on the warm skin of the ear.')})
  if(f.queenChoice==='swarm'){
    if(!f.watched)add('last','Watch the girl go by',{group,hours:0},()=>{
      f.watched=true
      c.log('She bends, takes the coin and goes on down the lane. It is late now. She never looks up at the house. There is nothing in the world to tell her there should have been two of them.')
    })
    return
  }
  if(!f.queenChoice){
    add('read','Read the inverted figures',{group,hours:0},()=>{
      c.log('You can make out two girls, a baker, a loaf split down the middle. The date stamped on the coin overhead is the key. Find its fragments and take them to the engraver under the city. The queen must choose a future before you can reach into it.')
    })
    return
  }
  if(f.parcels.length<parade.length){
    for(const [k,label] of [['hand','Hold out a hand'],['sound','Call through the water'],['bread','Break a crumb in two']]){
      add('reach'+k,label,{group},()=>{
        const [,key,msg]=parade[f.parcels.length]
        if(k!==key){ c.log('The water goes opaque. When it clears a slightly younger version of the same scene is beginning.');return }
        f.parcels.push(k);c.log(msg)
        if(f.parcels.length===3){
          c.mark('sisters','Put the two Larks at the same table')
          c.give('colonyHalf'); c.xp('heart',3)
          c.log(f.queenChoice==='city'?'“You’re coming home on baking day, I suppose?”\n\nIvet shakes her head. “You’ll have to come here.”\n\nHer sister puts a crust down by the road. There is a brief stoppage while the surveyors decide which way round it the road will go. A crust a week will feed the city. They put the bargain in writing and each signs with the same small bird.':
            'Ivet grows an inch at a time. At the height of her sister’s shoulder she stops. “This was me when I left.”\n\nHer sister holds a hand flat on the top of her head until the hand comes up level with her own eyes.\n\nUnder the old coin the nurses vote on a new queen. They elect the baker by a very large majority.')
        }
      })
    }
  }else if(!f.gifted)add('post','Send a letter back in time',{group,hint:'Open a miniature post office at Mallow End.'},()=>{
    f.gifted=true
    c.log('You address a letter to Maud Buck, Mallow End, seven years ago. The answer is already in your pocket. “I should be delighted to see the little people. Please warn me where not to tread.”')
  })
}
export function giantScene(c){
  const f=c.f
  if(c.at==='colonyHide'&&!f.ear)return 'Climb '+f.ridge+'/9 · grip '+f.grip+'/5 · anchor '+(f.pin||0)+' · '+beat[f.wind]+' now.\n\nInbreath +1, tick bite costs one grip, still air, shiver −3, outbreath −1. Rest or anchor to ignore a beat.'
  if(c.at==='colonyEar'&&f.echoes.length<3)return dream[f.echoes.length][0]+'\n\nYour reply · '+(f.notes.join(' → ')||'silence')
  if(c.at==='colonyDeep'&&!f.bells)return 'Cellar '+f.next+' · target '+bells[f.notesDone.length]+' · '+(f.reverse?'down':'up')+' · '+(4-f.lift.length)+' jumps left. The dial wraps between 16 and 0.'
  if(c.at==='colonyEye'&&f.queenChoice==='swarm')return 'A girl walks upside down on the water. A loaf in a cloth bag. An empty house.'
  if(c.at==='colonyEye'&&f.queenChoice&&parade[f.parcels.length])return parade[f.parcels.length][0]
}
export const giants=(c,add)=>({colonyEar:ear,colonyHide:climb,colonyDeep:deep,colonyEye:eye})[c.at]?.(c,add)
