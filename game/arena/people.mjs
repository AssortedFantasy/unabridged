// Athlete data. The four marks are Feet, Hands, Arc, Guard, each 1–6.
// All counters, conditions and training are stored separately in a club.
export const traits={
  quick:['Jackrabbit','Drives three posts without the extra long-run penalty.'],
  high:['Kite','Shots from three or four posts away gain 15%.'],
  close:['Stoker','Shots from on top of the chimney or one away gain 12%.'],
  relay:['Spindle','Receiving or throwing a pass adds 7%. Two Spindles stack.'],
  coal:['Coal hand','Gain an extra heat the first time this runner receives in a possession.'],
  rooted:['Anchor','Defending on the target post cuts another 10%.'],
  teeth:['Biter','A wrap has half the usual foul risk.'],
  fence:['Heron','A chimney block reaches one post farther without penalty.'],
  quickdraw:['Poacher','The first shot after a change of possession gains 11% if taken immediately.'],
  eager:['Fired up','Shots and drives gain 8% while trailing.'],
  nurse:['Second wind','Recover 2 breath whenever idle instead of 1.'],
  air:['Whistle ear','Successful passes to this runner buy a fifth play, once a possession.'],
  twin:['Shadow','When marking a receiver, protect both the receiver and the neighbouring posts.'],
  throw:['Catapult','Throw long passes without a distance penalty.'],
  iron:['Tin legs','Ignore the tiredness penalty to Feet and Guard.'],
  scout:['Reader','While on the field, show which of the two attacking plans the rival chose.'],
  wool:['Fleece','Ignore weather penalties on drives, shots and passes thrown.'],
  quiet:['Friend of crows','No crowd penalty away from home. +5% to shots at home.'],
  rope:['Climber','A successful drive ends one post closer to the next chimney position.'],
  spark:['Magpie','Recover loose shots ahead of rivals up to one post nearer.'],
  ice:['Ice eyes','+15% in a cup tiebreak. +8% to last-play shots.'],
  ox:['Screensetter','A screen adds 17% instead of 10%.'],
  bluff:['Fox','When a body check misses, take back 2 breath.'],
  turn:['Hinge','Passes sent to a teammate on the chimney score +12% accuracy.']
}
export const athletes={}
export const skillLabels=['Feet','Hands','Arc','Guard']
export function person(id,name,stats,trait){
  athletes[id]={id,name,base:stats.split('').map(Number),trait}
}
person('me','You','4433','eager')
person('echo','Echo','3333','twin')
person('kit','Kit Lark','3543','relay')
person('oak','Oak Tallow','2346','rooted')
person('evi','Evening','4353','high')
person('gull','Gull','5432','quick')
person('nan','Nan Zinc','3425','nurse')
person('flue','Flue','4344','close')

