import {option,first,remember,earnings,previous,arrange} from './common.mjs'
import {season} from '../weather/climate.mjs'

// All outside help is a visit initiated by the player. People lend skills,
// work or a free afternoon. No passive check on other campaigns' outcomes.
export const neighbours=[
  [['hall:wedding'],'Kit’s wedding bread','Baker and bride arrive on foot with the wedding bread. You would have thought they had had enough of the sight of caraway. Polly raises one eyebrow. “Oh we don’t eat it ourselves. That’s why he keeps baking it. If it was anything we liked we should have to pay for it.”','Three meals.',(c,w)=>w.food+=3],
  [['dream:books','dream:witness'],'A morning with Bram','Nell and the men in the next two houses have been complaining of toothache in a way curiously synchronised with the weather. Bram tells them he’s too old for a trip over the hill and comes anyway. At tea he shows Tod how many words can be made without closing the mouth.','Two extra afternoons as the neighbours return the favour.',(c,w)=>w.used-=2],
  [['kin:families','kin:rounds'],'A visit from the travelling surgery','The people from the Yearwood have come to listen. “This one’s bothering me,” Mara says, pointing to the part of her wrist she keeps having to rub. By supper a place has been found next door for the bread work on the days when it hurts her to stir the dough.','One meal and a free afternoon.',(c,w)=>{w.food++;w.used--}],
  [['guild:roof','guild:family'],'Ask the company about a repair','A pair of packers put their heads through the doorway, sign to each other in the language of the long roads, and take down the old sash before anyone has answered them. By supper you can no longer see the candle lean in the draught from the yard.','Install the second sash. If fitted, take five for the next repair.',(c,w)=>{if(c.f.projects.sash)c.f.bank+=5;else c.f.projects.sash=true}],
  [['inn:shift','inn:feast'],'Send for the taproom regulars','The lot of them come over in the afternoon. It is an act of some generosity on the part of the cook to put all that good food down on the counter and allow any of it to get through to you.','Two meals and two fires.',(c,w)=>{w.food+=2;w.fire+=2}],
  [['feast:host','feast:book'],'Call on the White Apron','The kitchen sends over a cook who spends the whole afternoon trying to get hold of one of the old pots that can be put upside down over an iron plate to make little puddings. At last Nell comes back from next door with the very one. You can recognise the burnt place on the base.','Three meals and a roll for the road.',(c,w)=>{w.food+=3;c.give('grRoll')}],
  [['hunt:share','hunt:common','plot:fair'],'Bring the cutters round','They borrow the outside knife and hang meat from the hooks at the end of the path. By the time you have got everything cleaned up and the good cuts down in the cool, a boy has been sent over with the pieces nobody will be able to sell.','Two meals and a bag of salt.',(c,w)=>{w.food+=2;c.give('salt')}],
  [['sail:aidsea','sail:inquest','road:canal'],'Find a berth on a good ship','Out of a wide acquaintance with people who get wet for a living you find a woman who wants a suit of oilskins patched before the next tide. By the time she comes back for them the first wave of the ebb is going off the end of the steps.','Six pennies for the house and a length of cloth.',(c,w)=>{c.f.bank+=6;c.give('cloth')}]
]
export const known=c=>neighbours.filter(([ids])=>ids.some(k=>c.done(k))&&!c.f['guest'+ids[0]])
// Count actual visits, independent of which weeks a player spends elsewhere.
// Older households with a bowl have already knocked once.
function nextDoor(c,ask) {
  const f=c.f,w=f.week,visits=f.visitsMay??(f.bowl?1:0)
  if(f.exchange==='pot')return
  if(!w.asked)ask('guest',visits?'Take the bowl back to May':'Go round the other houses with a bowl',[
    'You had not realised how much of a job it would be to knock until you were standing on the step with the bowl in your hand. “Ah well,” says the first woman, “bring it in.” You go no further than her house. She has you look at a letter and you tell her what you think it means, and when you go she has made something for you to take.',
    '“May,” says the woman. “My name. For next time.” A fresh letter in the same hand has come from her son at sea. He can write the names of every headland on the coast and he still has to draw her a little picture of a kiss.',
    'There’s a note in the bottom of the bowl. “Dear May I am very well.” Tod has been sending her letters under the fence. “Haven’t the heart to tell him,” she says. “I can get as far as Dear.”',
    'A bit of string between the two windows has a loop at each end. You send the bowl out empty. Halfway back it takes a little plunge and loses a potato. There is quite an argument over which house will get to keep it.',
    'On May’s shelf are two rows of folded paper. A little black ship on the front of one set. On the other a wobbly bird. She takes down a letter from each and asks you to do the voices.',
    'May has made a mark in the glaze with a diamond off a broken earring. “That’s as far up as I fill it when I’m cross with you.” You tip the bowl sideways. The mark is on the bottom.',
    'You catch May taking in a bowl from the house on the far side. She catches you looking. “Where did you think I was growing all these beans?”',
    'A long walk round by the river with May and a small piece of chalk. The little ships her son has sailed on are drawn to scale all the way down the wall. You scrub out a yard of one to fit the new one in.',
    'The bowl has gone home with somebody else. You both sit down on the step with spoons and eat straight out of the pot.'
  ][Math.min(visits,8)],{repeat:true,hours:2,hint:'One meal each week, or two with Heart 2, plus one fire with Lore 2.'},()=>{
    f.visitsMay=visits+1
    w.asked=true;w.food+=c.rank('heart')>=2?2:1
    if(c.rank('lore')>=2)w.fire++
    if(!f.bowl){f.bowl=true;c.xp('heart',2)}
  })
  if(visits<3||f.exchange)return
  if(f.ch<8)ask('twoPots','Send the bowl back full','You carry the pot over with an old shirt wrapped round the handles. In a week the shirt comes back with the cuffs turned. After that things go one way or the other over the fence without anybody keeping track.',{hours:1,disabled:w.food<2?'Put two meals in the cupboard first.':'',hint:'Give two meals now. From next week a meal arrives automatically instead of a visit. No reading lessons with May.'},()=>{
    f.exchange='pot';w.food-=2;remember(c,'The shirt we used to carry two houses’ dinners.')
  })
  ask('twoBooks','Set May and Tod a letter each','He starts with the correspondence under the fence. She starts with the word for the narrowest part of a river. Each is under the impression the other needs a little help.',{hours:3,hint:'Two reading afternoons for Tod. You can still call for food. Give up the shared pot.'},()=>{
    f.exchange='letters';f.training+=2;remember(c,'Two pupils, each teaching the other.')
  })
}
export function company(c,add) {
  const f=c.f,w=f.week,ask=option(c,add,'At the back door')
  for(const [ids,label,text,hint,act] of known(c))ask('guest'+ids[0],label,text,{hint,hours:2},()=>act(c,w))
  nextDoor(c,ask)
  if(f.word&&!w.fix)ask('mattress',f.lowBed?'Fit low beds for the neighbours':'Mend the neighbour’s bed',f.lowBed?'Word has got round the back lanes. The children show you how far up the legs to saw. You take care to knock on the top of each offcut and wait for an answer before you put it in your bag.':'A leg has gone under the bed. It is difficult to see what’s happened until you get the whole thing up on the box and find that someone has been shaving it evening after evening with a little knife. The patient efforts of a child to have a place where none of the people under it could get in.',{repeat:true,hours:2,hint:'Pay from the yard errand. Three for the purse, five with Craft 2.'},()=>{
    w.fix=true;f.lowBed=true;f.bank+=c.rank('craft')>=2?5:3
  })
}
export function loftScene(c){
  const {f}=c
  if(!f.started)return 'By the bed is a little oak chest. A girl is calling outside.'
  return (f.boarder?'Tib’s little bag of things on the landing. ':'')+
    (f.lodging==='room'?'Your bag and boots are under the window. ':f.lodging==='friend'?'A mug and a folded blanket for you on the bed. ':'The room can be yours. Speak with Mara at Penny Stairs after the wake. ')+
    (f.inventory?previous(c):'Somebody has put the family book here in the chest to keep it dry.')
}
export function loft(c,add) {
  const f=c.f
  if(!f.started)return
  const see=option(c,add,'The family book')
  see('inventory',f.inventory?'Close the family book':'Read the leaves you’ve put aside','You move the book into the light and blow a curl of wood dust out of the binding.',{repeat:true},()=>{f.inventory=!f.inventory})
  if(f.lodging==='room')see('snooze','Sleep under your own eaves','A very large and familiar weight presses down at the foot of your bed. It takes you a moment to recognise the cat from the attic on the other side of the wall. You go down to the morning with a good appetite.',{repeat:true,hours:5,hint:'A full recovery and once per day a hot roll.'},()=>{
    c.heal(c.maxHp)
    if(f.rested!==c.day){f.rested=c.day;c.give('grRoll')}
  })
  if(!f.finished&&!f.boarder&&!f.week.sewn)
    see('sew','Do a bundle of piecework','In the light by the window the fine white thread is almost invisible. Your first attempt is so bad you have to pick out the whole line. You are quite good at it by the time you get to the end.',{repeat:true,hours:c.rank('craft')>=2?2:5,hint:'Three for the household once a week. Requires the use of the spare bed.'},()=>{f.week.sewn=true;f.bank+=3;c.xp('craft')})
  if(f.training>=3){
    see('firstBook','Help Tod put his first book together','It is a history of the people of the house as told by a bird living in the eaves. The bird knows quite well how to read but would as soon look at the pictures. It has got a great many things wrong about the household and for that reason it is in places a very funny book. The account of the day of the funeral is accurate in all but one detail. In the picture at the back his father is buried with feathers.',{hours:2},()=>{
      c.give('grRead');c.mark('reader','The book of the house, as told by a bird');c.xp('lore',3);remember(c,'In the book he’s buried with feathers.')
    })
  }
  if(f.boy==='boat'&&!f.wheels){
    see('wheels','Give Tod a painted punt','He counts the money out twice in his hand. The first thing he spends it on is a little piece of new wood. The second thing is a slice of pie. The woman at the shop gives it him warm off the hotplate to eat there and then. “What do you have to do when they give it to you and they don’t ask for anything?” You tell him he could say thanks.',{cost:{grBoat:1},hours:1,hint:'Donate a boat for Tod to sell. Six for the house or for you after the story.'},()=>{
      earnings(c,6);c.mark('toy','A boat that will run on the street');f.training+=3;remember(c,'The first warm slice he bought for himself.')
    })
  }
  if(f.church&&f.ch>=5&&!f.homeward&&!f.studio){
    see('homeward','Help Nell fit a bench upstairs','The first thing she wants from Lorn is the chair with the wide back to stand a pane against. She hangs up a curtain for privacy. All that first night you hear her on the other side of it, wide awake with the excitement of having work of her own.',{hours:3,hint:'She’ll come home as an independent glazier. After this week the loft wages end and you will need a place at table. The new bench pays for itself.'},()=>{
      earnings(c,6);remember(c,'Nell came home and slept with her eyes open.')
    })
    see('studio','Pack her things for a room of her own','“If I had a room,” she says, “I wouldn’t want you out of it, exactly. I’d just like it to be me who opened the door.” You leave a little dish of salt in the box for her to find when she is ready to set up. The next time you go up there she has put her name on the stairs.',{hours:2,hint:'She’ll keep her own rooms in Lorn. She leaves her earnings with the house this week and begins afresh next week.'},()=>{
      earnings(c,4);remember(c,'Her name painted on the stairs.')
    })
  }
  if(f.homeward&&!f.finished&&!f.week.glass)see('pane','Take in a pane to mend','The glazier is in. You can tell that she is happy here by the way she grumbles about the price of the oil.',{hours:2,repeat:true,hint:'Four for the house. Once a week.'},()=>{
    f.week.glass=true;f.bank+=4
  })
  if(f.ch>=4) {
    see('thread','Take the carving out of the bottom of the box','It’s one of the little birds Tod has been working on since the day the letter came. He has used his own hair for the line round the neck. It lies in a nest of yellowed paper. At the bottom is a little drawing of a woman holding him up while his father is cutting the side of his head with a narrow pair of scissors.')
    if(f.thread) {
      if(c.rank('lore')>=2||c.done('dream:child'))see('decode','Read the date under the stain','The date’s in the old reckoning. A full year before he was born. The boy under the scissors has to be Mick. A bend in the neck has made him his brother and twenty years’ younger. That evening the two pictures stand next to each other on the chest.',{hours:1,hint:'Help Tod with his book and bring him another afternoon’s practice.'},()=>{
        f.training++;remember(c,'The two boys wore their hair the same way.')
      })
    }
  }
  if(c.done('hall:glove')&&f.ch>=2)see('jill','Bring Jill to sit with Mara','They measure the width of the door by the yard. Jill goes out for a turn and returns with a pair of gritted boots she’s a mind to give Mara for the weather. “I like not to have the things I used hard in a cupboard,” she says. “What if I should need them?” Mara nods. “Then I’ll give them back.”',{hint:'Jill can help with the yard path and second sash.'},()=>{
    f.projects.path=true;f.projects.sash=true
    c.mark('path','A way through to the yard');remember(c,'Jill left her good boots downstairs.')
  })
}

