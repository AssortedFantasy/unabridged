// The index within each country determines diet, stock interactions and forge material.
// Each move: source (a/b = part, x = body), zones swept (0 close, 1 reach, 2 far),
// displacement after contact (+ out, - in, = fixed), force, optional wound. A broken
// part leaves a recovery beat in the rotation. The two signs are feet and feeding.
export const countries = {}, beasts = {}
let current
export function country(id,name,need,desc,hazard,ambush,road) {
  current = countries[id] = {id,name,need,desc,hazard,ambush,road,pack:[],place:'hunt'+id}
}
export function beast(id,name,hp,trait,parts,report,feet,meal,arrival,release,...beats) {
  const moves=beats.map(line=>{
    const [key,text]=line.split('|')
    const [,source,zones,push,power,status]=key.match(/^([abx])([012]+)([-+=])(\d+)([a-z]*)$/)
    return {source,zones,push,power:+power,status,text}
  })
  const anatomy = parts.split('|').map(s=>({name:s.slice(2),hp:+s[0]}))
  const slot=current.pack.length
  if (beasts[id] || anatomy.length!==2 || !['a','b'].every(k=>moves.some(m=>m.source===k)))
    throw Error('Bad anatomy '+id)
  current.pack.push(id)
  beasts[id]={id,name,hp,trait,anatomy,report,signs:[feet,meal],arrival,release,moves,home:current.id,slot}
}

country('Fold','Harebell Common',0,
  'Turf close as green felt. Sheep graze in the shadows of the standing stones. In the hollows between them whole oak trees grow sideways.',
  'Burrs cling to anyone who rolls. Lose one extra breath to roll here.',
  'Cut a lane through the gorse', 'pass')
beast('sow','The plough sow',14,'root','4 tusk|4 mane',
  '“Three little goat’s feet,” says Old Wil. “The fourth could take a shoe off a dray horse.” He’s lost half an acre to her one iron tusk. She digs for the fat white grubs under apple trees.',
  'A big cleft print beside three small ones','An apple root turned like a sleeve',
  'The sow comes up piping to her lost children. A little village of starlings goes with her, one bird on each bristle.',
  'She turns three furrows, thinks better of a fourth and plunges under the wall. Wil takes up grub farming on your advice.',
  'a01+5|She scrapes a foot and lowers the iron point.',
  'b12-4|The starlings stand up in the mane and aim for your eyes.',
  'x0=3|Up comes a snout full of soil.')
beast('paver','Kiln tortoise',18,'plate','5 door|3 stack',
  'Pip the mason wants her yard back. Something with square feet is eating her green bricks. It fires the clay in its gut and lays it as roads.',
  'Four dice pocked with gravel','A hot pavement a hand wide',
  'At first you see a chimney smoking in the grass. Then the roof gets up and opens its oven door.',
  'Pip teaches it to turn at pegs. By dinner the common has a pretty little promenade and a municipal debt.',
  'b2=6burn|The chimney leans. Sparks trace the long arc of the next shell.',
  'a01+5|A red light shows behind the door.',
  'x12-4|The new road shoots out from under the shell.')
beast('pin','The needle fox',20,'quill','4 brush|5 muzzle',
  'Bram has sewn up six dogs in a week. Look for tiny perforations in straight lines, like a careful tailor’s basting. A taste for the tongues of bells.',
  'A seam across a dead leaf','A silent sheep bell lined with tooth marks',
  'The fox sits upright. A thread of stolen silver runs from its mouth to the clouds.',
  'You hang up a box of bent pins for the winter. At lambing the fox brings Bram a little packet of fine steel needles wrapped in a mouse skin.',
  'a12=5bleed|The brush fans into a row of shining points.',
  'b02-6|It snaps the thread tight. Two loops close, one long and one short.',
  'x1+3|It jumps the distance of a stile.',
  'a01=5|It turns to bite a flea. The brush lashes round.')
beast('ale','The bottling imp',17,'thief','3 cork|4 bottle',
  'The inn has a leak that climbs stairs. Five little corkscrew toes peel the bark off the banister. After the third pint it gets the hiccups and goes out for milk, straight from the ewe.',
  'Five curls of bark','A fleck of froth on a nursing lamb',
  'A squat green fellow in an enormous glass coat. Inside the coat, through several inches of ale, you see a little gold wedding ring.',
  'The imp returns the ring and asks in fluent court speech for the name of the lady who brewed that magnificent brown ale.',
  'a1+7|A cork points over your shoulder.',
  'b02-4sap|The imp aims a drunken stream over the middle ground.',
  'x01=4|Its little feet go out from under it.')
