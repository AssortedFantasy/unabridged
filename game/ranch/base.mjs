// ranch* item IDs here are permanent. Individual stock lives in f.herd by
// serial number, with one optional active partner on the yard tally.
// Herd rank is independent of equipment. No bonuses recursion.
export const items={}
function item(k,name,tags,value,desc,slot,traits){
  items['ranch'+k]={name,tags,value,desc,...(slot?{slot,traits}:{})}
}
item('Hay','Armful of hay','feed hay grass fiber bedding',1,'Green in the middle. A night’s keep for one sheep.')
item('Oats','Black oats','feed food seed grain',2,'Measure of good grain from the head of the sheaf. Handsome shine in a pony’s coat.')
item('Cake','Press cake','feed seed grain',3,'Hard brown slab left after pressing the oil out of seed. Four feeds for the manger.')
item('Dung','Forkful of muck','manure compost fertilizer fuel',1,'Straw, manure and heat in a flat wicker basket.')
item('Soil','Rotted dressing','compost fertilizer soil earth',2,'Dry and black. Little kicks of heat on the other side of the fork.')
item('Mush','Stable mushrooms','food fungus vegetable',3,'Gills pink as the inside of a lamb’s ear.')
item('Milk','Blue pail of milk','food milk dairy drink',3,'The cream is already coming up. Smells of cut grass.')
item('Cream','Stone jar of cream','food milk cream dairy',5,'Even the lid has a good inch of it.')
item('Curds','Basket curds','food milk cheese dairy',5,'A tight braid of white curd held in a strip of osier.')
item('Whey','Sour whey','food milk drink feed dairy',2,'Strained from the cheese. A very pale green.')
item('Wheel','Marl grey cheese','food cheese ration dairy luxury',13,'Grey rind rubbed with salt once a day. Cut it open and it smells of apples.')
item('Blue','Cellar blue','food cheese ration dairy luxury fungus',17,'Through the paste runs a map of the rivers underground.')
item('Butter','Salted butter roll','food butter dairy fat',6,'The print of a hare keeps its shape even in the pan.')
item('Egg','Brown egg','egg food',2,'A warm egg with a little belt of darker spots.')
item('Honey','Milk caramel','sugar food sweet dairy ration',6,'The last scraping out of the copper. Folded up in a leaf.')
item('Goose','Goose feathers','feather fiber bedding',2,'A handful of quills and as much down as will stuff a cap.')
item('Horn','Horn sheath','horn bone material',3,'A sweep of yellow horn, hollow to within an inch of the point.')
item('Hair','Horsehair hank','hair fiber thread',3,'Somebody has gone through it for all the white hairs.')
item('Fleece','Skirted fleece','wool fiber fleece',5,'Turned in at both sides. The belly wool goes to the daubers.')
item('Kemp','Soft undercoat','fur wool fiber luxury',6,'Fine down combed from the roots of a much coarser coat.')
item('Pelt','Winter pelt','fur hide material',6,'The warm fox colour of a beast that spent its life above the tree line.')
item('Hide','Wet hide','hide skin material',4,'Folded hair side out. Cut, flesh and tan it at the stock farm.')
item('Bone','Marrow bone','food bone meat material',2,'A length of white shin with a rich dark middle.')
item('Meat','Joint of meat','food meat raw',4,'Still wrapped in a net of white caul.')
item('Liver','Slice of liver','food meat offal bait',2,'A hot pot for the slaughterman or a prize for the yard dog.')
item('Tallow','Mutton tallow','fat wax fuel oil material',3,'Poured into a cup with a stick through the middle.')
item('HideRoll','Limed leather','hide leather material',7,'Soft leather, ready to take wax or a stitch.')
item('Raw','Rawhide thong','rope thread fiber leather hide',3,'Soak to lace, dry hard in place.')
item('Glue','Hoof glue','glue resin material',3,'A dark block that goes on hot.')
item('Broth','Sealed marrow pot','food meat soup ration',7,'A thick layer of fat keeps out the air. Break open at the stock farm to eat.')
item('Bacon','Smoked flitch','food meat salt smoked ration',8,'Rib marks shine through the salt like the edge of a ploughed field.')
item('Sausage','Black links','food meat ration smoked',7,'Packed with oats and a little late-season sage.')
item('Quill','Penner’s goose wing','tool feather pen',6,'Fresh nibs enough to set down a history.','tool',{lore:1,focus:1})
item('Comb','Folding horn comb','tool horn bone',7,'Slip over the thumb. Lifts burrs out of a winter coat.','tool',{heart:1,focus:2})
item('Mitten','Drover’s gauntlets','glove leather gear garment',11,'Thick in the palm. Keep a little warmth even when wet.','offhand',{might:2,guard:1,warmth:1})
item('Boot','Side laced boots','leather footwear garment',14,'Geese leave their mark in the polish.','feet',{speed:1,rain:2,stealth:1})
item('Bag','Sawback panniers','bag leather pack gear',17,'Close at the top with a brass pin. Stiff wood against the back.','back',{haul:5,guard:1})
item('Cap','Fleece lined felt hat','wool felt garment',9,'Pull one side down and the rain runs off just past your elbow.','head',{warmth:2,rain:2})
item('Wrap','Deep winter mantle','fur hide garment',22,'The fur turns inwards. The neck is cut high enough to sleep in.','body',{warmth:5,guard:1,vigor:3})
item('Pipes','Double herding pipe','music tool bone horn',12,'Play two notes at once and the lead cow turns.','hand',{heart:2,speech:1})
item('String','Horsehair bow','weapon wood hair',15,'A short bow recurved at both ends. Quiet under cover.','hand',{blade:1,sight:2,stealth:1})
item('Lash','Three-strand catch rope','rope tool leather',11,'The spliced loop stands open on its own.','tool',{wild:1,haul:1})
item('Bell','Brazen cow bell','bell brass metal',12,'First prize at a stock fair. You can hear it under the ground.','charm',{luck:2,speech:1})
item('Rosette','Rosette of the four yards','silk cloth luxury',30,'The other way up, the pleats spell out the names of the judges.','charm',{heart:2,luck:2})
item('Tally','Stock farm halter','mount harness',9,'Wear to bring the animal assigned at Cross Sticks with you. View the animal for its traits.','mount',{})
item('Draft','Long ash yoke','wood tool harness',12,'Two ash bows adjusted to the cleft of a shoulder.','tool',{haul:2,might:2})
item('Saddle','Trade saddle','leather harness pack',20,'Split tree, double cinch and a strap for the rider to hold in a pinch.','back',{speed:2,haul:3})
item('Nest','Reed hamper','basket reed pack',6,'For carrying the smallest animals.','back',{haul:2,rain:1})
item('Brush','Horsehair brush','hair tool',4,'Parting a winter coat cleanly makes it easy to see a sore spot.','tool',{sight:1,wild:1})
item('Scope','Pair of horn field glasses','glass horn tool',19,'For looking into a nest without touching so much as a blade of grass.','offhand',{sight:3,focus:1})
item('Atlas','Handbook of Signs','book paper art',21,'A plate for each beast of the pasture margins.','offhand',{wild:2,lore:1})
item('Fly','Pond silk','silk fiber insect bait',5,'A shining filament teased from the casings of water moths.')
item('Perch','Pond perch','fish food meat bait',3,'A little fat fish raised round the spill of a stock pond.')
item('Stick','Swineherd’s hazel','wood stick tool',6,'The right length to touch the flank of a sow from the safe side of a gate.','hand',{wild:1,guard:1})
item('Kid','Pearl button card','bone shell art luxury',7,'A card of buttons sorted by the colour of the light in them.')
item('Muslin','Cream cloth','cloth fiber linen',3,'A square of fine white cloth rinsed six times in running water.')
item('Salt','Mineral lick','salt mineral feed',3,'Put one among the feeding stock to bring them onto poor pasture.')
item('Medicine','Green salve','medicine herb fat',5,'A little clay pot with burdock stamped in the lid. Use for sore feet.')
item('Ticket','Drover’s warrant','paper trade',20,'A licence to bring goods of all four sorts across the ridge toll free.')
item('MilkCan','Locked cream can','metal tool dairy',12,'An iron can with a double wall. In dairy work you waste less in spills.','tool',{craft:1,focus:1})
item('Cloak','Heather rain cloak','wool fur garment waterproof',18,'Peat smoke and a little lanolin.','body',{rain:4,warmth:3})
item('Drove','White Drove whistle','wood tool',16,'A fork of elder. Carry it to Oyster Street for an extra relay call.','tool',{wild:2,focus:1})
item('Collar','Old red dog’s collar','leather',20,'Sized to go round a wrist. A piece of straw caught under the brass tag.','offhand',{speed:2,heart:2})
item('Winter','Winter warrant','paper trade',16,'The old promise of feed honoured at last. Take it to the race roof at Twelve Towers.')
item('Ladle','Common ladle','tool wood',18,'A measure of salt, or enough soup for one working hand.','tool',{heart:2,craft:1})
item('Wrap','Calving cloak','wool garment',24,'The hems are singed from nights in the hay with a lantern.','back',{warmth:4,vigor:5})
// weight = daily ration. Stats = muscle / produce / nerve / foot.
// Breeding groups share a stud book; local breeds can be crossed freely.
export const breeds={}
function line(id,name,kind,ration,price,stats,land,goods,place,text){
  breeds[id]={id,name,kind,ration,price,stats:[...stats].map(Number),land,goods:goods.split(' '),place,text}
}
line('red','Red brindle','cow',3,12,'4232',0,'Milk','green','A thin animal with an astonishing width between the eyes. Comes down to milk without calling.')
line('white','Abbey White','cow',3,19,'2522',0,'Milk Cream','court','Eats the nettles out of the best ground. The milk will stand a spoon up.')
line('ox','Slate shortleg','cow',3,20,'5243',2,'Milk Horn','mine','The quarrymen put a folded coat over the horns before walking her down the shaft.')
line('reed','Reed buffalo','cow',4,23,'5431',1,'Milk Cream Horn','jade','A real wallower. At the first sight of a deep ditch she tries to take her hat off.')
line('tinder','Strawberry roan','horse',3,18,'3344',0,'Hair','market','A hard cap on a round foot. Will wait while you finish talking.')
line('draught','Dun dray','horse',4,25,'6321',0,'Hair','free','Folds her legs one at a time under a low shop lintel.')
line('sun','Silk racer','horse',2,28,'2236',2,'Hair','steppe','No trace of the ground on her feet. With her full weight she could stand on a plate.')
line('peat','Bog pony','horse',2,14,'3154',1,'Hair Kemp','fen','Gets out of the peat by swimming on her side. Too clever by half for the lanes.')
line('jenny','Grey donkey','ass',2,9,'3153',2,'Hair','pass','Has the patience to wait for a landslip to finish.')
line('dune','Honey ass','ass',2,16,'4234',3,'Hair','sun','Carries a full jar of water all day. Takes her own first mouthful at the end.')
line('hill','Brown ear','goat',1,6,'2134',2,'Milk','pass','Has yet to meet an enclosure worth staying in.')
line('lace','Lace goat','goat',1,13,'1443',2,'Kemp Milk','frost','In the morning the milk comes out steaming, still full of little white hairs.')
line('bell','Bell ewe','sheep',1,7,'1332',0,'Fleece','green','Responds to any bell at all. Put a towel round the one on the shop door.')
line('peatface','Black muzzle','sheep',1,11,'2443',3,'Fleece Milk','fell','She will raise another’s lamb as soon as look at it.')
line('fork','Forktail','sheep',2,17,'3522',2,'Fleece Kemp','high','Can jump a waste of wet rock without breaking her place in the file.')
line('apple','Orchard pig','pig',2,8,'3232',3,'Mush','vine','Knows when the pears are about to fall before the wasps do.')
line('long','Marsh lop','pig',2,14,'4423',1,'Mush','rim','Lifts a whole turf with the pink bridge of her nose.')
line('snub','Truffle snout','pig',1,17,'1533',3,'Mush','orchard','Turns her head to one side and listens to the earth.')
line('snow','White yard goose','bird',1,4,'1231',1,'Egg Goose','quay','Holds the gate with a determination an army would envy.')
line('layer','Pencil hen','bird',1,6,'1422',3,'Egg','woods','Darts out of sight leaving a little arrow on the ground.')
line('runner','Rain duck','bird',1,8,'1344',1,'Egg Goose','coast','Forms up in ranks and goes after snails. No help required.')
line('grey','Slate rabbit','rabbit',1,4,'1232',0,'Kemp','green','Turns a morning feed into a small warm cloud of fluff.')
line('pink','Velvet silver','rabbit',1,9,'1522',2,'Kemp','spire','One combing fills a glove. Two make a good muff.')
line('stag','Orchard hind','deer',2,19,'2254',3,'Kemp Milk','glass','The fawn is born with its first spots already falling.')
line('snowhorn','Moss deer','deer',2,24,'3335',2,'Horn Milk','frost','The plate on each hoof widens like a fan in snow.')
line('camel','Reed camel','camel',2,27,'4343',2,'Milk Kemp','sun','A mouthful of thorn, a pause for water, and she is ready to go another league.')
line('mule','Pack mule','mule',2,24,'5254',2,'Hair','steppe','A cross of ass and horse. A narrow chest and the steady eye of the jenny.')
export const fields=['Home ley','Sedge bottom','Crag','Pannage wood']
export const statNames=['Muscle','Yield','Nerve','Foot']
export const traits=a=>a.stats.map((v,i)=>v+a.learn[i])
// A strong pack animal can draw a cart. Gear increases the load once
// the animal can take the shafts, never the size of the animal.
export const draft=a=>!['rabbit','bird','pig'].includes(breeds[a.breed].kind)&&traits(a)[0]>=2
export const fmt=a=>traits(a).map((v,i)=>statNames[i]+' '+v).join(' · ')
export const load=a=>Math.max(1,breeds[a.breed].ration-(a.young?1:0))
export const active=f=>f.herd.find(a=>a.id===f.use)
export const chosen=f=>f.herd.find(a=>a.id===f.pick)
export const capacity=f=>6+(f.loft?4:0)+(f.byre?6:0)
export const occupied=f=>f.herd.length+f.herd.filter(a=>a.preg).length
export const room=f=>occupied(f)<capacity(f)
export const clamp=(n,x=0,y=6)=>Math.max(x,Math.min(n,y))
export const go=(c,tab,line)=>{c.f.tab=tab;c.log(line)}
export function page(c,add,id,name,hint='',group='Cross Sticks'){
  add('page'+id,name,{hours:0,group,hint},()=>go(c,id,name+'. '+hint))
}
export function tagged(c,tags,fallback=''){
  for(const t of tags.split(' ')){
    const id=c.tagged(t).find(k=>!c.item(k).slot&&!c.item(k).tags.some(t=>t==='live'||t==='poison'))
    if(id)return id
  }
  return fallback
}
const names=['Beeswing','Verity','Rosebay','Mab','Mouse','Lemon','Nell','Tallow','Riddle','Bess','Iris','June','Merry','Lent','Holly','Lady','Dot','Tilly','Speck','Pigeon','Fennel','Dice','Frost','Marrow','Moll','Glad','Lily','Nose','Rune','Posy']
export function stock(f,key,custom={}){
  const s=breeds[key]
  const id=++f.serial
  const a={id,name:names[(id-1)%names.length]+(id>30?' '+Math.ceil(id/30):''),breed:key,land:s.land,stats:[...s.stats],learn:[0,0,0,0],
    trust:1,shape:4,young:0,gen:1,bag:1,care:0,preg:null,work:0,days:0,blue:false,ail:'',...custom}
  f.herd.push(a);return a
}
export function partner(a){
  if(!a||a.young||a.ail||a.shape<2)return {}
  const [m,y,n,s]=traits(a),b=breeds[a.breed]
  const mount=['horse','ass','cow','camel','mule','deer'].includes(b.kind)
  return {haul:Math.ceil(m/2)+(mount?1:0),speed:mount?Math.floor(s/2):0,
    wild:Number(a.trust>=5),heart:Number(n>=5),sight:Number(s>=4),warmth:Number(b.goods.includes('Kemp')),
    vigor:a.blue?3:0}
}
export const describe=a=>Object.entries(partner(a)).filter(([,v])=>v).map(([k,v])=>'+'+v+' '+k).join(', ')||'No current bonus.'
export const rank=(c,k,t)=>c.rank(k)+Math.min(4,c.trait(t))
export const busy=(f,a)=>f.freight?.id===a.id||f.round?.id===a.id
export const ready=a=>!a.young&&!a.ail&&a.shape>=2
