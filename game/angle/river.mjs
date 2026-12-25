// Index follows the Orr west. Fronts move a station per hour. Spates arrive
// later, three hours a station. Fish runs use the same indices as travel.
export const places = {}
const reach = (id,name,short,links,desc,water)=>{
  const previous = Object.keys(places).at(-1)
  places[id]={name,short,links:previous?[previous,...links]:links,desc,water}
}
reach('angEye','The Needle’s Eye','Eye',['high'],
  'The Orr emerges full force through a finger hole in the blue ice. Around it is a patch of bare ground exactly the shape of a good pair of boots. The spring keeps somebody’s place warm.',
  'A fleece of white larvae lifts with the bubbles.')
reach('angFold','The Hanging Pastures','Fold',[],
  'Shepherds move their flocks across the falls by means of a long wet ladder. Here and there one of the sheep has a trout tied to its back for ballast.',
  'A swift picks off the hatch under the lip of the falls.')
reach('angHands','Handshake Bend','Hands',['pass'],
  'From the old road you can see how close the two arms of the Orr come to touching. Down here a boatman hands his wife his coat. “See you at dinner,” he says and poles out into the loop.',
  'Each boat brings up a little of the red river bed.')
reach('angWheel','Fluke Mill','Mill',[],
  'The river spreads into a millpond. At its far end the water drops a man’s height onto the blades. Two women in tall green boots are counting fish that fail to jump it.',
  'The weir makes a long carpet of foam. Flour on the pond.')
reach('angChair','Penny’s Chair','Chair',['quay'],
  'One step below the ferry is a quantity of river furniture. Old men with their trouser legs rolled up sit on rush chairs in the shallows. One chair has your name scratched out in full on the back.',
  'Fry scatter at the sound of the rope going taut.')
reach('angWillow','The Drowned Willows','Willows',['woods'],
  'The river takes the shade of the woods along with it now. Cockleshell boats hang in the trees by their mooring lines, so high you wonder how deep the water gets here.',
  'Whole towns of water beetles under the leaves.')
reach('angCup','Candlemakers’ Cut','Cut',['fen'],
  'Under a low sky the Orr separates into two uneven parts. The smaller one runs into the fen. The bigger one remembers the old channel like a scar down the middle of a wide pale face.',
  'Bubbles of marsh gas leave a green skin on your boots.')
reach('angSalt','The Nine Mouths','Mouths',['coast'],
  'A forest of numbered tide poles, each with a red and white woollen hat on top. The ninth mouth has wandered miles to the south. You can still see the old pole through the window of a sitting room.',
  'The salt water and the fresh rub together, making portable lenses.')
reach('angTongue','The Orr at Sea','Tongue',[],
  'A lighterman takes you out to the thin tongue of pale river water that sticks out into the bay beyond the delta. Behind you the last of the red hats dwindles to a point.',
  'Tiny fish with wings flit over the glassy seam.')