beast('stag','The sheep king',26,'herd','6 crook|6 fleece',
  'A stag in borrowed wool. Bears a shepherd’s crook between its horns. Seven hooves because the eighth holds the crook steady. Collects lambs in pairs.',
  'Seven prints and the round pit of a stick','Two white lambs tucked up in a nest',
  'Whole flocks stand tiptoe on the hills. The king looks down at you through curls of ancestral wool. A child on its back is sawing at the crook with a table knife.',
  'The child slides down. “Go on then, William.” The great beast takes its flock over the hill and for once the crook hangs idle.',
  'b02=5snare|Two ranks of woolly backs surge forward.',
  'a12-8|The crook swings wide enough to fetch in a cloud.',
  'x0+6|Seven hooves strike at the turf under its belly.',
  'a01+7|The iron shoe of the staff comes whipping up.')


country('Reed','The Drowned Fair',2,
  'A pleasure fair held on the frozen lake went down at the first thaw. You can still float through the booths and win a coconut if you bring a heavy ball.',
  'Deep mud. Holding guard at close quarters gives no breath.',
  'Hide in the hoopla stall','fen')
beast('plum','The damson slug',19,'mire','5 horns|4 skirt',
  'Nobody colours cloth purple any more. A slug drinks the dye all down the east bank. Find its rainbow slime and a line of white washing.',
  'A ribbon of seven colours','Six bleached pairs of trousers',
  'It raises its eyes on long, blue stalks. A pair of very much smaller slugs sit snug in the sockets.',
  'The new bylaw is popular. Each dyer leaves out a bucket of rinsings overnight. In the morning it’s clean enough to drink.',
  'a01=5sap|The horns knock together like a pair of clubs.',
  'b12-6|The skirt bulges with dye ready to spit.',
  'x02=5snare|The slime congeals at either end of a long trail.')
beast('wedge','The wedgeback eel',23,'diving','6 sail|5 wedge',
  'The infant ferry has run aground on something living. Look for a straight line cut through the silt and a hole in a barrel. The eel is partial to cooper’s glue.',
  'A ruler’s edge across the mud','Staves parted from their hoops',
  'The ferry tilts and a row of very small people wave furiously from it. A white forked tongue comes out from under the landing.',
  'With a barrel of glue on a long spar the infant ferry becomes the fastest vessel on the lake.',
  'a12-7|The sail draws tight in the wind.',
  'x01+4|A wake like a flight of steps.',
  'b02+7bleed|Both prongs of the wedge rise.',
  'x1=6|Water drains off the bank into a deep V.')
beast('winch','The fishing cat',25,'spool','6 claw|7 reel',
  'A cat that casts its own whiskers. Follow the scratches of the tail reel between big padded tracks. Prefers fish already fried.',
  'A winding groove between soft pads','Hot crumbs of batter under a line',
  'A ginger tom as big as a pony plays a fat man on a very fine whisker. The man is trying to make himself taste bad with a packet of snuff.',
  'The man lends it his hat. In a week the cat has raised a considerable sum demonstrating the finer points of the cast.',
  'b2-8snare|The reel hums as it pays out line.',
  'a01+6|A great paw pats idly at the float.',
  'x0=8bleed|The jaws open right over the bait.',
  'a12=6|It casts out after a flash of gold.')
beast('lamp','The coach lantern',22,'lantern','4 wick|7 axle',
  'Something runs along the old causeway on two wheels with webbed spokes. Takes the wax from seals. Every letter in the parish has arrived open.',
  'Two tyre ruts sewn together by webbing','A peeled seal bearing half a thumbprint',
  'An enormous beetle draws level with you and opens its wing cases solicitously. The seats inside are upholstered in red velvet.',
  'The village now sends a candle with the post. Once a fortnight a party of schoolchildren ride in the back with the parcels.',
  'a02=6burn|A flare lights both banks.',
  'b12-7|The axle spins up a wave.',
  'x0+5|Both doors open at once.',
  'a1=9|It focuses a single spot of light.')
