// Shared vocabulary of Ard. Shapes persist between visits and across defeat.
// All movement is either a normal link, a named passage, a pulse boat or the
// safe retreat via a body thread. Use station() for a passage, learn() for a
// new part. NPC arcs own their own slice of f.
export const organs=['skin','limbs','throat','crown','core']
export const qualities=['armor','spring','song','fang','sight']
// id: [slot, name, bulk, five single-digit ratings, source, use, change]
export const grafts={
  bark:[0,'Bark plates',2,'20000','starter','Soak blows. Float on acid.','The new skin splits along the grain each time you laugh.'],
  velvet:[0,'Velvet pelt',1,'00101','starter','Feel echoes and soften your voice.','Even a stranger passing close sends a wave across you.'],
  pearl:[0,'Nacre coat',3,'30100','Pearl Beach','Resist acid and imitate a bell.','At the turn of your wrist all the colours of rainwater on slate come and go.'],
  sail:[0,'Flying mantle',2,'03000','Kite Market','Reach high places and ride thermals.','Your back opens like a book. The pages take the wind.'],
  gauze:[0,'Mourning veil',2,'01002','The Chapel of Lost Parts','Walk through a shut valve.','For a moment the floor is plainly visible through your feet.'],
  mirror:[0,'Mirror scales',3,'11002','Clockmaker’s Cataract','Read hidden intentions and reflect bites.','A hundred little faces, none of them yours, turn to the light.'],
  hooks:[1,'Hook feet',1,'01010','starter','Cling to walls or turn sharp corners.','A dozen blunt claws grip the boards through your boots.'],
  fists:[1,'Stone mitts',2,'10020','starter','Dig, hold cargo and strike.','The knuckles come together with the deep click of a garden gate.'],
  fins:[1,'Fan hands',2,'02001','The Sour Sea','Swim and steer rafts.','A web as thin as an onion skin runs between your fingers and out beyond them.'],
  wings:[1,'Four wings',3,'04000','Blue Chimney','Fly and double back against the wind.','Two wings beat wrong until you remember to think of them as arms.'],
  spool:[1,'Threaded legs',2,'01101','Threadneedle','Cross great gaps and pay out a lifeline.','Your knees turn a few experimental revolutions before they lock straight.'],
  scythe:[1,'Harvest elbows',3,'00040','The Red Hunt','Cleave shields and harvest teeth.','You learn in a hurry to make your embraces wide.'],
  reed:[2,'Reed pipe',2,'00200','starter','Play a clear note.','You blow through your teeth. The boards answer with a note of their own.'],
  teeth:[2,'Roof of teeth',1,'00020','starter','Bite through shell. Eat what would eat you.','Under your tongue is a spare set of jaws, thoughtfully packed in a layer of felt.'],
  gill:[2,'Lace gills',2,'11001','The Cistern','Breathe brine and speak under water.','A cool fringe ripples down either side of your neck.'],
  choir:[2,'Chapel mouths',3,'00400','The White Stair','Petition the palace and conduct storms.','Testing all seven voices at once, you find one with a slight lisp. You like it best.'],
  furnace:[2,'Oil throat',2,'00120','The Pot District','Breathe fire and rescue burnt meals.','A warm yellow eye looks back from the bottom of your cup.'],
  beak:[2,'Brass bill',3,'10210','The Tall Nest','Cut tethers and hold a note in a dive.','Your first impossible feat is drinking from the bottom of a tall jug.'],
  antlers:[3,'Whisper horns',2,'00002','starter','Hear hidden passages.','Up by the highest tine you can hear a woman telling a dog to come home.'],
  thorn:[3,'Ram brow',1,'10010','starter','Meet a charge.','The handle of a spoon rings against your brow.'],
  lamps:[3,'Firefly eyes',2,'01102','The Night Orchard','Read dreams, spy prey.','Little cold lanterns hang before your eyes. They go where you look.'],
  rose:[3,'Weather flower',2,'02101','Sneeze Meadow','Steer thermals and grow spores.','You can taste rain on your scalp an hour before it arrives.'],
  compass:[3,'Witness eye',3,'00004','The Court of Light','Remember every detail.','One eyelid at the base of your skull opens on a view of the past.'],
  crown:[3,'Palace diadem',3,'10301','The Two Thrones','Amplify commands.','The smallest branch is a living thing with tiny leaves of its own.'],
  drum:[4,'Drum chest',1,'00100','starter','Sing on the heartbeat.','Your ribs make a deep dry sound, for all the world like beans falling down a staircase.'],
  bladder:[4,'Honey bladder',1,'01000','starter','Store air. Carry passengers.','You hiccup and for a terrifying second your heels lift off the floor.'],
  kiln:[4,'Hearth belly',2,'10110','Nine Chimneys','Digest acid and tend the stove.','A bed of warm coals glows through your shirt.'],
  twin:[4,'Second heart',3,'21100','The House of Pulse','Recover between strikes.','There is time between one heartbeat and the next to live a small additional life.'],
  seed:[4,'Nursery pod',2,'01012','The White Nursery','Grow a companion and hear it speak.','Something smaller than a thumb shifts in its sleep against your ribs.'],
  hush:[4,'Still organ',2,'00202','The Quiet Room','Mute the alarm for secret passages.','The small noises you make in your sleep have wandered off in search of another bed.']
}
export const has=(f,id)=>f.parts.includes(id)
export const cap=f=>8+Number(f.hull)+Number(f.pilot)+Number(f.concord)+Number(f.garden)
export const bulk=parts=>parts.reduce((n,id)=>n+(id?grafts[id][2]:0),0)
export function stats(f) {
  const values=[0,0,0,0,0]
  for(const id of f.parts) if(id) for(let k=0;k<5;k++) values[k]+=Number(grafts[id][3][k])
  const bonds=[]
  function bond(name,a,b,i,j) {
    if(has(f,a) && has(f,b)) {
      values[i]++;values[j]++
      bonds.push(name)
    }
  }
  bond('Orchard','bark','rose',0,1)
  bond('Cathedral','drum','choir',2,2)
  bond('Dive','sail','hooks',1,3)
  bond('Breaker','thorn','fists',0,3)
  bond('Undertow','gill','fins',1,4)
  bond('Night watch','velvet','antlers',2,4)
  bond('Locust','teeth','seed',3,4)
  bond('Hothouse','furnace','kiln',0,2)
  bond('Prism','mirror','compass',3,4)
  bond('Wake','gauze','hush',0,1)
  bond('Sunbird','wings','beak',2,3)
  bond('Regent','crown','twin',0,2)
  const [armor,spring,song,fang,sight]=values
  return {armor,spring,song,fang,sight,bonds}
}
export function learn(c,id) {
  const f=c.f
  if(f.known.includes(id)) return false
  f.known.push(id)
  const [k,name]=grafts[id]
  c.log('New shape · '+name+' ('+organs[k]+'). Use Change shape to grow it.')
  if(f.known.length===Object.keys(grafts).length) c.mark('zoo','Carried every shape of Ard')
  return true
}
export function warm(c,n=1) {
  const f=c.f, was=f.fever
  f.fever=Math.max(0,Math.min(6,f.fever+n))
  if(fever(f) && was<4) c.log('The little white guards stream past your feet. Fever! Expect hard blows and closed ferry gates. Cool Ard with the thread at any station.')
  if(f.fever<4 && was>=4) c.log('Cool rain. The ferry bells begin again.')
}
export function shock(c,n) {
  const harm=Math.max(0,n-Math.floor(stats(c.f).armor/2))
  const before=c.hp
  if(harm)c.hurt(harm)
  c.log(before>c.hp?'You take '+(before-c.hp)+' damage.':'Your hide turns the blow.')
}
export function menu(c,add,group) {
  return (id,label,hint,act,opts={})=>add(id,label,{group,hint,...opts},act)
}
export function station(c,add,key,to,hint,ok=true,act=null,hours=1) {
  add(key,c.place(to).name,{group:'Passages',hint,hours,disabled:ok?'':hint},()=>{
    c.log('You follow the pulse to '+c.place(to).name+'.')
    if(act) act()
    if(c.hp>0) c.move(to)
  })
}
export const phase=c=>(c.hour+c.f.offset)%4
export const rhythm=['Filling','Rising','Strike','Lull']
export const fever=f=>f.fever>=4 && !has(f,'hush') && !f.cycles.includes(2)
export const unsafe=f=>!!f.flying || f.hunt?.active || !!f.run?.active
export const list=(xs,empty='none')=>xs.filter(Boolean).join(', ')||empty
export const inside=id=>id.startsWith('mr') && id[2]===id[2]?.toUpperCase()
