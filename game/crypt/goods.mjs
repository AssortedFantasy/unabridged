// Items from digs and residents. Relics have a full equipment entry even
// before awakening. Blank resting place = earned through a story or hunt.
// Relic [id, title, slot, base, secret, wake event, origin, effect, site, barrier]
const relics=[
  ['Bell','Saint’s little bell','offhand',{speech:2},{heart:2,spirit:2},'voice',
    'A bell small enough to hide under a tongue. The striker is a baby tooth.','Call the dead at any station to lower Dread by three.',3,'ear'],
  ['Saw','Lark’s saw','tool',{dig:2},{craft:1,might:2},'break',
    'The handle bears a pair of thumb prints, one deep and one very light.','Cut root screens in a single stroke. Take two roots instead of one.',12,'free'],
  ['Jack','The widower’s coat','body',{guard:1,warmth:2},{vigor:6,heart:1},'fall',
    'The back is a square of wedding linen worn thin enough to show a scar.','Survive a death in the crypt once each trip. You wake with five health in the same room.',7,'heart'],
  ['Hook','Crow Foot','hand',{blade:1,dig:1},{might:3,blade:1},'duel',
    'Somebody has sharpened the inside curve as far back as the socket.','Rend two additional points of enemy guard with a heavy stroke.',11,'lock'],
  ['Shade','Sunday veil','head',{stealth:2},{guile:1,stealth:1},'dark',
    'Golden hair trapped in a seam. It will never go grey.','Slip unseen through dangerous ground at no cost in light.',5,'night'],
  ['Shoe','Gallows pattens','feet',{speed:1},{speed:2,luck:1},'cross',
    'Two blocks of beech with rope ties. Red clay in the nail holes.','Cross any gap and descend shafts without a rope.',14,'sky'],
  ['Hands','Hands of the hospital','charm',{heart:1},{guard:1,craft:2},'mercy',
    'One carved hand cups the elbow of the other.','Bandage for free below ground once between camps.'],
  ['Pike','Pike of Three Kings','hand',{blade:2,might:1},{blade:1,sight:2},'shock',
    'A strip of noble silver trapped in a length of folded tin.','A heavy stroke in charged water ignores all guard.',16,'coin'],
  ['Turn','The Short Road','tool',{focus:2,lore:1},{spirit:2,lore:1},'lift',
    'A little toothed wheel on a spoke of bronze. Press an ear to it to hear the footsteps of the last passenger.','Travel between aligned lifts from any landing with no fuel.',19,'light'],
  ['Hoof','Iron fetlocks','mount',{haul:3,speed:1},{might:3,speed:1},'break',
    'On the inside a red patch of living horsehair.','Batter down closed bronze gates. Ignore the noise of working stone.',24,'strong'],
  ['Bud','The tin apple','charm',{luck:2},{heart:2,lore:2},'grow',
    'Cut in half a thousand years ago and still crisp along the edge.','Visit an old tree in Hartwood for harvests from another age.'],
  ['Whisk','Knife of Falling Rain','hand',{blade:1,rain:2},{speed:2,blade:2},'wet',
    'The blood groove fills with fresh water.','Your quick cut draws an extra three blood on wet ground.',23,'wet'],
  ['PinOfKings','A King’s Permission','charm',{speech:2,guile:1},{luck:2,spirit:1},'oath',
    'A permission slip rolled so tightly about a sharp pin that the two have fused.','An extra seal for the three embassies.'],
  ['Lid','Cap of the Blue Bolt','head',{sight:2},{focus:2,fire:2},'shock',
    'The blue enamel stands up on the surface like beads of sweat.','Ground the entire electrical current in the room when you enter.',27,'copper'],
  ['Fluke','Widow’s anchor','offhand',{sail:2,guard:1},{might:2,haul:2},'flood',
    'Two interlocking fingers raised above the water.','Throw the anchor. Open a spring under your feet without spending water.',32,'wet'],
  ['Throat','The sounding line','tool',{sail:2,sight:1},{lore:1,dig:2},'wet',
    'At every fathom a knot of a different kind.','Find hidden cavities and read the whole stratum without surveying.',37,'ear'],
  ['Jacket','The coat of dry reeds','body',{rain:3,warmth:2},{guard:2,wild:1},'cold',
    'On a cold day the empty coat walks around by itself to keep warm.','No danger from water or cold. Leave the current open when you cross.',40,'free'],
  ['Fly','Moth on the glass','head',{sight:2,spirit:1},{lore:2,focus:2},'vision',
    'The wings open out as wide as a face. Light passes through the eye on each wing.','Reconstruct the missing parts of the school record without a lamp.'],
  ['Oar','The long spoon','tool',{sail:3},{craft:2,heart:1},'mercy',
    'There is a child’s name on the handle, too worn to read.','Feed a camp with a single fish and restore everyone to full health.',45,'heart'],
  ['Bone','Small flute of bone','offhand',{spirit:2},{wild:2,heart:1},'voice',
    'Six holes in a finger bone. A whorl in each one for the thumb.','Play a call that breaks the concentration of a foe for a round.',48,'ear'],
  ['Claw','Long Tooth','hand',{blade:2},{blade:1,wild:3},'beast',
    'A dark notch cut out of the tooth at the level of a man’s eye.','A killing blow recovers six health.'],
  ['Torch','The green fire','offhand',{fire:2},{fire:2,sight:2},'hot',
    'A single pine cone still hot from a fire in the first wood.','Give a chamber eternal light. No oil required.',52,'hot'],
  ['Urn','The red hive','back',{haul:2,wild:1},{warmth:3,vigor:5},'grow',
    'A hollow shell full of the labor of thousands. Its sides are pleasantly warm.','Amber yields twice the provisions at the last hearth.',49,'night'],
  ['Gown','Wolf in the warp','body',{guard:1,wild:1},{blade:1,vigor:7},'beast',
    'A grey gown. If I hold my breath I feel the pulse in the wrist.','Snarl to break an enemy’s guard once in a fight.',54,'soft'],
  ['Stalk','The burning stilts','feet',{speed:2,fire:1},{stealth:2,fire:2},'hot',
    'Fire follows the footsteps in the ash.','Walk through fire without injury. Set a spark in any chamber.',60,'hot'],
  ['Moon','White on white','charm',{warmth:2,spirit:1},{focus:3,lore:1},'cold',
    'A stone lifted from the first snow. The little animals inside it move only in winter.','Lay down a field of ice, even in a burning garden.',58,'cold'],
  ['Skein','North wind','back',{speed:2,rain:1},{speed:1,sail:3},'cross',
    'The wind twisted into a skein with loose ends that blow toward the north.','Escape battle without giving the enemy a last blow.'],
  ['Mantle','The feather town','back',{haul:2,stealth:2},{luck:3,wild:2},'sky',
    'A little bird lifts a little head out of the cloth and sings from the seam.','No cost to return to the sky from a marked refuge.',65,'sky'],
  ['Wick','Vesper','offhand',{sight:2,lore:1},{spirit:3,speech:2},'dark',
    'The light of a door that was never opened. It gives no heat.','Regain one lamp turn when crossing into darkness.',68,'night'],
  ['Heel','Boots of the First Walker','feet',{speed:2,guard:1},{speed:2,dig:2},'sky',
    'It would be easier to leave a footprint in water than a mark on these soles.','Ignore the downward pull of the star wells.',70,'strong'],
  ['Word','Last page','tool',{lore:2},{focus:3,speech:2},'vision',
    'Printed on both sides in white ink. The paper grows thinner as dusk approaches.','Make a copy of the names on the hill without sacrificing a memory.',73,'light'],
  ['Sun','The head of the sun','head',{fire:2,spirit:2},{guard:2,heart:2},'dawn',
    'Still tender to the touch around the ears.','Your voice strikes twice as hard in the last battle.'],
  ['Law','Death’s first law','hand',{might:2,blade:2},{spirit:3,blade:2},'dawn',
    'A sword a little too long to draw in a low room.','Cut a final door between the Lower Sky and a place that knew you.'],
  ['Ring','Third chair','charm',{guile:2,heart:1},{vigor:9,sight:3},'dawn',
    'A ring made of the blackened wood at the very bottom of the fire.','A third seat in the last negotiation, with no loss of face.']
]
export const hints={
  voice:'Call across a chamber or speak in battle.',break:'Breach rock or a barrier.',fall:'Suffer a blow below ground.',duel:'Win a fight.',dark:'Cross a room with an empty lamp.',cross:'Cross a gap or shaft.',
  mercy:'Bury a stranger or do a kindness.',shock:'Walk into a live current.',lift:'Ride a lift.',grow:'Wake a garden or tend a fire.',wet:'Cross running water.',oath:'Take a commission or strike a treaty.',flood:'Turn a spring on.',cold:'Enter a frost pocket.',vision:'Read a witness’s record.',beast:'Overcome a beast.',hot:'Walk among flames.',sky:'Travel below the world.',dawn:'Face the oldest enemy or revisit the first grave.'
}
export const relic=Object.fromEntries(relics.map(([key,name,slot,traits,bonus,event,desc,power,site,test])=>[key,{key,name,slot,traits,bonus,event,desc,power,site,test}]))
export const buried=Object.fromEntries(Object.values(relic).filter(x=>x.site!==undefined).map(x=>[x.site,x]))
export const token=k=>'ct'+k
export const item=(name,desc,tags,value,slot,traits)=>slot?{name,desc,tags,value,slot,traits}:{name,desc,tags,value}
const stuff={
  ctSlate:item('Inscribed slate','The reverse side is clean. Used to survey tunnels and record testimony.','material stone slate rock tablet',3),
  ctPin:item('Bronze nail','Make a gate or fit to a shield.','metal copper bronze alloy material',3),
  ctFlax:item('Coffin flax','A few twists make a tough wick.','fiber cloth textile linen thread',3),
  ctRoot:item('Walking root','An old woodland root that takes well to new soil.','root herb seed medicine food',4),
  ctIvory:item('Citadel ivory','Old tooth, colour of tea. Rings like a piece of porcelain.','bone ivory material',6),
  ctLeaf:item('Clipped gold','Too small to be current. Excellent for making contacts.','gold metal luxury precious',9),
  ctGlass:item('Black glass','The edge cuts hard stone and the flat shows faces in the dark.','glass obsidian gem crystal',7),
  ctCoal:item('Cold coal','Burns a clear blue. Starts a fire in the crypt.','coal fuel mineral black',3),
  ctAmber:item('Fire honey','Dissolve in water to feed a camp.','fruit food honey amber resin',5),
  ctFlint:item('Wolf flint','A tooth for a cutter.','material stone flint abrasive rock',3),
  ctOil:item('Jar of whale fat','Refill a lamp.','oil wax fuel',3),
  ctBlock:item('Squared ashlar','Cut out of a wall. Shape a new channel or throw up a roadblock.','rock stone block material brick',2),
  ctLime:item('Powder of stars','A little thrown on the air becomes a trail of light.','powder chalk white pigment',5),
  ctBoats:item('Folded coracle','A boat of tarred linen on a willow frame.','tool canvas',13,'back',{sail:3,rain:1}),
  ctPick:item('Sapper’s beak','A wedge as well as a pick.','tool iron',13,'tool',{dig:3,might:1}),
  ctMoss:item('Smokewort','A bitter moss that holds its breath until picked.','moss herb medicine',4),
  ctLine:item('Knotted escape line','The hook is designed to go up a chimney first.','tool rope cord',12,'offhand',{speed:2,haul:1}),
  ctGuard:item('Pavise of the blue rope','Padded in the middle to stand a first charge.','shield wood',18,'offhand',{guard:2,vigor:3}),
  ctSpike:item('Hearth spike','Catches sparks in a cup at the heel.','metal blade',15,'hand',{blade:1,fire:2}),
  ctWrap:item('Waders of salted hide','Worn with a handful of hay tucked into the toes.','leather garment',15,'feet',{warmth:3,rain:2}),
  ctPass:item('Sapper’s sign','Stamped with a pick and the number of the burial detail.','key badge',4,'charm',{dig:1,heart:1}),
  ctMask:item('Face of a deserter','An ordinary soldier’s face in a brown metal casting.','key mask metal',4,'head',{guile:2,focus:1}),
  ctSpoon:item('Spoon of the Mother Drain','The sign of a canal operator.','key tool',4,'tool',{sail:2,craft:1}),
  ctAntler:item('Head of the first beast','A little herd in a handful of black horn.','ivory bone',16,'head',{wild:2,spirit:1}),
  ctTin:item('Pouch of new coins','The royal imprint is still raw at the edges. Serve as passes in the Bronze City.','currency',8),
  ctVow:item('Oath with a broken seal','A promise made on behalf of somebody else.','key record',4),
  ctAsh:item('Urn of military ash','The ash is mixed with grease and ground bone. A coroner could read it.','key record',4),
  ctLace:item('Half of a wedding sash','White silk unpicked for a second use.','key garment',4),
  ctName:item('The first name','A thing to carry in one’s mouth. To swallow it is to do a grave hurt.','key',1)
}
export const items={...stuff}
for(const r of Object.values(relic)) items[token(r.key)]=item(r.name,r.desc+' Wake it by wearing it in the crypt. '+hints[r.event],'relic key luxury',32,r.slot,r.traits)
export const awake=(f,k)=>f.awake.includes(k)
export const worn=(c,k)=>c.wears(token(k))
export const on=(c,k)=>worn(c,k) && awake(c.f,k)
export function grant(c,k) {
  const r=relic[k]
  if(c.f.found.includes(k))return false
  c.f.found.push(k)
  c.give(token(k))
  c.log('Relic · '+r.name+'. '+r.desc+' Equip it. '+hints[r.event])
  if(c.f.found.length===12)c.mark('trove','Carried twelve relics out of the Long Funeral')
  return true
}
export function wake(c,event) {
  if(!c.f.found.length)return
  for(const id of Object.values(c.state.gear)) {
    const k=id.slice(2),r=relic[k]
    if(r?.event===event && id===token(k) && !awake(c.f,k)) {
      c.f.awake.push(k)
      c.log(r.name+' wakes. '+r.power)
      if(c.f.awake.length===6)c.mark('ring','Woke the powers of six relics')
    }
  }
}
export function bonuses(c) {
  const f=c.f
  if(!f.awake.length)return
  const sum={}
  for(const k of f.awake) if(worn(c,k)) {
    for(const [trait,n] of Object.entries(relic[k].bonus))sum[trait]=(sum[trait]||0)+n
  }
  return sum
}