beast('ringmaster','The merry-go-round',31,'choir','7 organ|7 pole',
  'A lake serpent. The seven humps come up in a ring, each with a saddle. Track the circle of drowned grass and the carved horses it swallows for luck.',
  'A perfect O of flattened rushes','A chipped wooden nose with painted teeth',
  'Seven little riders go round in the rain. Under the platform the huge eyes roll in time to the music. A chain has cut a red groove in the neck.',
  'Freed of the chain, the serpent discovers the pleasures of straight lines. Its passengers go home with stories of the sea.',
  'a02+7sap|The organ winds up for another chorus.',
  'b2-9|A striped pole bows out over the water.',
  'x0=6snare|Seven coils tighten.',
  'b01+7|A pole sweeps round the platform.',
  'a12=6|The top note whistles in the reeds.')

country('Scree','The White Quarry',4,
  'They used to quarry clouds here and sling them down to the southern farms. Ice saws hang like silver combs over the old cutting faces.',
  'An updraft pushes you one step out after every third beat unless anchored.',
  'Sink a pit in the snow','high')
beast('goat','Thunder kid',24,'crag','6 hoof|6 beard',
  'Four newborn goats in one green pelt. The prints run in fours, sixteen in a set. Eat lichens only where lightning has struck.',
  'Four sets of four sharp dents','A scorched rock polished clean',
  'It backs into a corner and keeps on backing until all sixteen feet are on the wall.',
  'It takes two days to teach the kid a whistle for left. On the third day eight of its legs turn right. The work continues.',
  'a01+7|The whole front rank rears.',
  'b12=6snare|A dripping beard swings out like a pendulum.',
  'x02=8|The rock answers with a double clap.')
beast('window','The glass miner',25,'glass','6 chisel|7 lantern jaw',
  'Nora heard a knocking in the old kiln. Big forefeet, no hind prints, draws itself along on a tail like a glazier’s diamond. Eats inclusions out of rubies.',
  'Twin pits ahead of a fine bright scratch','A hollow red stone',
  'It comes out backwards. Through the transparent plates of its belly you see a whole red galaxy of little stones.',
  'Nora leaves the side door ajar. The creature comes and goes as it pleases. On cold nights they sit together in the kiln.',
  'b12-8blind|Red light spills from the throat.',
  'a01=6bleed|A bright edge settles flat on the ground.',
  'a2-9|The chisel comes loose, ready to throw.',
  'x1+7|The miner braces on its tail.')
beast('stoop','The nail kite',28,'stoop','6 lance|7 spur',
  'Old Kye lost a finger calling it down. Two toes fore and one aft, in single file. You’ll find its kills pinned to the cliff like notices.',
  'Little arrows in a line','A hare fastened to a wall',
  'Its head is almost all beak. A pierced glove slides off the point and drops at your feet.',
  'Kye thinks it over and sends the glove back up on a string. When it comes back there is a warm egg in the thumb.',
  'a1=6bleed|The point hangs still above the ledge.',
  'b02-8|A kick from each foot in turn.',
  'a12=7|It folds its wings for a long dive.',
  'x0+7|The wings snap wide.')
beast('ermine','The count’s winter coat',26,'moult','6 clasp|6 train',
  'The orphaned pelt of a very long weasel. Look for the mark of a hem dragged through snow. Carries off the linings of other coats.',
  'A broad swathe with a line of stitches','A naked coat buttoned over a shivering man',
  'It hangs on a post waiting to be put on. Behind the gilt clasp the muscle of a heart beats hard against the fur.',
  'At the first frost the count comes to the lodge in his shirtsleeves. After a long silence they go out together, side by side.',
  'b12=8snare|The train curls into a loop.',
  'a0=8|The clasp opens with a click.',
  'x02-6sap|Two sleeves reach for your arms.',
  'a01+7|The clasp runs along the hem.')