export const clubs={}
function club(id,name,at,style,players,song,cheer,jeer,ritual,ground){
  const roster=players.map(([n,stats,trait],i)=>{
    const key=id+i
    person(key,n,stats,trait)
    return key
  })
  clubs[id]={id,name,at,style,roster,song,cheer,jeer,ritual,ground}
}
export const styles={
  weave:'Build heat with passes before shooting.',
  hunt:'Shoot early, even from the far side of the ring.',
  run:'Carry the ball into the chimney’s path.',
  grind:'Wrap hard and run down the possession clock.',
  guard:'Sit on the chimney and deny the finish.',
  read:'Mark the best receiver. Try to exploit the long shot bonus.',
  storm:'Spend breath freely to drive fast and pressure the carrier.',
  mix:'Play the odds. Switch between close shots and relays.'
}
club('law','Court Ushers','court','guard',[
  ['Page Pep','3445','ice'],['Fallow','2356','fence'],['Old Seal','4542','coal'],['Writ','5443','quiet'],['Bailiff','3345','teeth']
],'A knock on the benches. The galleries rise for each side in turn. Only the children are allowed to laugh.',
'“All rise! All rise! The honourable ball!”','A paper aeroplane made from your previous conviction lands in goal.',
'Weigh the club seal on both palms.','The Last Court’s entire front row sits backward. Fifty judges watching their own faces in the gallery mirrors.')
club('salt','Brine Barrels','coast','run',[
  ['Clam Pat','5432','rope'],['Petrel','4334','quick'],['Sal Roe','3533','throw'],['Bailer','2444','fence'],['Whisker','4324','bluff']
],'A boat’s crew in blue and white rolls an empty barrel along the top rail. It thumps like a second heart.',
'“Round she goes! Bottoms up!”','A little tide of nutshells laps at your ankles.',
'Ride the blue barrel to the turnstile.','During storm season the Brine stand is the only dry place in Shingle Bay. The season ticket floats.')
club('ice','Cold Sisters','frost','grind',[
  ['Nera','3455','ice'],['Lace','4435','teeth'],['Nori','4444','wool'],['Bone Pin','3544','relay'],['Scree','3445','iron']
],'Hundreds of little hand mirrors open like wings. The supporters are trying to send sun down to the players.',
'The grass goes white with light. A grounded star.','A cold spot opens up around you, exactly your shape.',
'Pass the sunlight back to the upper stalls.','The Sisters cut a new stand every winter. In the walls are the dim shapes of spectators who came to the wrong game.')
club('post','Last Letters','ink','weave',[
  ['Nibs','3544','relay'],['Pounce','3543','air'],['Apostrophe','3454','turn'],['Harriet Wax','4543','coal'],['Courier','5433','quick']
],'Six thousand people are writing the match report on one sheet of paper. Each spectator can see only the last word.',
'The press drums out the score in great black bursts.','A blot the size of a goose egg drops on your number.',
'Add a word to the travelling report.','They print the terrace numbers backwards. Those sitting on the far pier read them in the waves.')
club('eels','Lantern Eels','under','hunt',[
  ['Filament','3354','high'],['Inkwell','3444','spark'],['Pitch','4255','quickdraw'],['Lantern Joe','3543','throw'],['Quay Ghost','4353','quiet']
],'Down go the wicks. The only lights left are four numbers stitched in phosphorescent thread.',
'Thousands of lamps flare up in the exact pattern of the winning throw.','The gallery sings the part of a tune you can never remember.',
'Light a stranger’s lamp from your wick.','The Eels play over deep water. On nights of great attendance a shoal gathers below and cheers for the other side.')
club('bones','Pocket Giants','bone','storm',[
  ['Axe Head','5434','quick'],['Long Tom','4544','bluff'],['Molar','3426','iron'],['The Calf','5443','eager'],['Whetstone','3354','rooted']
],'A tall woman in the third row carries her husband on her shoulders. He has their children on his. On a tiny cushion at the top sits a mouse.',
'“Louder for the little ones!”','A mouse holds up a small but quite legible insult.',
'Take the bottom place in the family tower.','The stadium is built into the rib cage of the last giant. During injury time it draws a breath.')
club('glass','Glass Does','glass','read',[
  ['Crack','4553','high'],['Antler','3445','twin'],['Willow','4553','relay'],['Third Dawn','4444','scout'],['Bead','4345','quiet']
],'The first cheer comes from the reflections. A split second later the terraces catch up.',
'Faces in the pitch turn up like flowers.','Your own reflection snatches the ball out of the air and kicks it into a pond.',
'Teach your reflection to swear allegiance.','The Does sell a half-price seat for your reflection. They insist the reflection enjoys a better view.')
club('tea','Travelling Teapot','steppe','mix',[
  ['Tinker','3433','nurse'],['Spout','3343','close'],['Leaf','4333','relay'],['Tin','3334','iron'],['Cakes','3432','eager']
],'The band is a family of five. The piccolo is still growing into his hat.',
'The teapot whistles a third above the crowd.','The kettle boils over in the cheap seats.',
'Hold the baby while her father plays a solo.','Their travelling hearth has a seat for anyone willing to carry a piece of it to the next village.')
club('brass','Foundry Princes','brass','guard',[
  ['Boss Bell','3456','fence'],['Stamp','4545','teeth'],['Castoff','4454','coal'],['The Foreman','4545','twin'],['Union Jack','5553','high']
],'Every works whistle in the Ninth Borough blows at once. Slowly the great wheels start to turn.',
'The turnstiles spin. Men in iron hats beat a marching time.','Chalk on the wall declares a very short strike in your honour.',
'Lend your weight to a shift change.','The Princes’ ground occupies the floor of a huge gear. Players skip carefully over the missing tooth.')
club('crown','King’s Kitchen','spire','weave',[
  ['Wine','4554','relay'],['Honey','5454','turn'],['Knife','4455','fence'],['Velvet','4545','air'],['Potboy','5544','quick']
],'A man in a strawberry suit opens the royal box. He is followed by a silver spoon, two ears of corn and a child with a great deal of clotted cream.',
'“Another helping!”','The spoon scrapes ominously at the bottom of the box.',
'Offer the last spoonful to the losing side.','The King promised every league a ground. The Kitchen got the roof. The pastry cooks still have to dodge the substitutes.')
club('night','Yesterday’s Stars','clock','hunt',[
  ['Tomorrow','4564','high'],['Yesterday','5455','ice'],['Noon','4555','quickdraw'],['Half Past','4456','rooted'],['Tonight','5554','relay']
],'Someone has brought an old recording of the greatest crowd ever assembled. They fall silent to hear themselves at much younger ages.',
'You can hear a grandfather bawling in a child’s voice.','An entire section clears its throat at the memory of this game.',
'Put your voice in the old recording.','In the Meridian the retired greats play their best season forever. Buying a ticket puts a year back on their contracts.')

