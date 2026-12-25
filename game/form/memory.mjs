// Memories are fixed at the first answer to Det. A vocation can change at
// any time. Scene verbs refer to a real place and a particular shared past.
// Never put a player's call in an id. It may include anything printable.
import {tact,hand,lore} from '../brew/matter.mjs'
export const memories={
  '':{at:'inn',thing:'under the bench',word:'heel',
    touch:'Det has never heard the sound your name makes when it comes unexpectedly out of another person. “'+ 'Try it on me. Go on.” You do. It is difficult to look up afterwards.',
    scent:'A strong smell of wood smoke. A live flea crawls out of the seam in the sheet. The black dog at the Fox and Firkin has the same kind.',
    scene:'The dog has left the bench. In his place, between the feet of a woman drinking a pot of something hot, a little black ear turns at the sound of your breathing.',
    opening:'Det has to kneel to get a good look. Then the person you used to be slips down onto all fours and will not come back up. The woman neatly lifts one foot to let Det put a head into the dark.'},
  siege:{at:'pass',thing:'the cut in the hill',word:'stand',
    touch:'Det shuts a hand round the wrist you put on the bed, the way the old hands showed you to wake a man in a trench. You have half a breath to save yourself from a knife. Always put something between the knife and the sleeper.',
    scent:'Dough has got into the bedclothes. A muffled tattoo comes from it. On the High Drovers’ Road there is a stretch of bank in which the two armies, for want of space, had to take their wounded down the same stair.',
    scene:'The first two steps of a stair have come out of the bank. Under a nest of nettles is a patch of stretched skin. Something goes on beating from underneath. Det has pulled a coat over both ears.',
    opening:'“It was me,” says Det as you peel back the nettles. “I was the one in the other line you could hear calling out to go home.” Between the steps a long narrow back is moving. All the hairs on it rise up at once.'},
  cell:{at:'green',thing:'in the coat',word:'hide',
    touch:'A heel of a hand to a cheek, the weight of a sleeve over your head. You can hear the heart of the man who put his coat round you. You look down. Det is making the right noise with a knuckle against the woodwork.',
    scent:'“Where did they put the post when they took it down?” asks Det. You can both smell the dark, horribly familiar lining of a coat. Kit and her army use the old whipping post as a horse on Brackenford Green.',
    scene:'The splintered beam rides on two pairs of little wheels. Someone has thrown a coat over it. At the end of one sleeve the grass is going flat in patches. Somebody is trying to walk there who has no weight.',
    opening:'Det puts a nose to the sleeve. “The man put it over us so he wouldn’t have to see,” says your voice through the cloth. “I’ve known that all the time. I loved him anyway.”'},
  chart:{at:'spire',thing:'the comma',word:'here',
    touch:'Every second page in the atlas had a blank back. You traced your town on each one, as large as it would go. Det turns over a palm and you recognise the street with the sharp bend in it where you never dared to ride a horse.',
    scent:'An acrid smell of drying ink. The great copperplate of the map you knew as a child has been sold to a printer at Twelve Towers. Whoever bought it is filing away your part of the world.',
    scene:'A workman in a yellow cap sits with a scraper between his knees. When you put one eye to the plate there is a pale spot on it about the size of a comma. The little houses have gone.',
    opening:'It is difficult to believe the cartographer could have done so much harm with so fine a point. At the end of the scratch a window still shows a little light. A face comes up to it and blows until the pane goes white.'},
  mill:{at:'quay',thing:'the return stroke',word:'mind',
    touch:'One foot a little higher than the other on the boards, a twist through the hip, an ache across the low back. Det has got the stance of the one-handed miller exactly right. “What if that was me next to him? What if you were there only when you left?”',
    scent:'A rancid sweet smell from the old grease in the screw. Det picks two brass fillings from a hole behind one ear. At Orr Ferry a millwright takes on jobs no other millwright will do, including working with the very small bones of the hand.',
    scene:'The miller has come down to the steps to get the stones out of his boot. He sees you late. Long after he has stepped off the landing, the empty boards keep tipping up and down under someone’s weight.',
    opening:'“I was the clever one,” he tells Det. “I got somebody else to do all the work I was ashamed of having to ask for.” From a little hole in the frame the end of a thumb comes out and tests the air.'},
  field:{at:'woods',thing:'black ears',word:'up',
    touch:'Det puts two fingers in the basin by the bed. The water has an oily surface. It clings in long strings. You both know the smell of wet grain rotting on its feet. It was possible to go on eating it for a while after it began to smell.',
    scent:'The sight of a full loaf makes Det sick with hunger. A little puff of black dust comes off the crust. Someone tipped your last cartload in a hollow in Hartwood where the deer might get some good of it.',
    scene:'A patch in the shade where the grass comes up all wrong. You part the short stiff awns. A dozen little teeth stuck in the mud. All with your own small nick in the edge.',
    opening:'The cart tracks stop at the lip. “It was the smell I missed,” says Det. “You could still tell a good day by the smell of the ground even when there was no use having a good day.”'},
  court:{at:'inn',thing:'the long note',word:'stay',
    touch:'The patient has been wasting breath on the upper part, where the bride should come in. You know the little quaver of a lark which she couldn’t manage on account of being so shy. Det knows it too. When you stop singing there is a third voice going on in the bed.',
    scent:'There is a faint smell of ballroom dust and overripe pears. The woman whose vows you sang has a room at the Fox and Firkin now. Tonight, as every night since her husband died, she will hear him arriving with the horses.',
    scene:'She opens the door as soon as she hears your feet. Behind her the room is very full of flowers which have come out of the pattern of the curtains. They turn as one towards the noise from the stairs.',
    opening:'The widow tells you the words you sang were the wrong ones. “If you’d sung the same thing for both of us I’d have gone with him.” Out on the stairs, a very little cough. The sound the man made just before the last note.'}
}
export const remembered=f=>memories[f.scent.past]||memories['']
export const phrases=['leave an eye open','inside out','bring me the feet','there is a hole here','make a bed']
const jobs={
  ward:['Hold the step with a knee','Put the shield on the low side and take the rush on the knee. Det ducks underneath it and shuts the gap with a shoulder. The smell of lamp grease on the rim is working on you like an old command.',{brace:1}],
  wolf:['Lie against the ground','You hear the little animal under the earth changing gait. The leading leg is short. You draw its shadow with a toe while Det watches the tip. You will know when to rush.',{head:3}],
  edge:['Throw the knife hilt first','You had a partner once who preferred a flying knife to a knock on the door. The hilt strikes something hollow. The flicker of a back teeth first towards you. Det gets in behind it.',{bite:1,head:2}],
  folio:['Copy the gap between the lines','The thing sits still for the shadow of the pen. Through the paper underneath shines a drawing of the underside of an animal. Det copies it carefully on the second sheet, including the little split in the tongue.',{knowledge:1,echo:1}],
  oracle:['Cast the little bones through it','One comes down on end and stays that way. Something is holding it in its mouth. You count the other bones. All present. That is its own tooth it is trying to give you.',{tooth:1}],
  glass:['Find the blind spot','You move the lens far enough away from your eye to bring the light to a single point. Halfway to the ground it stops. Det walks right up to where it ends and puts a finger on the outside of the dark.',{knowledge:1,head:2}],
  waste:['Work through what it throws off','A thin glove almost invisible against your own skin. A smaller one inside that one. You work your way down to the glove of an animal that never got as far as growing feet.',{shed:1}],
  join:['Build a low tunnel with your arms','One elbow mortised into the other, you make a joint you can take down under a load. When you open the other end there is a sleepy grunt of pleasure from inside.',{soft:2,brace:1}],
  clock:['Steal the last tick of each breath','You can work only in the little bit of time between the breath going out and the heart remembering to beat. Near the end you can get quite a lot done in it. Det won’t have to move at the same time as you.',{still:1}],
  palm:['Steal the attention of the eye','Along the line of its gaze, at the exact speed of its head turning, you send a finger right past the little eye. The rest of you slips into the space it has stopped looking at.',{head:4}],
  barter:['Ask for the thing it already wants to give','A little wet scrap of meat. It drops the stuff in the hollow of your hand. Under a skin thin as onion peel is a likeness of you, all in white, with a great big round mouth.',{tooth:1,soft:1}],
  salt:['Take it across in the false bottom','For the first time in your life you have to leave a gap in the join. The little breeze down your spine is the smell of something trying out your shape.',{shed:1,echo:1}],
  field:['Glean where it has already been','The animal has taken all the long stalks. What it has left is a short row of little things shaped like teaspoons. Each is full of milk. You touch one to Det’s lip.',{soft:3}],
  bear:['Lower the pulse until it comes near','You feel the first nibble at your ear. It makes a bed of the hair at the back of your neck and goes to sleep. The two of you wake at exactly the same instant.',{still:1,soft:1}],
  ford:['Find the eddy in the smell','A short pull across the current. The smell of wet animal closes about your shoulders. Det has caught up the trailing edge of it and together you turn it like a sheet in the wind.',{head:2,soft:1}],
  hand:['Find its pulse with a thumb','The thinnest little string of blood, leaking from a place just over its eye. When you put a thumb to it you meet another thumb coming up from underneath. You wait with that other hand a while.',{brace:1,soft:2}],
  house:['Leave the warm side of the bed free','You sit down as if there were nothing particular going on. You kick off a boot. Det shifts a little to make room. Something heavy sighs and settles against the back of your neck.',{soft:2,echo:1}],
  oath:['Hold out the finger that wore the ring','The thing takes your finger in its mouth and you hear a long series of little cracks. It has put a tooth in every joint. Det says the promise for both of you. “We will never sell you.”',{tooth:1,echo:1}]
}
export function scentAdvantages(q){
  const x=q.gift
  if(!x)return ''
  return [x.head&&('Start '+x.head+' strides nearer.'),x.soft&&('Remove '+x.soft+' alarm.'),x.brace&&'Survive one panic.',x.echo&&'Call twice.',x.tooth&&'An old tooth to take below.',x.still&&'Hush Det at will.',x.shed&&'Keep its discarded skin.',x.knowledge&&'Read its nerves.',x.bite&&'Bite without injury.'].filter(Boolean).join(' ')
}
function found(c,stage,gift,text){
  const q=c.f.scent
  q.clue=stage;q.gift=gift
  c.xp('wild',2)
  c.log(text+'\n\n'+remembered(c.f).opening+' Det is down on two hands and one knee. You can see through the cobbles now. There is something down there that would know you if every tooth in your head were changed. '+scentAdvantages(q))
}
// Unrelated professions are deliberately useful. Being a clerk at a wedding
// and coming to it as a singer should create quite different problems.
export function findFright(c,add){
  const f=c.f,q=f.scent,r=f.det,p=remembered(f),group='The smell'
  if(q.clue){
    add('inside','Put your mouth to the ground',{group,hint:'Enter the burrow. You can always come back.'},()=>{
      q.exit=c.at;c.move('formBurrow');f.open=false
      c.log('You go first. Det follows with a hand on your ankle. By the time the hand comes off you are lying in a patch of warm fur with a wet nose to either side of you.')
    })
    return
  }
  const j=jobs[c.job]
  if(j)add('callwork',j[0],{group:'A working habit',hint:scentAdvantages({gift:j[2]})+' Use instead of reliving the memory.'},()=>{
    found(c,'job',j[2],j[1])
  })
  const take=(tag,gift,line)=>found(c,tag,gift,line)
  const action=(key,title,opts,fn)=>add(key,title,{group,...opts},fn)
  switch(q.past){
    case 'siege':
      if(!q.act)action('march','Beat time on the stretcher',{hint:'The last beat gives the order.'},()=>{
        q.act=1;c.log('Your hand remembers the signal. All along the bank, from holes no bigger than a mouse would use, a long line of tiny helmeted heads come up at attention. You feel the surge through your own legs. You could send them all forward with one tap.')
      })
      else{
        action('charge','Give the signal',{hint:'Close 5 strides. Lose up to 5 health.'},()=>{
          c.hurt(5);take('war',{head:5},'They charge. A little pike goes into your wrist and out again. Inside it has passed through something much harder than bone. For the first time in years your hand is quite still.')
        })
        action('home','Put the drum away',{hint:'Call twice. Lay down your arms first.',disabled:c.state.gear.hand?'Take off the weapon or tool in your hand.':''},()=>{
          r.trust++;take('sow',{echo:1,soft:2},'You put both hands flat against the ground. So does Det. Long before you hear the firing stop you feel it through the earth. On the banks above you a line of men are going home on foot.')
        })
      }
      break
    case 'chart':
      action('magnify','Climb into the engraving',{cost:lore(c)>=5?{}:{oil:1},hint:'Approach unseen. Lore + Sight + Assay 5 saves oil.'},()=>{
        take('map',{head:3,knowledge:1},'In the plate the streets all run backwards. You push the front door open from the wrong side and a woman dressed in her outdoor clothes looks at you with mild surprise. “That child will never be home for dinner now.”')
      })
      action('lost','Rub the house off with your thumb',{hint:'Lose the map of the house. Keep its skin.'},()=>{
        take('erased',{shed:1},'There is nowhere to go back to. On your thumb, inverted, is the print of a small door with the paint coming off at the bottom.')
      })
      break
    case 'cell':
      if(!q.act)action('coat','Put your head in the sleeve',{hint:'Look through the man’s eyes.'},()=>{
        q.act=1;c.log('You stand at the back, where it is possible to see the white of someone’s shirt and the way the shirt begins to stick to them. You can go forward to put your coat over the face. Or you can take that person away while everyone is looking at you.')
      })
      else{
        action('cover','Hide the face',{hint:'Know how to stop Det following you.'},()=>take('coat',{still:1},'The coat feels very small in your hands. You hold it up until you can no longer feel the ends of your fingers. Someone has put a head against the cloth on the other side.'))
        action('steal','Steal yourself out of the crowd',{hint:'Get a tooth and two strides. Guile + Stealth 4, or borrow the day face.',disabled:c.rank('guile')+c.trait('stealth')<4&&!c.wears('formVeil')?'Wear the day face or reach Guile + Stealth 4.':''},()=>{
          take('stolen',{tooth:1,head:2},'You walk out through a little rain of sticks and orange peel. The two of you are still laughing when you get to the edge of the crowd. Then Det puts a hand to the place the front tooth used to be.')
        })
      }
      break
    case 'mill':
      action('undo','Unscrew the old vice',{cost:hand(c)>=5?{}:{iron:1},hint:'Craft + Focus + Assay 5 saves iron. Keep the glove.'},()=>{
        take('vice',{shed:1,head:1},'The vice has been holding one thing all this time. A little kid glove with a piece of wood inside it in the shape of a man’s useful hand. For years he went down to the shop and shook hands with himself before work.')
      })
      action('pay','Take the wages you refused',{hint:'Accept 14 coin and a tooth. Det will remember.'},()=>{
        c.give('coin',14);r.trust=Math.max(0,r.trust-1)
        take('wages',{tooth:1},'You ask for all of it. Each penny is pulled from under a little brass nail. The man even pulls out the last one with his teeth. Det has got up and gone to stand at the other side of the landing.')
      })
      break
    case 'field':
      if(!q.act)action('dig','Get down in the old wheel ruts',{hint:'Dig up the last sack.'},()=>{
        q.act=1;c.log('A sack of sound grain. There must have been a good patch in the middle of the field. You open it. A fawn is asleep just below the surface with the tips of its hooves showing. You could stand for years with that smell in your nose.')
      })
      else{
        action('share','Split your actual bread',{cost:{bread:1},hint:'Close two strides and calm the animal.'},()=>{
          r.trust++;take('loaf',{head:2,soft:2},'You bite into what you know to be real. It makes scarcely a sound in the mouth. The fawn turns in its sleep and comes up under Det’s hand.')
        })
        action('sink','Get in and pull the neck shut',{hint:'Wait out the panic. Lose up to 3 health.'},()=>{
          c.hurt(3);take('sack',{brace:1,still:1},'You take the awful chance that nothing in this world will eat you while you lie in a sack. All the way down through the dark someone is mouthing your toes.')
        })
      }
      break
    case 'court':
      action('widow','Give the widow a verse',{input:{label:'A line to sing together',limit:70,initial:'Where the grass comes in at the door'},hours:tact(c)>=5?0:2,hint:'A second call and two strides. If she joins, learn how to listen.'},answer=>{
        q.verse=answer||'Where the grass comes in at the door'
        const both=tact(c)>=5||c.done('core:home')
        if(both)r.trust++
        take('song',{echo:1,head:2,knowledge:both},'“'+q.verse+'.” '+(both?'The widow begins on the wrong note. On the second attempt your voices give out at exactly the same point. You find you can still hear the note in the silence between them.':'She stays quite still until you are finished, one hand behind her back like a child called up to recite.'))
      })
      action('object','Tell her what he wanted',{hint:'Find the tooth left under the pillow.'},()=>{
        take('groom',{tooth:1},'That morning, in the passage, you had to bend down so he could get his mouth to your ear. “Do it quick.” You tell her that much. The little white tooth wrapped in her handkerchief is still warm from the pillow.')
      })
      break
    default:
      action('kneel','Lie where the dog lay',{hint:'Approach by smell. Gain two strides and a second call.'},()=>take('hound',{head:2,echo:1},'The first smell is the floor. It has held up a great many of your feet. The next is the smell of the part of you which was frightened when the man died. Your shoulders remember huddling round it, keeping it hot.'))
      action('snatch','Take what he buried',{hint:'Keep the tooth under the boards. Lose up to 3 health.'},()=>{
        c.hurt(3);take('bit',{tooth:1},'Your hand goes into a narrow place. What comes out is your hand closed very tight, with a little crescent missing behind the knuckle.')
      })
  }
}
