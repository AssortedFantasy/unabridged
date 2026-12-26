// Supplies are normal, tradeable bag items. Only marked trail rations can
// ever be spent automatically, and only by an active, consenting walker.
const stores={
  Apple:['Windfall apple','A white spot on the skin where the fruit hit the ground.','food fruit sugar',1],
  Sorrel:['Sharp greens','Fold the heavy leaves round a lump of cheese.','food vegetable leaf',1],
  Oats:['Pin oats','A short, dark grain in a bristly case.','food grain seed',2],
  Egg:['Mottled egg','One for the pan, two left in the nest.','food egg meat',2],
  Nut:['Beech nuts','Sweet little triangles of flesh inside a hairy husk.','food nut seed oil',2],
  Berry:['Hill berries','Tart, juicy, hard on clean linen.','food berry fruit dye',1],
  Heather:['Moor tea','A dry handful of fragrant flower heads. Good for tea.','flower herb tea scent',2],
  Root:['White tuber','Break it open and the juice runs out between your fingers.','food vegetable root',2],
  Reed:['Roof reed','A heavy sheaf with a good length of clean straw.','fiber reed grass',2],
  Weed:['Dulse','Ribbons of red sea lettuce. Wash the grit off before cooking.','food seaweed vegetable',1],
  Shell:['Cockles','Little hard shells that close on the point of your knife.','food meat shell',2],
  Ice:['Clean ice','A cube in a bed of sawdust. Melt by a fire.','ice water',1],
  Date:['Wild dates','Brown and sticky, with very small stones.','food fruit sugar',2],
  Fungus:['Grey trumpet','Tough purple flesh under a thin grey skin. A good mushroom for the pot.','food fungus',2],
  Stick:['Fallen bough','Enough dry wood for a few hours of fire.','wood fuel stick',1],
  Moss:['Cushion moss','Springy when compressed. A good bed for a traveller or a dressing for a heel.','moss fiber',1],
  Flint:['Striking flint','A palm-sized lump that showers sparks off the back of a knife.','flint stone',2],
  Hide:['Split hide','An inch of coarse hair still clings to one side.','hide fur leather',4],
  Haunch:['Fresh haunch','A cut from a wild animal. Cook it or preserve it for the road.','food meat',4],
  Jerky:['Dry strips','Dense smoked meat. A little salty. Automatic trail ration.','food ration meat',4],
  Cake:['Trail cake','Oats and fruit pressed together under a hot stone. Automatic trail ration.','food grain ration',3],
  Paste:['Fruit leather','A sheet of concentrated fruit. Automatic trail ration.','food fruit ration',3],
  Pouch:['Herb parcels','Vegetables in a wrap of cooked greens. Automatic trail ration.','food vegetable ration',3],
  Biscuit:['Watch bread','A hard square of bread in a tin. Automatic trail ration.','food grain ration',2],
  Honey:['Dark honey','Sharp with heather. A full spoon keeps the feet moving.','food honey sugar',4],
  Balm:['Walker’s salve','A stoppered pot of green-smelling fat. Softens cracked skin and loosens stiff joints.','medicine herb',3],
  Compress:['Clean dressing','A roll of soft cloth around a pad of moss.','medicine cloth',3],
  Coal:['Banked coals','Black, porous fuel that rides well in a pack.','fuel charcoal coal',3],
  Pin:['Iron dog','A broad-headed piton. Leave it in a difficult crossing to help the next party.','iron metal tool',5],
  Board:['Split plank','Straight timber cut to the length of a short bridge.','timber wood material',4],
  Throw:['Throw line','A smooth throwing weight bound in plaited cord. Useful at a river or a snow break.','rope tool',6],
  Trap:['Spring loop','A coil of cord with a little bronze trigger. Set at an outdoor camp.','tool',5],
  Blanket:['Felt bedroll','Improves outdoor sleep. On actions of 24 hours or more, take four hours of sleep after every eight awake. Pack water and rations.','bedding cloth wool',8],
  Flask:['Double flask','Two extra measures of water while carried.','tool',7],
  Pot:['Black kettle','Cook one-pot meals, melt snow and brew hot drinks.','tool iron metal',7],
  Sheet:['Pitch cloth','Go straight to a storm tent with one of these, wood and a cord.','cloth canvas waterproof',8],
  Filter:['Ceramic filter','Four measures of muddy water can be strained at a time without a fire.','tool ceramic',7],
  Compass:['Dipping compass','The little needle is balanced on a piece of thorn. Prevents a drift in the White Miles when equipped.','tool metal',12,'tool',{sight:2,focus:1}],
  Coat:['Reed cape','Three ranks of split cane wired to a light frame.','garment reed waterproof',7,'body',{rain:3,warmth:1}],
  Fur:['Mountain coat','The snow rolls off the long hair at the shoulder.','garment fur leather',11,'body',{warmth:4,rain:1}],
  Hood:['Waxed hood','A stitched brim to keep the rain off your face.','garment waterproof',6,'head',{rain:2}],
  Veil:['Dust scarf','A long square of white cloth. Keeps sand out of your mouth and sunlight off your neck.','garment cloth',6,'head',{fire:2,sight:1}],
  Shoe:['Welted boots','The soles turn up over the toe. Protect your feet from loose ground.','garment leather',8,'feet',{speed:1,warmth:1}],
  Clogs:['Mud shoes','Wide slats and a pair of foot straps. Hold your weight on marsh ground and wet sand.','garment wood',6,'feet',{rain:1}],
  Cleat:['Iron creepers','Four short teeth under each foot. A firm bite on sheer ice.','metal iron',12,'feet',{warmth:1,guard:1}],
  Bag:['Pack frame','Carries more clean water and distributes a load of timber.','wood leather',9,'back',{haul:3}],
  Lamp:['Horn lantern','A little shutter of polished horn over a metal cup. Lights the way after dark.','tool glass',8,'offhand',{sight:2}],
  Sling:['Shepherd’s sling','The band of the sling doubles as a measure for a giant’s wrist.','tool weapon',5,'hand',{wild:1,blade:1}],
  Staff:['Road staff','A hazel staff with a natural crook. Useful at a ford.','tool wood',5,'hand',{guard:1,dig:1}],
  Flag:['Red square','A strip of bright red flannel cut from a rescue blanket. Catch the eye of anyone searching the hills.','cloth dye red',8,'charm',{heart:1,speech:1}],
  Tide:['Tide stick','A piece of whalebone with the heights of local floods cut into the edge.','bone tool',9,'tool',{sail:2,rain:1}],
  Axe:['Blue wedge','A light iron head with a blue steel edge. Made for rock and hard ice.','tool steel metal',14,'hand',{dig:3,might:2}],
  Curd:['Stone curd','A hard ball of curd kept under salt, made from milk on the long drive.','food milk ration',5],
  Horn:['Drover’s horn','The flattened horn of a great brindled bull. A note that goes a long way on still evenings.','tool bone',13,'offhand',{wild:2,heart:1}],
  Pass:['Common road warrant','The right to a bed and a bowl in any town on the common road.','paper',20],
  Nail:['A nail from the last cart','Stamped with the mark of every road crew from the fold to the white salt.','metal iron',22,'charm',{craft:1,heart:1,focus:2}],
}
export const items=Object.fromEntries(Object.entries(stores).map(([k,[name,desc,tags,value,slot,traits]])=>
  ['march'+k,{name,desc,tags,value,...(slot?{slot,traits}:{})}]))