export const league=['us','salt','law','ice','post','bones','glass','eels']
export const team=(id,f)=>id==='us'?f.title:clubs[id].name
export const full=id=>athletes[id].name
export const nick=id=>id==='me'?'You':full(id).split(' ')[0]
export const region={}
function sign(id,name,base,trait,at,fee,ask,voice,ambition,goal,success){
  person(id,name,base,trait)
  region[id]={at,fee,ask,voice,ambition,goal,success}
}
sign('pip','Pip Nothing','3534','scout','vine',2,
  'Hire a reader of shoulders','“Everyone points at the person they’re going to pass to. Even if they’re pointing with a toe. Especially then.”',
  'Read three steals or blocks','stops','Pip has sketched the losing plays on his cuffs. By supper copies are going round the youth sides, each carefully signed with an X.')
sign('wren','Wren Seven','5343','air','sky',4,
  'Borrow an extra whistle','A little brass bird sits at the base of Wren’s throat. “If I get excited it sings. The referee thinks he’s blown early and lets us carry on.”',
  'Make three assists','assists','Wren puts the bird on your collar for a moment. It repeats every beautiful thing ever shouted about a pass. It has a very small repertoire.')
sign('gran','Granny Half','2544','coal','mine',3,
  'Sign the old furnace tender','“People ask how old I am. I say I was there when the first lump of coal caught. We all took turns warming our hands.”',
  'Catch five passes','catches','Granny opens her fist. Embedded in the palm is a little black stone, warm as a live mouse. The club furnace will never go out.')
sign('eck','Eck of the Tide','3445','spark','rim',3,
  'Recruit a beachcomber','He hefts the ball, listening for the sound of something moving inside. “Thought so. There’s a tide in it.”',
  'Claim three rebounds','boards','Eck lays the ball beside a conch. A long slow wave passes down the changing room, lifting the boots and dropping them gently into pairs.')
sign('mos','Moss Pilgrim','2455','fence','ruin',3,
  'Call a keeper from the wall','He disentangles his long green arms from the wall. A pigeon lands on each hand. “Sometimes I think I could keep out the rain itself.”',
  'Stop three plays','stops','He folds himself around the goal in his sleep. When it rains, the sparrows all gather under those extraordinary elbows.')
sign('granite','Little Granite','4326','iron','red',4,
  'Recruit a runner of hot roads','“Had the smith cast me feet in the old pattern. Can’t feel the pavement any more. Can’t tell a goal from thunder unless somebody tells me.”',
  'Win three tackles or blocks','stops','The smith has cut the word GOAL in each instep. The first time the stands shake it comes up through the soles, letter by letter.')
