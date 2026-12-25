// Each fragment has two uses. It locates a part of Rusk's moving camp in
// the present and recalls a specific piece of work in the house in Rill.
// Four tallies: driver, cook, sentry, ferryman. No implicit item spending.
import {action,calling,recollect,instincts} from './hearth.mjs'

export const hands=['Wheel','Copper','Spike','Ford']
const traces={
  inn:[1,'crust','loan','Take the heel off the loaf','The first cut tells you which way the loaf was standing in the oven. The scorch runs across the grain. A travelling oven. The cook at the Fox tells you he bought six this morning from a man called Fess. When you tell him who Fess works for he closes the bread box.'],
  green:[0,'hook','dig','Lift the iron hoop out of the grass','Two rings of metal worn into one another. You’ve seen that repair exactly once, in the frosted ruts outside your own door. Rusk’s wheelwright was too mean to take the old tyre off.'],
  market:[2,'price','buy','Buy the odd weight','An ounce of white lead covered by a thin skin of brass. You know just where to prick it with the point of your knife. The dealer says the soldiers got rid of a dozen here when they handed in their coats.'],
  quay:[3,'tide','dive','Pull up the piece of door','A plank pinned under the steps. The bottom hinge is still in it. Your hands go looking for a rope although you can see perfectly well there isn’t one. The man running the winch recognises the carpenter’s mark.'],
  woods:[0,'root','track','Follow the split hoof','The mare was shod with a divided plate on her near foot. You used to lie in the ditch with your face in the wet and count the little double steps between you and the front of the wagon. Someone still shoes a horse that way.'],
  fen:[3,'herbs','treat','Dress the boatman’s ankle','His left foot turns in like an iron hook. It was tied to a rowing bench by the ankle for two whole winters. He holds your wrist a long time when you ask whether the other rower made it. “Works for the captain now.”'],
  coast:[1,'ash','dig','Scrape at the black square','The sand is scorched in a neat square under the road. Beneath that lies a bed of great flat vertebrae. You know the smell when burning bone takes the place of good beech. It used to be in your clothes for days.'],
  pass:[2,'hem','cut','Cut down the old lining','An army greatcoat nailed open against a shed. Under the wool, in chalk, the rate of issue per man. On the other side someone has worked out what that leaves for the dogs.'],
  mine:[0,'ash','night','Listen to the night shift','It was the miners who brought the wagons back up, one by one, turning the winding drum with bars. A thin old man with a pale forehead gives you the name of the driver who never once got down.'],
  ruin:[2,'bed','study','Find the floor numbers','The stone has been rubbed very white between two lines on the floor. A man in a bed here could lay his hand on the man in the next. At the head of the line, a space large enough for a table and a single chair. Rusk.'],
  free:[0,'price','buy','Hire a boy to read the plaques','He goes down the row of carriers at a run. He can’t read but he knows who got rich. He gives you the name of a man with an interest in the copper kitchen and a second house by the water.'],
  vine:[1,'tooth','loan','Break bread with the cutters','On the ground among the vines are three women with their teeth filed to black pegs. “We ate the skins after the pressing,” one says. She can tell you to the day when Fess stopped paying for them.'],
  high:[2,'hem','track','Look for the hook marks','There is a man’s height of slashes along the rock face, all on one side. The escort tied the prisoners together with wool. When somebody fell over the edge they used a bill to cut him free. The rest went on.'],
  sun:[3,'tide','buy','Pay for a look at the water jars','A separate mark on every jar for the head of the house. One has the little hooked cross that used to stand over the ford at Rill. The dealer says that lot came in overland, in a wagon painted a dull red.'],
  fell:[0,'hook','track','Walk with the sheep thieves','You find them a gap large enough for five sheep across. Before they go through, one pulls the strip of tarred cloth off his ear and shows you the officer’s bit of lead through it. He was one of the wagon boys.'],
  under:[3,'bed','night','Wait for the lamp to go out','The boat that comes in without a lamp belongs to the ferryman you want. He’s lent it out tonight to a pair of young men with packs too heavy to take off on their own. You edge one up to the light. Sacks of white meal.'],
  court:[2,'price','study','Read the list on the pillar','A list of the men paid off at the last muster. Halfway down, immaculately lettered, the name of a boy who froze to death outside the kiln before the first man had been paid a penny. Someone still draws his pay.'],
  sky:[2,'tooth','treat','Clean a mouth wound','The old man holds the handkerchief up again when you’ve finished. You ask if it hurts. “There’s a bit along here where they could put the gun and I’d never feel it.” The word gun comes out of the gap at the side. A man who rode guard for Rusk.'],
  still:[3,'tide','dive','Recover the slab of pitch','A handprint in a plug of tar from the bottom of a boat. The thumb ends in a flat round pad. You remember the hand coming down over the edge of the door that served for a ferry.'],
  clock:[0,'bed','night','Sleep by the wheelwright’s rack','The dream is about being able to close your hand around your ankle. You wake to the wheelwright arguing with a man you know by voice alone. They settle for six pennies per spoke.'],
  rim:[1,'root','cut','Split the barrel stave','Heaped oats were stored in these barrels once. Between the staves a few grains, still hard and yellow. The painted number starts a violent trembling in your right hand. One winter you spent a long time with your face against that number.'],
  jade:[3,'herbs','dive','Cut the line under the roots','The dead end of the rope is tied to a lead stamp, too heavy for the water to carry away. Someone has tried to take the name off it with a knife. There are two letters left. Both are in the old Rill hand.'],
  steppe:[0,'hook','treat','Pull the splinter from the hoof','The horn comes away in a fine shaving. He was lame coming out of Rill and he’s lame still. The mare’s last colt, sold to the drovers to pay off a gambling debt. The children know that story better than their own.'],
  frost:[2,'ash','dig','Lift the cover of the stove','Small charred shapes in the bottom. Cherry stones, all the way from the eastern orchards. The men who held the pass ate fruit all winter. Your mother would have picked the stones apart for the little white kernels.'],
  red:[1,'ash','study','Compare the heat marks','A flat iron candle in each fist. This is how they kept the yeast warm going over the high road. The casings were punched out of the lids of the soup kettles at the end of the war.'],
  glass:[0,'hem','night','Watch the old road in the glass','For a minute you can see both roads, the one through the trees and the line of smoke where it used to run. There is a wagon coming up out of the smoke. The front wheel is bound in rawhide.'],
  spire:[1,'price','buy','Buy a turn at the upper hatch','The kitchen boy lets you look down from the upper door. Four cooks are lifting a copper pan with long iron hooks. It’s the size of a millstone. You have often wondered where it went.'],
  ink:[3,'tooth','track','Follow the deep footprints','They can bleach a uniform and cut the buttons off. A man who learnt to walk on a pitching deck puts his heels down just as wide in the sand as he did on the boards. The prints run down to a painted box of freight.'],
  bone:[1,'crust','study','Read the tally on a rib','Seven barrels of meal for every fifty men. The bone has snapped across the provision for civilians. On the ground, the clean, unmarked half.'],
  orchard:[1,'hook','dig','Look under the blackthorn','An old child’s trap made of bent wire and a swallow’s egg. The trap is empty. Under it are strips of army sack, stitched together to make a shoe. A running stitch. Nell did that for seven men outside the kitchen.'],
  veil:[2,'bed','loan','Feed the curtain man','It takes him most of the time a man gets at the border just to chew the piece of bread. In the last few seconds he holds up his fingers. Four escorts reduced to one.'],
  brass:[0,'ash','cut','Pry off the wheel boss','Weight for weight the wagons were bringing more iron into town than grain. Someone has packed the hollow of a wheel boss with little stamped tokens, one for every house emptied.'],
  // Local sidings. Visiting these is optional and no IDs are required in a
  // focused game. None of them point the player to a missing sibling.
  angEye:[3,'tide','track','Check the snow line for rope','You feel the strand before you see it. A dark blue thread, made from the offcuts of officers’ coats. They sold miles of it for fishing line after the muster.'],
  angChair:[3,'price','buy','Buy the line with the lead weight','The lead is a soft ball of the sort the men on the bank used to fire at the empty boat when they were cold and wanted to move their hands.'],
  brewHouse:[1,'herbs','treat','Help the woman trying to swallow','It’s a chip of old glass, bright green, that comes out of the corner of her mouth. The army used to sell spoiled jam by the bucket. They broke all the jars in, she says. She never buys jam now.'],
  cardsParlour:[0,'price','night','Stay for the last hand','Three hands before he loses his team of horses. He plays the flour wagon next and takes a whole pot with it. Those horses will work for the winner in the morning.'],
  clothYard:[2,'hem','cut','Unpick the white thread','Deep inside the blue seam the blue is still blue. The coat has been turned and turned again. On the square of cloth where the collar used to go, a bit of the original number.'],
  cragHut:[2,'bed','night','Stay on the floorboards','You wake to a hand running down the inside seam of your trousers. It’s an old soldier looking for bread. He isn’t awake. He names his officer when you shake him.'],
  feastHouse:[1,'crust','loan','Take a plate down to the scullions','One of the men rubs the edge clean with a bit of bread, on both sides, all the way round the plate. From that single action you know who taught him to cook.'],
  fenLock:[3,'tide','dive','Swim down to the bottom hinge','A ring cut almost through by years of traffic on a guide rope. At the same height on your own body a white mark that never takes the sun.'],
  grSteps:[3,'bed','treat','Cover the old man’s feet','He draws one up when he feels the warmth. On the sole, the old blue number. His daughter says the man who used to hold his rope still takes the ferry through here.'],
  guildHouse:[2,'price','study','Look at the exemption papers','A man who had already taken one half of a crop was exempted from taking the other. It is written very carefully. You can see the advantage in changing the men at each stop.'],
  haGate:[0,'hem','loan','Feed the driver’s wife','The heel is too hard for her. You put it in her cup and she fishes it out on the spoon. She has not heard from him for eight years. The horses she hears about all the time.'],
  heistDen:[2,'tooth','buy','Buy back an army button','The back of the button is concave to fit the hole in a wooden tooth. You ask after the man. “He can afford real teeth now,” says the dealer.'],
  huntLodge:[0,'root','track','Walk the kennel fence','The dogs have chewed clean through at the height of a young child’s shoulder. The keeper says it dates back to the time they used dogs to pull the food carts.'],
  innTap:[1,'crust','study','Read through the old malt bills','The brewer paid more for a sack than the army paid for a field. The signatures are on top of one another. The brewer’s hand and the captain’s are the same.'],
  listsYard:[2,'hem','treat','Bind a split knuckle','The man goes on arguing with the master while you do it. It’s an old drill they are arguing over, the shortest way to clear the ground in front of a bread wagon.'],
  mkPit:[0,'ash','dig','Look in the slack heap','The wagon keys all had brass heads to make them easy to find in the dark. The slack has taken the shine off this one. You polish a patch with your thumb.'],
  pairHall:[1,'tooth','loan','Leave two small pieces of bread','You stand outside till one of the men comes out to take them. He eats both. He knew the cook in the days of the long march. He can tell you which hand shakes.'],
  pgHouse:[2,'herbs','treat','Change the man’s dressing','A piece of blue cloth works its way out of the wound. Even now, after all these years. He tells you where the holder of his old enlistment papers can be found.'],
  plotYard:[1,'hook','track','Count the furrows','You can still read the order the fields were cut in. The straight part first for the man paying the price, the little triangular ends left to rot. The buyer lived on a road you know.'],
  ranchYard:[0,'root','study','Turn over the worn-out collars','On the inside of the leather, where the sweating horse has softened it, the impression of the little plate screwed to every army harness. Civilian transport, it says.'],
  ratYard:[1,'crust','dig','Rake the drain for grist','Flour down here. Enough to turn the whole trough white. The washerwoman spits when you ask if she knows Fess. Her little brother got a job sweeping the flour carts out.'],
  roadFold:[0,'bed','night','Wait with the last toll collector','The collector has a little bundle of receipts he cannot bring himself to burn. It would make him a rich man if someone would pay the army’s road bill.'],
  silkGate:[0,'hem','cut','Lift the lining of the bale','The rare journey when the wagons came back full. Beneath the printed silk is the square of sackcloth the soldiers were told to say was all they brought back.'],
  speechAlms:[1,'crust','loan','Pay for a place in the line','The bowls are the old pattern with a high false bottom. You put the bread in one, lay your hand across the top and show the next man what he’s getting.'],
  stoneHall:[2,'ash','study','Check the weights of the grindstones','A mill stone turned in camp could feed a whole company. There were three in the captain’s train. The dates on this sheet put them in Rill.'],
  villageEnd:[1,'tooth','buy','Buy the sweepings','At the bottom of the bag a little chit of paper. There’s a mark on it for every portion the cook sold out of his own men’s issue. You can’t get your thumb over all the marks.'],
  weatherYard:[3,'root','study','Find the year of the rain','It says DRY here against the month your village went down. There’s a second entry in smaller letters. “Rain gauge required for service on the water carts.”'],
  wdSchool:[2,'price','study','Read the imperative','The two words that meant GIVE IT UP could be translated more exactly as PUT IT DOWN. You think of a man at a doorway lowering a sack very carefully onto the step.'],
}
const ways={
  loan:['Share one loaf.',{bread:1},'heart'],
  buy:['Pay two coin.',{coin:2},'guile'],
  cut:['Open the seam with a blade.',{},'craft'],
  dig:['Search the ground.',{},'wild'],
  track:['Follow a trace while it lasts.',{},'wild'],
  night:['Wait for darkness.',{},'guile'],
  dive:['Go under. The river can hurt you.',{},'wild'],
  study:['Read the evidence.',{},'lore'],
  treat:['Use one herb.',{herb:1},'heart'],
}
export const local=c=>!c.f.seen.includes(c.at)&&traces[c.at]
export const find=(c,n)=>Object.entries(traces).filter(([id,[lane]])=>lane===n&&!c.f.seen.includes(id)&&
    (c.state.seen[id]||['green','quay','market','woods','inn','fen','coast','pass','mine','ruin','free','vine','court','still','under','glass','steppe','sun','red','brass'].includes(id)))
  .slice(0,3).map(([id])=>c.place(id).name)
