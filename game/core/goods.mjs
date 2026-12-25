// Public materials. The value is an appraisal, not an offer to buy.
// Every workshop has a local outlet. The Piece Yard buys through contracts.
function product(name,value,tags,desc) { return {name,value,tags,desc} }
function gear(name,value,tags,slot,traits,desc) { return {...product(name,value,tags,desc),slot,traits} }
export const goods={
  coreRusk:product('Ship’s biscuit',5,'food ration grain bread','Baked hard for travelling. Eat for 5 health when wounded or cook at the White Apron.'),
  coreHare:product('Hare loaf',8,'food grain bread luxury','A generous rye loaf with two long ears. A favourite at the Yearwood surgery.'),
  coreMalt:product('Roasted malt',4,'food grain spice','Dark, almost black at the ends. Steep it in the kitchen of the White Apron.'),
  coreHoney:product('Heather comb',5,'food honey sugar wax','Small dark cells still crowded with the fragrance of the pass.'),
  coreTow:product('Flax tow',3,'material flax fiber thread linen bait','The short fibres left on the hackle. Takes oil readily.'),
  coreSheet:product('Fine bedsheet',9,'furnishing bedding cloth textile linen','Fine even linen with a deep turn at the top. Useful for guest rooms.'),
  coreCanvas:product('Close canvas',8,'material cloth textile canvas linen','A dense cloth that swells tight in rain. Good for awnings and sails.'),
  coreNet:product('Knotless net',8,'material rope textile fiber net','A length of netting with small square eyes. Set it at the Lower Stairs.'),
  coreBoard:product('Seasoned board',6,'material wood timber hardwood plank','A straight clear board. A house builder pays for the length between knots.'),
  coreCrook:product('Knee timber',9,'material wood timber hardwood','The grain follows a natural bend. A boat joint cut from one piece.'),
  corePeg:product('Oak pegs',3,'material wood timber stick','A fistful of pegs, left square at the head for the mallet.'),
  coreCurl:product('Dry shavings',2,'material wood fuel stick fiber','Curls of dry wood that take a spark. Fuel for the pans, ovens and forges.'),
  corePaper:product('Rush paper',6,'material paper reed fiber','Soft writing paper, each sheet showing the trace of its drying screen.'),
  coreDye:product('Bog violet',7,'material dye pigment purple','A deep purple dye. A small crescent of the colour lives under every printer’s nail.'),
  coreWax:product('Letter wax',6,'material wax resin','A small cake of plant wax. Softens slightly under a warm thumb.'),
  coreMap:product('Soundings of the Orr',11,'paper art map','A waterproof chart showing the shallows that move under the river.'),
  corePerch:product('Redfin perch',5,'food fish bait meat','The fishers like it grilled, with the tail left on.'),
  coreEel:product('Orr silver eel',7,'food fish meat','A rich dark fish with a line of silver on either side.'),
  coreBream:product('Deep bream',8,'food fish meat','Broad as a shovel. Enough to feed a watch.'),
  coreFlake:product('Flower salt',6,'material mineral salt food spice','The first floating crystals from a still pan. Finishes a dish beautifully.'),
  corePearl:product('Milk glass',8,'material glass mineral jewel white','A tumbled piece of sea glass. A lamp shines much farther through it.'),
  coreCure:product('Barrel herring',7,'food fish meat ration salt','Orr herring packed tight in grey salt. A winter provision.'),
  coreSeed:product('Press seed',3,'material seed grain oil','Sacks of small dark seed, dry enough to rattle.'),
  coreCake:product('Linseed cake',4,'material seed grain bait feed','Press cake. Good for stock and for baiting a swim in the river.'),
  coreLamp:product('Lamp oil',7,'oil material fuel','Strained and settled. A wick burns without a tail of smoke.'),
  coreSteel:product('Edge steel',9,'material metal steel alloy iron','A strip of bright hard metal with a dark seam down one side.'),
  coreHead:product('Socketed head',10,'material metal iron tool','A forged head with a tapered socket. Ready to fit to an ash handle.'),
  coreNail:product('Clench nails',4,'material metal iron','Square boat nails with their little copper washers.'),
  corePeel:gear('Long-handled peel',13,'tool wood timber','tool',{heart:1,fire:2},'Reach either oven shelf and carry the crust through a fierce fire.'),
  coreReed:gear('Brass weaving reed',14,'tool metal brass','tool',{craft:1,focus:1},'Close the weft neatly in the Slant Room.'),
  coreSaw:gear('Pit saw',14,'tool blade iron','tool',{blade:1,might:1},'Saw from either end with a narrower cut at the Long Pit.'),
  coreLens:gear('Water reader',15,'tool glass lens','tool',{lore:1,sight:2},'A glass on a wire stem. See the hidden colour of the bog.'),
  coreRod:gear('Split ash rod',14,'tool wood fishing','tool',{wild:1,sight:1},'Cast a line into a neighbouring reach of the Orr.'),
  coreRake:gear('Salt sledge',14,'tool wood haul','tool',{craft:1,haul:2},'A shallow runner crosses soft ground without cutting it up.'),
  coreBeam:gear('Folding steelyard',14,'tool metal iron','tool',{guile:1,speech:1},'Prove the weight of a sack on the spot.'),
  coreTongs:gear('Wolf-jaw tongs',14,'tool metal iron','tool',{blade:1,fire:2},'A deep notch takes the corner of a bar. Turn the work hot.'),
  coreHood:gear('Waxed carter’s hood',12,'garment cloth canvas waterproof','head',{rain:3,warmth:1},'A wide peak keeps water out of the eyes.'),
  coreJacket:gear('Padded pit coat',16,'garment cloth textile canvas','body',{warmth:2,guard:1,vigor:3},'A layer of tow between two stout canvas faces.'),
  coreCreel:gear('Willow creel',13,'wood reed tool','back',{haul:3,sail:1},'Slatted sides let the water run out while you climb the steps.'),
  coreBoot:gear('Cork-soled boots',15,'garment leather waterproof','feet',{rain:1,speed:1,stealth:1},'The shoes of the barge crews. Quiet even on wet planks.'),
  coreAdze:gear('Shipwright’s adze',19,'tool blade metal steel','hand',{blade:1,craft:1,dig:1},'The short handle clears the ribs of a small boat.'),
  coreBook:gear('The wages book',18,'book paper tool','offhand',{lore:1,speech:2},'Every rate and deduction for three generations. Numbers are hard to shout down.'),
  coreBell:gear('The bread bell',22,'metal brass charm','charm',{heart:1,spirit:2},'Ring before breaking a common loaf. There will be time for the last person to take a seat.'),
}