sign('bess','Bess Candle','4354','ice','fen',4,
  'Sign a penalty specialist','Bess sets up a row of candles and stares until the wicks all bend her way. “You can do it with a goalkeeper if you take your time.”',
  'Score four goals','goals','Bess blows out four candles with one throw and gives the stubs to four friends in the cheap seats. A red light stays on in the marsh all night.')
sign('boy','Nobody’s Boy','4543','bluff','inn',2,
  'Offer a teenager his first strip','“My mum’ll pay the train fare if you promise not to let them give me a nickname.” He checks the spelling of Nobody’s Boy with great care.',
  'Carry the ball five times','runs','A letter arrives addressed to SOMEBODY’S BOY. It contains a train ticket home and a second one back to the ground.')
sign('fei','Fei Anchor','3544','turn','jade',3,
  'Meet the canal playmaker','She sells paper boats to the sailors. Each boat will carry exactly one message to the person you’re looking for on shore.',
  'Complete six passes','passes','A fleet of paper boats comes down the gutter outside the club. Each brings a single word of thanks from the sailors’ families.')
sign('oriel','Oriel Thread','3454','quiet','court',4,
  'Recruit a former royal singer','“The hecklers once threw me a cabbage. I sang the next verse to it. They sent butter and salt.”',
  'Score four goals','goals','She accepts the cabbage as a co-star and demonstrates a duet. Every little boy in the gallery starts saving up for a cabbage of his own.')
sign('litt','Little Big','5335','ox','bone',4,
  'Make room for a small giant','He pulls a folding stool out of a waistcoat pocket and offers it to you. “I like to talk to people on their own level.”',
  'Appear in three games','games','The stool has three new notches under the seat. “One for every time I forgot to look down.”')
sign('poll','Poll Rain','4444','wool','frost',4,
  'Offer a woolly striker a shirt','You need to lift the fleece in handfuls to find the fastening on her boots. She rolls her eyes. “I used to have a contract with the spinning guild.”',
  'Carry the ball five times','runs','Poll pulls the season’s first spare jersey straight off her shoulders. The wool is already in the club colours.')
sign('beck','Beck Arrow','3354','high','high',3,
  'Scout a bowyer without a bow','His fingers still crook round an invisible string. The first throw travels the length of the pass. It comes back on the next gust.',
  'Score twice from long range','long','Beck sets a ball on a high stone, steps back and lets the wind have a try. It takes three attempts, but it gets there.')
sign('ivo','Ivo Tin','4425','teeth','brass',3,
  'Sign a hard tackler','He comes recommended by five rival dentists. “It’s true. Wonderful people. Send me a calendar every year.”',
  'Stop three plays','stops','A parcel arrives from the five dentists. Inside is a little silver cup with a lid in the shape of Ivo’s one remaining tooth.')
sign('sun','Kite of Noon','5443','quickdraw','sun',3,
  'Challenge the midday runner','She races her own shadow down the souk at noon, the one time of day she can give it a decent start.',
  'Score four goals','goals','The fourth goal is a little late. Her shadow has already taken the ball to the halfway line and is waving impatiently.')
sign('moth','Moth Fern','3544','throw','orchard',3,
  'Sign the orchard messenger','She throws an apple into a tree. Next autumn it lands neatly in your hand. “That was my slow one.”',
  'Complete six passes','passes','Moth throws the last ball into the branches. Somewhere in the fruit that grows next year there will be a little patch of stitched leather.')
export const targets={games:3,stops:3,passes:6,goals:4,boards:3,catches:5,assists:3,runs:5,long:2}
export const locals=['kit','oak','evi','gull','nan','flue']
export function build(f,id){
  const x=athletes[id],bonus=f.work[id]||[0,0,0,0]
  const base=id==='me'?f.profile:id==='echo'?f.mirror.stats:x.base
  return {id,stats:base.map((v,i)=>Math.min(6,v+bonus[i])),trait:f.traits[id]||(id==='echo'?f.mirror.trait:x.trait)}
}
export const grades=x=>x.stats.join('/')
export const describe=x=>grades(x)+' · '+traits[x.trait].join(' · ')