export const route = Object.keys(places)
export const bank = c=>route.indexOf(c.at)
export const where = i=>places[route[i]].short
export const season = ['Thaw','Hay','Cider','Hoar']
export const event = h=>Math.floor(h/144)
export const turn = h=>event(h)%4
const fronts = ['sun','mist','rain','wind','sun','squall','mist','rain','sun','wind','wind','sun','rain','squall','sun','mist','sun','rain','rain','wind','mist','wind','sun']
const weather = h=>fronts[(Math.floor(h/6)+fronts.length)%fronts.length]
export function water(c,i=bank(c),h=c.hour){
  const s=turn(h), sky=weather(h-i), upstream=weather(h-i*3-4)
  const spate=upstream==='squall'||upstream==='rain'&&s!==1
  const tide=((h+Math.floor(h/24)-2*(8-i))%12+12)%12
  const flood=tide<6
  const t=h%24, night=t<5||t>=21, edge=t>=5&&t<9||t>=17&&t<21
  const wheel=c.f.gate==='pond'&&i===3
  const fast=!wheel&&(spate||i===1||i===7&&!flood||i===2&&s===0)
  const ice=s===3&&i<4&&!spate
  return {s,sky,spate,tide,flood,night,edge,fast,ice,day:!night,wind:sky==='wind'||sky==='squall',rain:sky==='rain'||sky==='squall',clear:!spate&&sky!=='squall',h}
}
export function report(c,i=bank(c),h=c.hour){
  const {s,sky,spate,flood,night,edge,fast,ice}=water(c,i,h)
  return [season[s]+' '+(Math.floor(h/24)%6+1)+'/6',night?'night':edge?'half-light':'day',sky,spate?'brown flood':ice?'shelf ice':fast?'fast':'gentle',i>=6?(flood?'rising tide':'ebb'):''].filter(Boolean).join(' · ')
}
export const bait={w:'red worm',d:'dough',f:'dry fly',p:'pewter spoon',l:'lamp leech',b:'diving bell',s:'shadow'}
export const lane=['reed edge','seam','bed']
export const needs={
  night:'night (21–04)',day:'light (05–20)',edge:'half-light (05–08 or 17–20)',rain:'rain or squall',wind:'wind or squall',spate:'brown flood',clear:'clear water',ice:'shelf ice',flood:'rising tide',ebb:'ebb tide',sun:'sun',mist:'mist',fast:'fast water',slow:'gentle water',thaw:'Thaw',hay:'Hay',cider:'Cider',hoar:'Hoar',always:'any time',
  hound:'smell of a carcass',glass:'open ice nursery',branch:'water from below',return:'lost letters',royal:'open mill race',first:'paired clocks',bloom:'floating orchard',ink:'night and moon ink'
}
// First lane and bait are the native feeding habit. Alternative baits give
// more freedom but the native offering brings the best-sized fish.
export const fish={}
function shoal(i,rows){
  for(const row of rows.trim().split('\n')){
    const [stats,name,text]=row.trim().split('|')
    const [id,sz,diff,swim,food,when,moves]=stats.split(' ')
    fish[id]={id,i,sz:+sz,diff:+diff,swim:+swim,food,when,moves,name,text}
  }
}
shoal(0,`
pin 8 1 0 wf always sj|Eye pin|Hundreds shelter under the heel prints of whoever stood here last. Held to the light each has one green bone.
tuft 27 2 1 fw day jrt|Wool trout|The shepherds say this fish went first and the sheep followed. Tiny hooked scales like burrs, still full of wool.
floe 43 3 2 pw ice dro|Ice cod|She wears a little saucer of ice on her head. It submerges with her. An egg set in the saucer keeps all year.
breath 19 3 0 sl mist jjsa|Breathing lace|Fine red gills all down the belly. In mist it can get most of the way up a bank and into the nearest boot.
well 55 4 2 lb night odae|Well runner|Old ladies in Lorn have braided threads into its dorsal fin, each from the bottom of a different well.
ring 115 5 1 bs first xjrdka|First round|The ring cut through its back is older than last winter’s ice. Put your ear there and hear the clatter of a yard full of schoolchildren.
`)
shoal(1,`
slip 14 1 1 wf always rjs|Creeper|It gets up the wet ladder one rung at a time on its belly fins. A shepherd’s child showed it how.
nanny 36 2 0 df day stj|Nanny bream|It leads the fry out to graze on the slopes of the pool. Knock a pebble down there and they all run back together.
cairn 48 3 2 bp spate ork|Cairn head|When the boulders roll in a freshet you see them running up the newly bared rock. A hard roof of horn protects the brain.
bright 71 4 1 fp sun jxrd|Sun dog|The shadow on its right is a mat of black hair algae that lives in the light leaking through the fins.
swan 80 4 0 sf wind akjt|Swan chaser|The great scoop of the jaw goes on up almost to the tail. There’s a white feather fresh in there.
glass 24 3 2 wl thaw ets|Glass loach|A blue mote in each eye. From here you can see the iron coming into its blood out of the water.
`)
shoal(2,`
buttons 16 1 0 dw always js|Red button|When the boatmen go courting they put a live one in each buttonhole. Short courtships at the Bend.
hinge 41 2 2 wp clear trd|Hinge barb|The broken-looking place just ahead of the tail is a swivel. It can turn on a penny at full speed.
race 64 3 1 pf fast rajs|Ram trout|It gives the impression of having been shot out of a piece of artillery very far away.
barge 93 4 2 bd spate odkr|Keelback|Flat and furry, with little limpets on the back. You know two breweries that use this fish as a badge.
clay 30 2 0 fd hay sjt|Potter|This one carries clay in a loose fold of skin under its ribs. Ferry children put their names in its pots before they harden.
widow 132 5 1 sl edge aeoxr|The Black Widow|A wedding necklace, still fastened, has caught on the two long teeth. So much for the theory about what happened to the bride.
`)
shoal(3,`
flour 28 1 0 dw always sr|Miller's dace|You can almost read the mill’s stamp on the white forehead. They boil it whole and it comes up wearing a dumpling.
mallet 46 2 2 wd always osj|Mallet|It has the forehead of a draught horse and two very small blue eyes. It knocks to get under doors.
needle 38 3 1 fp wind jrjt|Weather needle|A vane of blood pink tissue balances it in the wind. Farmers used to keep one in a high pond in the hayfield.
rich 110 4 2 db slow tode|Fat abbot|A string of other people’s hooks, bright as stars, can be seen through the slack translucent skin of the throat.
helper 67 3 0 pw rain ket|Rat catcher|From the gullet comes the sound of a tiny bell. The mill cats are too important to come looking for it.
queen 165 5 1 bp royal aexkrd|Crown salmon|At the nape are two yellow blisters where the crown will break through. Both full of new bone and blood.
`)
shoal(4,`
cork 21 1 0 wd always sjr|Cork perch|It comes in sideways at the last, as if you could miss the brilliant blue stripes on the flank.
prayer 35 2 1 df always rsj|Parish grayling|A sail as big as a prayer book, covered in what look like the same words written out a hundred times in a very small hand.
tie 62 2 2 wp always drt|Rope pike|It has a twist in it the exact pitch of the ferry cable. The children dare each other to slide a hand along the cable after dark.
boot 49 3 0 fd edge sjak|Red boot|It keeps its feet tucked away until you lift it out of the water. Two fine red feet, webbed, with a free thumb.
purser 81 4 1 pl clear xrtj|Purser’s bass|Eight silver studs up one jaw. At the eighth a loop of gut for the counting string.
bellman 128 5 2 bl night oreka|Bellman|A clang from inside makes you set it down hard. In the dark you can see clear through it to the beating tongue.
`)
shoal(5,`
pea 12 1 0 dw always jt|Green pea|The eyes look straight up. In the flood they go in among the trees and pick lice out of the squirrels’ fur.
tusk 49 2 2 pw always drs|Axe fish|The wedge of enamel under the chin fits the scars on the willows. Every tree here is under attack from below.
silk 34 2 1 fw clear jsr|Silk carp|The long threads that hang from it belong to a colony of little spiders. Their whole lives between one fin and the next.
stag 94 4 0 sp cider ktjx|Forked stag|A rack to rival any buck in the woods, all pink and soft for the rut.
root 121 4 2 lw spate oekd|Old grub|What looks like the tail is all mouth. The eyes are a long way up a willow root that comes unwillingly to the surface too.
apple 66 3 1 ds bloom sxja|Scrumper|A red blush just the size and shape of the fruit that gets taken from the lowest branches. It burps gently in your hand.
`)
shoal(6,`
lamp 18 1 0 wf always rs|Lantern goby|A thick drop of green wax exudes from the end of the nose, warm to the touch.
church 42 2 1 df flood raj|Sunday chub|The markings on the forehead tell which of the villages in the fen it came from. This one was long since eaten by the peat.
fluke 55 3 2 bw ebb deo|Cut sole|Both eyes on the underside. It looks down through the thin skin of mud into the water below.
purse 31 2 0 ld night ets|Toad purse|A pair of small brown toads tucked into the gill covers. The fish looks round in some alarm when they hop off.
saw 104 4 1 pf rain kxrd|Rush cutter|The lower jaw goes on and on. The little boats follow this fish into the thick of the reeds.
vicar 145 5 2 sl branch oeakt|Drowned vicar|The black coat is crowded with little pale passengers from a place where the water stands miles high over your head.
`)
shoal(7,`
crumb 16 1 0 dw always sj|Crumb mullet|It shivers and the whole shoal takes one pace backward. For every fish you see there are a hundred under it.
jelly 45 2 2 wl flood dos|Jelly sole|The moving tide map on its back shows a tenth mouth of the Orr, well out to sea.
flake 39 2 1 fp ebb rjt|White herring|A single scale blown loose gets picked up by a gull on its way south. Whole gulls crust over like this.
widower 70 3 0 ps mist jket|Pole duck|Webbed fins, curled upper lip and two earnest brown eyes. There’s quite a fashion for taking them on walks in town.
ram 115 4 1 bl wind kadr|Bell ram|Perfect counterparts a thousand miles away turn over in captivity as this one sounds its alarm.
mail 97 4 2 sd return oejs|Letter Eater|A long slit on the belly gives out a smell of friable paper. It has been taking the post all these years.
`)
shoal(8,`
lace 25 1 1 fw always jr|Flying bleak|The supporting rays fold, one by one, into the hollows of the ribs. Its last flight is still there in your hand as a pulse.
tooth 61 2 2 wp always dst|Dog tooth|Nine of these, in order of size, used to make a nice demonstration set for a young dentist.
bead 34 3 0 dl sun ajr|Bead ray|The wings curl up into a ball of jet small enough to go in your mouth. A boy on the lighter shows you a scar.
ship 155 4 1 pf spate rxaj|Outward bound|The thin strip of fresh water it follows out to sea is cut in two lengthwise by its back.
orb 88 4 2 lb hoar deox|Winter orange|A little heat still in the great red gut where a hundred thousand shrimp are boiling down to paste.
sail 223 5 0 sb ink xkrdoa|Mourning sail|The black wing comes down over you both, blotting out the sky. There are stars on the inside. One of them is missing.
`)
// Migrants reverse course on the last three days of their season.
// Their natural lanes correspond to the centre of the travelling shoal.
shoal(8,`
pilgrim 89 3 1 pf thaw rjat|Pilgrim salmon|The red boils are already forming on the snout. Every cut it takes on the road home is marked out in advance.
pear 53 2 0 dw hay sjt|Pear shad|You put a thumb on the heel of the tail and the smell of an orchard in high summer comes up through the skin.
needleback 128 4 2 lp cider oekr|Long needle|A long blue eel with a dorsal spine as sharp as a bodkin. An island nation buys the spines for sewing sails.
coal 48 3 1 bf hoar xdsr|Coal smelt|It’s the very last of a long file of little black strokes on the water. At a distance the whole school passes for smoke.
`)
export const runs=['pilgrim','pear','needleback','coal']
export const arrives=c=>c.done('crag:gate')||c.done('crag:spring')
export const restored=c=>c.done('deep:river')||c.f.siphon
export const open=(c,h=c.hour)=>c.f.gate==='stair'||c.f.lift>h||c.f.gate==='race'
export function migration(c,h=c.hour){
  const s=turn(h),hour=h%144,up=hour<72,spot=Math.floor((up?hour:143-hour)/8)
  const i=s===2?spot:8-spot
  const blocked=s!==2&&!open(c,h)&&i<4
  return {id:runs[s],i:blocked?4:i,up:s===2?!up:up,blocked}
}
export function local(c,i=bank(c),h=c.hour){
  const run=migration(c,h)
  return Object.values(fish).filter(x=>runs.includes(x.id)?x.id===run.id&&run.i===i:x.i===i||
    x.id==='glass'&&i===4&&arrives(c)||x.id==='vicar'&&i===3&&c.done('deep:river')||
    x.id==='apple'&&i===4&&c.done('core:home')||x.id==='queen'&&i===2&&open(c,h))
}
export function feeding(c,x,i=bank(c),h=c.hour){
  const a=water(c,i,h), f=c.f, k=x.when
  if(k==='always'||k==='thaw'&&x.id==='glass'&&arrives(c))return true
  if(k in a)return !!a[k]
  return k===season[a.s].toLowerCase()||k===a.sky||({
    slow:!a.fast,ebb:!a.flood,branch:restored(c),royal:open(c,h),bloom:f.orchard||c.done('core:home'),first:f.clock,
    return:f.post>=2,ink:a.night&&f.ink
  })[k]||false
}
export function nextFeed(c,x,i=bank(c)){
  for(let n=0;n<576;n++){
    const h=c.hour+n
    if(feeding(c,x,i,h)&&(!runs.includes(x.id)||migration(c,h).i===i)) return n
  }
  return -1
}
