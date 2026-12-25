// Shared static data for A Common Air. Indices here are stable save keys.
// Sponsor, mask and counterintelligence chief share an index. A source
// starts at the drop with its own index but can work in any district.
export const powers=[
 {
  name:'White Office', short:'White', rival:'Uncle Crake', token:'warrant', rank:'Examiner of roofs',
  cause:'The crown claims the air between all twelve towers. One watch, one rent book. Nobody falls if everybody pays.',
  portrait:'Crake has a silver palate and fastidiously clean ears. He served five kings in succession, bringing hot water for shaving. A man with a razor at his throat will tell you things.',
  tactic:'He follows the last busy drop, even on his own ground. He always doubles back to inspect a prison break.',
  hello:'“A rope across the air. Now who owns the middle of it? Answer that for me and you may go home.” He takes the teapot off the warmer by its little cane handle. “While you think, shall I pour?”',
  deal:'Crake gives you the stamp of a royal examiner. You can read White’s secrets as fast as the clerk can make them up.',
  mandate:'The Order of Eaves',
  edict:'Every roof is a road. A traveller may walk in at any window and require a cup of water. The same rule lets the inspectors in.',
  office:'White buys one foreign file for 6 coin and 2 standing. A royal examiner can free White’s prisoners at will.',
  treaty:'A ceiling on the height of the guns. The number is given in the king’s own handspans. Crake has brought a cast.',
  breach:'At dusk they put girls in the gun towers to count the lights. At dawn the girls begin to give the lights names.',
  wound:'A pink notice appears under every eave. A home without a birth record for each sleeper is liable to have the roof lifted at dawn.'
 },{
  name:'Saffron Admiralty', short:'Saffron', rival:'Vale in Yellow', token:'tide table',rank:'Harbour pilot',
  cause:'The fleet calls this a harbour. If a ship can sail in it, nobody can sell it. Their definition of a ship includes a bomb on a string.',
  portrait:'Vale has yellow teeth from trying the dye on her tongue. Men send her flowers from every port in the empire. She plans her spring offensives by what has come into bloom.',
  tactic:'She marks the richest uncollected drop. Otherwise she takes advantage of yesterday’s failed operation.',
  hello:'“You see the tide?” Vale points with a peeled pear at the pigeons drifting towards the square. “Get someone you love, take them to the top and put a hand on their sleeve. You can feel it trying to take them.”',
  deal:'A dockyard whistle of polished bone. From now on, one good blast of it will bring all the pilots down to work.',
  mandate:'Free Anchorage',
  edict:'The customs sheds come down. Every anchored boat may feed a stranger and put it on the admiral’s account. The fleet swells with little unarmed ships.',
  office:'Saffron buys one foreign file for 6 coin and 2 standing. A harbour pilot can collect all dead drops for free.',
  treaty:'Vale signs away the right to fire a warning shot. The first one must count. There will be fewer funerals in the lower town.',
  breach:'At a wedding a guest lets off a pistol for luck. A broadside comes back so fast the bride thinks it’s the echo.',
  wound:'A stout hawser goes through every third window. The fleet is mooring across the bedroom floors of the upper town.'
 },{
  name:'League of Pots',short:'Pots',rival:'Mother Six',token:'strike list',rank:'Keeper of the keys',
  cause:'The porters own the ropes that keep both sides aloft. Six hundred households eat out of a common pot. They want a country with a floor.',
  portrait:'Six has a broad palm permanently scored by ropes. People keep calling her Mother though her youngest is fifty and has long since ceased to. She can halt a city with a piece of red wool.',
  tactic:'She calls on the least secure district she does not hold. Ties go to places where you have been seen often.',
  hello:'“Sit on the sack. It’s my husband’s bones.” She digs her hand in and comes up with a fistful of white beans. “His bones, his brains, a good leg of his, that’s all they paid us for him.”',
  deal:'Six pulls a bunch of small keys from under her shirt. They open the cupboards where the porters keep things that mustn’t be seen going up in a basket.',
  mandate:'The Bottom Step',
  edict:'The stair belongs to the people who climb it. Toll is collected in stories. The new committee decides which stories are good enough.',
  office:'Pots buys one foreign file for 6 coin and 2 standing. Keepers get a free guard in League territory.',
  treaty:'No child under fifteen shall draw a water basket up to an occupied window. Six asks one of the little ones to witness the mark.',
  breach:'The schools stand half empty. Some of the boys grow up with one arm a good deal longer than the other.',
  wound:'For two nights there is no water above the sixth floor. People lower small purses of money. They come back full of dry beans.'
 }
]

