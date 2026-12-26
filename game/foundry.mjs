// brass → foundryHall. :returns starts the closed metal loop, :post brings
// letters to the office, :alive opens Neverday, :join records synchrony.
// foundryRule rewards the three proofs. foundryBeam is Pella's nose print
// of Beam. :kennel settles him on the ring (dog) or in house.basket.
// Optional inputs stoneCassiterite/Calamine/Bronze and fenWax/coreWax.
// :wire opens travel to firePump. Stoke reads brigadePattern when holding
// foundryRein. :charter leads to :supper then :lodgers. foundryRide and
// foundryFrame take variable traits from the stable and the stored print.
import {setup,casting,floor,tick} from './foundry/cast.mjs'
import {depot,stable,saddles,dispatch,drive} from './foundry/ring.mjs'
import {office,wages,next,pay} from './foundry/office.mjs'
import {civic,chamber,session,visit} from './foundry/charter.mjs'
import {wire,copy,shed,timing} from './foundry/relay.mjs'
import {housing,landing,tenants} from './foundry/house.mjs'
import {camera,cameraItems,cameraWork,riding,roadNote} from './foundry/camera.mjs'
import {tests} from './foundry/tests.mjs'
const places={
  foundryRooms:{name:'The Crooked Rooms',links:['foundryBelow'],desc:'Two floors of lodgings on a staircase that goes all the way round the shaft. The last tenant can reach through a little door and shake hands with the first.'},
  foundryShed:{name:'The timing shed',links:['foundryStable','foundryRing'],desc:'A set of brass pipes come up out of the floor into a box with no lid. A boy sits beside it with his eyes closed and one finger pointed straight up.'},
  foundryHall:{name:'Crown & Thistle · Wages office',links:['brass'],desc:'A stair descends between mountains of old horseshoes. At the bottom Nim keeps the payroll for a line of pit ponies that died seven years ago. There is money enough in the box for three new ones, provided you make them of brass.'},
  foundryFloor:{name:'The casting floor',links:['foundryHall'],desc:'A long trench of black sand. The metal runs from left to right. At the end of the trench is a pair of boots with a warning nailed to them.'},
  foundryStable:{name:'The brass stable',links:['foundryHall','foundryFloor'],desc:'An old man with a sound wooden leg oils the brass knees. The ponies can smell the sweetness on his breath.'},
  foundryRing:{name:'The dispatch drum',links:['foundryStable','foundryHall'],desc:'The circular railway is eight miles around. Eight little houses on the drum. A bright white pin for each pony.'},
  foundryBelow:{name:'Neverday · Bright Square',links:[],desc:'Eight hundred and thirty people live on the floor of this shaft. In the centre a pear tree has put out a single white flower. Everything smells of ripe fruit and lamp oil.'},
  foundryTable:{name:'The speaking table',links:['foundryBelow'],desc:'An engineer has made a table at which the smallest voice will carry. It sits on six chairs. The delegates have to stand.'}
}
const items={
  ...cameraItems,
  foundryMap:{name:'Winnie’s hand map',desc:'The world in the palm of a schoolteacher’s hand, skilfully printed on linen.',slot:'offhand',tags:'cloth map record',traits:{sight:2,wild:1,lore:1},value:22},
  foundryClock:{name:'Double birthday clock',desc:'One face tells the age you are, the other how old you would have been.',slot:'charm',tags:'metal brass clock',traits:{speed:2,luck:2},value:22},
  foundryCow:{name:'Shaft cow',desc:'A broad-backed yellow cow and an entourage of three.',slot:'mount',tags:'animal mount',traits:{haul:3,heart:1,warmth:1},value:25},
  foundryRein:{name:'Punched pony reins',desc:'A route for an iron pony on a fire call. Take it to the Volunteer pump house off Sawyers’ Lane in Stoke.',tags:'leather tool pattern'},
  foundryPass:{name:'Two birth certificates',desc:'One for each side of the shaft.',slot:'charm',tags:'record paper',traits:{speech:2,lore:1},value:19},
  foundrySeal:{name:'Ring of the covered face',desc:'Makes a hollow in sealing wax, the shape of a human face seen from the inside.',slot:'charm',tags:'metal brass seal',traits:{guile:1,stealth:2},value:19},
  foundryCob:{name:'Penny stair pony',desc:'Built to carry a rider up from Neverday. A soft felt saddle covers the coin slot.',slot:'mount',tags:'metal brass mount',traits:{haul:3,speed:2},value:31},
  foundryRule:{name:'Folding pattern rule',desc:'A silver thumb joint holds six lengths of brass.',slot:'tool',tags:'metal brass tool',traits:{craft:2,focus:2},value:24},
  foundryStilts:{name:'Stair shoes',desc:'A tiny set of steps under each foot.',slot:'feet',tags:'metal brass footwear',traits:{haul:2,speed:1},value:13},
  foundryKeel:{name:'Tramcar float',desc:'A buoy to lash to a belt or a boat.',slot:'back',tags:'metal brass waterproof',traits:{sail:2,rain:2},value:15},
  foundryCall:{name:'Icehouse handbell',desc:'Felt on the handle, a scar from a treble hook on the clapper.',slot:'offhand',tags:'metal brass bell instrument',traits:{speech:2,heart:1},value:15},
  foundryBeam:{name:'Beam’s nose print',desc:'Four dots of mud on a pink square. The very first likeness to reach the surface.',tags:'record paper art'}
}
const local={foundryHall:[wages,pay],foundryFloor:[floor,casting],foundryStable:[stable,saddles],foundryRing:[dispatch,drive],
  foundryTable:[chamber,session],foundryShed:[shed,timing],foundryRooms:[landing,tenants],
  foundryBelow:[c=>next(c.f),(c,add)=>{
    add('up','Return to the wages office',{},()=>{c.move('foundryHall');c.log('You ride up with a sack of pears between your knees.')})
    visit(c,add)
  }]}
export default {
  id:'foundry',title:'The Pit Ponies of Neverday',guide:{at:'brass',text:'Enter Crown & Thistle, cast three brass ponies and run the freight ring under the Ninth Borough.'},
  places,items,init:()=>({...setup(),...depot(),...office(),...civic(),...wire(),...camera(),house:housing()}),tick,bonuses:riding,
  actions(c,add){
    local[c.at]?.[1](c,add)
    if(c.at==='foundryStable')copy(c,add)
    if(c.f.rider>=0||c.at==='foundryStable')cameraWork(c,add)
  },
  scene(c){return local[c.at]?.[0](c)},
  journal(c){if(c.f.pours)return (roadNote(c)||next(c.f))+(c.f.job?' '+c.f.job.n+' pours due.':'')},
  tests
}
