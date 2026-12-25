// Exchange definitions. Stock keys are real inventory IDs. Base values are
// appraisals, not standing offers. Added ports and lines need stable keys.
const products={
  exWheat:['Hard wheat',2,'grain food seed crop','A sackful of red kernels, dry enough to crack cleanly under a tooth.'],
  exMilk:['Crock of milk',2,'milk dairy food','A twist of straw holds the little lid on against the movement of the cart.'],
  exCheese:['Hill cheese',5,'cheese dairy food ration','A round the colour of butter, wrapped for travel in a strip of nettle cloth.'],
  exCure:['Kipper barrel',6,'food fish ration preserve','Salted and smoked over oak chips. The cooper has branded the day on the head.'],
  exWine:['Field wine',7,'wine drink food luxury','Two bottles nested in straw. The fruit comes from the low fields under the road.'],
  exGrape:['Black grapes',3,'fruit grape food crop','The stems are still green. Somebody has cut a tasting window through the matting.'],
  exWax:['Comb wax',4,'wax fuel animal','A fragrant block of beeswax, yellow at the edge and dark with propolis at the centre.'],
  exFlax:['Flax strick',2,'fiber flax plant crop','Combed and twisted into neat handfuls, the fibres fine and grey as hair.'],
  exWool:['Greasy fleece',3,'fiber wool animal warmth','A whole fleece rolled with the cut side out so you can see what you are paying for.'],
  exFelt:['Tent felt',6,'cloth wool textile warmth','Pressed dense enough to shed a shower. The outside still has hoofprints from the rolling.'],
  exHide:['Ox hide',4,'hide animal leather','Dry and stiff. The brand has been cut away to show the beast was sold.'],
  exBoot:['Cobbled boots',11,'leather hide clothing footwear','Waxed across the seams and double stitched at the heel.','feet',{rain:1,speed:1}],
  exBlue:['Woad cake',4,'dye pigment plant','The dyers test the blue by scratching at the white bloom.'],
  exVelvet:['Indigo broadcloth',11,'textile cloth dye luxury','Deep blue cloth with the nap raised by hand. The inside of the fold is almost black.'],
  exCoal:['Hard coal',3,'coal stone fuel mineral','A black stone with a bright fracture. A sack can keep the furnace hot all night.'],
  exCoke:['Beehive coke',5,'coal fuel carbon','Light brittle fuel, baked in a low domed oven to drive off the smoke.'],
  exCopper:['Green copper ore',4,'ore copper stone mineral','A green crust worth looking for under the broken red rock.'],
  exTin:['Stream tin',5,'ore tin stone mineral','Black grains so heavy they stand still when the gravel washes over them.'],
  exBronze:['Bell bronze',10,'bronze metal alloy','A high tin bronze that sounds clear under a light tap.'],
  exClay:['Potter’s clay',2,'clay earth mineral','Cut in wedges and damp under a length of sacking.'],
  exBrick:['Fired brick',4,'brick stone building ceramic','Stamped with a number in the corner. A wall of these will tell you which kiln built it.'],
  exJar:['Glazed jar',6,'clay ceramic glass vessel','Salt glazed, broad at the shoulder, heavy at the bottom.'],
  exOak:['Crooked oak',4,'wood oak timber hardwood','A natural elbow where the branch joined the tree. Worth two straight lengths to a shipwright.'],
  exPlank:['Sawn boards',4,'wood plank timber building','Four straight planks. A stripe of red down the edge marks a matched set.'],
  exTar:['Pitch keg',5,'tar resin fuel waterproof','Pine pitch, warm enough to run on a sunny afternoon.'],
  exPaper:['Rag paper',5,'paper fiber writing','Sheets made from linen ends. Hold them up to the light to see the old seams.'],
  exSeal:['Sealed charts',11,'paper map writing','A set of river soundings and a joint warranty from two pilots.'],
  exNail:['Clout nails',5,'metal iron fastener building','Broad heads and short shanks for holding leather or plank.'],
  exPick:['Cross pick',13,'tool metal iron wood','A short haft fitted for working bent double under a roof.','tool',{dig:2,might:1}],
  exWheel:['Wagon wheel',12,'wood iron wheel building','The iron tyre was shrunk on in a trough. The wheelwright has signed the hub.'],
  exTackle:['Block and tackle',13,'tool wood rope rigging','Two sheaves of hard oak and a long length of dressed line.','tool',{haul:3,sail:1}],
  exCoat:['Blue watch coat',18,'coat clothing warmth cloth','A double layer round the shoulders. Two pockets deep enough to put a whole loaf in.','body',{warmth:2,rain:2,guard:1}],
  exClock:['Ship chronometer',25,'tool metal bronze luxury','The mechanism swings on two rings so the deck can pitch beneath it.','offhand',{focus:2,sail:2}],
  exWagon:['Freight cart',28,'cart wood vehicle','Wide wheels, a brake for the long descent and a canvas hood that smells of pine.','mount',{haul:4,speed:1}]
}
const tokens={
  exApron:['Riveter’s apron','Three generations of initials punched into the breast plate.','body',{craft:1,fire:2}],
  exRule:['Ivory cargo rule','The little brass slide compares weights in the different systems of the coast.','tool',{lore:1,haul:2}],
  exPin:['Carters’ union pin','The ring of hands around a broken wheel. There is always a chair for you at a yard meeting.','charm',{speech:2,heart:1}],
  exPatch:['Red crossing pennant','The mark carried by grain wagons bound for a hungry town.','back',{rain:2,haul:2}],
  exGlass:['Jade reading glass','The characters at the edge of the page become as clear as any in the middle.','offhand',{lore:1,sight:2}]
}
export const items={
  ...Object.fromEntries(Object.entries(products).map(([id,[name,value,tags,desc,slot,traits]])=>[id,{name,value,tags,desc,...(slot?{slot,traits}:{})}])),
  ...Object.fromEntries(Object.entries(tokens).map(([id,[name,desc,slot,traits]])=>[id,{name,desc,slot,traits,tags:'exchange keepsake'}]))
}
export const prices={bread:2,fish:3,herb:2,wood:2,ore:3,salt:2,rope:4,cloth:3,oil:3,ink:4,iron:6,gem:12,knife:5}
for(const [k,[,v]] of Object.entries(products))prices[k]=v
export const short=id=>products[id]?.[0]||id
export const groups=[
  ['Food','bread exWheat exMilk exCheese fish exCure exGrape exWine'],
  ['Groceries','salt oil herb exWax ink exBlue gem'],
  ['Fibre and hides','exWool exFelt exHide exFlax rope cloth exVelvet exBoot'],
  ['Earth and metals','ore iron exCopper exTin exBronze exClay exBrick exJar'],
  ['Fuel and wood','wood exOak exPlank exTar exCoal exCoke exPaper exSeal'],
  ['Works','knife exNail exPick exWheel exTackle exClock exWagon exCoat']
].map(([name,s])=>[name,s.split(' ')])
export const all=groups.flatMap(([,keys])=>keys)
export const category=id=>groups.findIndex(([,keys])=>keys.includes(id))
// Bread is made in batches. A daily shop can expand from one to three
// batches. NPC and player workshops use the same bills of material.
const rules=[
  ['bread','Bakehouse',4,{exWheat:2,wood:1},'You rake coals clear of the hot stone and sweep with a wet broom. The first batch begins to rise before the door is shut.'],
  ['exCheese','Dairy',2,{exMilk:2,salt:1},'You draw a wire through the curd, then turn the pieces out into the press.'],
  ['exCure','Smoke shed',2,{fish:2,salt:1,wood:1},'The fish go up in pairs with a green stick put through the gills. At dawn there is a line of cats on the fence.'],
  ['exWine','Wine press',2,{exGrape:2,exJar:1},'You siphon the last of the pressing off the sediment. The lees go into a pail for the vinegar maker.'],
  ['oil','Oil mill',3,{exFlax:2},'The heavy stone cracks the seeds. A child with a ladle takes the clear oil off the top.'],
  ['exFelt','Fulling floor',2,{exWool:2},'The girls sing the long count as they roll. When they reach one hundred the wool comes away in a single sheet.'],
  ['cloth','Loom house',3,{exFlax:2},'You can see a little daylight through the cloth on the frame. It closes up as the tension comes off.'],
  ['rope','Ropewalk',3,{exFlax:2},'The spinner walks backwards the whole length of the yard with a handful of flax under one arm.'],
  ['exBoot','Shoemaker',2,{exHide:2,exWax:1},'You trim the leather flush with the sole, dip the cut edge in wax and rub until it shines.'],
  ['exVelvet','Blue vats',2,{cloth:2,exBlue:1},'The cloth comes up yellow green. As it takes the air the blue begins to spread from the edges.'],
  ['exCoat','Cutting room',2,{exFelt:2,exVelvet:1},'You lay the old paper pattern flat with weights. One cuff comes out of the triangular gap between two sleeves.'],
  ['exCoke','Coking ovens',3,{exCoal:2},'You close the vents. In the morning the coal comes out in light grey pillars, full of holes and still hot.'],
  ['iron','Bloomery',3,{ore:2,exCoke:1},'The bloom comes out full of cinder. Two of you beat it until it rings clean on the block.'],
  ['exBronze','Bronze foundry',3,{exCopper:2,exTin:1,exCoal:1},'A wooden scoop chars black as the charge glows. The last of the moulds fills before you have to put it down.'],
  ['exBrick','Brick clamp',3,{exClay:2,exCoal:1},'You daub the outside with mud and watch the colour of the fire through a little hole in the back.'],
  ['exJar','Pot bank',3,{exClay:2,salt:1,wood:1},'The first glaze spits as the salt goes in. You can hear the jars singing as the kiln cools.'],
  ['exPlank','Saw pit',3,{wood:2},'At each pull on the saw a little patch of white lengthens down the log. The men take turns in the pit.'],
  ['exTar','Pitch house',2,{wood:2},'A thin trickle of pitch comes out beneath the mound. The fire is slow and the smell goes everywhere.'],
  ['exPaper','Paper mill',3,{cloth:1,exFlax:1},'You lift the screen in one movement. The sheet trembles on the wires as the water drains through.'],
  ['ink','Ink works',4,{exCoal:1,oil:1},'The soot comes off the lid in a single black smear. You grind it into the binder until there is nothing left to feel between your fingers.'],
  ['exSeal','Chart room',2,{exPaper:1,ink:1,exWax:1},'You wait for slack water. The pilots compare their lead lines and put their marks to the same page.'],
  ['knife','Cutlery shed',3,{iron:1,wood:1},'The grinder comes up for air with brass filings in his hair and one eyebrow full of water.'],
  ['exNail','Slitting mill',4,{iron:1,exCoal:1},'A thin red rod comes out between two rollers. There are three apprentices working on the heads.'],
  ['exPick','Tool forge',2,{iron:2,wood:1},'You draw out the two ends under the hammer. A last drift through the eye gives the handle room.'],
  ['exWheel','Wheel yard',2,{exPlank:2,iron:1},'There is a worried moment when the hoop catches and sticks. One clean blow with the maul seats it.'],
  ['exTackle','Rigging loft',2,{exOak:1,rope:2,exTar:1},'You fit a pin through the new pulley. The first load comes up with a creak of fresh line.'],
  ['exClock','Clock room',1,{exBronze:1,gem:1},'You check the dial against the noon shadow and touch a drop of oil to each pivot.'],
  ['exWagon','Carriage works',2,{exWheel:2,exPlank:2,exNail:1,cloth:1},'When the body comes down on the axle the two shafts lift together. You put a weight on one and nothing shifts.']
]
export const mills=Object.fromEntries(rules.map(([item,name,yieldN,inputs,text])=>[item,{item,name,yieldN,inputs,text}]))
// Main districts have a natural or agricultural endowment, existing workshops
// and a separate export demand. Workplaces can also be founded elsewhere.
const table={
  market:['Brackenford',{exWheat:6,exMilk:3,exFlax:3,exClay:2},['bread','cloth','exPaper','exCheese'],['exBoot','exVelvet','exJar'],'Nan Crow’s stall faces the old yard. She deals in pennies and single loaves. Behind her, clerks on stilts look over the heads of the carts to read the lot numbers.'],
  free:['Lorn',{exBlue:3,exWax:2,exMilk:2},['exVelvet','ink','exSeal','exBoot'],['exClock','exWine','gem'],'They trade standing up on the lowest stair. Everybody knows who owns which step, down to the width of a shoe.'],
  coast:['Shingle',{fish:7,salt:7,exClay:3},['exCure','exJar','exTackle'],['exWagon','exSeal','exPlank'],'Under the pier a man taps numbers on the planks. Above him the shipwrights wait with a hand on each lot of oak.'],
  woods:['Hartwood',{wood:11,herb:4,exOak:4,exWax:2},['exPlank','exTar'],['exPick','exNail','exCure'],'One oak is still standing in the yard. Woodcutters on their way in stop to throw their coats over a low branch.'],
  mine:['Copper Delve',{ore:6,exCopper:4,exCoal:6,gem:1},['iron','exCoke','exNail'],['exTackle','exBoot','exPick'],'The auction takes place in the middle of a meal. Nobody speaks until the last bowl has been filled.'],
  high:['Windward',{exTin:4,exMilk:4,exWool:3,exHide:2},['exCheese','exFelt'],['exBrick','exCure','exCoat'],'The weighing house has two floors. On the lower floor the clerk uses a stick to knock the ice off your load before it goes on the scale.'],
  steppe:['Sorrel Sea',{exWool:6,exHide:5,exMilk:5,exWheat:3},['exFelt','exWheel','exWagon'],['exVelvet','exJar','exNail'],'The exchange is a square of canvas on the ground. The people with the biggest herds sit farthest away so their horses do not disturb the figures.'],
  vine:['Red Cantons',{exWheat:7,exGrape:6,exFlax:4,wood:3},['bread','exWine','oil','rope'],['exJar','exClock','exBrick'],'The scales are out under the fig trees. Children have been dropping figs into the pans. The inspector has one in his mouth as he reads the regulations.'],
  jade:['Jade',{fish:6,salt:4,exFlax:6,exBlue:3,exClay:5},['rope','exJar','cloth','exCure'],['exSeal','exWagon','ink'],'The doors have water marks halfway up. Boatmen sleep on the benches, heads propped on their bundled cargo sheets.'],
  sun:['Ibis Gate',{exClay:6,salt:4,exWheat:4,exGrape:3},['exBrick','exJar','bread'],['exTackle','exPlank','oil'],'They use the cool foot of the arch as a sample room. Every barrel has a little glass vial hanging from the tap.'],
  frost:['Pale Reach',{exCoal:8,exTin:3,exHide:2,fish:4},['exCoke','exCoat','exPick'],['exClock','exTar','exCheese'],'A stove in the corner burns all year round. There are three men here whose only business is to get the carts down the ice in one piece.'],
  brass:['Ninth Borough',{ore:2,exCopper:2,exCoal:2},['exBronze','knife','exClock','exNail','iron'],['exPaper','exWine','exCoat'],'A low room under the clock bridge. When the escapement falls the figures tremble in the books. The numbers between two ticks are binding.']
}
export const regions=Object.fromEntries(Object.entries(table).map(([k,[label,raw,shops,exports,text]])=>[k,{label,raw,shops,exports,text}]))
export const ports=Object.keys(regions)
export const portName=k=>regions[k].label
export const roads=[
  ['market','woods',7,'Green Lane'],['market','mine',9,'Ore road'],['market','coast',8,'Orr barges'],
  ['market','free',9,'Ferry steps'],['market','vine',8,'Apple road'],['woods','vine',8,'Coppice way'],
  ['woods','frost',16,'North trace'],['vine','free',6,'Cask road'],['coast','jade',11,'Salt boats'],
  ['coast','sun',9,'Bird road'],['mine','high',8,'Pit stairs'],['mine','brass',12,'Copper toll'],
  ['high','sun',9,'Ibex way'],['high','frost',10,'Ice chains'],['high','brass',11,'Ridge post'],
  ['free','brass',9,'Clock run'],['free','jade',13,'River mails'],['steppe','sun',8,'Sand road'],
  ['steppe','vine',9,'Horse road'],['steppe','high',14,'Mare track'],['sun','jade',10,'Red sail']
].map(([a,b,hours,label],i)=>({a,b,hours,label,i}))
export const food=['bread','fish','exCheese','exCure','exMilk','exWheat']
export const uses={
  food, fuel:['wood','exCoal','exCoke','exTar','oil'], clothing:['cloth','exFelt','exBoot','exCoat','exVelvet'],
  tools:['knife','exPick','exNail','iron','exBronze','exTackle']
}
export const useOf=Object.fromEntries(Object.entries(uses).flatMap(([tag,keys])=>keys.map(k=>[k,tag])))
export const join=xs=>xs.filter(x=>x!==null&&x!==undefined&&x!==false&&x!=='').join(' · ')
export const show=obj=>Object.entries(obj).filter(([,n])=>n).map(([k,n])=>n+' '+short(k)).join(', ')
export const has=(bag,obj)=>Object.keys(obj).every(k=>(bag[k]||0)>=obj[k])
export const change=(bag,obj,sign=1)=>{
  for(const [k,n] of Object.entries(obj)){
    const v=(bag[k]||0)+sign*n
    if(v<0)throw Error('Exchange short of '+k)
    if(!v)delete bag[k]
    else bag[k]=v
  }
}
export const scaled=(obj,n)=>Object.fromEntries(Object.entries(obj).map(([k,q])=>[k,q*n]))
export const left=(bag,obj)=>Object.fromEntries(Object.entries(obj).map(([k,n])=>[k,Math.max(0,n-(bag[k]||0))]))
export const sign=n=>(n>0?'+':'')+n
