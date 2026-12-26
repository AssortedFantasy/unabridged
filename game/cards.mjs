// Nine Crossings. Places cardsParlour (off green), cardsTable, cardsRoom.
// Items cardsBook, cardsToken, cardsStud, cardsClip and cardsApron.
// Marks cards:joined, lesson, plates, registry, wages/strike, shark, edition,
// public / blank / double, complete, champion. See cards/games.mjs for flow.
// cardsVerso → backs.mjs / turnover.mjs / verso.mjs. back<key> unlocks
// portraits, binder finds Ada's father, boundloose/thread/leaf settle the book.
// cardsPressman and cardsNeedle travel to Crow Court in Twelve Towers.
import {actions,scene,journal,init} from './cards/games.mjs'
import {tests} from './cards/replays.mjs'
import {after} from './cards/nightpost.mjs'
export default {
  id:'cards',title:'Nine Crossings',needs:['path'],
  guide:{at:'green',text:'Collect a free deck at the Silver Thimble. Seat the strongest crews on three ferries, then look for the passengers who modelled for the cards.'},
  places:{
    cardsParlour:{name:'The Silver Thimble',links:['green'],desc:'A card parlour above a bootmaker’s. Three model ferries on green felt.'},
    cardsRoom:{name:'Open table',links:[],desc:'A local circle of ferry players. The club learns the last deck you distributed here.'},
    cardsTable:{name:'Nine Crossings',links:[],desc:'Your side is listed first.'},
    cardsVerso:{name:'The people on the backs',links:[],desc:'A town of printers’ ornaments on the underside of the green felt. The little houses are attached by their roots to the letters above.'}
  },
  items:{
    cardsPouch:{name:'Postman’s pouch',desc:'A separate pocket for every mile between the two sides of a card.',tags:'leather',slot:'back',traits:{haul:3,speed:1},value:17},
    cardsPressman:{name:'Jointed pressman',desc:'A man the size of a thumb. He reads an extra round of replies on Gideon’s back stairs in Crow Court.',tags:'wood tool'},
    cardsNeedle:{name:'Binder’s needle',desc:'ADA FELT in very small letters. Used for mending the seams between playing boards.',tags:'metal tool',slot:'tool',traits:{focus:2,craft:1},value:19},
    cardsStud:{name:'Bishop’s stud',slot:'charm',traits:{guile:1,sight:2},value:20,tags:'silver jewel',desc:'Three straight wins on the stair. The stone reflects the whole table.'},
    cardsBook:{name:'Ferry card album',desc:'Back at the Silver Thimble, off Brackenford Green, Ada keeps the printing blocks.'},
    cardsClip:{name:'Readers’ clip',slot:'tool',traits:{focus:2},value:7,tags:'brass metal tool',desc:'A thumb rest for cutting the smallest detail into a printing block.'},
    cardsApron:{name:'Twelve-circle apron',slot:'body',traits:{craft:2,heart:1,speech:2},value:30,tags:'cloth garment',desc:'A pocket for each club, and a thirteenth just for you.'},
    cardsToken:{name:'White ferry token',desc:'A royal passage, punched once. Issued to the living and collected from the dead.'}
  },
  actions,scene,journal,init,tests,after
}