export const posts=[
 {
  place:'spire',name:'Cradle',box:'A split in the third cradle of the window cleaners. Empty, it hangs exactly level with the nursery.',
  owner:0, goods:'rope', find:'Climb into the cleaner’s cradle',
  recall:'The line jumps in your hand. A memory comes taut with it. The children sit on the inside sill while you scrub. Through a hole in the putty a little finger keeps offering you a ripe black cherry.',
  card:'A list of roofs to be lifted in the first hour of hostilities. The children’s hospital is marked in three different hands.',
  task:'In the cradle you watch the king’s laundry go out. The number of bedsheets is a fair guide to the number of men up there.',
  control:'A new flag breaks at the top of the water tower. Down below, people stop to see which way it blows.'
 },{
  place:'ink',name:'Sandglass',box:'A glass jar just below the last dry letter of the tide table. It comes up clean at every ebb.',
  owner:1,goods:'salt',find:'Dig into the remembered sand',
  recall:'You know the weight of wet sand in a shoe. Years ago you walked out to the end of this pier with a boy in a blue coat. You took a bet, went over the rail and bruised both heels on solid air.',
  card:'The soundings give a depth of six fathoms at a height of seven hundred feet above the waves. The figures are circled in a child’s pencil.',
  task:'The names of the men who went out on patrol linger in the sand after they return. There are fewer prints going home.',
  control:'A cart carrying a new figurehead goes down to the beach. The old one, pulled to pieces, travels back as firewood.'
 },{
  place:'brass',name:'Hot lunch',box:'A lunch tin marked L. It turns slowly on a warming plate with a hundred others. The girls in the canteen keep it full.',
  owner:2,goods:'iron',find:'Trade shifts with a riveter',
  recall:'You remember a nail shining in the bottom of the soup. There was a time you hid them under your tongue for the boys making skates in the dormitory. You can still feel the taste on the roof of your mouth.',
  card:'Bills of metal issued to a builder of children’s swings. The invoices include four thousand feet of light chain and a ton of shot.',
  task:'The seamstress who mends the gloves can tell which foundry is running at night. She draws the marks they leave on a sheet of pastry.',
  control:'Work stops long enough to change the stencil on the lunch tins. The first thing to go is the price.'
 },{
  place:'free',name:'Clay dog',box:'A hollow dog on the roof of a modeller’s city. It has an appetite for little tightly rolled papers.',
  owner:0,goods:'ink',find:'Dust the model streets',
  recall:'You can put your finger on the room where a young woman wrote you a pension for a wound you never took. You had dinner together once a week until the day she got married. You have kept the pencil.',
  card:'A scale model of the square mile of common air. A great cavity, just the size of a man with his arms held out, has been left in the middle.',
  task:'The model builder needs help with a shipment of tiny soldiers. You put hats on them and take a careful count.',
  control:'The tobacconist touches a match to a council house the size of his thumb. Before the fire is out the new building stands in its place.'
 },{
  place:'veil',name:'Child’s chair',box:'Inside a nursery chair beside the curtain. One of its legs can be unscrewed and used for postage.',
  owner:1,goods:'cloth',find:'Describe the nursery',
  recall:'A stool tipped over, a blue coat on the floor. A cane with a wet sponge to cool the fever. A much older woman, your own voice from a throat scratched raw with crying, asking if this is all that is left of him.',
  card:'A bundle of nursery descriptions. Eleven people in different countries describe the same cracked cup on the same chair.',
  task:'You spend a shift behind the curtain writing down the names of the children with no rooms to go back to.',
  control:'A new guard draws the curtain back too fast. On the far side, a thousand startled people are looking up from breakfast.'
 },{
  place:'court',name:'Birdbath',box:'A stone sparrow with its beak open under the colonnade. A little bone spoon will get the papers out.',
  owner:2,goods:'oil',find:'Oil the iron sparrows',
  recall:'The sparrow fits in the hollow of your palm. You made a dozen such birds to land on the ropes outside the windows and listen. One has come back with its belly full of little bits of song.',
  card:'A draft of an armistice stipulating that nobody shall remember the hour immediately before it. The witness line has been cut away.',
  task:'You clean the cage of the oldest bird and take a rubbing of the words it pecked in the brass.',
  control:'Two ancient kings argue over which treaty has just been broken. The newcomers give them a room of their own to go on arguing in.'
 }
]