// home, workplace, public title, calling, skill, tool, common wage,
// stock prices and required components to make the tool independently.
export const trades={
  bake:['green','coreOven','Beck’s Back Oven','Baker','heart','corePeel',
    'Two openings share a single chamber. In the wall above the mouth of the oven is a little row of iron hooks for hanging up the day’s unpaid bills.',
    {coreMalt:3,coreRusk:4,coreHare:6},{coreBoard:1,iron:1}],
  spin:['green','coreLoft','The Slant Room','Weaver','craft','coreReed',
    'The long windows face north. All the looms lean a little to the left. Each floorboard is thinner on the side nearest the treadles.',
    {coreTow:2,coreSheet:7,coreCanvas:6,coreNet:6},{corePeg:1,iron:1}],
  wood:['woods','corePit','The Long Pit','Sawyer','blade','coreSaw',
    'A trench deep enough for a man, crossed at intervals with great beams. White dust hangs in the shafts of light. On the low side a boy is digging out the drain.',
    {coreBoard:4,coreCrook:7,corePeg:2,coreCurl:1},{coreSteel:1,wood:1}],
  herb:['fen','coreMarsh','The Rush Shed','Limner','lore','coreLens',
    'Against the wall, shallow trays of every colour from deep brown to violet. A wooden last on a pole marks the depth of the mud outside the door.',
    {coreDye:5,corePaper:4,coreWax:4,coreMap:8},{corePearl:1,iron:1}],
  fish:['quay','coreStair','The Lower Stairs','River fisher','wild','coreRod',
    'Steps run down to a little floating stage under the ferry landing. A crowd of small fish, all pointing upstream, wavers in the shadow of a post.',
    {corePerch:4,coreEel:5,coreBream:6,coreCure:5},{corePeg:1,rope:1}],
  salt:['coast','corePan','The Joint Pans','Salt maker','craft','coreRake',
    'The pans sit one above another like broad shallow stairs up from the sea. In the uppermost, a girl is making a little road with the heel of her bare foot.',
    {coreFlake:5,corePearl:6,coreCure:5},{coreBoard:1,rope:1}],
  oil:['pass','coreMill','The Counterweight','Oil factor','guile','coreBeam',
    'A mule plods round the crushing floor. Someone has painted a mountain on the inside wall for her to walk towards. Bundles of weights hang from the ceiling.',
    {coreSeed:2,coreCake:3,coreLamp:5,coreHoney:4},{coreNail:1,iron:1}],
  ore:['mine','coreHearth','The Edge House','Edge smith','blade','coreTongs',
    'Six little hearths with their backs to a round chimney. The smiths go in barefoot in wooden clogs, leaving their good boots in the passage.',
    {coreSteel:7,coreHead:8,coreNail:3},{iron:1,corePeg:1}],
}
export const keys=Object.keys(trades)
export const base=id=>trades[id][0]
export const shop=id=>trades[id][1]
export const title=id=>trades[id][2]
export const job=id=>trades[id][3]
export const skill=id=>trades[id][4]
export const tool=id=>trades[id][5]
export const byPlace=Object.fromEntries(keys.map(k=>[shop(k),k]))
export const yard='coreYard'
export const places=Object.fromEntries(keys.map(k=>[shop(k),{name:title(k),links:[base(k)],desc:trades[k][6]}]))
places[yard]={name:'The Piece Yard',links:['market'],
  desc:'A cart scale under a pent roof. A broad chalk line divides the yard into two halves. People wanting work stand to the left. People wanting something done stand to the right.'}

export const builds=[
  ['coreHood',{coreCanvas:1,coreWax:1}],
  ['coreJacket',{coreCanvas:2,coreTow:2}],
  ['coreCreel',{coreNet:1,corePeg:2}],
  ['coreBoot',{coreCanvas:1,coreLamp:1,coreNail:1}],
  ['coreAdze',{coreHead:1,coreCrook:1}],
  ['coreBook',{corePaper:2,coreDye:1,cloth:1}],
  ['coreBell',{coreSteel:1,coreHare:1,coreFlake:1}],
]
