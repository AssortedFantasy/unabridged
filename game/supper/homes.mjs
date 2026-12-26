import {name} from './people.mjs'
// Each invitation is a permanent decision. The left outcome changes another
// meal here. The right redirects the labour or materials towards a portable gift.
const homes=[
 ['The cradle boat',
 'Ando has invited you for breakfast at the least convenient hour imaginable. “You said you wanted to see what it’s like.” Under his bare feet a hull the size of a hip bath rocks the twins in their sleep. His wife Sol is frying eggs one-handed. In the other she holds a saw.',
 'Catch the pan','The eggs slip onto a plate. Sol flexes her sore wrist. The boat is getting too small, she tells you. Whatever they build next will have to come out of the good bench timber.',
 'Put a foot under the keel','The twins go drifting back to sleep. Sol hands you a drawing. She wants to cut up the boat for timber. Ando can hardly bear to look at it.',
 'Sol offers you the wood left over from two new cots. Ando wants you to take the little boat itself, before he changes his mind.',
 ['bench','Make a high bench from the offcuts','One extra portion per dish, same as Craft 3.','The family can eat all together now. One twin sits right up against the mixing bowl and does some of the stirring.'],
 ['boat','Take the boat to the slip','Two knee timbers and a plank.','The twins wave their feet as the little vessel goes down the ways one last time. Sol helps you take it apart on the scrapping beach.',{coreCrook:2,coreBoard:1}]],
 ['The long match',
 'The stair lamp is out. You go up by smell. Coffee, burnt sugar, singed hair. At the top Bina has set out two cups and a tiny brazier. She’s lost her night round. Too old for ladders, they told her. “Have you ever,” she asks, “seen me on a ladder?”',
 'Look over the parapet','You see the little iron steps she has had made for her heels. A line of holes runs down the brick like stitching.',
 'Offer to pour','Her right wrist trembles when she takes the cup. She catches you looking. “Cold. I can still put a spark clean through a keyhole.” She does so.',
 'There is severance pay. Enough for a covered boiler on the roof or a good pair of heel irons for someone else.',
 ['boiler','Help her set up a coffee stall','Bina sends two extra cups on breakfast rounds.','On her first morning in business she serves all the new boys. The one doing her round comes back to ask where the ladder is.'],
 ['irons','Ask her to teach you to climb','Get Bina’s heel irons.','She takes you out over the parapet backwards. You lose a cup of coffee and a certain idea you had about old age.',{supperIrons:1}]],
 ['A novel in pieces',
 'Cor’s mother is in bed with her good shawl on. Under the shawl, so she can pretend she hasn’t started it, is the new novel. Cor takes you into the kitchen and cuts you each a slab of wedding cake. “Yesterday,” he says. “My mother married a man from the next stair.”',
 'Call out congratulations','“Thank you, dear. He’s out looking for a place with two rooms.” The little truckle bed in the corner has Cor’s boots tucked under it.',
 'Ask for another slice','Cor cuts one for his new stepfather as well, and folds it up with a fine precision. His things are packed in three such parcels by the door.',
 'Cor is looking for work he can do outside the shop to cover a room of his own. He can fold parcels for the early shift or sell writing paper by the quire.',
 ['paper','Show him the breakfast baskets','Cor insulates the basket for the rest of a round.','He takes a little room with an enormous window. A nest of folded paper starts to grow under it, white as fresh snow.'],
 ['shop','Buy the first quire','Six sheets of rush paper and ink.','His mother lends him her name for the painted sign. It takes a whole afternoon to get the curls right.',{corePaper:6,ink:2}]],
 ['No hot water',
 'Dulcie has made cold soup, cold chicken and tea strained through a heap of shaved ice. She is celebrating a whole year away from hot water. On a stool lies a basket of the bath women’s worn shoes.',
 'Try the ice tea','Under the ice, a whole rose in bud. She once made three hundred of these for a banquet and got to drink exactly none of them.',
 'Look at the soles','Every pair has worn through on the right. They kneel on that side to wash the bathers and push off with a twist.',
 'The women have clubbed together to give Dulcie a sewing machine. She’ll either repair all those shoes or turn her hand to quilting.',
 ['shoes','Draw a pattern for a new sole','Dulcie walks a spare round, adding two portions.','She inverts the machine and tells you to turn the crank. The strip of leather on the floor comes slowly to resemble the sole of a human foot.'],
 ['quilt','Piece the first cover with her','Three fine bedsheets.','She unpicks a wedding quilt nobody ever liked and finds three perfectly good sheets inside it. “You can have those.”',{coreSheet:3}]],
 ['A toll of two pears',
 'Ebb has no chairs, only books piled to different heights. There are two pears on a plate, two knives and a bowl for the pips. She has received a request for money from her old village. They want a second bridge.',
 'Divide a pear with a knife','The halves slide apart, wet and shining. She tells you the rate per foot for a bridge, down to the last iron nail.',
 'Eat over the pip bowl','She joins you. The pips rattle down like small change. She has money, she admits. It’s the people who will have to collect the toll she worries about.',
 'The village will name the bridge for its greatest benefactor. She could put the name up for auction. Or spend her savings and name it for her father.',
 ['auction','Stand up as auctioneer','Ebb doubles all cups on her round.','A tea importer makes a bid so outrageous the bridge can be free for a century. He wants a kettle at either end. Ebb writes it into the deed.'],
 ['stone','Lay the first stone for Nim','Twelve coins in mason’s fees.','She writes NIM in the wet mortar with a stick and puts a pear pip in the dot over the I.',{coin:12}]],
 ['The morning tide',
 'Fara’s not home. A boy leads you to the mud flats. Stuck in the mud, as if a dozen people had got up from table in a very great hurry, are plates of steaming shellfish and little clay cups of butter.',
 'Take off your boots','Under your toes the flat is all alive and moving. Fara teaches you the name of every little thing that comes squirting out.',
 'Dig a trench round the plates','The incoming water carries the trench inland and fills it with weed. Fara comes running with a pan. “Just in time!”',
 'Fara reveals a little peaked roof among the reeds. She’s taken a lease on a smokehouse and the right to fish the channel. She can give you the first catch fresh or cure it for the people on the lines.',
 ['smoker','Split kindling for the smoker','Fara’s fish no longer cost any heat.','Her first smoked fish is split down the middle. You eat it off the roof, dangling your bare heels in the blue.'],
 ['catch','Help bring in the net','Two redfin perch, two eels and a bream.','There is even a lobster large enough to take the head off a gull. She puts it back with the utmost respect.',{corePerch:2,coreEel:2,coreBream:1}]],
 ['The queen’s appetite',
 'There is a plate for Gil, a plate for you and a saucer of almonds for the queen. The queen does most of the talking. It’s her last night at the palace. They’re giving the theatre to a man with a tame bear.',
 'Ask for a royal pardon','“You have it,” says the queen. “Next time bribe the guards.” Gil’s bare fingers make the sign for money.',
 'Slide an almond behind the screen','A tiny white hand comes out from under the cloth to take it. The queen has excellent teeth.',
 'Gil has an offer from a company with a boat. Or he could start a theatre on his own sill. The short crossing ropes would make very good curtain pulls.',
 ['curtain','Take out a subscription','Gil can reach any window on the way in as well as out.','On opening night every window is full. The bear comes to watch from a box of his own.'],
 ['tour','See the queen off at the quay','Keep her old glove.','The queen kisses her hand to you. Gil waves his bare fingers. The difference, from this distance, is considerable.',{supperGlove:1}]],
 ['A room for one',
 'Hedd is eating noodles standing in the doorway. Her rooms are full of bricks. “I live in the hall now,” she says. A towel hangs over the bannister to give her a little privacy.',
 'Wind noodles round a brick nail','She tries your trick with considerable success. The nails are from the old communal bakehouse. They pulled it down to widen the street.',
 'Peer through the towel','The old bakehouse plans are pinned to the wall over her bed. She has drawn in a huge new flue in red chalk.',
 'There are enough firebricks for one little kiln. In the yard she could bake bread. Up in her room she could fire a rich red glaze that the city potters can’t get right.',
 ['kiln','Set the firebox in the yard','Hedd bakes three extra portions.','By the time the last brick goes in the neighbours are already lined up with dough under clean white cloths.'],
 ['glaze','Help put the flue through the roof','A red warming tile.','She makes the first tile small enough to carry in a pocket. When you rub it with your thumb it gives off a soft and steady heat.',{supperTile:1}]]
]
export function homeScene(c){
 const h=c.f.visit,r=homes[h.i]
 return r[0]+'\n\n'+(h.step?r[h.step]+' '+r[6]:r[1])
}
export function home(c,add){
 const f=c.f,h=f.visit,r=homes[h.i]
 if(!h.step)for(const j of [2,4])add('look'+j,r[j],{hours:0},()=>{h.step=j+1;c.log(r[h.step])})
 else for(const [id,label,hint,text,goods] of r.slice(7)){
  add('help'+id,label,{hint:hint+' A lasting choice.',hours:2},()=>{
   c.log(text)
   for(const [item,n] of Object.entries(goods||{}))c.give(item,n)
   f.home[h.i]=id;f.visit=null;c.xp('heart',2)
   if(Object.keys(f.home).length===8){c.mark('family','Dined at every window');c.give('supperKey');c.log('A key waits in the lock on the kitchen side. On it, in eight different hands, is your name.')}
  })
 }
 add('leave','Go back to the kitchen',{hours:0,hint:'The invitation stands.'},()=>{f.visit=null;c.log('You promise to return.')})
}
export function invitations(c,add){
 const f=c.f
 for(const i of f.invited)if(!f.home[i])add('visit'+i,name(i)+' · '+homes[i][0],{group:'Return visits'},()=>{
  f.visit={i,step:0};c.log(homes[i][1])
 })
}