beast('sleet','Mother of weather',35,'storm','8 anvil|8 sails',
  'She comes down from the ice to calve. Melts holes in the snow with six hot feet. Feeds on lightning rods. If she reaches the foundry we’ll lose the village.',
  'Six smoking wells','A copper rod bitten through at the roof',
  'An old white cow with all the canvas of a ship spread between her ribs. Under each sail you see a small storm trying out its legs.',
  'The calves come in a shower of hail, one bull and three heifers. At midsummer they bring the sweet wet rain the valley remembers.',
  'a01+8|Her brow gathers iron filings out of the air.',
  'b12=9blind|The sails crack in a sudden squall.',
  'x02-8|A fork of lightning searches for earth.',
  'b1+10|A little whirlwind forms on the ledge.',
  'a0=9|The anvil drops.')

country('Lime','The Salt Orchard',7,
  'Petrified fruit trees glitter all the way down to the old shore. The men who tend them wear black veils and stir the air on still days with fans of woven straw.',
  'Thirst. End a beat out of breath and lose 2 health.',
  'Raise a screen of black straw','sun')
beast('hare','Salt hare',24,'shade','5 ears|7 paws',
  'A white hare that lives in a shadow. The big hind prints show up black on white even at noon. Nibbles the dark sides of fallen pears.',
  'A pair of ink-black heels','A pear eaten to the line of shadow',
  'When you lift your foot the hare is there in the print, unfolding white ears edged in black.',
  'The hare takes up residence in the shadow of the water tower. There is a wildflower meadow there now, six feet across.',
  'a12-7blind|The ears flatten like a pair of fans.',
  'b0+9|Both heels kick together.',
  'x01=7sap|A long patch of darkness moves under you.')
beast('coin','The counterfeit',28,'mirror','6 stamp|8 die',
  'A little brass lizard on a big stone wheel. The rim leaves the king’s name backwards in the dust. Swallows the small change left in wishing wells.',
  'A royal inscription running right to left','A rope bucket full of tooth-marked pennies',
  'Round comes the wheel. The face stamped on it now is yours, looking rather more prosperous.',
  'The mint pays for a study of its methods. Within a year every coin in the country has a small lizard on the edge.',
  'a01+8|A brass hand flexes on the stamp.',
  'x2-9|A coin goes up and stays up.',
  'b12=7snare|The die opens to its full width.',
  'a02=8|Two quick strokes, each a different reign.')
beast('guest','The welcome guest',32,'feast','7 cup|7 tongue',
  'A desert lion with the manners of an aunt. Walks in borrowed slippers. Arrives always at dinner, leaving clean plates and no witnesses.',
  'A heel worn down through embroidered silk','Six spotless dishes laid for one',
  'A low table, two cushions, a lion pouring out tea into a little glass. It pulls out a chair with a terrible smile.',
  'You leave it a book on the customs of foreign lands. It sends a thank-you note and, several weeks later, the missing cook.',
  'b12-8|A long tongue whips out to catch a fly.',
  'a0+9burn|The cup tilts over the edge of the tray.',
  'x1=10|It rises to carve.',
  'b02=7bleed|The tongue loops back across the table.')
beast('pot','Pitch pot',27,'smoke','7 lid|6 feet',
  'An eight-legged tar pot with a taste for shade cloth. Leaves six sticky footprints. The other two feet hold the lid on.',
  'Six spots of black glue','A tattered awning smelling of pitch',
  'The lid lifts an inch. A whole company of tiny men inside look up from a chessboard. One of them nods to you to shut the door.',
  'You put them on the north road. The little men are nearly home. They hope to finish this game before the snow.',
  'a02=8burn|The lid chatters against the rim.',
  'b1-8snare|Three feet on one side come up.',
  'x01+7|Pitch bubbles over.',
  'a12-9|The lid spins high into the sun.')
beast('pair','The two suns',37,'twins','8 dawn|8 dusk',
  'Two great red snakes sharing a single stomach. Follow braided tracks. They swallow a date grove from both ends, meeting at noon.',
  'A plait of bright furrows','A single palm left in the middle of a field',
  'One head comes over each horizon. Between them the shadow of a great pearl moves through a long pink throat.',
  'You point their heads west. When the pearl hatches there will be a little extra light for the fishing boats.',
  'a12=10blind|Dawn uncoils over the hill.',
  'b01+9burn|Dusk sweeps up the valley.',
  'x02-8|The two throats ripple in unison.',
  'b12-9|The western head dives under the salt.',
  'a0=11|A flash of teeth behind you.')


