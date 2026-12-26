// The house is a gut with thirty places. Different lives notice different
// parts of the same machine. The farm lease has no role lock.
const door={
  siege:['No field of fire. Blind corner at the dairy. A clean well, an oven and enough room on the floor for the whole section. You have been doing this to houses since that winter.',
    'Maud looks you over. “I’ll have your word on one thing. No pikes through my thatch.” She issues you a sack of biscuit hard enough to stop an arrow. You pocket three.'],
  field:['Three rows of old vines dug in while there was still food on them. The waste hurts your mouth. You kneel and hook a nail through the fine white skin of a volunteer root.',
    'You ask for the sweepings. Maud fetches the bucket herself. Turning it over you count out four good double handfuls for the beds.'],
  mill:['The pump handle has a polished strip along one edge. It used to set a wooden rod in motion. The iron socket where it ended is still in the air above the missing wall.',
    'You turn two of the joints round and pin them with a nail. Now all three furrows run with water every time somebody levers a fruit off its stem. You save two lengths of wood.'],
  court:['You hear the hens going up in thirds as you approach. A boy practised scales here every day of his life. The last high note defeats them.',
    '“Otter used to hold a note till the flowers spat all over each other,” Maud tells you. “You might have the range.” She brings out a little glass tube of his first pollen.'],
  cell:['The doorpost has had several names planed off it. You can make out the end of the last one. Your old supervisor had sons with that name.',
    '“We used to write it on paper,” Maud says. “Every time somebody went off to find him I had to buy this place back.” You do the sums, confiscate her stamp and keep the ink.'],
  chart:['Something wrong with the acre. The shadows of the pear and the pump are falling away from each other. About a degree every ten minutes.',
    'Maud lends you the measuring cord she used to follow the house until it ran out. You make a loop in the end and test it with all your weight.']
}
const gifts={siege:['bread',3],field:[null,4],mill:['wood',2],court:['floraPollen',1],cell:['ink',2],chart:['rope',1]}
export const hostile=c=>c.done('pack:empty')
export function doorstep(c){
  if(hostile(c))return 'There is mutton fat in a pot to ward you off. A dozen bloody thumbprints on the lid. Here too they know what went over the edge of Houndfell.'
  if(c.done('colony:sisters'))return 'A few ants have found the split pear by the gate. One rocks forward on four feet, touches you with both funiculi and turns back into the dark.'
  return door[c.past]?.[0]||'A thatched croft at the edge of Hartwood. Along the garden path, wooden labels give the ancestry of every weed.'
}
export function deed(c){
  const intro=hostile(c)?'Maud keeps an iron poker hot as she works. “Your kind always did have the run of the place. Sometimes I wish I knew what would make you go away.”':
    c.fame>=8?'“The famous '+c.name+'.” Maud takes a good deal of trouble to spell it right. A few children at the gate have started taking down what you say.':
    'Maud Buck writes '+c.name+' on the lintel in stove black.'
  c.log(intro+' “Yours while you want it. My place is next door.” She points into empty air.\n\n“Reversal took the long half of the house. Boy and all. I get his letters in the downpipe. He says call him in with a honey glass trumpet. I keep getting melons.”')
  if(!door[c.past])return
  const [k,n]=gifts[c.past]
  if(k)c.give(k,n)
  else c.f.litter+=n
  c.log(door[c.past][1])
}
export const firstCut={
  mill:'Sluice every other occupied bed 3h ahead.',
  siege:'Strip the pith for a field dressing. Heal 4.',
  field:'A free volunteer of each new variety to replant.',
  court:'Sing both flowers open for a reciprocal cross.',
  cell:'Hide every new filling from the assessor. One extra on first harvest.',
  chart:'Read the next shape on each new parent from the scar.'
}
export function preCut(c,b,i,learn,cutAt){
  const f=c.f,newLine=!f.grown.includes(b.s)
  if(c.past==='mill'){
    let n=0
    for(const [j,v] of f.beds.entries())if(j!==i&&v&&v.at>cutAt){v.at=Math.max(cutAt,v.at-3);n++}
    if(n)c.log('Three hard blows to the iron. Water climbs into '+n+' other bed'+(n===1?'':'s')+'. Three hours gained.')
  }
  if(c.past==='siege'&&c.hp<c.maxHp){
    c.heal(4)
    c.log('Suck the pith soft, press it in. Spit on the dressing. You are ready for another four points of trouble.')
  }
  if(newLine&&c.past==='field'){
    f.volunteers??=[]
    f.volunteers.push(b.s)
    c.log('Below the stem you find a second root. A free transplant for any empty bed, ripe at once.')
  }
  if(newLine&&c.past==='chart'){
    const next=b.s.slice(0,2)+(Number(b.s[2])+1)%3
    if(!f.book.includes(next)){
      c.log('Three whorls on the scar, each one the map of a fruit. You work out where to cut.')
      learn(c,next)
    }
  }
  if(c.job==='field'&&!b.fed){c.f.litter++;c.log('You turn the spoiled ends into a measure of litter.')}
  if(c.job==='glass'&&b.s[1]==='1'){
    c.give('plotGlass')
    c.log('You split the glass once more along a plane invisible to the naked eye.')
  }
}
export function duet(c,b,v,cut,learn){
  if(c.past!=='court')return
  const reverse=v.s.slice(0,cut)+b.s.slice(cut)
  if(c.f.book.includes(reverse))return
  c.log('You sing the low note while the first flower is still trembling on the stem. A second set of seed rattles loose into the palm of your hand.')
  learn(c,reverse)
}
// The horror of being grown into a larder. The horn orders secretion,
// whether you point it at the camps or keep it down here in the dark.
const mouth={
  siege:'The bone saw hangs within easy reach of a chair with leather straps at ankle and wrist. You used to tell them to look at a spot on the wall.',
  field:'The smell goes through the thick part of your tongue into your stomach and a long, hard cramp bends you double. Even the children here eat twice a day.',
  cell:'Every sixth chair has a hollow leg. From the way two people keep looking at each other you reckon there is a year’s income in the chairs.',
  chart:'At this scale even the smallest teeth on the rasp are half an inch long. There are more teeth than stars on your best chart.',
  court:'Your chest begins to vibrate against the table. The little knots between the boards are spiracles. The table is singing in its sleep.',
  mill:'A gizzard driven by a capstan. You recognise the old miller’s way of covering the gears to keep small fingers out.'
}
export function dining(c){
  const f=c.f
  if(f.end==='stay')return 'The floor has grown a rind, thick and black and wet on bare feet. You can feel the pulse that brings the dirt up. '+(f.deal==='tax'?'The privates eat first.':'Someone is scraping rock salt into a basin.')
  if(f.end==='roam')return 'The plates go round on a belt now, right past a slick triangular mouth that takes the scraps. '+(f.deal==='contraband'?'One of the chairs is missing all four legs.':'Thirty people eating in a hurry.')
  return mouth[c.past]||'Thirty chairs bolted to the floor. Beyond the intact half of the dresser two great velvet horns draw in and out with the weather.'
}
export function roots(c){
  c.log('From below the boards you hear a rasping that sets your molars on edge. “You do know how she eats?” Otter lifts a trap. The whole road moves past her mouth. Layers of turf, worms writhing in air for a bare second. “We get two inches of black soil on top. She gets whatever is under it.”')
  c.log((hostile(c)?'“You took the sheep. Why should I let you tell me what I owe the camps?” Behind him Maud lays the horn on the table. ':'')+'“I feed thirty people a day on the run up to the charcoal camps. If we root her here she’ll get down into the burial ground. If we keep going, she’ll wear right through the road.” He slips you a packet of night silver seed. “Get it over with.”')
}
const deals={
  tax:['Garrison mess','18 coin and 2 ore','The old camp cook recognises your voice through the wall. His letter of requisition gives the garrison first call on the oven. He offers to take any evidence of what you dig up.','A private prises the fillings from a lower jaw. Eighteen small coins and two lumps of metal are your share.',{coin:18,ore:2}],
  seed:['Winter shares','2 wood, 4 bread and 2 herb','You mark the crocks with the number of winter meals each will hold. By the time the first men arrive at the door there is a separate crock for every household.','A wet axe in the change pile and a generous division from the winter store.',{wood:2,bread:4,herb:2}],
  burn:['Charcoal burners','4 wood and 2 oil','They put down planks to roll the wood in. Nobody asks where the rust comes from on the underside.','A fat armful of billets. Two little jars of oil sit side by side on the sill.',{wood:4,oil:2}],
  contraband:['Run the night cargo','22 coin and 1 ink','You try one of the chair legs. A sound like a bottle being opened. The new route will take the cargo past two tolls and under the customs house.','You wipe the contraband ink off the soles of your shoes and collect the second half of your fee.',{coin:22,ink:1}],
  convoy:['Run the convoy','8 coin, 2 rope and 3 fish','You send the first outrider downriver to sound out the crossings. Now you can make two runs before the ford silts up.','You catch the ropes on the last pass and pull up a full keepnet.',{coin:8,rope:2,fish:3}],
  post:['Carry the lock keepers’ post','12 coin and 1 fish','Maud and Otter quarrel bitterly over the timetable. They are still at it when she produces a packed bag and asks for a bunk by the stove.','The last letter goes into a biscuit tin on a pole in the middle of the river. A fish jumps aboard on the way home.',{coin:12,fish:1}]
}
function compact(c,k){
  if(k==='stay')return hostile(c)||c.past==='siege'||c.job==='edge'?'tax':c.job==='house'||c.past==='field'?'seed':'burn'
  return c.past==='cell'||c.job==='salt'||hostile(c)?'contraband':c.job==='wolf'||c.job==='ford'||c.done('flora:carriers')?'convoy':'post'
}
export function price(c,k){
  const d=deals[compact(c,k)]
  return d[0]+' · '+d[1]+' per pie.'
}
export function commit(c,k){
  const f=c.f
  f.end=k;f.deal=compact(c,k)
  c.mark(k,k==='stay'?'Planted the travelling kitchen':'Added Mallow End to the dinner circuit')
  c.log(k==='stay'?'At the third low note the foot splits into roots. Maud is up to her ankles in slime and the dresser is whole. She takes down the blue plate. Otter puts a spoonful of gravy on it and they wait to see if it leaks.\n\nOut past the pear tree the first headstone drops about a foot. You send a list of your seeds out by lock boat.':'The first pull of the rope sends a tremor down the road as far as the Orr. You sit on the step and watch a furrow open all the way down the verge. A great many things down there have legs.\n\n“Once for dinner,” Otter tells his mother. “Twice if you need me.” Before he’s back in the kitchen she’s rung twice. He comes running, laughing too hard to speak.')
  c.log(deals[f.deal][2])
}
export function table(c,add){
  const home=c.f.end==='stay',key=c.f.deal||(home?'burn':'post')
  const [name,hint,,msg,out]=deals[key]
  add(home?'home':'post',name,{cost:{plotPie:1},hours:home?2:4,hint},()=>{
    for(const [id,n] of Object.entries(out))c.give(id,n)
    if(!home)c.xp('heart',1)
    c.log(msg)
  })
}
