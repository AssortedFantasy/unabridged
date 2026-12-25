// The index within each country determines diet, stock interactions and forge material.
// Each move: source (a/b = part, x = body), zones swept (0 close, 1 reach, 2 far),
// displacement after contact (+ out, - in, = fixed), force, optional wound. A broken
// part leaves a recovery beat in the rotation. The two signs are feet and feeding.
export const countries = {}, beasts = {}
let current
export function country(id,name,need,desc,hazard,ambush,road) {
  current = countries[id] = {id,name,need,desc,hazard,ambush,road,pack:[],place:'hunt'+id}
}
export function beast(id,name,hp,trait,parts,report,feet,meal,arrival,release,...beats) {
  const moves=beats.map(line=>{
    const [key,text]=line.split('|')
    const [,source,zones,push,power,status]=key.match(/^([abx])([012]+)([-+=])(\d+)([a-z]*)$/)
    return {source,zones,push,power:+power,status,text}
  })
  const anatomy = parts.split('|').map(s=>({name:s.slice(2),hp:+s[0]}))
  const slot=current.pack.length
  if (beasts[id] || anatomy.length!==2 || !['a','b'].every(k=>moves.some(m=>m.source===k)))
    throw Error('Bad anatomy '+id)
  current.pack.push(id)
  beasts[id]={id,name,hp,trait,anatomy,report,signs:[feet,meal],arrival,release,moves,home:current.id,slot}
}

country('Fold','Harebell Common',0,
  'Turf close as green felt. Sheep graze in the shadows of the standing stones. In the hollows between them whole oak trees grow sideways.',
  'Burrs cling to anyone who rolls. Lose one extra breath to roll here.',
  'Cut a lane through the gorse', 'pass')
beast('sow','The plough sow',14,'root','4 tusk|4 mane',
  'Old Wil has lost half an acre to a boar with a single iron tusk. Feet like a goat’s, but one hoof much bigger. Loves the fat white grubs under apple trees.',
  'A big cleft print beside three small ones','An apple root turned like a sleeve',
  'The sow comes up piping to her lost children. A little village of starlings goes with her, one bird on each bristle.',
  'She turns three furrows, thinks better of a fourth and plunges under the wall. Wil takes up grub farming on your advice.',
  'a01+5|She scrapes a foot and lowers the iron point.',
  'b12-4|The starlings stand up in the mane and aim for your eyes.',
  'x0=3|Up comes a snout full of soil.')
beast('paver','Kiln tortoise',18,'plate','5 door|3 stack',
  'Pip the mason wants her yard back. Something with square feet is eating her green bricks. It fires the clay in its gut and lays it as roads.',
  'Four dice pocked with gravel','A hot pavement a hand wide',
  'At first you see a chimney smoking in the grass. Then the roof gets up and opens its oven door.',
  'Pip teaches it to turn at pegs. By dinner the common has a pretty little promenade and a municipal debt.',
  'b2=6burn|The chimney leans. Sparks trace the long arc of the next shell.',
  'a01+5|A red light shows behind the door.',
  'x12-4|The new road shoots out from under the shell.')
beast('pin','The needle fox',20,'quill','4 brush|5 muzzle',
  'Bram has sewn up six dogs in a week. Look for tiny perforations in straight lines, like a careful tailor’s basting. A taste for the tongues of bells.',
  'A seam across a dead leaf','A silent sheep bell lined with tooth marks',
  'The fox sits upright. A thread of stolen silver runs from its mouth to the clouds.',
  'You hang up a box of bent pins for the winter. At lambing the fox brings Bram a little packet of fine steel needles wrapped in a mouse skin.',
  'a12=5bleed|The brush fans into a row of shining points.',
  'b02-6|It snaps the thread tight. Two loops close, one long and one short.',
  'x1+3|It jumps the distance of a stile.',
  'a01=5|It turns to bite a flea. The brush lashes round.')
beast('ale','The bottling imp',17,'thief','3 cork|4 bottle',
  'The inn has a leak that climbs stairs. Bare toes tipped with corkscrews. Find what it drinks after beer, when it gets the hiccups. Milk, straight from the ewe.',
  'Five curls of bark','A fleck of froth on a nursing lamb',
  'A squat green fellow in an enormous glass coat. Inside the coat, through several inches of ale, you see a little gold wedding ring.',
  'The imp returns the ring and asks in fluent court speech for the name of the lady who brewed that magnificent brown ale.',
  'a1+7|A cork points over your shoulder.',
  'b02-4sap|The imp aims a drunken stream over the middle ground.',
  'x01=4|Its little feet go out from under it.')
beast('stag','The sheep king',26,'herd','6 crook|6 fleece',
  'A stag in borrowed wool. Bears a shepherd’s crook between its horns. Seven hooves because the eighth holds the crook steady. Collects lambs in pairs.',
  'Seven prints and the round pit of a stick','Two white lambs tucked up in a nest',
  'Whole flocks stand tiptoe on the hills. The king looks down at you through curls of ancestral wool. A child on its back is sawing at the crook with a table knife.',
  'The child slides down. “Go on then, William.” The great beast takes its flock over the hill and for once the crook hangs idle.',
  'b02=5snare|Two ranks of woolly backs surge forward.',
  'a12-8|The crook swings wide enough to fetch in a cloud.',
  'x0+6|Seven hooves strike at the turf under its belly.',
  'a01+7|The iron shoe of the staff comes whipping up.')