export const agents=[
 {
  name:'Pell',title:'The acrobat',side:0,gift:'rope',skill:'Slips through one extra patrol on thefts.',
  intro:'An old man somersaults out of a basket, lands sitting down, pours himself a drink. “My brother died last month and nobody knows which of us he was. We used to do a turn. I still get paid for two.”',
  signal:'A little ring of white powder where a hand found purchase.',trade:'Chalk',kind:'high',
  plea:'“There’s a rope going out tonight without a man on it. I’d like them to see that. Show them how little space a man takes up after he goes.”',
  soft:'You stop the whole line for a minute. There’s a little weight on the twin rope like someone steadying himself to take a bow. Pell feels it too.',
  hard:'You present both pay books at the ticket office. Pell watches you count the money very slowly, taking care to wet your thumb between notes.',
  home:'Pell shoulders a long balancing pole. A minute later a pair of small boys are trying to cross the rope between the tables, one at each end.',
  perk:'His old balancing pole gives every escort another point of cover.'
 },{
  name:'Gannet',title:'The keeper of the tide',side:1,gift:'fish',skill:'Theft produces two files when there is room.',
  intro:'Gannet has been waiting twenty years for a boat. “She was due on a Friday. The sea was full of wreckage for a week. On the Wednesday an apple came in with my name written on the peel.”',
  signal:'A curl of yellow skin with a name inked on the inside.',trade:'Peel',kind:'low',
  plea:'“If we find her bell they’ll declare a loss. Then I’m a widow, and the house goes to the boys. They’ve plans for a billiard room.”',
  soft:'You put the bell down where Gannet can reach it. She sounds it once and drops it into the sea. “It got lost,” she says, and goes in to choose the colour of the new curtains.',
  hard:'The insurer pays for the bell. Gannet sits on the doorstep while a man measures the front room with a green cord.',
  home:'She dabs a wet cloth along the windowsill where the salt gets in. On Sundays the sailors come round to ask if they might play a little billiards.',
  perk:'Her tide book opens all dead drops to the office runners for 1 coin total.'
 },{
  name:'Hob',title:'The hinge maker',side:2,gift:'iron',skill:'Builds two points of control on a canvass.',
  intro:'Hob can turn anything that comes in pairs into a hinge. In the workshops by the slag heaps they speak of a time he hinged two houses together for a couple who couldn’t bear to live apart.',
  signal:'A little hinged clasp made of a pair of spoons.',trade:'Hinge',kind:'low',
  plea:'“The army wants a whole street that folds like a rule. Pays very well. When they straighten it out again, which house do you think will be under the cannon?”',
  soft:'You give the plans to the tenants. They learn to fold the street themselves. On hot nights they open it out across three gardens and sit in the grass.',
  hard:'A clerk takes possession of the drawings. He is very particular about which end of the street has the school on it.',
  home:'Hob sets up business on the corner. When he wants to go home all he has to do is pull his door towards him.',
  perk:'Folding streets hide the first disturbance from each canvass.'
 },{
  name:'Ibis',title:'The modeller',side:0,gift:'ink',skill:'Decoys distract two hunters at once.',
  intro:'“Stand still.” Ibis takes a pair of little callipers to your nose. “We can shave a bit off. At this scale nobody will notice.” There is a cavity in the breast of her model where a pea might go.',
  signal:'A smear of white slip with an oily thumbprint in it.',trade:'Clay',kind:'low',
  plea:'“I’ve had a commission to make a model of the slums. With the people inside. We’re to find the cheapest line through for the new railway.”',
  soft:'You hold a candle to the tiny windows. Through each you can see someone going about their work. Ibis puts a little station in the square and turns the line north into the king’s rose garden.',
  hard:'You find a way through for the track. There is nobody home in any of the houses at noon. The demolitions start at twelve fifteen.',
  home:'Ibis dedicates the smallest station in the world to you. You could buy a return ticket for a pin.',
  perk:'Her models let a false trail fool a hunter who saw the previous trick.'
 },{
  name:'Vetch',title:'The room finder',side:1,gift:'cloth',skill:'Takes no strain from trailing a rival.',
  intro:'A tall woman in a very small red coat. “Tell me about a room you’d feel safe in.” You describe a room. She shakes her head. “How about one with another door?”',
  signal:'A strip of red baize with a fresh bite out of it.',trade:'Baize',kind:'high',
  plea:'“We have ninety children with a room in common and room in the common house for sixty. The board wants me to put thirty down as siblings. That makes them count as half.”',
  soft:'You help the children carry their own beds into the boardroom. By nightfall they have arranged themselves into three neat rows. The chairman reads to all ninety until they go to sleep.',
  hard:'Vetch sits at a table making up a family tree vast enough to hold a small village. Several children find themselves married to their own cousins.',
  home:'The little red coat fits the chairman to perfection. At bedtime he puts it on and turns back into a boy.',
  perk:'Her spare rooms recover all idle agents by two strain each watch.'
 },{
  name:'Foxglove',title:'The bird doctor',side:2,gift:'oil',skill:'Brings a prisoner home even under one extra patrol.',
  intro:'Foxglove cleans the little joints under a bird’s wing with the point of a quill. “I sometimes wonder if they think they’re real. Then I feel one of them try to get away. That generally settles it.”',
  signal:'An iron feather rubbed with almond oil.',trade:'Feather',kind:'high',
  plea:'“An old sparrow came in with a whole trial in its belly. There is a man in prison who wasn’t in the room that night. You can have the other names if you’ll let me get him out.”',
  soft:'The court listens to a chair being pulled up to an empty table. The accused has been in the cells for twenty years. They play the sound three times before they let him go.',
  hard:'You put a drop of oil on the stiff little tongue. A list of visitors to a private house. Money changes hands before the bird is cold.',
  home:'A man in a long outmoded coat sits beside Foxglove holding a pair of eggs in his hat. He handles everything as gently as an egg now.',
  perk:'Her birds can identify the sponsor of an agent’s second pay packet.'
 }
]

