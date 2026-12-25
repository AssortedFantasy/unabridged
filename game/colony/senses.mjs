// What a set of sense organs can make of an acre. Watch effects are pure
// with respect to the rest of the save. Programs run through them even in
// the predicted ledger and the freight office's cloned four-watch sample.
const translation={
  field:['When the grain went black you used to put your finger through the hole in the barn floor and bring up a single good oat. You are small enough now to put both arms round one.',
    'You smell fungus and have the immediate need to carry it up out of the water. Two black foreheads touch yours. The need divides three ways.',
    'A leaf delivery includes one dew when the city has fewer than four.'],
  siege:['A heel print has made a trench in the soft loam. A file of ants goes down into it in good order. Three far smaller files come back up, carrying the first in pieces.',
    'A head as broad as a door turns towards you. The parts below the eyes open sideways. There is a light tap on either side of your face. You have passed inspection.',
    'The first guard order on each watch carries two extra shields.'],
  mill:['The coin is vibrating. A high note, a lower one and an awful intermittent clatter at the rim. You lean in, thinking about the packing under the drive wheel.',
    'There is a particular sound that loose play in a bearing makes. Here it is, magnified past all reason. Left leg. Left leg. Left leg. Six thousand little bearings, some very near the end of their useful life.',
    'When a guard precedes production, the first successful recipe yields an extra unit.'],
  chart:['The thin black line on the page is moving at both ends. You put the book down very quietly in order to follow it over the lip of a copper coin.',
    'A triangle of blue sky. Change the angle of your head and it disappears into the white. Three angles to fix the position of the sun. Then a great many angular suns.',
    'Land two different kinds of load in a watch to find an extra grit.'],
  court:['Someone has been striking the same two low notes over and over. You feel them through the wood of the dead tree when you rest a hand on the trunk.',
    'A hard toothed edge rasps against a line of ridges. You have the shape of a song in the air. Behind it another. The movement is coming from under the last joint of your own abdomen.',
    'With the red flag up each waiting column signals two defence.'],
  cell:['Two ants examining the same spot on your old record. One stands over the line where they struck out your name. The other works the paper loose.',
    'An acid smell sweeps down the rank. The ones it touches start running. You have smelt it once before, coming off a crowd of people with a single mind about what was going to happen next.',
    'Raids that get past a raised red flag leave the stores intact. A worker still has to rest.']
}
export function approach(c){
  return translation[c.past]?.[0]||'A tiny left shoe by a silver coin. An ant drags it a finger’s width, stops, rubs her feelers down and drags again.'
}
export function underfoot(c){
  return translation[c.past]?.[1]||'Your eye goes down to the shoe. For one instant you see the work of the awl, the little ridge of leather, the split in a grain of dust. Then the weight of your foot goes into the shoe and the sky closes over your head.'
}
export const baker=f=>f.parcels.length===3&&f.queenChoice==='home'
export function ground(c){
  const f=c.f
  if(f.queenChoice==='swarm')return 'A strip of dried skin hangs in the hole at the centre of the coin. The city has carried off every particle of the rest. Inside you a small part of it is moving towards the light.'
  if(baker(f))return 'The baker sits with his hands in his lap. Five or six pale workers climb up his sleeve and go in at the elbow. His face is smooth and blank.'
  if(f.menu==='nursery'||f.menu==='brood')return 'The warm side of each egg goes down. The workers turn them one after another in the dark. A black eye rolls right round a trembling yellow world.'
  if(f.menu==='column'||f.menu==='orders')return 'A set of feelers sweeps your chin, softly and very fast. The line is carrying the smell of the next bend back towards you.'
  if(f.alarm&&f.workers.some(w=>w.rest))return 'The ones with legs left are dragging the rest of the column away from the entrance. A straight line of wet grit leads to a heap just outside the roof.'
  if(c.done('pack:empty'))return 'Sheep fat. The little people tasted it on your hands as soon as you came down the shaft. They swarm the hollows between your knuckles. They know exactly what to do with a fallen animal.'
  if(c.done('flora:nectar'))return 'The bees outside the gate have kept the scent of your hand on their legs. Now the gate shifts to admit you before your head can touch it.'
  if(f.fameScent)return 'Your name has gone the whole way round the coin. You feel it in your feet, a pressure in the ground that always reaches the next chamber a little before you.'
  return 'The roof is an old silver coin. A single hair comes down through the hole in it. At intervals a wave runs along it and all the workers stand still, each holding up a foot.'
}
const working={
  ward:'Guard orders never give less than three defence.',
  wolf:'The first worker to go out in clear air comes straight back.',
  edge:'Winning a raid brings a brood pearl.',
  folio:'The first order to raise a flag also makes one silk.',
  oracle:'A lost raid gives a pearl from the remains.',
  glass:'A storm-free wing trip brings an extra dew.',
  waste:'Even a bare trail yields one unit to the first scavenger.',
  join:'Gardens spend only one leaf per batch.',
  clock:'A cocoon opens in a single watch.',
  palm:'Workers who wait with the flag down pocket one grit each.',
  salt:'A silk delivery passes under the gate with an extra leaf.',
  barter:'The first delivery each watch earns one extra of its cargo.',
  field:'Glean a leaf whenever a worker returns with grit.',
  bear:'Waiting workers clear one tired column per watch.',
  ford:'On a rainy watch all workers return immediately.',
  hand:'Raid injuries never force a rest.',
  house:'Two or more home deliveries attract an extra cap.',
  oath:'Guards on a red flag make a second promise of two defence.'
}
export function senses(c){
  return [translation[c.past]?.[2],working[c.job]].filter(Boolean).join(' ')
}
// Orders take effect immediately. Later workers can use the bonus stock.
export function trip(f,t,k){
  if(t.past==='field'&&k==='leaf'&&f.bin.dew<4)f.bin.dew++
  if(t.job==='barter'&&!t.inward)f.bin[k]++
  if(t.job==='field'&&k==='grit')f.bin.leaf++
  if(t.job==='salt'&&k==='silk')f.bin.leaf++
  if(t.job==='house'&&t.inward===1)f.bin.cap++
  if(t.past==='chart'&&t.first&&t.first!==k&&!t.mapped){f.bin.grit++;t.mapped=true}
  t.first??=k
  t.inward++
}
export function waiting(f,t){
  if(f.flag&&t.past==='court'){f.patrol+=2;return 'sings +2 guard'}
  if(!f.flag&&t.job==='palm'){f.bin.grit++;return 'pockets grit'}
  if(t.job==='bear'&&!t.sleep){
    const v=f.workers.find(w=>w.rest)
    if(v){v.rest=0;t.sleep=true;return 'relieves '+v.name}
  }
  return 'waits'
}
export function aftermath(c,add){
  const f=c.f
  if(f.queenChoice==='swarm'){
    if(!f.shed)add('shed','Climb into the dead casing',{group:'The hole',hint:'Take her shell for a suit of armour.'},()=>{
      f.shed=true;c.give('colonySkin')
      c.log('You wriggle through a slit where the silk has drawn away from the hard rim. The inside smells of warm bread. There is a small seam at the back, ready for your own wings.')
    })
    return true
  }
  if(f.memory&&!f.queenChoice)add('swarm','Feed Ivet to her workers',{group:'The hole',hours:3,
    disabled:f.brood?'Wait for the cocoon to open.':undefined,
    hint:'Permanent. Lose Ivet, her sister’s future, the letter and all further hatching or molting. Each existing column will work twice every watch. Keep your present castes.'},()=>{
    f.queenChoice='swarm';c.mark('swarm','Removed the last human scent from Sixpence')
    c.log('The queen holds the coin up to the light to read her name. You put one hand over the little hole.\n\nIn the dark the smell that keeps them from biting her is very faint. You wipe it away with your thumb.\n\nFor an hour a small part of her goes past every two or three seconds. The column carrying her hands divides at the turn into the nursery. The column carrying her eyes goes straight up into the light.\n\nYou uncover the hole. They go on working.')
  })
  return false
}
export function signature(c,add){
  const f=c.f
  if(c.fame>=8&&!f.fameScent)add('scent','Lay down your human name',{group:'The aperture',hours:0,
    hint:'If eight or more deeds have reached the surface, distil them into a permanent command. Raise or lower the red flag at the bell before any watch.'},()=>{
    f.fameScent=true
    c.log('You write '+c.name+' on a piece of clean cloth. They carry the cloth from mouth to mouth until it is no larger than a patch of wet pollen. When you lift your foot a whole section of the city lifts with it.')
  })
  if(c.done('pack:empty')&&!f.carrion)add('carrion','Call in the burial columns',{group:'The aperture',hours:4,hint:'Take silk and leaf from the abandoned fold. The first two carriers will rest one watch.'},()=>{
    f.carrion=true;f.bin.silk+=8;f.bin.leaf+=15
    for(const v of f.workers.slice(0,2))v.rest=1
    c.log('It takes four hours for the line to reach the ravine. Four hours for it to start coming back. The little heaps on the bones are wool, drying in the sun.')
  })
}
