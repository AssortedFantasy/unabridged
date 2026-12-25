// Chimneyball. arenaYard off steppe, arenaRing. arenaBadge, arenaScarf,
// arenaLadle, arenaBoots and arenaWatch. arena:signed, captain, scouts,
// witness/bought, echo/recognition, terrace, derby, champion, ladle,
// fry, wire, works and past. See arena/game.mjs for menus and league.mjs
// for the season book. All clubs use the engine in arena/field.mjs.
import {actions,scene,journal,init} from './arena/game.mjs'
import {tests} from './arena/replays.mjs'
export default {
  id:'arena',title:'Chimneyball',
  guide:{at:'steppe',text:'Join the Sootwings at the Wheel. Coach or play in a travelling league where both teams shoot at one moving goal.'},
  places:{
    arenaYard:{name:'The Wheel',links:['steppe'],desc:'A ring of turf surrounds a kitchen on wheels. Eight numbered posts. The chimney goes round on a rail.'},
    arenaRing:{name:'Chimneyball',links:[],desc:'Ball * · post @ · breath in parentheses.'}
  },
  items:{
    arenaBadge:{name:'Sootwings badge',slot:'charm',traits:{heart:1},desc:'A bird in a cloud of soot. The same badge hangs over the Wheel on the Sorrel Sea.'},
    arenaScarf:{name:'Rival end scarf',slot:'back',traits:{vigor:2},desc:'Knitted from the colours of the team you beat in a scarf match.'},
    arenaLadle:{name:'Golden Ladle',slot:'hand',traits:{heart:2},desc:'The league’s top scorer gets first taste of the team soup.'},
    arenaBoots:{name:'Foundry boots',slot:'feet',traits:{vigor:3,wild:1},desc:'Iron soles with a spring inside. A present from the works side.'},
    arenaWatch:{name:'Yesterday’s watch',slot:'charm',traits:{lore:2,guile:1},desc:'Always a day slow. Makes it very easy to predict the future.'}
  },
  actions,scene,journal,init,tests
}
