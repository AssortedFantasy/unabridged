// Adaptations are personal. They stack with equipment while the player
// explicitly keeps them awake. No global rank/trait calls while computing.
import {stock,bench,tailoring,showStats} from './kit.mjs'
import {cap,grafts,has,menu,stats,warm} from './common.mjs'
import {weather} from '../weather/climate.mjs'
export const inborn={
  bark:{guard:1,warmth:2},velvet:{stealth:2,warmth:1},pearl:{fire:3,rain:2,guard:1},
  sail:{sail:2,speed:2},gauze:{stealth:3,spirit:1},mirror:{guard:1,sight:2,luck:1},
  hooks:{dig:1,might:1},fists:{might:3,dig:2},fins:{sail:3,rain:1},
  wings:{speed:3,wild:1},spool:{craft:1,haul:2},scythe:{blade:2,might:1},
  reed:{speech:2},teeth:{blade:1},gill:{sail:2,focus:1},choir:{speech:3,heart:1},
  furnace:{fire:3,craft:1},beak:{might:1,sight:2,speech:1},
  antlers:{sight:2,focus:1},thorn:{guard:1},lamps:{sight:3,lore:1},rose:{luck:2,wild:1},
  compass:{lore:2,focus:2},crown:{speech:2,heart:2},
  drum:{heart:1},bladder:{haul:2},kiln:{warmth:3,fire:2},
  twin:{vigor:8},seed:{vigor:4,spirit:2},hush:{guile:1,stealth:1,focus:2}
}
export function active(f) {
  const all={}
  for(const id of f.parts) if(id) for(const [k,n] of Object.entries(inborn[id])) all[k]=(all[k]||0)+n
  return all
}
export function bonuses(c) {
  const out=tailoring(c)
  if(c.f.abroad) {
    for(const id of c.f.parts) if(id) for(const [k,n] of Object.entries(inborn[id])) out[k]=(out[k]||0)+n
  }
  return out
}
export const goods={
  mrAtlas:stock('Atlas of a sleeper','A folding chart of nine roads. The red one is warm to the touch.','map paper tool',36,'tool',{sight:2,focus:2,haul:2}),
  mrSilk:stock('Nerve silk','Spin in Threadneedle. Carries you between linked ports. Patches a barge or pulls you close on a hunt.','material silk fiber cord yarn thread',6),
  mrSap:stock('White sap','Feed a cast in Ard’s White Nursery. Helps recover images in the Court of Light.','material white sap resin extract medicine',4),
  mrLens:stock('Ib’s eyepiece','Stop the flow after a single drop at the House of Pulse.','glass tool lens',30,'tool',{focus:3,sight:2,lore:1}),
  mrTag:stock('Brass name tag','Home, in the lettering of an old inn. Bring to the Two Thrones after the audience.','key brass charm',15,'charm',{spirit:2,heart:1}),
  mrHome:stock('The long leash','One end is tied to a little door. The other end is wound round your wrist.','key charm',40,'offhand',{wild:2,speech:2,haul:1}),
  mrWool:stock('Lung fleece','Almost weightless. A whole bale packs down to the size of an apple.','wool fiber textile cloth',4),
  mrTusk:stock('Glass tusk','A hollow cast picked up on the red tide. Transparent enough for lenses.','bone glass ivory shell material',5),
  mrClasp:stock('Nacre clasp','A hooked catch you can fasten with a single hand.','shell tool metal',4),
  mrCane:stock('Nettle cane','Thick springy cane from the hot gardens.','reed wood stick fiber',2),
  mrHilt:stock('Palm rest','A broad leather rest turns the handle of a knife into a place to lean.','tool knife blade',13,'hand',{blade:1,guard:1,might:2}),
  mrCeil:stock('Fall harness','A fall line with one long elastic tendon.','leather textile garment',22,'body',{guard:1,haul:2,speed:1,vigor:3}),
  mrFan:stock('Breath fan','Whistles quietly when there is a change in the air.','tool silk',12,'offhand',{sail:2,rain:2,focus:1}),
  mrBoot:stock('Splint boots','High cork heels with a hinge at the instep.','garment footwear',16,'feet',{speed:2,dig:1,warmth:1}),
  mrBlind:stock('Smoke veil','Layer upon layer of fine grey mesh. The innermost is damp.','cloth felt garment',19,'head',{stealth:1,fire:2,sight:2}),
  mrJoint:stock('Jointed hand','Articulated fingers on the end of a folding brass stick.','tool brass',24,'tool',{craft:2,dig:2,focus:1}),
  mrLitter:stock('Shepherd’s cradle','A shallow wooden bed that hangs from the belts of two people facing away from each other.','tool wood bedding',24,'back',{haul:4,heart:1}),
  mrHare:stock('Orchard hare','A sturdy animal with a saddle cut to leave space for folded wings.','mount animal',36,'mount',{speed:2,sight:1,wild:1,haul:2})
}
const patterns=[
  ['mrBoot',{mrSap:1},['cloth','leather','rubber'],'You boil the soles before you bend them. Rusk stands all his weight on the heel to see how far it goes down.'],
  ['mrHilt',{knife:1},['resin','wood','bone'],'You cut a new channel under the handle for a little finger and a thumb.'],
  ['mrFan',{mrSilk:1},['reed','cloth','feather'],'The vanes all move together, stiff at first, then with a sudden snap.'],
  ['mrCeil',{mrClasp:1,mrSilk:1},['rope','leather','canvas'],'Rusk insists on the first fall. He drops two floors, ends up upside down and comes back giggling.',1],
  ['mrBlind',{mrWool:1},['felt','linen','silk'],'You make the mesh finer at the back of the head, where a running fire will get you.',1],
  ['mrJoint',{mrClasp:1,mrTusk:1},['brass','iron','steel'],'The fingers close in sequence. Without bending you can pick a plum up off the floor.',2],
  ['mrLitter',{mrCane:1,mrClasp:1},['cloth','bedding','wool'],'You and Rusk carry a young apprentice round the block to see what hurts.',1]
]
export const newWorks=()=>({mare:0,rideDay:0,wardStep:0})
export function supplies(c,add) {
  const f=c.f
  const gather=menu(c,add,'Rusk’s suppliers')
  if(c.at==='mrMeadow') gather('fleece','Shear the field','Lung fleece. A weather flower keeps the fibers long.',()=>{
    c.give('mrWool',1+Number(has(f,'rose'))+Number(c.rank('wild')>=4));c.xp('wild')
    c.log('You feel for the place where the grass pulls away from the hide. Working backwards you can take a blanket off in one piece.')
  },{hours:2})
  if(c.at==='mrPearl') {
    gather('tusk','Comb the tide wrack','Glass tusk. Two at sight 3.',()=>{
      c.give('mrTusk',1+Number(c.trait('sight')+stats(f).sight>=3))
      c.log('Even on a grey morning there is a place where the light bends. You go down on your hands and knees in the grit.')
    })
    gather('clasp','Cut shell catches','Two nacre clasps, plus one at craft 3.',()=>{
      c.give('mrClasp',2+Number(c.rank('craft')>=3))
      c.xp('craft',2)
      c.log('You tuck a strip of soft metal around the thin lip. One breaks and you feel the cut before you see it.')
    },{cost:{mrTusk:1,ore:1}})
  }
  if(c.at==='mrTable') gather('cane','Cut cane for repairs','Three nettle cane. One extra after moving the village.',()=>{
    c.give('mrCane',3+Number(c.done('marrow:raft')))
    c.log('The trick is to put your hand around the stalk all at once. Anything slower puts you in agony until tea.')
    c.xp('craft')
  },{hours:2})
  if(c.at==='mrRib') bench(c,add,patterns,'Rusk’s workbench')
  if(c.at==='mrDream' && !f.mare && !c.has('mrHare')) gather('mare','Follow the runner under the trees','Track a saddle animal. Sight 3, wild 3 or a handful of grain.',()=>{
    f.mare=1
    c.log('The silky body flashes from shade to shade. You follow the prints until you see a leather strap pulled tight over a root. One great hind leg is caught in the stirrup.')
  },{cost:c.trait('sight')+stats(f).sight>=3 || c.rank('wild')>=3?{}:{bread:1}})
  if(c.at==='mrDream' && f.mare===1) gather('mount','Cut the strap','Give her room to run or call her down with song 3.',()=>{
    c.give('mrHare')
    f.mare=2
    c.log(stats(f).song>=3?'You hum against her side until her breath matches yours. When you stop she leans hard against you for more.':'She kicks free and vanishes. When she comes around the second time her nose stops an inch short of your open hand.')
    c.xp('wild',2)
  })
}
// A once-a-day outing, separate from ordinary labor. Use real local weather
// to choose which shapes people need today, without altering their rules.
export function fieldwork(c,add) {
  const f=c.f
  if(!f.abroad || f.rideDay===c.day || !['green','market','coast','pass','woods','fen','quay','jade','bone'].includes(c.at))return
  const w=weather(c),s=stats(f)
  let job
  if(w.frost && c.trait('warmth')>=2) job=['Keep watch over the frail','In a bad frost you go from door to door looking for dark chimneys. An old woman calls out that she is too bloody tired to wake up. You stay until she has made up the fire.','wood',3,'heart']
  else if(w.wet && (c.trait('rain')>=1 || s.spring>=3)) job=['Carry the children home','A child in a green shirt sits on your shoulders and tells you which steps are under the water. You leave the last one in the arms of a man too upset to say thank you.','cloth',2,'heart']
  else if(w.wind>=3 && c.trait('might')>=2) job=['Catch a loose roof','You get one corner down and a carpenter gets two nails in it. The rest of the afternoon you spend holding on while he works.','iron',2,'craft']
  else if((w.fog || c.time<6 || c.time>=19) && c.trait('sight')>=2) job=['Read the road in the dark','There is a little more white in the edges of the ruts. You keep to them until the man leading the mule says he can smell home from here.','oil',2,'lore']
  else if(c.has('mrHare') && c.wears('mrHare')) job=['Ride the tithe circuit','It is pleasant country if you can forget why you are here. One woman has only a sack of old onions to her name. You enter the amount as paid.','bread',3,'guile']
  if(job) {
    const [name,line,item,n,skill]=job
    add('duty',name,{group:'Borrowed body',hint:w.kind+' · 5 coin and '+n+' × '+c.item(item).name+'. One shift per day.',hours:3},()=>{
      f.rideDay=c.day;c.give('coin',5);c.give(item,n);c.xp(skill,2)
      c.log(line)
    })
  }
}
