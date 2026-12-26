import {chart} from './burrow.mjs'
// X = ordinary dock, D a destination in the flooded wards.
// a–c are loads. * marks evidence or a passenger's personal effects.
export const legs=Object.fromEntries(Object.entries({
 cellar:{
  name:'The red cellar', hunt:true,
  story:'A girl beats a cast-iron pan against the bars. The walls move in time. Under a white eye as big as a bed, the first stone comes out.',
  goal:'Reach Edda (a) then get her to the ladder X or into the mouth 1.',
  rows:[
   'X..*.',
   '.#.#b',
   '.:.#.',
   '@.a.1',
   '...32'
  ],
  a:'Edda', b:'the caged lark', '*':'a wedding comb',
  calls:{a:'“My father sent you? Did he say what he used to feed her?”',b:'The bird lifts its whole breast to sing. No sound.', '*':'A brass comb with two names and a day in autumn.'},
 },
 lift:{
  name:'Scree Lift',
  story:'Madder opens her jaws at a cliff of kitchen doors. Below them the glass has set, with a beautiful clear impression of every panicked foot.',
  goal:'Pick up Nack (a). Bring the head to X.',
  rows:[
   '32..b',
   '#1.#.',
   'a..#.',
   '.#~*.',
   'c..#X'
  ],
  a:'Nack the pit boss', b:'Hod the midwife', c:'the strike fund', '*':'a time book',
  calls:{a:'Nack knows the number of steps between his office and every sinkhole in the pit. He counted again on the way out.',b:'Hod comes aboard with steel needles tucked through her hair.',c:'Three hundred and eight little paper packets. Each one holds the whole pay of a shift.', '*':'Seven columns have been scored out but the totals still stand.'}
 },
 lock:{
  name:'The bending lock',
  story:'A man on a roof offers the last of his supper to a dog on a higher roof. Steam comes up through both chimneys.',
  goal:'Fetch Tul (a). Hold P with a cask O or a length of Madder to enter |. Dock at X or D.',
  rows:[
   '..a#X',
   '.#.#|',
   '*..P.',
   'b#O#c',
   '321.D'
  ],
  a:'Tul the striker', b:'the dog', c:'a tray of eggs', '*':'a white flag',
  calls:{a:'“The boss is on here? Give me a bunk near his. I want to know if he can sleep.”',b:'The dog is dry and remarkably fat. Tul is neither.',c:'One egg is thrumming hard against the rim of the tray.', '*':'A pillowcase, burned through in thirty places.'}
 },
 heat:{
  name:'The annealing hall',
  story:'Three of the old ovens are going. In the pool of an open furnace a woman is teaching her class to blow bubbles of cooled glass and breathe the air out of them.',
  goal:'Fetch the class (a). Steam ! blocks every third arrival. A cracked tile % falls as you clear it. Dock at X or D.',
  rows:[
   'X!..#b',
   '##.%..',
   '3#.!#*',
   '21.#.a',
   'c..%.!',
   '.##..D'
  ],
  a:'the class', b:'the teacher', c:'the choir organ', '*':'a plumb bob',
  calls:{a:'“Ssssh,” says the youngest. “I think the thing we are in is alive.”',b:'The teacher passes you a bubble, warm and soft as an apple.',c:'A blow on the bass pedals rolls Madder over on her side with pleasure.', '*':'A child’s drawing folded up inside the weight shows a smaller worm coming out of a chimney.'}
 },
 fist:{
  name:'A fistful of daylight', split:true,
  story:'The sun comes in through a grating too small for Madder. A man with a shattered foot has spent six days turning a mirror in his hands, keeping that patch of light on a raspberry cane.',
  goal:'Go ashore for the gardener (a) through : then rejoin Madder and dock. Only feet fit : and only Madder can swim ~.',
  rows:[
   'a.:~.X',
   '.##~##',
   'b:..~*',
   '##~##.',
   '321..c'
  ],
  a:'the gardener', b:'the raspberry', c:'the hare beds', '*':'a broken mirror',
  calls:{a:'“That’s my whole fortune in that pot.” He keeps looking over your shoulder.',b:'A single pale green fruit and the little brown scar of a missing twin.',c:'Eight pairs of hares, so closely matched they could be tried for forgery.', '*':'The gardener tracked the sun by the arc of a crown of brass nails in the greenhouse floor.'}
 },
 well:{
  name:'The mouth of the well', split:true,
  story:'The flies settle in dark rings, tracing the shape of the light well. Above it lie the foundations of the town. At the very bottom someone is still working the bellows.',
  goal:'Take the smith (a). Open both plates together to reach X, or brave the broken floor on the way to D.',
  rows:[
   'X|.#a.',
   '##~#:#',
   'bP..P*',
   '.#~O#.',
   'c!1.%.',
   '#32##D'
  ],
  a:'the bell smith', b:'the mould', c:'the clapper', '*':'a bill of sale',
  calls:{a:'The smith breaks the black crust off her cheeks. “Was the bell heard up there?”',b:'A child has signed the mould with a handprint. The smith puts her hand over it.',c:'“Bronze head on iron. You’ll be heard down to the bones.”', '*':'Payment to Endle, for services as bait.'}
 },
 cradle:{
  name:'The glass nursery', split:true, need:'ab',
  story:'A shaft of light. Two long shadows turning underneath the ice. A third shadow that breaks the surface and licks the air with a tongue the length of a scarf.',
  goal:'Bring both calves (a and b) through the flood. Reach X for the upland pens or D for open water.',
  rows:[
   'a:..#X',
   '##~.#|',
   '*%!..P',
   'c#~#O.',
   '.:1~#b',
   'D#23..'
  ],
  a:'the red calf', b:'the white calf', c:'the afterbirth', '*':'a skin of amber',
  calls:{a:'Warm breath, the smell of mountain thyme. Your hands close on the soft velvet of new horns.',b:'The white one has the same missing tooth as Madder. Folt cries out at the sight of the gap.',c:'A sheet of dark red silk as big as the market green.', '*':'There is a rough little voice in the amber. It knows the song that brought the calves here.'}
 }
}).map(([id,l])=>[id,chart({...l,id})]))
