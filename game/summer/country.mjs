// Key, position on the fire chart (east / south), bell keeper, what is
// at risk, evacuation, burn scar, renewal. Only roads on this chart carry fire.
const rows=[
 ['inn',0,3,'Sophy','the long settle','The inn goes out through its kitchen, kettle still singing.','Someone has propped the hinges of the taproom door against each other.','Once a week the settle goes outside to air. The hound now insists on a circuit of the parish.'],
 ['green',1,3,'Tye','the spring fair','The girls come up the well rope one at a time. The last one has a saucepan full of frogs.','Coins from every reign stand on edge in the old wishing well.','There are blue tents by the water. The frogs can have anything from the stalls at cost.'],
 ['market',2,3,'Nina','the silk arcade','Three hundred bolts of silk go over the roofs like a new river.','A needle six inches long has bent into a question mark.','The drapers rent out lengths of shade by the hour.'],
 ['quay',2,4,'Able','the ropewalk','Ferryhands haul the whole shift across on a single line.','All the long ropes have left their twists in the dust.','A flax field stands where the men once walked backwards.'],
 ['coast',2,5,'Yarrow','the shell terraces','They launch the great red boat on a tide of loose stones.','Whole beds of limpets have turned to lime.','Yarrow paints the names of boats on the new white steps.'],
 ['woods',1,2,'March','the last white hart','The hart lets himself be led through the smoke by a man he once ran through.','The trail ends at a pair of antlers burnt clean of velvet.','The first beech has two prongs. People come at night to see if it will move.'],
 ['fen',0,2,'Bett','the eel sheds','A dozen boys run with their arms full of water and silver.','On the peat there are a thousand little glass eyes.','The new sheds are on runners. One good frost and the whole trade can move.'],
 ['pass',3,2,'Tallow','the cattle train','Two black dogs divide the herd between them like a loaf.','The burned bells give no sound except in a high wind.','Drovers keep the path short with a flock of little red sheep.'],
 ['mine',2,1,'Cleft','the pump room','Men without lamps follow the sound of a girl knocking a wrench against a pipe.','An empty cage goes down into the water and comes up full of steam.','There is enough water in the old works to float a timber yard.'],
 ['ruin',4,2,'Agate','the masons’ loft','Knights pass the masons down, hand to stone hand.','For the first time since the kings went to war a gargoyle can look into the chapel.','Agate fits the face of a mason to every stone knight who helped.'],
 ['free',4,4,'Jan','the night school','Jan counts the scholars by the little white slates they hold overhead.','The arithmetic of one fire remains on a wall. It is wrong by two.','Children under the new glass learn astronomy at their desks.'],
 ['vine',3,4,'Russet','the winter vines','Old women carry cuttings between their teeth.','The wine in the south cellar has cooked down to a bitter black jelly.','A red rose has taken the graft. It gives a very dry wine.'],
 ['high',4,1,'Nell','the cloud market','A boy holds an awning by the corners and steps off into the sky. A second later it starts to work.','Every colour of canvas has left a different stain on the ice.','The merchants come to work in harness. On a fine day the stalls drift a mile apart.'],
 ['sun',4,6,'Orris','the rookery','An old woman walks out under an umbrella of a thousand red wings.','White claws mark the coping stones in pairs.','Each of the new brick chimneys is crowned by a nest.'],
 ['fell',1,1,'Bee','the shepherds’ huts','The hill turns over in its sleep and all the shepherds roll down together.','Irons for three hundred different flocks lie jumbled in the ashes.','Every lamb born on the common this year has the same mark.'],
 ['under',0,1,'Sol','the lighthouse flotilla','Sol takes a torch from his boat and walks the other boats behind him on the tide.','At noon a lantern comes up in the nets with its little door open.','Sol gives each new lamp a different coloured lens. For a penny he will spell your name on the lake.'],
 ['court',5,3,'Chime','the petitioners','A clerk stamps each hand FREE TO GO. A king tries to join the line.','Hundreds of little black scrolls come to rest under the colonnade.','Once a month the bench hears a case brought by someone who cannot write.'],
 ['sky',2,0,'Morn','the swift houses','The birds take it in turns to carry their keeper.','Six miles of ladder are down on the moor in coils.','The new stair has a little landing every hundred yards where a bird can catch its breath.'],
 ['still',6,3,'Dav','the bridge of bowls','The two banks of the river agree to take in each other’s dead for one night.','All the bowls have run together into a single enormous dish.','On a Sunday two villages sit down to eat from the same plate.'],
 ['clock',5,0,'Stave','the little station','The porters take the waiting room off its wheels and put it on a train.','At the end of the platform the station clock is still trying to strike.','There is a clock beneath each seat. All journeys are now on local time.'],
 ['rim',1,6,'Fleet','the winter fleet','A company of naked boys swim out with the ends of the towlines.','The little brass ships in a shop window turn slowly on their melted keels.','The harbour has a new timber crib, exactly the height of a boy making his first dive.'],
 ['jade',2,7,'Alba','the salt orchard','Alba calls out each name twice. Once for the people, once for their reflections.','The mangroves stand on white stilts above the black mud.','On the falling tide their roots are hung with little nets.'],
 ['steppe',3,5,'Nio','the yearlings','A mare with a bell at her throat leads them back along the trail of last night’s lightning.','A stone trough holds a single cast shoe.','The horses drink from a long string of ponds, hoof-shaped and green at the edges.'],
 ['frost',5,1,'Smith','the ice library','Smith hauls the old laws out on a sled, taking a thin layer off the bottom of every sentence.','Three thousand years of jurisprudence run down the drain.','The new laws are cut in the ice at the edge of town. They last one spring.'],
 ['red',3,1,'Oak','the hammer hall','The apprentice starts the shift whistle and keeps it going until the last man is clear.','Outside the works the air still smells of hot pennies.','On a good day the river can turn all six hammers without a stick of fuel.'],
 ['glass',4,3,'Purl','the looking-glass works','Purl puts a blanket over the great mirror. All the other fires go out at once.','A spoon stands upright in a puddle of silver.','Some of the new windows face the day before yesterday.'],
 ['spire',5,4,'Wick','the bell lofts','Twelve ropes unroll from twelve dark mouths high over the square.','A cracked bell lies in the street with a cart still under it.','The bells hang at waist height now. Children play them on their way to school.'],
 ['ink',6,4,'Little Will','the shore printers','The printers hide the last standing page of type under the incoming tide.','The only thing left of a book of voyages is its lead full stop.','Every book starts at low water with a clean sheet of sand.'],
 ['bone',0,5,'Tern','the bone chapel','The last three priests go out riding a long extinct beast.','Underground there are teeth as big as houses. They are all loose.','In the spring the rib cage fills with the noise of nesting birds.'],
 ['orchard',3,3,'One-Ear','the four orchards','They run uphill from autumn to a little patch of ground where it is still snowing.','A summer apple bursts when you touch it. The pips inside are cold.','The trees fruit on the same day for the first time in living memory.'],
 ['veil',7,2,'Gull','the curtain theatre','A seamstress cuts a door in tonight’s backdrop. The audience steps through into a garden.','A row of iron rings rattles along a line in the open air.','Everything is performed out of doors now, even the great scene in the cupboard.'],
 ['brass',6,1,'Gil','the furnace crèche','Each man takes a child on his shoulders. Their wives go back for the little beds.','The rails of a cot have left a ladder of shadows on the wall.','The new nursery is over the cooling pond. The children learn to swim before they walk.']
]
export const country=Object.fromEntries(rows.map(([k,x,y,keeper,stake,save,loss,renew])=>[k,{x,y,keeper,stake,save,loss,renew}]))
export const sites=Object.keys(country)
export const nearby=(c,k)=>c.place(k).links.filter(v=>country[v])
export function along(a,b,wind){
 const x=country[b].x-country[a].x,y=country[b].y-country[a].y
 return Math.sign(({N:-y,S:y,W:-x,E:x})[wind]||0)
}
export function route(c,from,to){
 const paths=new Map([[from,[]]])
 for(const [k,path] of paths){
   if(k===to)return path
   for(const j of nearby(c,k))if(!paths.has(j))paths.set(j,[...path,j])
 }
 return []
}
export const home='summerHouse'
export const here=c=>c.at===home?'fell':country[c.at]?c.at:null
export const name=(c,k)=>c.place(k).name
