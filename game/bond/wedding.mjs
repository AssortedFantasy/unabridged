import {chapter,friend,cast,owned} from './company.mjs'
export const leads={
 sella:[
  'Help Sella empty the trunk. Anywhere will do.',
  'Ask for last year’s bill at the stage door in Lorn.',
  'Give the understudy a new part. Look for a battlefield in the keep or a suitable salon at the Last Court.',
  'Return to Lorn for opening night.',
  'Play the second night in the wardrobe at the Hall of the Two Wives.',
  'Take the two-hander on tour. A new audience in every town.'
 ],
 moth:[
  'Look in Moth’s sketchbook.',
  'Find a vegetable worth painting at the green, a fish at Orr Ferry or a fruit in the Yearwood. Two panels will do.',
  'Get the portrait hung at the Cloth Market or collect a third panel.',
  'At the Hall kitchen, invite the sitters to dinner.',
  'Take the picture to the Free City or keep it in the kitchen.',
  'On your travels Moth will find new sitters for the dinner club.'
 ],
 joa:[
  'Ask Joa about the collar.',
  'Find the man at Shingle Bay who sent it.',
  'Find the third shareholder in Rimhaven or search the cargo manifests at Orr Ferry.',
  'Find out who gets the boat at Shingle Bay.',
  'Take the boat out along the coast to the Jade Estuary.',
  'The dog boat runs from the bay to the estuary.'
 ]
}
export function wedding(c,add){
  const f=c.f,k=f.active,p=friend(f),here=c.at,a=c.state.flags.pair
  const act=chapter(c,add,{sella:'The second name',moth:'The dinner club',joa:'One penny share'}[k]),n=p.story
  if(k==='sella'){
    if(!n)act('trunk','Empty the trunk with Sella',(a.kissS?'“Where we began.” You turn the box so the keyhole will give you a picture as you work.':a.shoes?'There are twelve pairs of horses’ shoes. You know which end of the animal yours came off.':'You find the little piece of burnt lemon first.')+'\n\nUnder the last of the dresses a stiff card folded lengthwise round a curl of bright red hair. An understudy’s card from the playhouse in Lorn. Each night the regular player goes on, she must sign here. Each night the understudy plays, here.\n\n“See? I worked through a broken ankle, all spring. I must have been born to it.”\n\nThere’s a second hand among the signatures, very like hers.',1)
    if(n===1&&here==='free'){
      act('twin','Ask who played the spring season','“My wife,” says the man at the door. “Played two parts. Had to go off the back every night and come round the side on a horse.”\n\nSella asks him where his wife keeps her card. He swallows. “They said they’d pay her as soon as she got that thing signed. She gave up last winter. She’s in the wardrobe now.”\n\nYou find her pressing a cravat on the bottom of an upturned copper. She’s done her eyes very carefully in the style of a few years ago.',2)
      if(c.done('stage:company')||c.rank('guile')>=4)act('prompt','Follow the prompt into the wardrobe','From the prompt book you follow the little red arrows down a flight of stairs, round a corner, through an arch big enough for a horse and straight up against a woman pressing cravats. She takes the card, signs it in a very good imitation of Sella’s hand, adds “By necessity” and her own name in a child’s round writing. “My first review,” she says.',2,{hint:'Get a signature to support a claim for back pay.'})
    }
    if(n===2&&here==='ruin')act('siege','Give her the fall of Saint Orra’s','Sella stands the woman on the wall with the cravat about her brow. The pigeons rise with a great noise of hands clapping. The two women look at one another over the heads of the people below.\n\n“On the night I lost my city,” the understudy begins, “I could not find my scarf.”\n\nShe forgets the rest. Afterwards Sella shows you the red marks her nails have made on her palms. “I thought she’d have been past the fright part of it.”',3,{xp:'blade'})
    if(n===2&&here==='court')act('drawing','Give her the part of the hostess','“If you sit down I shall call for two gentlemen to take you out feet first,” she says to a real king passing in front of her chair. “If you stand there I shall be obliged to ask you to dance.”\n\nHe asks her what she’s doing for the rest of the evening. Sella has to get the hat out in a hurry.',3,{xp:'guile',give:{coin:4}})
    if(n===3&&here==='free'){
      act('play','Put the understudy’s name above the door','The first line goes by in a whisper. The second you can hear from the pit. By the time she gets round to the front of the stage she is telling each person in the house a story about the way they live that they’ve never heard before in their lives. Sella gets up halfway, pushes past you and comes back with two tickets to the matinée.\n\nIn the bill for next week the two names appear in letters precisely the same size.',4,{give:{boBill:1}})
      if(p.prompt||c.done('silk:union')||c.rank('heart')>=4)act('refund','Keep the curtain down until they pay','When the owner gives way you make him count out the money on the front row of the stalls. She collects it in her cravat. For the rest of the night every time she goes off and comes on as somebody else there’s a faint jingle from underneath. The gallery is still stamping as you come away.',4,{give:{boBill:1},hint:'Recover the back wages. They’ll play for free next week.'})
    }
    if(n===4&&here==='pairLoft')act('doubling','Play the second night in the wardrobe',(a.tour?'Sella has finally given you a part with a speech in it. She insists you do the limp.':'You’re the third soldier. It’s a very good part for standing still in.')+' The line of couples stretches down the outside steps. When the women come out to take their bows they take your hands, one to either side. You’ve never had more trouble staying on your feet.',5,{hours:3,cost:p.refund?{}:{coin:2},mark:'A place on the bill for the understudy'})
    if(n===5&&!p.met[here]&&['sun','court','steppe','still','spire','clock','jade','ink','frost','bone','rim','red','free'].includes(here))
      act('touring','Play the two-hander at '+c.place(here).name,'You hang up the jackets as a backcloth and clear the ground with your boot. “When we last met,” Sella says, in the quiet voice that gets to the back of the audience, “I was almost dead.” A young man puts an arm round the neck of a much older one. They stay that way till the finish.',null,{hours:3,trust:0,give:{coin:7},xp:'heart',run:()=>p.met[here]=1})
  }
  if(k==='moth'){
    if(!n)act('folio','Hold Moth’s book open',(a.sit?'There’s the picture you did of him in the green shade. He’s been obliged to add a little grey at the temples.':a.wall?'The view down to the road through the back of the garden, in two lights and a great deal of rain.':'Each page holds the colours for a single dish, a red pepper, the pink in the fat, a little smear of something very like cream.')+'\n\nHe is entering a competition for a picture of the perfect meal. “I decided to paint the people I like to sit next to. We’ll have to get them to hold something for long enough to pass it off as a still life.”',1)
    if(n===1||n===2){
      const sitter=()=>{p.seats=(p.seats||0)+1;if(p.seats===2)p.story=2}
      if(here==='green')act('root','Sit with the woman from the village pump','She’s peeling carrots. The point of the knife flashes so fast that you can see the bright scratches it makes on the gold of her wedding ring. “She married me,” Moth confides on the way out. “When I was five, under a tree. I didn’t know it was anything you had to keep up.”',null,{once:true,run:sitter})
      if(here==='quay')act('eel','Wait with the old angler','When the old man gets a bite he won’t let you bring it in for him. His wrists are no thicker than the shaft of his rod. It’s a very handsome little fish. The old man slips it into a dish of water on his knee and stares down at it, smiling, till the portrait’s done.',null,{once:true,run:sitter,give:{fish:1}})
      if(here==='orchard')act('pear','Ask the fruit pickers for a model','It’s an exceptionally ugly pear on an open palm. The palm is lined and the lines full of a deep blue from an earlier crop. The owner says the two of you may stay to supper if you don’t mind that she’s already cooked most of the subjects.',null,{once:true,run:sitter,give:{bread:1}})
      if(n===2&&here==='market')act('hang','Hang it among the pictures of food','Three men in good coats come by to inspect the entries. The first says, “Bit mean.” The second says the same. The third takes such a long time looking that one of the others has to come and fetch him by the arm. From him there’s a note in pencil. “What time do you usually sit down?”',3,{give:{coin:p.seats===3?6:2}})
    }
    if(n===3&&here==='pairKitchen')act('dish','Give the sitters a dinner','You use the old wedding china. Moth has put a ribbon round the tureen and opened all the little windows so the steam can escape. '+(a.friend?'He introduces you as his best friend, and then, as if embarrassed by the strength of the expression, puts his hand over yours.':'“This is the one,” he says. The assembled company makes a considerable to-do over having been right all along.')+'\n\nThe man with the pencil comes in very late. He’s brought a small, rather anxious man with him. You make room.',4,{cost:{bread:1},hours:3,run:()=>c.heal(10)})
    if(n===4&&here==='pairKitchen')act('kitchen','Keep the picture in the kitchen','In the heat of the kitchen the varnish acquires the deep yellow of a late afternoon. Each time somebody sits down here alone there’s the same small moment of hesitation before they turn their chair to face the wall.',5,{mark:'Gave the wedding kitchen a permanent dinner party',give:{boPlate:1}})
    if(n===4&&here==='free')act('guild','Give the picture to the company of cooks','They had meant to have it over the table at the top. Then the youngest of the apprentices saw who was in it. There’s a proposal from the back to put it where the boys roll out the dough. Nobody speaks against.',5,{mark:'Hung a Moth in the company of cooks',give:{boPlate:1,coin:4}})
    if(n===5&&p.last!==c.day&&(c.tagged('fruit').length||c.has('fish')||c.tagged('vegetable').length)){
      const food=['fruit','vegetable'].map(t=>c.tagged(t).find(id=>!c.wears(id)&&c.items[id].value<=5)).find(Boolean)||'fish'
      act('dine','Invite a new sitter to the club','An afternoon, no trouble at all, just the one chair. By evening the letter M goes on the bottom right of the paper and another small life joins the great feast.',null,{hours:2,trust:0,cost:{[food]:1},give:{coin:5,bread:1},run:()=>{p.last=c.day;c.heal(6)}})
    }
  }
  if(k==='joa'){
    if(!n)act('dog','Ask about the little collar',(a.float?'It comes off the capstan smelling of salt and iron.':'Joa has had the tin a long time. It opens easily under the careful pressure of one thumb.')+' A blue strip of very soft leather with a name in brass nailheads. “Minta. She used to sit on the prow like the carved woman on the king’s ship. There’s a man down in Shingle Bay sends me a bill every month for my dog’s passage. He’s had it back three times marked DECEASED. One of us has got to go down there and make it stick.”',1)
    if(n===1&&here==='coast')act('writ','Return the bill to the master','“One fare for a human being, half for a dog. She lived on that boat near twelve years. I could have charged for her shit and I didn’t.” The man on the hatch cover has a piece of bread held in a fist. You can see the other bit of him that the old collie under the cover has a fistful of. You ask if he’s in pain.\n\n“He can stand it,” says Joa. “Now there were three shares in that boat and the third one belonged to my dog. Where’s the money she put down?”',2)
    if(n===2&&here==='rim')act('mate','Find the old mate in the wheelsheds','He still has the same crooked front teeth, Joa says, and the same very long feet that had to be wrapped up in sacking to go up aloft. He knows you for a mile off by the hat. “I’ve got her penny.” He takes it off a string around his neck. “I’ve been trying to find out who should have it now.”',3,{give:{boPenny:1}})
    if(n===2&&here==='quay')act('cargo','Inspect the last outward manifest','There’s a reference on the last page to a passenger put on board without a penny to his name. Went up in the world as far as the rigging and down again as fast as he could come. Saved by a ridiculous little bitch in a coat with a very large heart. Underneath the entry a note of his intention to buy her a share in her own right. “I thought he was just making conversation,” says Joa.',3,{test:c.rank('lore')>=2||c.done('sail:charted'),require:'Lore 2 or a chart of the seven landings.'})
    if(n===3&&here==='coast'){
      act('vote','Take her penny out of the owner’s purse','Joa’s considerably too quick for the man on the hatch cover. By the time he lurches to his feet there’s a clean penny in their hand. “There,” he says, squinting down at the dog he’s been trying to shake off. “Can you get this cow off me now?”\n\nJoa holds out both hands. The dog has a terrible time making up its mind. It takes another two hours of being still and smelling of breakfast before it trusts you enough to let go.',4)
      if(p.mate||c.rank('guile')>=4)act('majority','Take the boat','The dog gets the idea before the man. It’s off the deck and down the gangplank and after him with all the force of a winter gale. When he gets as far as the water the mate very kindly offers to throw him a line. A considerable crowd turns up to watch the progress of the swim.\n\nJoa puts their hand on the wheel. “I think we’ll take all strays,” they say. “No matter how they came to be in the water.”',4,{hint:'Take the wheel and work the whole coast.'})
    }
    if(n===4&&here==='jade')act('rescue','Lift the old collie out of the water','Joa gets a bight of rope round the dog and you pull from the beach. A long, grey, angry animal with six rows of shining teeth comes clear of the wash, shakes itself and trots, without apology, straight through the little opening in the rail.\n\n'+(a.cook?'“Your night at the stove,” says Joa. “One extra place.”':'“Three days,” says Joa, watching it settle down. “Renewable on sight of a suitable island.”'),5,{mark:'Took a dog aboard in the Jade Estuary',give:{boCollar:1}})
  }
}
export function ferry(c,add){
  const p=friend(c.f,'joa')
  if(!p?.rescue)return
  const ports=p.majority?['coast','rim','jade']:['coast','jade']
  if(!ports.includes(c.at))return
  for(const dest of ports)if(dest!==c.at)add('ship'+dest,'Dog boat to '+c.place(dest).name,{hours:1,group:'One penny share'},()=>{
    c.move(dest)
    c.log('A big grey dog watches you come aboard. Just before you come to land it gets up and goes to stand eagerly at the rail.')
  })
}