country('Root','The Underwood',10,
  'A great forest seen from below. The roots have silver leaves and among the leaves hang the things that have been buried in the forest above. The ropes of old wells turn idly in the wind.',
  'Thin air. Wounds linger one extra beat.',
  'Climb into a hanging tomb','under')
beast('doe','Grave roe',28,'moss','7 antler|7 flank',
  'A doe that has grown into a yew tree. Leaves many small prints and one great round one where the trunk touches down. Eats the names off headstones.',
  'A stump mark ringed with little clefts','A clean gap between the dates',
  'A blackbird sings among the antlers. Behind the doe a whole funeral party follows in single file, begging for a name.',
  'At your touch the doe shakes down a shower of red berries. Each berry has a hard stone inside it bearing a name and an occupation.',
  'b01+8|A branch swings low.',
  'a12=9snare|The tips of the antlers meet overhead.',
  'x02=8|A storm of berries rattles down.')
beast('knob','The coffin crab',32,'turtle','8 knocker|7 claw',
  'A hermit crab in a very expensive box. Count the dents of six brass handles. Drills for pearls in the mouths of the dead.',
  'Three long brass smears on either side','A set of false teeth with holes in',
  'A voice from the box asks what time it is. You say, “Nearly dinner.” The voice asks you to hurry up.',
  'You exchange the box for a fine oak wardrobe. Its former tenant insists on standing you a hot dinner, though he eats nothing himself.',
  'a12-9sap|A knocker swings on a bright chain.',
  'b01=8bleed|A claw closes on the hem of the shroud.',
  'x2-10|The lid shoots off.',
  'b02=8|Both arms extend to defend the box.')
beast('iron','The iron widow',34,'sting','7 needles|8 sting',
  'A spider with twelve good legs and one bad one. Smells iron through six feet of soil. Find a suit of armour sucked flat as a shirt.',
  'A dozen pinholes and a drag mark','An empty mail shirt folded paper thin',
  'The widow drops lightly onto a thread. Each foot is shod with the thimble of a different regiment.',
  'You string up the old breastplates in the training yard. The rust goes first. Then the medals, one by one.',
  'a01=8bleed|Twelve feet rise in a wave.',
  'x2-10snare|A new thread floats across the gap.',
  'b12-9|A jointed tail unfolds.',
  'a0+9|The legs close like fingers.')
beast('hand','The spare hand',30,'molt','6 thumb|6 ring',
  'As big as a table and very quick on its fingers. Leaves no lines in the dust of its palm. Carries off the left gloves of gentlemen.',
  'A smooth patch between five finger holes','A drawer full of right gloves',
  'The hand stands up on two fingers and bows. A gold ring spins loosely round its smallest joint.',
  'In the night the hand leaves your glove on the sill, freshly mended. The stitching is so fine you have to hold it up to the light.',
  'a12+9|The thumb bends back for a flick.',
  'b01=7blind|The ring flares in the root light.',
  'x0=10snare|The palm turns down.',
  'b02-8|A chain rattles through the ring.')
beast('torch','The royal pyre',39,'furnace','8 grate|9 bier',
  'An ox made from every fire that failed to take at a funeral. Cloven feet leave embers. Takes only green wood. The new king would like his father back.',
  'Burning coals in a double row','A stripped sapling dripping sap',
  'The old king is quite comfortable on the bier. He wants to know who sent you and how the war went.',
  '“The war?” you ask. The king looks away. “Of course. You’re very young.” He steps down into the silver leaves, still speaking of the war.',
  'a01=8burn|The grate swings open.',
  'b12+10|A long carrying pole whistles past.',
  'x02=8sap|The ox snorts two white jets of smoke.',
  'a1-9|The grate tilts to spill the coals.',
  'b0+11|A leg of the bier comes down.')

country('Loft','The Great Rafters',13,
  'A mile above the clouds a roof of oak hangs from nothing. Someone has been here before you with a sharp little knife. The dates run out halfway along the beam.',
  'Narrow beams. Every fourth beat sends you back to reach unless anchored.',
  'Cut a recess in the ridge beam','sky')
beast('chime','The bellwether of air',29,'bell','7 clapper|8 hoof',
  'A goat with a bronze bell for a chest. Walks upside down. Look for prints on the underside of the beams and a half-eaten rung from a ladder.',
  'Paired hoof marks under the oak','A ladder with a gap in its smile',
  'From above it looks like a little brass button. From below it fills the whole of the sky.',
  'You set a little lead weight on the clapper. Now it rings only in thick fog, to the great relief of those who work the roof.',
  'a12=9sap|The clapper gathers speed.',
  'b01+9|Hooves patter along the beam.',
  'x02-8|Two echoes meet in the middle.')
