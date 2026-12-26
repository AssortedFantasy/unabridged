import {checkTerms} from './market.mjs'
import {age,season,join,stocks,describe,custom,practice,schools,motto,law,enough,pay,grant} from './camp.mjs'
import {forecast,moveHerd,name,crossing,garden} from './land.mjs'
import {changeHorses} from './horse.mjs'

// Each verse has a setting and possible public memories. A choice is the
// remembered act of the life, and resolves the crossing after supplies are paid.
// Mutable consequences go into flags. Never consume an item to preview a verse.
const verses=[
  [
    'The year without a roof',
    'You are Iven. Your brother Moth has ridden ten days with the chimney upright in his arms because of the stork on top. Your mother, returning with the roof on a cart, has failed to meet you at Red Apron. There is just light enough to see a bright thing moving far out in the south.',
    ['Split the party',0,'We left a lamp burning','Your aunt takes a mare. You and Moth stay by the fire, which is so large when she leaves and so small when she comes back that the difference makes you cry. In the saddle before her is your mother with two broken fingers. The roof is gone.','lamp',{mares:1}],
    ['Ride straight for the light',1,'We lost the chimney pot','You find the roof halfway to Cloth City. It is lying upside down with two lambs standing on it, trying to eat the varnish. Your mother is walking behind it carrying a tin plate, flashing the sun at the hill. By the time you get back Moth has set the chimney down and a stone has rolled out of it.','roof',{}, {sheep:2}],
    ['Follow the old bird',2,'We learned the night road','The stork drops off the pot and sails east, following something pale that has appeared in the grass. Your mother is on it, walking north. When you point the pale thing out to her, she says it is the seam where they stitched the world shut.','seam']
  ],[
    'A white horse at supper',
    f=>(f.flags.roof?'The chimney stone turns out to be a smooth white egg.':'The egg in Moth’s nest is too large to be a stork’s.')+' The egg cracks during supper and a white horse no bigger than the first joint of a finger steps over the edge. She runs at the sound of a spoon and stops in your mother’s bowl. “If we keep her,” says your mother, “we will have to explain ourselves.”',
    ['Feed her from your hand',0,'Pearl shared our bowl','She eats from your hand and sleeps inside your sleeve. In a week you are carrying her in a goatskin. The first time you put her down to walk beside you the dogs will have nothing to do with her.','pearl',{milk:1}],
    ['Carry her to the host',1,'We traded Pearl for horses','The riders of the Pot call her Pearl and pass her about in a copper saucer. You get two full grown mares for her. On the way back, whenever either of them snorts, you think you can hear her little answer.','sold',{}, {mares:2}],
    ['Put her back in the nest',2,'We watched a mare take wing','The bird folds down over the egg. Once, in a high wind, you see the outline of a foal inside the wing as if it were pressed on paper. The next morning they are both gone.','bird']
  ],[
    'Mother’s head count',
    f=>'Your mother is now unable to close her right hand. All summer she has been tying knots in a cord to count the children of the five wagons. There is one knot too many. A quiet boy stands outside your firelight, keeping pace with the house. '+(f.flags.lamp?'It is your old lamp he carries.':'He has made a lamp out of a sheep bone.'),
    ['Make him a place',0,'We called the boy Fenn','Your mother undoes the knot and fastens the whole cord round his wrist. “There,” she says. “Now when they count us, count him first.” He sleeps between you and Moth, burning hot.','fenn',{felt:1}],
    ['Take him on as a drover',1,'Fenn earned his share','His first work is to bring a little herd down to the river. At dusk he comes in walking, his feet raw. Every animal is with him. He will remember that you waited up.','drover',{}, {hay:3}],
    ['Find his family in the reeds',2,'Fenn went home by water','In the reeds lives a company that feeds the herons, all of them very dark around the eyes, all answering to the name of Fenn. “Our children,” one says, “have a habit of spilling over.”','reedGift']
  ],[
    'Two chimneys',
    f=>'Moth wants to take a house of his own and go south. '+(f.flags.pearl?'Pearl is tall enough now to carry an adult and a bag of salt.':f.flags.bird?'Every evening a long white shape goes past in the sky just after sunset.':'The Pot riders have a mare so tall they need a ladder to comb her.')+' Your mother says there is only one chimney. You have a saw.',
    ['Cut the chimney lengthwise',0,'Two fires shared the draught','Together you build two backs out of clay. Whenever the wind shifts, far away in the other house somebody coughs. On your last evening your brother’s smoke comes to you smelling of roast goose.','half'],
    ['Keep it whole',1,'Moth went south in the cold','Moth rides off. At the turning he hangs his coat on a stake so your mother will think he is waiting for her until you can get her indoors. In a fall of snow the arms fill out as though a person had put it on.','cold'],
    ['Knock it down and read the soot',2,'The black line became our road','A dark line carries clean across the back of the brick. It is so like the river on the night your mother came home that you lay the pieces out on the grass. Moth takes a tracing on the sole of his boot.','soot']
  ],[
    'Children of the other house',
    f=>'After a winter of travelling east you meet a tall girl named Sec who says she is Moth’s daughter. '+(f.flags.half?'She has his half of the chimney. Your cook tastes the soot and recognises the geese.':f.flags.cold?'She has his coat. The sleeves have been patched with cloth from a strange city.':'In her pouch is a map drawn on the sole of an old boot.')+' She wants you to send twenty riders to drive the salt cutters out of the south.',
    ['Ask the cutters to eat with you',0,'We drew the salt line together','The cutters take the walk in bare feet. They agree to leave a crossing as wide as twenty men. Sec agrees to let them keep what sticks to the soles of those men’s shoes.','treaty',{milk:2}],
    ['Drive the cutters back',1,'We rode behind Sec','By the time your party reaches the first pans, the cutters are over the ridge. Sec walks from pit to pit, filling each with a handful of the topsoil they scraped away. Her hands are bleeding when she finishes.','war',{}, {oxen:1}],
    ['Go around by the low water',2,'We broke the old ford open','You take a spade to the banks. Under the silt there are stones laid edge to edge like the teeth of a comb. Sec sits in the stream and cries. “He could have come back,” she says.','ford']
  ],[
    'The tax on shadows',
    f=>'A surveyor sets a strip of paper across your march. On it he intends to trace and charge for the size of every passing shadow. '+(f.flags.war?'Sec has a stone in each hand.':'Sec has her small son up on her shoulders where he can see over the line.'),
    ['Put the wagons end to end',0,'We paid for one shadow','With the sun low the whole household makes a single long shape like a dark snake. The surveyor works out the area. When he is done a little boy asks who is paying for his shadow.','hitch',{}, {},'Ox teams bring up to 2 extra hay per crossing.'],
    ['Steal the surveyor’s paper',1,'We took the blank map','At full gallop the paper pulls you half out of the saddle. It streams out behind you for miles, narrow as a road, white as milk. The children learn to draw on it by kneeling on the moving carts.','paper'],
    ['Pass in moonless dark',2,'We learned to see by ear','You lead the animals in pairs. At the narrowest place an old mare stops and will not go on. After sunrise you can see why. Her muzzle was over a crack in the earth deep enough to drop a house through.','ear']
  ],[
    'Horses above the water',
    f=>(f.flags.pearl?'Pearl, very old now, has gone out into the lake.':f.flags.sold?'The white mare of the Pot has run away into the lake.':'A flying horse has come down on the lake.')+' Where her feet touch the water white things gather, each no bigger than a seed. A woman on the bank throws out a scarf and pulls in a thousand little horses. Sec reaches for your hand.',
    ['Carry them in the milk cart',0,'All the wagons had horses','You stop at every door. People come out with boxes, cloths, cupped hands. Nobody ever has to fetch a pail, after this, without a little horse to ride.','gifts',{}, {mares:3}],
    ['Save the finest for the games',1,'The youngest horses raced','They go off like sparks and come back with silver on their noses. The track is the width of the kitchen floor, the only place the old folk can be sure of an excellent view.','bow',{}, {},'An extra wind in every mounted contest.'],
    ['Drive the old mare ashore',2,'The white mare came to land','You ride up to the saddle in water. She comes out beside you. In the soft flesh under her neck is an old scar the exact shape of a stork’s bill. By the next morning she is gone, leaving the water clear.','scar']
  ],[
    'A marriage in late snow',
    f=>'Sec and your closest friend Orra want to marry. To do it by the old law they must race in opposite directions round the winter country and come back on the same day. '+(f.flags.ear?'You can hear a great opening in the ice.':'The river is turning dark under the ice.')+' Both riders have asked you privately to delay the other.',
    ['Bring the wedding inside',0,'The house went round the riders','They sit back to back while the entire household files round the tent in fur boots with little bells on. At the end of the procession Orra has fallen asleep. Sec carries her in alone.','house'],
    ['Ride beside them in relay',1,'They came in at the double','You turn at the wall and meet Sec coming round the high side with frost white on her sleeves. Two nights later you are in the doorway when the two of them come round the hill and see each other.','relay'],
    ['Ask the river for a wedding road',2,'The river drew a ring','A floe breaks off under the weight of the two horses and turns slowly once around. The boy with the drum has the presence of mind to strike it just as they touch shore together.','ring']
  ],[
    'A year of barley dust',
    f=>'The first threshing houses have gone up on the line where your grandparents once tied their horses. '+(f.flags.treaty?'The salt cutters are among the new farmers.':f.flags.war?'A guard on a tower raises a little flag when you pass.':'The new fields run all the way to the ford.')+' When the threshers beat out the grain, a long white dust floats over the pasture and the ewes begin to cough.',
    ['Start a common granary',0,'We put up the public bins','The key passes between farmer and rider every new moon. The old men meet at the door to make sure the other side is not cheating. By winter they are sharing one stool.','fair',{felt:2}, {},'Safe crossings earn 3 coins.'],
    ['Charge the farmers for grazing',1,'There was a price on grass','Your chalk marks hold for nearly a year. The first person to pay for trespass is a child following a hoop. You hang the little brass penny over the door.','fees',{}, {milk:4,hay:4}],
    ['Flood the northern fields',2,'The old meadow came back','Once the river is in, the grain falls flat. In the empty spaces next spring a yellow clover comes up. On the first hot day the whole plain smells of honey. The thresher’s children leave for the city.','meadow',{}, {},'Plant clover across the north. Each new meadow gives 3 grass before grazing.']
  ],[
    'The white road',
    f=>(f.flags.paper?'On the back of the old stolen paper ':'Under the long cloth at Cloth City ')+'you find a road drawn from your camp to an empty room. Someone has written the names of all your children in the room, in an exceptionally careful hand. The youngest has drawn a horse beside hers.',
    ['Build a school on wheels',0,'Letters came with us','The children learn writing in the jolting of the cart. Their letters have spare legs and urgent tails. A woman says her name looks ready to get up and come home.','school'],
    ['Send the children to town',1,'They learned the town’s measure','They come back wearing trousers of an ungodly colour, their pockets full of instruments for measuring things you would have sworn could not be measured. Your middle son can set a bone.','measure'],
    ['Follow the ink road',2,'We slept below the grass','For three days you seem to go downhill. For three nights you hear the hooves of other horses directly over your head. Each hoofbeat brings a little rain of soil into your mouth.','below']
  ],[
    'The empty stirrup',
    f=>'A riderless horse keeps station on the left of your train. '+(f.flags.fenn?'The cord round its neck is your great-grandmother’s counting line.':f.flags.drover?'Its saddle blanket bears the mark of the drover Fenn.':'There are still wet reeds in the stirrup.')+' At evening a man gets down out of the empty air. His face turns some of the old people quite pale.',
    ['Set another bowl out',0,'Fenn sat with the living','He eats until dawn. Where he sits, the light from the fire goes straight through him and casts a shadow on nothing at all. The old folk take turns sitting opposite, telling him what they have been up to.','guest',{milk:1}],
    ['Ask for the roll of the missing',1,'We took the hundred names','He recites them all in a rush, as though afraid of being interrupted. There are still echoes in the rafters when you go to bed. In the morning your eldest has written every name down.','names'],
    ['Hold his stirrup',2,'We gave the dead a road','When you stoop for him to mount, you see a green light shining through the grass. In the reflection on the bit you see a country, all of it upside down, and a great number of horses waiting.','green']
  ],[
    'The famine gate',
    f=>(f.flags.fair?'The public bins have been emptied in the night.':f.flags.fees?'People are hammering on your door with the old grass receipts.':'The people who left the northern fields are coming back.')+' You are old enough to be the person people stare at when they have finished speaking. Beyond the gates the scrub goes on forever.',
    ['Open the winter stores',0,'Our hungry winter was short','The old women make soup. When they have finished with everything a person could reasonably put in soup they start on the strings of the bags. By the time it comes to the ropes there are shoots in the snow.','soup',{hay:2}],
    ['Ride out in search of work',1,'We took the governor’s salt','You ride for the governor in a coat with brass buttons. You come back with salt meat for all and a paper signed by your hand promising a rider every winter.','guard',{}, {hay:3},'The guard sends a remount after each winter.'],
    ['Head into the scrub',2,'We dug where the deer dug','At first you think they are after roots. Under the roots is a floor of white stone. Under the stone is a cistern still full of clear, sweet water. Someone has left a cup on a string.','cistern',{}, {},'Sweet water brings 2 milk each crossing.']
  ],[
    'The last chimney bearer',
    f=>'When they bring you the chimney, you recognise it at once. '+(f.flags.half?'It has two backs and a crack down the middle where someone has fitted it together.':f.flags.cold?'Moth’s old coat has been wrapped round it to keep it from chipping.':'Each piece has the mark of a road on it.')+' They want to put it on a plinth at the edge of the city. There is a stork standing on it.',
    ['Make a kitchen of the plinth',0,'We fed the visiting crowds','In the first week you find you know far more people than you thought. By the third you are giving directions to strangers in a language you didn’t know you spoke.','kitchen'],
    ['Take the chimney and run',1,'They chased us with the plinth','The plinth, mounted on its little cart, comes rolling behind at a great rate. It runs away from its keepers on the first slope. You hear it go into the river with a sound like a cupboard falling over.','run'],
    ['Tell them to ask the bird',2,'There was a nest on the monument','The stork puts down one stick. The official at the foot of the ladder writes this down. After the eighth journey she puts the book away and starts looking for sticks.','nest']
  ],[
    'A letter from the far side',
    f=>'A letter sewn into a saddle comes addressed to you by the name of Iven. '+(f.flags.school?'Even the little ones can read it.':f.flags.measure?'Your cousin in the city reads the numbers along the edge.':'The words keep moving when the wind blows.')+' “Come and fetch me. I have carried your house long enough.” There is a black feather caught in the seal.',
    ['Send the whole household',0,'No one was left behind','The first cart stops at the edge of the world. By the time the last one draws up you can see your own smoke coming towards you from the other side. The children wave at themselves.','whole'],
    ['Race the letter back',1,'We ran against the light','On the third day you overtake the shadow of a tall bird. For a few moments, hooves flying, you ride in the cool of that shadow. You fling the letter up into the air. A black foot catches it.','fast'],
    ['Open the seal under water',2,'The black feather took root','In the water the feather unfolds like the plan of a town. Each barb is a row of houses. In one of them a boy is losing his grip on a very heavy chimney.','feather']
  ],[
    'What the stork carried',
    f=>'The stork comes down at last. Under each wing is a house. Between its toes is the pale line of a road, wound so tight into the flesh that it has disappeared in places. '+(f.flags.scar?'You remember the scar on the mare’s neck.':'The string twitches at the sound of your voice.')+' The bird is trying to land without dropping anyone.',
    ['Catch the houses on felt',0,'Two roofs came down softly','The people fall first, tumbling and shouting into the wide sheets. The first person to find her feet is a small girl with a tin plate in her hands. She looks around and hits it once, very hard.','landed',{felt:2}],
    ['Loop the road over a saddle',1,'Our horses towed the world','The herd stretches out in one long line. For years afterwards old riders will lay a hand on a mare’s shoulder and tell you how the muscles stood out that day. The bird, unburdened, flies straight up.','towed'],
    ['Cut the line',2,'The road went free','The line snaps up. For a moment the houses are very small against the sky. Then everywhere you look houses are settling into the grass, with little shocks you can feel through the soles of your feet.','free']
  ],[
    'The song about tomorrow',
    f=>(f.flags.guest?'At the left of the train Fenn steps down from the air.':f.flags.names?'The hundred names are sung in the order they were given to you.':'An old rider asks for quiet.')+' At the mouth of the house a young man waits to hear what he should do. He carries a chimney in his arms. He has a stork nesting in his hat. When you ask his name he tells you yours.',
    ['Invite him in',0,'We made a home of the telling','He steps across the threshold and you have the extraordinary sensation of coming in from a cold night. Every mouth opens on the same word and for once everybody is home.','doors'],
    ['Put him at the head of the file',1,'We rode beyond the song','He grins like a fool, scrambles up behind the first rider and nearly loses his hat. Off you go, one wheel creaking, the morning lying open like a book with nothing written in it.','forward'],
    ['Trade places',2,'We left the end open','You take the chimney from him. It is warm, and almost impossibly heavy. From the nest in your hat comes a little rattle of greeting. A person on foot is coming up the road towards you.','return']
  ]
]
const heirs=[
  [
    ['Lime','Iven’s daughter, who has been waiting years to be let loose with a knife.','scout','She sharpens the point of a stick against her knee and draws her way out of the valley.'],
    ['Dot','The keeper of all the newborns. She was born in a saddlebag during the long crossing.','herder','She has worked out what a newborn sees first and goes round putting bright things in the straw.'],
    ['Jory','The quietest of the cousins, carrying a drum as big as he is.','caller','He puts his ear against the chimney. When he speaks, far off, another voice answers.']
  ],[
    ['Yarrow','Sec’s son, whose first tooth came through on the day of the wedding.','caller','He can talk with a bit between his teeth. He will demonstrate this at any excuse.'],
    ['Silt','An adopted niece who keeps three kinds of soil in a bag to smell when she misses home.','scout','She has already found three tracks through the winter wall. One of them is wider than the wall is long.'],
    ['Len','The last of the goose keepers, trying to get used to larger animals.','herder','The cattle come to his call with a peculiar, waddling haste.']
  ],[
    ['Vetch','The twin who went into town and came back with an anvil.','herder','For the first week he makes nothing but shoes for horses that have been standing lame.'],
    ['Penny','The twin who stayed at home and speaks seven languages.','caller','She prefers the one she learned from the visitors who never took their boots off.'],
    ['Aster','A stranger caught cooking supper in the empty house.','scout','There was food enough for everybody. None of you ever asks how Aster knew.']
  ]
]
const talents={scout:'Save 1h per ride.',caller:'Begin each life with a gift of goodwill from all hosts.',herder:'Gain 2 hay and 1 milk after each crossing.'}
export function verseText(f){
  if(f.inherit)return 'The house goes to the next rider. Your customs, possessions and unfinished business go with it. Choose whose life to sing.'
  const [name,text]=verses[f.turn]
  return name+'\n\n'+(typeof text==='function'?text(f):text)+'\n\n'+stocks(f)+'\n'+forecast(f)
}
// A flood can change this very crossing, including its risk preview.
function flood(f){
  for(let i=0;i<4;i++)if(!f.planted.includes(i)){ f.planted.push(i); f.fields[i]+=3 }
}
function remember(c,flag,line,k){
  const f=c.f
  f.memories.push({who:f.rider,line,where:name(f.at),k})
  f.flags[flag]=true; custom(f,k)
  if(flag==='seam'||flag==='soot'||flag==='below')f.flags.map=true
  if(flag==='meadow'){ flood(f); garden(c) }
  if(flag==='measure')c.give('herb',4)
  if(flag==='kitchen')c.give('bread',4)
  if(flag==='gifts')f.friend[0]+=2
  if(flag==='sold'||flag==='treaty')f.friend[0]++
  if(flag==='war')f.friend[0]--
  if(flag==='school'||flag==='names')f.friend[2]++
  if(flag==='scar'||flag==='ring')f.friend[1]++
}
function conclusion(c){
  const f=c.f
  c.mark('saga','Carried the house across four lives'); c.give('nomadSong')
  const best=f.values.indexOf(Math.max(...f.values))
  c.log([
    'People on the steppe still leave one bowl turned up beside the others. It is the oldest rule of the house. You may come to it from any direction and still be in time for supper.',
    'Far out to the west there is a place where twenty trails come together and a hundred go out. People call it the mark of your house. No two maps show it in the same place.',
    'One night a year all the doors in the city are left open. What comes in that night goes through without paying. In the morning there is fine green dust on the thresholds.'
  ][best]+'\n\nThe chimney bearer gives you the song on a strip of felt. You can still ride the plain, settle old promises and lead the herd through new seasons.')
}
export function pass(c){
  const f=c.f
  moveHerd(c); changeHorses(c)
  if(f.talent==='herder'){ f.hay+=2; f.milk++ }
  f.turn++; checkTerms(c); f.page=''
  if(f.turn===16)conclusion(c)
  else if(f.turn<16&&!season(f)){
    f.inherit=true; f.page='verse'
    c.mark('life'+age(f),'Sang the life of '+f.rider)
    c.log(['','When Iven dies the family sew two handprints into the felt of the roof, one at either end.','They leave the saddle upside down on the last mound of earth so the rider can see the worn place underneath.','The last thing you remember is the little dog trying to get its cold nose under your hand.'][age(f)])
  }
}
export function verse(c,add){
  const f=c.f
  if(f.inherit){
    heirs[age(f)-1].forEach(([who,whoText,talent,text],i)=>add('heir'+i,'Follow '+who,{group:'Inheritance',hours:0,hint:whoText+' '+talents[talent]},()=>{
      f.rider=who;f.talent=talent;f.inherit=false;f.page=''
      if(talent==='caller')f.friend=f.friend.map(n=>n+1)
      c.log(text)
    }))
    return
  }
  for(const [i,[label,k,line,text,flag,price={},gifts={},bonus='']] of verses[f.turn].slice(2).entries()){
    const projected={...f}; pay(projected,price); grant(projected,gifts)
    if(flag==='meadow'){
      projected.planted=[...f.planted]; projected.fields=[...f.fields]
      flood(projected)
    }
    const risk=crossing(projected).lost
    add('answer'+i,label,{group:'Remember and cross',hours:8,disabled:enough(f,price),
      hint:join([schools[k],describe(price)?'Spend '+describe(price):'',describe(gifts)?'Gain '+describe(gifts):'',bonus,risk?'Lose '+risk+' head at crossing':'Safe crossing'])},()=>{
      pay(f,price); grant(f,gifts); remember(c,flag,line,k); c.log(text); pass(c)
    })
  }
}
export function song(c,add){
  const f=c.f
  for(const i of [0,1,2])if(!law(f,i))add('law'+i,'Adopt '+schools[i],{group:'Customs',hint:motto[i]+' '+practice[i],disabled:f.values[i]<3?'Needs 3 memories':f.laws.length>=Math.min(3,1+age(f))?'Wait for the next life':''},()=>{
    f.laws.push(i); c.log('By the fire that night the oldest child sings the new rule first. “'+motto[i]+'”')
    if(f.laws.length===3)c.mark('three','Made a house for three customs')
  })
}
export function songText(f){
  const rows=schools.map((s,i)=>s+' · '+f.values[i]+(law(f,i)?' · '+practice[i]:''))
  const lines=[]
  f.memories.forEach(({who,line,where},i)=>{
    if(i%4===0)lines.push(who)
    lines[lines.length-1]+='\n'+line+' at '+where+'.'
  })
  if(f.retired.length)lines.push('The retired herd · '+f.retired.slice(-8).join(', '))
  return rows.join('\n')+'\n\n'+lines.join('\n\n')
}
export const verseName=f=>f.inherit?'Choose the next rider':f.turn<16?verses[f.turn][0]:'Strike camp'