// Signed players keep their real ID and career. The apprentice replaces
// them on their old team, including all remotely simulated fixtures.
const school={
  law:['Pigeon Clerk','3454','scout'],salt:['Shellback','4434','quick'],
  ice:['Skate','4434','wool'],post:['Stamp Pad','3543','relay'],
  eels:['Trap Light','3444','spark'],bones:['Milk Tooth','5433','iron'],
  glass:['Left Hand','4354','twin'],tea:['Saucer','4333','close'],
  brass:['Bellows','3445','rooted'],crown:['Crumb','4444','turn'],
  night:['Ten To','4544','high']
}
for(const [k,line] of Object.entries(school))person('young'+k,...line)
export function clubRoster(f,k){
  const signed=f.transfers?.[k]
  return clubs[k].roster.map(id=>id===signed?'young'+k:id)
}
export const guests={}
function guest(id,name,stats,trait,mark,hint,part,text){
  person(id,name,stats,trait)
  guests[id]={mark,hint,part,text}
}
guest('ada','Ada Felt','2535','scout','cards:lesson','Beat Ada at Nine Crossings.','Read one extra call.',
  'Ada lays the four little portraits out in a line. “Those are my runners. I need to see these two next to each other.” At her first practice she numbers the corners of everyone’s collar.')
guest('wood','Hester Wood','3553','ice','cards:drafter','Beat Hester in the Widow’s Draft.','Penalty takers gain 10%.',
  '“My husband and I had a way of settling a drawn argument. Twelve paces apart with a tea tray each.” Hester takes a chipped tray out of a bag. You can just about see where the handles used to be.')
guest('swift','Olive Swift','5344','air','cards:registry','Restore the ferry inquiry.','Runners get one additional substitution.',
  'Della has sewn an extra pocket into Olive’s dress. On the first day of practice she gets a complete change of strip in there and draws it out at half-time, smooth as water.')
guest('rue','Rue','4434','wool','core:home','Bring the woodcutters home.','Team ignores sleet and hail on tour.',
  'Rue insists on bringing the little brass depth gauge she used to check tree roots. She finds a loose post in the ground and gets it fixed before a player breaks a foot.')
guest('otto','Oto','6235','iron','road:bride','Stand up for Oto at Longhair.','Each runner’s first long drive costs one less breath.',
  'The objection goes up at once. Four legs! Maud produces a copy of the rules. The rule says four pairs of boots a side. Oto takes his shoes off and hands them to his husband.')
guest('zet','Zet','4543','rope','road:lover','Take Zet to meet her bride again.','Overworked players recover from soreness before kick-off.',
  'Her fingers find the little knot in the tendon at the back of the heel. She unties it as easily as if it were a loose plait. “First field sport I’ve seen with so much sitting down.”')
guest('bea','Bea of the Barley','4445','rooted','lists:champion','Win the Six Boards Cup.','Defenders gain 5 points on checks.',
  'The practice yard sits on an old river bridge. Bea is delighted at how often the children have to be fished out of the water. “The ones who stay dry are the ones who haven’t tried to move yet.”')
guest('hip','Hip','3445','quiet','stage:friend1','Earn Hip’s trust on stage.','Cut away crowd pressure by 6.',
  'Hip watches the home end very carefully. “When everyone you know is liable to start crying at the same time, you learn to hear it coming.”')
guest('orris','Orris','4354','ox','stage:friend0','Earn Orris’s trust on stage.','Screens are worth an extra 6 points.',
  'Orris brings a carpenter’s square. He measures the gaps between the players, makes a few marks in chalk and shows the whole team how to build a wall without a single nail.')
guest('tolly','Tolly','3544','spark','angle:loop','Give Tolly the rest of his life off.','A caught rebound restores 2 breath.',
  'He keeps one hand in his pocket right up to the first whistle. “If I hear the same note twice I’m going home.” The game ends. He stays behind to learn the words to the club song.')
guest('tin','Mrs Tin','4444','nurse','nomad:peace','Bring the three hosts into one house.','Half-time recovery fills every runner’s breath.',
  'She sketches the ground on the back of her hand. By Saturday night the itch has gone and she has a perfect model. By Sunday it is already beginning to peel.')

