// Each part is [label, function, integrity, armour offset]. A foe has
// one body HP pool. Breaking parts alters its actual movement and attacks.
export const forms={
  man:[['Sword arm','power',6,0],['Knee','leg',5,0],['Brow','eye',5,1]],
  bow:[['String hand','power',4,0],['Ankle','leg',5,0],['Eye','eye',4,0]],
  rider:[['Bridle','leg',6,0],['Shield','plate',7,1],['Lance','power',5,0]],
  mage:[['Speaking mouth','spell',5,0],['Robe hem','leg',5,0],['Looking glass','eye',4,1]],
  wolf:[['Jaw','power',5,0],['Foreleg','leg',4,0],['Muzzle','eye',4,0]],
  pig:[['Tusk','power',5,1],['Hock','leg',6,0],['Ear','eye',3,-1]],
  bird:[['Wing','wing',5,0],['Beak','power',5,1],['Eye','eye',4,0]],
  worm:[['Paired fangs','power',6,0],['Neck sac','spell',4,-1],['Tail fan','leg',4,0]],
  crab:[['Claw','power',7,0],['Back plate','plate',6,1],['Eye stalk','eye',3,-2]],
  engine:[['Driver','power',7,0],['Boiler','spell',8,0],['Drive belt','leg',4,-1]],
  shade:[['Memory of a face','eye',4,0],['Hollow chest','spell',5,0],['Borrowed feet','leg',6,0]],
  stag:[['Rack','power',8,0],['Heel','leg',6,0],['Velvet','spell',5,-1]],
  drake:[['Wing joint','wing',8,0],['Fire crop','spell',7,-1],['Breast scale','plate',7,1]],
  giant:[['Club hand','power',9,0],['Kneecap','leg',9,0],['Throat','spell',6,-1]],
  hive:[['Sky scouts','wing',5,0],['Nurses','spell',4,0],['Queen','power',8,-1]],
}
export const wounds={
  power:'Cut physical harm by 3.',leg:'Slow by two steps. No retreat.',eye:'Halve missile strength and spoil reactions.',
  plate:'Break all remaining body armour.',wing:'Ground the foe, slow it and stop dives.',spell:'Stop all sorcery including breath and healing.',
}
const catalogue={
  // name, anatomy, life, armour, force, behaviour, deck, spoil, faction, appearance
  rat:['Granary rat','wolf',8,0,2,'skulk','snap bite rush','Fur','','A large brown rat sits up in the grain. Someone has tied a little strip of blue cloth round its neck. The cloth has teeth marks all along it.'],
  cur:['Loose mastiff','wolf',11,0,3,'rush','rush snap worry','Hide','','The dog gets up with difficulty. Its chain comes with it, along with a big piece of the door it was chained to.'],
  purse:['Barefoot collector','man',12,0,3,'skulk','slash rush parry','Knife','cinder','A boy of about twenty. He says he has an order on you for three silver and after that he’s going to buy himself some shoes. His eyes are fixed on your boots.'],
  pike:['Blue road guard','man',17,2,4,'shield','pole parry march ram','Lance','blue','A blue tabard over an old red one. The guard has made a little tollgate out of a broom handle balanced over two sacks of meal.'],
  heron:['Gutter heron','bird',12,0,4,'skulk','dive flight barb','Plume','','The bird balances on one long yellow foot. You can see a small struggling shape moving down its throat.'],
  pig:['Tallow boar','pig',18,1,5,'rush','rush rake root','Ivory','','A sow comes out of the bracken. She has been rooting in a graveyard. A little chain with a wedding ring on it swings from her tusk.'],
  stalker:['Long-bank hunter','bow',15,1,4,'shoot','barb volley retreat slash','Bow','cinder','You hear the twang first. The shaft buries itself so far into the gatepost you can read something scratched in the wood by the fletching. SORRY.'],
  axle:['Knacker on a pony','rider',22,1,5,'rush','lance ram retreat','Rein','cinder','He has bought the big piebald mare to cut up for meat. For now she must carry him out to collect what is owed. The mane is full of blue ribbons.'],
  leech:['Net of leeches','hive',12,0,3,'drain','drink root worry','Bile','','The weeds come away from the water in a piece. They are not weeds.'],
  crab:['Debt crab','crab',15,3,4,'shield','snap shell crush','Chitin','','A cluster of stamped coins is growing out of its shell. The owner of the coins, identifiable only by his belt, goes along underneath.'],
  adder:['Three-bell adder','worm',14,1,4,'skulk','venom snap retreat','Bile','','A small dry rattle like a pinch of sand thrown against the window. Behind the first head you see a second, and behind that a third.'],
  hauler:['The towpath cutter','man',17,1,5,'rush','hook slash rush parry','Flail','salt','She uses a length of mooring chain like a whip. A dozen cut purses hang round her waist, inside out to show her partners she has kept nothing back.'],
  gull:['Red kite of Lorn','bird',20,1,5,'shoot','dive flight stone shriek','Plume','','When it opens its claws the sky is briefly full of loose stones and oyster shells. The people in the fish market go on with their work under the awning.'],
  band:['Salvage judge','mage',19,1,4,'mage','brand fog drink pole','Lens','salt','In this port a dying man can be declared a wreck. The judge is trying to finish his declaration before you reach him. The ink is freezing on his pen.'],
  lion:['Salt mane','wolf',26,1,6,'rush','rush snap worry roar','Mane','','The big cat has a collar with a brass name plate. At the end of the name there is a space for an address. Someone has put THE WORLD.'],
  goat:['Widow’s goat','stag',18,1,4,'rush','ram root heal','Horn','','The horns have worn bald spots on their inner curve from knocking on doors. The animal waits while you get out of its way. Then it takes a run at you.'],
  saint:['Sister of the rent','mage',20,1,5,'mage','bolt heal curse pole','Censer','lamp','Each hem of her robe is ragged with names. She has sewn them into a chain of obligation. Yours hangs free on the end of a needle.'],
  bones:['Spearman of the old road','man',17,2,5,'shield','pole march parry root','Rib','','The rust on the helm is an inch deep. Beneath it the mouth is full of little brown hazelnuts put away against an especially long winter.'],
  wheel:['Broken capstan','engine',23,3,5,'rush','ram march lash steam','Gear','','A whole machine has left its factory and come walking on the paddle wheel. Every minute or two a whistle blows for more water.'],
  drudge:['Tin runner','engine',15,2,4,'skulk','lash ram retreat','Gear','','A short wind-up servant runs in circles with a hot pan of fat. A small key has broken off flush with its spine.'],
  worm:['Terrace worm','worm',24,2,5,'drain','venom drink hook','Scale','','Six feet of warm black muscle. You thought it was a length of hose until it started looking for a tap.'],
  oar:['Black lake ferry','shade',21,1,5,'mage','drink curse fog rush','Ash','','The man has a boatman’s coat. At the waterline he simply ends. Below that a handful of blue lights go round and round.'],
  stag:['Deer of the first snow','stag',24,1,5,'mage','rime ram heal','Antler','','Old snow lies on the rack, deep enough for a redstart to have made a little cave there. The deer turns its antlers to point down the wind.'],
  dog:['The door dog','shade',17,0,5,'drain','drink bite curse','Ash','','When the dog opens its mouth you can see straight through into a dark yard with a wash line and a back door open onto the kitchen. A spoon falls.'],
  owl:['Six-foot owl','bird',19,1,5,'skulk','dive flight fog shriek','Down','','Snow off the high wall falls as the owl spreads its wings. A dead fox drops out of the bundle of feathers against its breast.'],
  lightning:['Walking weather vane','engine',19,2,5,'mage','bolt march lash steam','Needle','','The rooster is still on its spindle. It runs at you one-legged with a shrill noise of torn metal. Blue arcs skip along the comb.'],
  drought:['The dry labourer','giant',25,1,6,'mage','brand stone roar root','Coal','','He comes out of the dazzle in the middle of the road. His palms are wet with sweat that turns the stones under his hands to glass.'],
  moth:['A cloud of black pins','hive',16,0,4,'skulk','fog drink dive','Silk','','Each insect has the outline of a tiny man. To get out of the rain they have wrapped themselves around your face.'],
  firebird:['Furnace tern','bird',23,2,6,'mage','brand dive flight shriek','Coal','','The little bird has been down a chimney. When it spreads its wings the tail extends into a hungry flame as tall as an oak.'],
  elk:['The taxidermist’s elk','stag',22,2,5,'shield','ram root shell','Horn','','Threads hang from the stitched belly. Inside, a collection of little wheels work the front legs in long vicious strides.'],
  scorp:['Roasting claw','crab',22,3,6,'rush','venom lash crush rush','Chitin','','A thing the colour of hot bread comes up out of the dunes. You have time to notice four pairs of eyes arranged down each leg.'],
  toll:['Knight of the quarter penny','rider',28,3,6,'shield','lance parry rush retreat','Plate','blue','Four households on the king’s list share the cost of this mounted man. Their names are painted on the shield. You know two of them.'],
  exile:['Old dispatch rider','rider',23,2,6,'shoot','barb lance retreat rush','Rein','salt','Packets on a belt, each with a little bundle of herbs to keep the ink fresh. He would far rather throw you from the road than let you read one.'],
  ash:['Penitent on stilts','mage',21,1,5,'mage','brand fog curse pole','Censer','lamp','Beside his high wooden feet are the footprints of his followers. They peel away by ones and twos until only the deep round holes are left.'],
  giant:['Iron shepherd','giant',30,2,7,'rush','stone roar crush march','Maul','','A slow figure in the folds of the hill. The herd he watches are small and brown. You can just make out the houses on their backs.'],
  wyvern:['Brass hurricane','drake',33,3,7,'mage','dive brand flight steam','Scale','','The long neck goes up through the cloud above you. You can see only the red shine of the throat getting brighter through the mist.'],
  // Returning trouble. Encounters selected by milestones in roads.mjs.
  seed:['The new forester','stag',26,2,6,'mage','root rake rush heal','Seed','','The green apron is hanging from the antlers of the deer. Underneath, in a hand you would recognise on a hundred letters, a request to stop it before it starts a new wood.'],
  bridge:['Second reflection','shade',26,1,6,'skulk','parry rush curse drink','Mirror','','The shadow of a second bridge stretches across the ground from the place where your feet touch it. Your own dark hand waves you away, urgently.'],
  ghost:['The last red paymaster','mage',28,2,6,'mage','curse bolt heal lash','Coin','','He wears the old uniform and a leather satchel with every pocket turned inside out. “There has been a clerical error,” he says. He cannot lift the satchel with one hand.'],
  spring:['The uncoupled hour','engine',28,3,6,'mage','steam march bolt ram','Minute','','A tooth has come loose in the old lift. It falls in a slow arc through the air twenty times and then decides on you as a place to land.'],
  tempter:['Master of hounds','wolf',29,2,6,'rush','rush worry venom roar','Mane','','The hounds you know are all lying flat in the grass. Only the old dog stands. There are three silver collars already caught between his teeth.'],
  talon:['Collector of remains','bird',27,2,6,'shoot','dive flight venom barb','Wing','','A black bird puts both feet into the ground and pulls at a thread. In the distance somebody in a burial shroud sits bolt upright.'],
  revenant:['Debtor in your colours','shade',23,1,6,'drain','drink curse rush fog','Mirror','','Everything that was in your pocket the day you fell is in the stranger’s pocket too. You hear the familiar thin clink of the key.'],
  // Witnesses in the Road Ward investigation.
  inker:['Sef the roster clerk','bow',21,1,5,'shoot','volley retreat barb slash','Ledger','blue','Sef is using his desk for cover. His bow is a short cheap one he can draw sitting down. When you ask him for the book he shoots through the opening in the flap.'],
  jar:['Old Mother Pot','mage',25,2,6,'mage','brand root drink heal','Jar','lamp','The old woman is strong enough to lift her own weight in copper. She carries it strapped to her back. Inside you hear the small noises of people in separate rooms.'],
  gate:['Sandor of Seven Fords','rider',30,3,6,'shield','lance ram parry volley','Spur','salt','He is smaller than the effigies would have you believe. The horse is the third of that name and trembles as it turns towards the smell of the river.'],
  maker:['The girl who struck the dies','man',28,2,7,'skulk','parry slash hook rush','Die','cinder','Linn has put the mint tools on the table. She reaches under it for a billhook. “I’ll take the fingers off you before you make me put faces on their money again.”'],
  bailiff:['The empty harness','engine',38,4,7,'shield','ram shell crush steam','Guard','','Somebody has put all the armour in the county together and made a single suit of it. Above the collar, black wood smoke draws the shape of a long solemn face.'],
  road:['A mile of teeth','worm',44,3,8,'drain','hook venom crush drink','Fang','','The old road rolls up at the edges. Now you know why the hedges are so straight. They are the line where the upper and lower teeth have always met.'],
}
export const beasts=Object.fromEntries(Object.entries(catalogue).map(([id,[name,form,hp,shell,force,brain,deck,reward,clan,text]])=>[id,{id,name,form,hp,shell,force,brain,deck:deck.split(' '),reward:'steel'+reward,clan,text}]))
export const big=['stag','drake','rider','giant','engine']
export const lifeless=['engine','shade']
export const speaking=['man','bow','mage','rider']
export const flying=['bird','drake','hive']
export function anatomy(enemy){
  return forms[enemy.form].map(([name,type,hp,armour])=>{
    const max=hp+Math.max(0,Math.floor((enemy.hp-16)/8))
    return {name,type,hp:max,max,armour}
  })
}
export function remains(b,part){return !b.parts.some(p=>p.type===part&&p.hp<=0)}
export function flies(b){return flying.includes(beasts[b.id].form)&&remains(b,'wing')&&!b.grounded}
export function armour(b){
  if(!remains(b,'plate')) return 0
  return Math.max(0,beasts[b.id].shell+(b.parts[b.target]?.armour||0)+b.bonus-b.shred)
}