export const goods=id=>id==='Salt'?'salt':id==='wood'||id==='herb'||id==='fish'?id:'march'+id
export const rations=['marchBiscuit','marchJerky','marchPaste','marchPouch','marchCake']
export const dishes={
  // food, water, group, fatigue relief, warmth
  bread:[30,0,'grain',0,0], fish:[36,0,'protein',0,0],
  marchBiscuit:[42,0,'grain',0,0],marchJerky:[52,-5,'protein',4,0],
  marchCake:[48,3,'grain',8,0],marchPaste:[34,12,'fruit',9,0],marchPouch:[38,16,'greens',0,0],
  marchCurd:[52,-4,'protein',10,0],marchHoney:[22,0,'fruit',16,0],
  feastLunch:[64,20,'feast',14,10],plotPie:[58,9,'feast',12,8],plotMilk:[18,36,'protein',5,0],
  plotEgg:[24,0,'protein',2,0],plotHoney:[25,0,'fruit',15,0],
  packBiltong:[50,-4,'protein',5,0],packMeat:[40,0,'protein',0,0],
}
export function food(c,id) {
  if (dishes[id]) return dishes[id]
  const t=c.item(id).tags
  if (!t.includes('food') || t.includes('poison')) return
  if (t.some(k=>['fruit','sugar','berry','honey'].includes(k))) return [20,12,'fruit',5,0]
  if (t.some(k=>['fish','meat','egg','milk','nut','insect'].includes(k))) return [32,0,'protein',2,0]
  if (t.some(k=>['grain','ration','bread'].includes(k))) return [30,0,'grain',0,0]
  return [18,10,'greens',0,0]
}
export const raw=(c,id)=>!rations.includes(id)&&!['packBiltong','feastLunch','plotPie','marchCurd'].includes(id)&&
  c.item(id).tags.some(k=>['fish','meat','egg','fungus'].includes(k))
export const label=id=>items[id]?.name
export const fmt=n=>n>0?'+'+n:String(n)