beast('hole','The bore of heaven',33,'ring','7 bit|7 collar',
  'A worm with a hollow centre. One end is always boring holes and the other eats the shavings. Leaves perfect circles with a standing nail in the middle.',
  'A ring round a nail','A drill hole without a speck of sawdust',
  'Through the hole in the worm you see a man at a desk. He shuts a little shutter very quickly.',
  'You fit a means of steering it. The surveyors report a short cut to the moon, interrupted for an hour each afternoon while the office is at lunch.',
  'b1=11|The collar turns at neck height.',
  'a02+8bleed|The bit whistles in two directions.',
  'x01-9|A draught from the hollow centre.',
  'b12=10snare|The collar unscrews.')
beast('lace','The lacewing',37,'weaver','8 bobbin|9 shuttle',
  'The tail lays down a line of silk at ankle height. Each foot carries a small pair of scissors. It keeps its prey in white wedding dresses.',
  'A silk line between snips','Three bridal gowns struggling on a line',
  'The great moth has just finished a veil. It holds it up for you to admire. You can see your own face in the pattern.',
  'You free the brides. One stays on for a seven-year apprenticeship. There is a living to be made in lace if you have a good eye.',
  'a12=9snare|The bobbin runs towards the eaves.',
  'b01+10|The shuttle passes the other way.',
  'x2-11|A dress billows on the line.',
  'b02=9bleed|The blades open together.')
beast('crow','The falling starling',35,'star','8 crown|8 wings',
  'Has the habit of arriving a little before itself. Leaves hot three-toed prints in the unburnt wood. Trades in lost buttons and the eyes of dolls.',
  'Three scorched toes and no heel','A one-eyed doll with her coat undone',
  'The bird is feeding a nest of sparks. Every third breath it vanishes in a streak of green fire and is home before you can blink.',
  'You lend it a thimble of water. The sparks drink it with tiny sighs. The first shooting stars of autumn are a splendid green.',
  'a0=11burn|The crown of fire stoops.',
  'b12=9|The wingtips come together.',
  'x02+10|A green line appears at either end of the beam.',
  'a01=9blind|A shower of sparks.')
beast('roof','The last dragon',45,'veil','9 wing|9 jaw',
  'A great gold animal that was supposed to be dead. Has five claws and an old break in the left wing that trails behind. Look for a dropped horseshoe full of teeth.',
  'Five cuts beside a scrape on the left','An iron shoe set with little white fangs',
  'It lies so still in the dust that you think the stories were true. Then the old wing comes up, slowly, to shelter something smaller.',
  'The small thing is a foal. The dragon draws it close with one bent finger. As you step over the polished horseshoes the foal tries to spread its wings. The dragon shows it again, very slowly.',
  'b12-10bleed|The gold jaw opens like a trap.',
  'a01+10|The old wing spreads along the beam.',
  'x02=9burn|Two streams of fire curl past the ridge.',
  'b1=12|It bites at a scrap of cloud.',
  'a2-11snare|The long wing reaches over the edge.')


// One historical animal. Lives on the common but has no census entry or repeat writ.
current=countries.Fold
beast('founder','Old Six',48,'old','9 warrant|9 bell',
  'Ulla’s father walked with a wooden leg, her mother on a silver shoe. Their hound was terribly fond of a fried egg, sunny side up. They still travel together.',
  'Silver shoe, peg hole and a dog print','A yellow smear on a cracked iron pan',
  'The dog comes first, clean and eager, the size of a house. The people grow out of its shoulders like a solemn pair of wings. One wears a bell round her neck. One holds out a warrant bearing your name.',
  'On the table you set three suppers.',
  'a01=7blind|The father unrolls your writ of execution.',
  'b12=7sap|The mother gives the bell a quarter turn.',
  'x02=6|The dog snaps at two flies at once.',
  'b1+9snare|The bell drops straight as a plumb line.',
  'a02-8bleed|The warrant splits in two.')
current.pack.pop()
beasts.founder.slot=4

