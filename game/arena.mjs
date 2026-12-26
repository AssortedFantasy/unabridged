// Chimneyball. arenaYard off steppe, arenaRing, arenaGround. arenaBadge, arenaScarf,
// arenaLadle, arenaBoots and arenaWatch. arena:signed, captain, scouts,
// witness/bought, echo/recognition, terrace, derby, champion, ladle,
// fry, wire, works, past, word, disgrace, guest, transfer, benefit, schools.
// See arena/gym.mjs for wearables, arena/game.mjs for menus and league.mjs
// for the season book. All clubs use the engine in arena/field.mjs.
// Gantry: driver, fifth, railstar, drum. See gantry.mjs and winch.mjs.
// Optional Lorn board and mastersStrip. Neutral matches use no club roster.
import {actions,scene,journal,init} from './arena/game.mjs'
import {tests} from './arena/replays.mjs'
import {kit,bonus} from './arena/gym.mjs'
export default {
  id:'arena',title:'Chimneyball',needs:['cards','path','masters'],
  guide:{at:'steppe',text:'Play or coach the Sootwings at the Wheel, or take the winch below and drive the moving goal yourself.'},
  places:{
    arenaGround:{name:'The away end',links:[],desc:'Maud checks the gate count against the pile of ticket stubs.'},
    arenaYard:{name:'The Wheel',links:['steppe'],desc:'A ring of turf surrounds a kitchen on wheels. Eight numbered posts. The chimney goes round on a rail.'},
    arenaLift:{name:'Under the Wheel',links:['arenaYard'],desc:'An iron gallery below the turf. You can hear the umpire’s heel come down before each whistle.'},
    arenaRing:{name:'Chimneyball',links:[],desc:'Ball * · post @ · breath in parentheses.'}
  },
  items:{
    ...kit,
    arenaDrum:{name:'Brass pattern drum',tags:'brass tool',slot:'tool',traits:{craft:1,focus:1},desc:'The route of a moving chimney. Try the Smoke Parlour in the Free City of Lorn.'},
    arenaLever:{name:'Dolly’s brake lever',tags:'iron tool',slot:'tool',traits:{might:2,guard:1},desc:'A dent on the crossbar from the day everyone got out.'},
    arenaMitts:{name:'Signal gloves',tags:'cloth award',slot:'hand',traits:{sight:2,speech:2},desc:'Bright red. A pair for talking across a packed stand.'},
    arenaCrank:{name:'Silver crank',tags:'silver award',slot:'charm',traits:{speed:2,heart:2},desc:'Turns with every step you take.'},
    arenaHorn:{name:'Pit horn',slot:'offhand',traits:{speech:2,might:1},value:15,tags:'brass award',desc:'Dent at each end. A promise made through this horn carries to the top row.'},
    arenaPassport:{name:'Stamped season ticket',slot:'charm',traits:{speech:2,sight:1},value:14,tags:'paper award',desc:'Five visiting stands gave you the freedom of the ground.'},
    arenaCoach:{name:'Travelling school manual',slot:'tool',traits:{focus:2,heart:2,lore:1},value:28,tags:'paper book',desc:'Eleven schools contributed drills. The last two pages are blank for yours.'},
    arenaBadge:{name:'Sootwings badge',slot:'charm',traits:{heart:1},desc:'A bird in a cloud of soot. The same badge hangs over the Wheel on the Sorrel Sea.'},
    arenaScarf:{name:'Rival end scarf',slot:'back',traits:{vigor:2},desc:'Knitted from the colours of the team you beat in a scarf match.'},
    arenaLadle:{name:'Golden Ladle',slot:'hand',traits:{heart:2},desc:'The league’s top scorer gets first taste of the team soup.'},
    arenaBoots:{name:'Foundry boots',slot:'feet',traits:{vigor:3,wild:1},desc:'Iron soles with a spring inside. A present from the works side.'},
    arenaWatch:{name:'Yesterday’s watch',slot:'charm',traits:{lore:2,guile:1},desc:'Always a day slow. Makes it very easy to predict the future.'}
  },
  actions,scene,journal,init,tests,bonuses:bonus
}