const scenes=[
  'The first time you try to serve at the new table there is an extra bowl. You carry it away on the flat of your hand. Mara sees you with it and says “That one’s for you.”',
  'It is Nell who spills something and gets the whole family up chasing after it, trying to keep it from settling in the new wood.',
  'The boy grows in the chair you put him in. What else could he do? From time to time you feel him asking with his knee if you are still there and you push back lightly.',
  'You get as far as the dried fruit before you see Mara is crying. “I like it when we have it like this,” she says, a little crossly. “It’s the liking it that’s the trouble.”'
]
const courses=[['spring','a bowlful of little sharp leaves'],['summer','a thin fruit broth'],['autumn','a piece of apple pie'],['winter','a potato cracked open with a spoon']]
export function after(c,add){
  const {f}=c
  const eat=option(c,add,'The next book')
  if(!f.supper){
    eat('supper','Break bread with them',scenes[0],{cost:{bread:1},hint:'A first meal for the whole household.',hours:2},()=>{
      c.mark('supper','The place they kept for you')
      if(!c.has('grBrooch'))c.give('grBrooch')
      f.countMeals=1
    })
    eat('loaf','Earn a loaf for the first supper','You wash all the cups in the bakehouse and put the boards on the shelf in the order they’ll be needed in the morning. They send you home with the last loaf off the stone.',{hours:2},()=>c.give('bread'))
    return
  }
  const month=season(c),dish=courses.find(([s])=>s===month)[1]
  if(f.table==='kitchen'&&f.lastGuest!==c.day) {
    const food=first(c,['food','grain','fish','vegetable','fruit','honey','meat'])
    const pages=Math.max(1,Math.ceil(food.length/5)), page=(f.shelf||0)%pages
    const choices=food.slice(page*5,page*5+5)
    if(pages>1)eat('pantry','More ingredients','Nell brings over the stool so you can reach the next shelf.',{repeat:true,hint:'Shelf '+(page+1)+' of '+pages+'.'},()=>{f.shelf=(page+1)%pages})
    for(const k of choices)eat('meal'+k,'Cook together · '+c.item(k).name,()=>scenes[f.countMeals%scenes.length]+' To finish there is '+dish+'.',{repeat:true,cost:{[k]:1},hours:2,hint:'One family meal a day. Full recovery and two hot rolls.'},()=>{
      f.lastGuest=c.day;f.countMeals++;c.give('grRoll',2);c.heal(c.maxHp)
    })
    if(!choices.length)eat('shop','Go halves on a full bag of groceries','You buy a good deal of the produce off the barrow. The heel of an old loaf goes in on top.',{hours:1,cost:{coin:3},repeat:true},()=>{c.give('bread');c.give('fish')})
  }
  if(f.table==='bed'&&f.lastGuest!==c.day){
    eat('bedroom','Find a bed for a traveller',()=>[
      'There is a troupe of players in town and one of them has got left at the wrong inn after her first show. She brings the head of a big white horse with her and leaves it on the chair by the door. '+(c.done('bonfire:awake')?'You give it the call you learned at Sedge. “ONE!”\n\n“HORSE!” says a small voice from under the chair. For a moment you nearly die of fright. Then you see the toes of Tod’s boots.':'In the morning everybody in the street has heard about it.'),
      'A man from up river and his little girl, looking for the boat her mother works on. You make up a bed on the landing for him. In the morning he is still in his shirt with a jump rope in his hand, turning the rope for one child after another.',
      'At midnight you hear the cot creak and come out of your room in time to catch your guest lighting a pipe. “I should have thought you’d forgotten,” he says apologetically when you bring him his boots. He is outside in the rain most of the night.'
    ][f.countMeals%3],{hours:4,hint:'Once a day. Take four pennies and recover 10 health.',repeat:true},()=>{
      c.give('coin',4);f.lastGuest=c.day;f.countMeals++;c.heal(10)
    })
  }
  if(f.countMeals>=3)eat('doorKey','Put your own mark up beside the others','A long way up the jamb the paint has been scraped off green and the first colour shows through. You mark your height there. From where she sits Mara can see the little nick a long way off. She tips her head back and shows you which is hers.',{hours:1},()=>{
    c.mark('family','A mark on the door with the Pikes')
    c.give('grCoat');remember(c,'Your height against the old green door.')
  })
  if(f.doorKey)eat('annual','Read them a page from the old book','Your own voice is a little thin to begin with. The words are just the way you left them. When you lift your head the kitchen is empty bar one small boy at the window. He stays there a little longer with his head turned towards the water. Then the light changes and it is Tod with a good deal more hair, a full head taller, standing in just that place.',{hours:1},()=>c.log(previous(c)))
  if(f.doorKey)eat('otherBoy','Open the letter at the bottom of the pile','“Dear Mrs Pike, I have been walking the wrong way round the warehouses for a little over two years now. I can walk round the other way if it is all right by you. Please let me know by way of the night watch at Orr Ferry. I have to be up there for six. Yours truly, Dick Wash.”\n\nYou find the old watchman’s note where he has passed it on. He explains, because he was asked to, that this is the boy Arn fetched off the shoal. He was nineteen then. He didn’t sign on at the quay again until last week.',{},()=>{
    arrange(f,'watch')
  })
  if(f.watchVisit) {
    eat('allow','Give her his answer',()=>f.meetAgain?
      '“He said he wanted to meet whoever goes out on the boat these days.” Mara puts down the piece of herring she is working on and looks straight at you. “So you told him he might come here? Well I shall go to Beryl’s that day.” She stands her knife up at the side of the plate. “I’m not pleased it was that way round. What happened. He doesn’t need me to tell him that.”':
      '“He’s going to come round the short way in the mornings.”\n\nMara takes a little time to answer. “Go round that side when he’s coming and you’ll see it from there. It’s an awfully long way extra he’d have had to come out by the saw pit. In the dark too.”')
    if(f.allow) eat('light','Leave a light burning for the morning',()=>{
      const who=f.launched?'You and Bess are on your way out with the boat.':f.boat==='sold'?'Bess is mending the end of a rope.':'The boat is pulled up still, on two pieces of timber out of the yard.'
      return who+' '+(f.meetAgain?'He comes up the path. Though you have heard people say how very young he looks you are taken aback by the loose, plain face of a man who has got up long before his time. “Have you ever fallen in?” he asks. And off you go together into the business of being wet in the dark.':'You are at the kitchen window when he passes the lighted house on his way to the watch. You don’t call out to him. He has an immense stride. He nearly misses his footing on the third step down but you are the only one who sees it.')+
        '\n\n'+(f.firstBook?'Upstairs, Tod is opening the book to the back picture. He has started on a second book. This one too will have a picture of the river.':'Upstairs, Tod turns over in his sleep and gives a little cough.')+' Mara is back for breakfast. The old kettle comes up to the boil.'
    },{hours:4},()=>{
      c.mark('morning','The short way round the warehouses');c.xp('heart',3);remember(c,'Dick Wash came the short way to work.')
    })
  }
}