export const faces=[
 {
  name:'Aunt Linn', job:'Pension officer', side:0,
  skill:'A clean record admits you to White. Exempt from one point of suspicion on a personal job in White territory.',
  old:'A short, bespectacled woman. An old ladder in one stocking, two soft peppermints in the pocket. You remember writing to families whose breadwinner slipped out of the sky.',
  question:'A pensioner asks who gets the money when there are no bones to bury.',
  answers:['The inspector who found the rope','The last person to share a meal','Nobody until the body comes home'],
  right:1, hint:'Linn paid for fellowship. She kept the last supper with the dead in a book of its own.',
  yes:'“Then you remember me.” The old man drops a peppermint into your pocket and lets go of your hand.',
  no:'“They changed that in my year.” He lets the door swing shut behind him. His little dog stays with you for a while.',
  nameplate:'A hand holding a spoon', gift:'Take a pension for one of the nameless dead. Earn 5 coin.'
 },{
  name:'Second Mate Row', job:'Navy diver',side:1,
  skill:'A clean record admits you to Saffron. Exempt from one point of suspicion in Saffron territory.',
  old:'A long face with a pale circle round each eye. The boots are full of tiny shells. You have stood on the underside of a ship and looked up at the whole weight of the sea.',
  question:'A shipmate gives you the old inverted salute. What do you do?',
  answers:['Stand on your hands','Salute the soles of his feet','Pour a little water into your hat'],
  right:2,hint:'Row never went aloft without a drop of the old sea on his head.',
  yes:'Your mate offers to top it up. You spend an hour talking about a winter voyage neither of you remembers quite the same way.',
  no:'He scuffs at the ground with a bare foot. “I hope they’ve given you some of his better memories too.”',
  nameplate:'A hat with a small fish in it',gift:'Claim the pilot’s allowance. Take 2 salt and a rope.'
 },{
  name:'Little Wick',job:'Furnace messenger',side:2,
  skill:'A clean record admits you to Pots. Exempt from one point of suspicion in League territory.',
  old:'Small hands with ridges where the burns have healed. You used to know a hundred ways across the foundry floor before the iron was poured. You often dream about the hundred and first.',
  question:'A foreman tips his chin at a row of nail buckets. Which one did you carry?',
  answers:['The one that rang when I kicked it','The one with the blue handle','The heaviest one'],
  right:0,hint:'Wick carried air. A bucket full of nails has a dead sound.',
  yes:'A boy asks if you’ll take him on your run tomorrow. You say yes before you can stop yourself.',
  no:'The foreman turns out all the buckets on the floor and starts to dig through them. A nail scores the side of your shoe.',
  nameplate:'An empty bucket',gift:'Use a furnace pass. Take 2 iron.'
 }
]

