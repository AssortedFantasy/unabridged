// Wind after each post, openings, collecting heights, max landing speed,
// and one teaching run on the unmodified loan wing. Shortest isn't required.
const routes={
  green:['..+...',{6:[4,6]},{3:5,6:5},2,'ggg'],
  sheep:['.+.-..-..',{4:[3,5],9:[2,4]},{3:4,7:2},3,'dgg'],
  oven:['++.-..-...',{3:[4,6],6:[3,5],10:[2,4]},{4:5,6:4,9:2},3,'ggds'],
  spool:['~..---+..+.',{2:[4,6],5:[3,4],8:[2,5],11:[4,6]},{2:5,6:3,10:4},1,'rlbsc'],
  stairs:['-.+..~.-.+..--',{2:[3,5],5:[3,5],10:[4,6],14:[2,4]},{3:5,7:5,12:4},2,'glgrsc'],
  star:['..-.++.-~..+..-',{3:[2,5],6:[5,7],10:[4,6],15:[3,5]},{3:3,7:6,10:5,15:4},2,'grcdsb'],
  wire:['-.-~..+...--+..+',{1:[4,6],5:[3,5],9:[4,6],14:[4,6],16:[5,6]},{2:5,7:5,11:4,15:5},1,'cldrggcb'],
  gull:['++..--...++.-..~~...',{3:[4,6],8:[2,4],11:[4,6],14:[3,5],20:[3,5]},{5:3,8:2,11:5,15:3},2,'dsglsgb'],
  yellow:['~.-.++.-.-..~.-.+..-',{2:[4,6],4:[3,5],9:[3,6],13:[4,5],17:[3,5],20:[3,5]},{3:4,7:5,12:4,16:3,20:3},3,'grsglsg']
}
const notes={
  green:['Across the drying green','Kit says to keep your knees together. Glide three times. Stars hang at exact heights. Catch both for a prize.',
    'The earth falls away in a rush. You can see down every chimney in the yard. A small woman ironing her best apron looks up at exactly the wrong moment and irons her thumb.\n\nKit runs to meet you. She has a shirt buttoned up to the throat and a very smart leather socket in place of her left hand. “Now we can take passengers.”'],
  sheep:['The stray ewe','Get a line over the fold. Dive once for speed. The shepherds have spread a blanket almost the size of a field.',
    'The ewe is in the top of an elder tree. She approaches the descending net with the stiff-legged dignity of a duchess getting into a bath. On her collar, written small enough to be almost invisible under the buckle: YELLOW HOUSE.'],
  oven:['The pie run','The potters want their pies warm. Slip to lose one height without going faster.',
    'The pies arrive without a mark on them. All along one street the chimneys have been capped with earthenware hands, fingers spread to catch loose string. Yellow ribbons hang from the fingertips. In the first house an old man keeps your share of the pie hot on his knee.'],
  spool:['A shuttle to the island','The flooded lane is crossed by a single rope. Land at speed one. No one on the island has had dry thread for weeks.',
    'The spool begins unwinding the moment you touch down. Through a dozen open windows, from one hand to the next. By nightfall a great raft of mattresses and bedsteads has drifted out into the millpond with all the children asleep on it.'],
  stairs:['Night on the White Stairs','Carry the last shift home. Across the lead roofs the wind blows towards the fifth storey wherever you are.',
    'One of the sisters has tied a tiny bell to each person’s ankle. A note for every child and every parent and every lodger. Below you a man who keeps a list of what people earn takes off his spectacles to listen.'],
  star:['The empty bed','Follow a length of yellow tape out beyond the fold. It crosses the river three times without touching the water.',
    'The Yellow House passes close enough to touch. One of its windows is open, one is full of geraniums, one is latched with a spoon. Above it on a perch a woman pedals furiously, keeping the roof aloft on two great wings of yellow calico.\n\nKit pulls at the strap on her wrist until the buckle snaps. “That’s our mum.”'],
  wire:['The wire across the Orr','Take Kit up to meet her mother. The pair have been writing for years on strips of cloth. There’s a question neither will ask in a letter.',
    'In the middle of the river the two women hang level. “Can you get down?” Kit calls.\n\nHer mother frowns. “Of course I can get down. Can you get your father’s bees down? What about the potatoes? The neighbours?” She points behind her at a black speck just coming into view. Another house. And another.\n\nThere’s a whole village up there. This year the river took the low meadows. Next year it will take the rest. They’ve been building for it, every spare half-hour since the Reversal.'],
  gull:['A cable to Gull Lane','Fly a messenger line to the Drop House. Work with Midge and Emery to put a flying school at both ends.',
    'The line goes slack with a jerk that nearly spills you. A moment later a girl in a pair of goggles slides by on it, feet foremost. She nods very politely. An iron clamp follows with a lunch bag attached.'],
  yellow:['Tow the Yellow House','Make the first crossing with the village in tow. A yellow loop holds the bridle of a different household at each star. Any missed family can follow on a later flight.',
    'At your signal, one after another, the houses heel over the river. The low fields are flowering white with salt. Your shadow crosses the spot where the village used to be. For an instant the empty foundations have all their rooms back.']
}
export const course=id=>{
  const [sky,gaps,rings,speed,route]=routes[id]
  const [name,tip,text]=notes[id]
  return {id,name,tip,text,sky,gaps,rings,speed,route}
}
export const runs=Object.keys(routes)
export const callings=['sheep','oven','spool','stairs']
export const progress=f=>callings.filter(k=>f.records[k]).length
export function offered(c,id){
  const f=c.f.fly,r=f.records
  if(id==='green')return true
  if(!r.green)return false
  if(id==='gull')return c.done('loom:under')
  if(id==='star')return progress(f)>=2
  if(id==='wire')return !!r.star
  if(id==='yellow')return !!r.wire
  return true
}
export const orders=[
  ['The hives',3,'A bee veil with a lace edge.','A great dark knot forms on the sleeve of your coat. You let the bees have it for as long as they want.','clothCloudVeil'],
  ['The seed beds',7,'A parcel of herbs and dye.','Each garden occupies a single mattress with the tick unpicked and the feathers shaken out. For the first time since the flood they plant food they actually like.','herb'],
  ['The salt widow',12,'Lift tape for the flying school.','She throws down a white rope and descends hand over hand. She is a very old lady with arms like the roots of an oak tree.','clothLiftTape'],
  ['The smithy',16,'Two bars of iron.','Across the hill the smiths drive stakes. At every stroke, somewhere in the air, a child runs to the window.','iron'],
  ['The chapel',20,'A home for the bell.','The bell touches down first. The little chapel is exactly the right size to cover it. Once it is in place Kit has to go down on all fours to ring it.','clothCloudBell']
]