function terms(c,type) {
  const job=calling(c),night=c.time>=19||c.time<5
  const [about,cost,skill]=ways[type]
  let h=1,risk=0,disabled='',free=false
  switch(type) {
    case 'loan':free=c.rank('heart')>=4;break
    case 'buy':free=c.trait('speech')>=3||c.fame>=20;break
    case 'treat':free=c.job==='hand'||c.rank('heart')>=5;break
    case 'cut':disabled=!c.has('knife')&&!c.tagged('blade').length&&c.rank('craft')<2?'Bring a blade or reach Craft 2.':'';break
    case 'night':h=night||job==='bear'?1:19-c.time;break
    case 'dig':h=c.trait('dig')>=2||job==='field'?1:3;break
    case 'study':h=c.rank('lore')>=2||job==='folio'?0:2;break
    case 'track':h=c.trait('sight')>=2||job==='field'?1:3;break
    case 'dive':risk=job==='ford'||c.trait('sail')>=2||c.has('rope')?0:3;break
  }
  return {cost:free?{}:cost,skill,h,risk,disabled,about:free?'They know you. No payment.':about}
}
export function trace(c,add) {
  const f=c.f,t=local(c)
  if (!t) return
  const [n,k,method,title,text]=t
  const {cost,skill,h,risk,disabled,about}=terms(c,method)
  const here=action(add,'In the present')
  here('trace',title,[about,hands[n]+' trail.',risk&&'Lose up to 3 health unless equipped with rope or Sail 2.',
    f.house.week<7&&'Recalls '+instincts[k][0]+'.'].filter(Boolean).join(' '),()=>{
    if (risk) c.hurt(risk)
    c.xp(skill)
    f.seen.push(c.at)
    f.trail[n]++
    if (f.trail[n]===1) c.log('Part of Rusk’s route comes back to you. '+hands[n]+'.')
    if (f.house.week<7) recollect(c,k,'In Rill · '+instincts[k][0]+'. '+instincts[k][1])
    c.log(text)
  },{cost,hours:h,disabled})
}
export function reread(f) {
  return f.seen.map(id=>traces[id][3]+'\n'+traces[id][4])
}