export const wash='spyWash', room='spyRoom', desk='spyDesk', narrow='spyNarrow', ball='spyBall'
export const postAt=c=>posts.findIndex(x=>x.place===c.at)
export const agent=()=>({in:false,trust:2,stress:0,held:-1,owed:-1,exposed:false,order:null,favour:'',home:false})
export const district=p=>({owner:p.owner,hold:2,noise:0,pouch:[],seen:false,clue:false,work:0})
export const office=()=>({rep:0,rank:false,law:false,files:0,fooled:false,grace:0})
export const ok=(a)=>a.in&&!a.home&&a.held<0
export const named=(f,i)=>f.people[i].in&&!f.people[i].home
export const perk=(f,i)=>f.people[i].home
export function note(c,text){
  const f=c.f
  f.news.unshift(text)
  f.news.length=Math.min(f.news.length,10)
}
export function raise(c,k,n){
  const s=c.f.sides[k]
  s.rep=Math.min(9,Math.max(-3,s.rep+n))
}
export const clout=(f,k)=>f.board.filter(b=>b.owner===k).length
export function strain(c,n=1){
  const f=c.f
  f.doubt[f.face]=Math.min(5,f.doubt[f.face]+n)
  if(f.doubt[f.face]===5)c.log('The story of '+faces[f.face].name+' has come apart. Rinse the memory at the baths before wearing it again.')
}
export const fits=(f,i)=>f.face===i&&f.doubt[i]<5
export function cool(f,n=1){f.alert=Math.max(0,f.alert-n)}
export function flare(f,n=1){f.alert=Math.min(9,f.alert+n)}
export const tension=f=>'Tension '+f.alert+'/9'+(f.alert===9?' · blockade next watch':'')
export const boardLine=(f,i)=>{
  const x=f.board[i]
  const hunt=f.rivals.flatMap((h,k)=>h.to===i&&!h.benched?[powers[k].short]:[])
  return posts[i].name+' · '+powers[x.owner].short+' '+x.hold+'/3 · Noise '+x.noise+' · '+x.pouch.length+' files'+(hunt.length?' · Patrol '+hunt.join(' + '):'')
}
