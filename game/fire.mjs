// Starts off red at fireRow. fire:smith / fire:master / fire:assayer are
// craft distinctions. fire:knives, fire:water, fire:singers are guild books.
// fire:city is great Stoke. fire:lower resolves the clock permanently
// (fire:journey, fire:hinge or fire:garden). fire:chorus covers all five bells.
// Equipment is backed by a unique rack piece. Inspect c.state.flags.fire?.packed
// and .rack for flavour only. Consumable ore IDs and durable trophies below.
import {ores,keys,forge,forgeScene} from './fire/forge.mjs'
import {rack,rackScene,modify,after,rings,bonuses,travelItems,carried} from './fire/rack.mjs'
import {pit,pitScene} from './fire/cut.mjs'
import {hall,hallScene,reminder,clans} from './fire/guilds.mjs'
import {city,cityScene,cityDefaults} from './fire/city.mjs'
import {below,belowScene,legacy,lowerDefaults} from './fire/lower.mjs'
import {lane,laneScene,caseDefaults} from './fire/lane.mjs'
import tests from './fire/tests.mjs'
import {company,house,brigade,brigadeItems} from './fire/brigade.mjs'

const places={
  firePump:{name:'Volunteer pump house',links:['fireLane','fireTown'],desc:'Six stout hoses go into the wall. Ise Cobb keeps a tray of wet sand under the counter. Whenever a bell rings she draws a plan of the burning house with her finger.'},
  fireLane:{name:'Sawyers’ Lane',links:['fireTown','fireRow'],desc:c=>c.f.lane.incident?'Low cottages back onto the viaduct. Two men are arguing about the rent.':'A noise like a stick breaking, then a shout. Part of the old viaduct has come away from the bank.'},
  fireRow:{name:'Nail Row',links:['red'],desc:c=>c.f.city.great?'You have to turn sideways today to pass the loaded handcarts. Above the crowds the smiths have hung their iron signs from a single great bar.':'Ten thousand old roof nails stand upright in the sand, each a little needle pointing down into the Kettle. Old Su has a forge here and a barrow that serves as a shop.'},
  fireCut:{name:'The drowned cut',links:['fireRow'],desc:'The miners have taken a long slice out of the hill. Half of an old staircase goes up to a landing in thin air.'},
  fireHearth:{name:'Su’s smithy',links:['fireRow','fireCut'],desc:'A boy whose sole duty is to open the door for the wind sits on a pile of ploughshares with a book on his knees.'},
  fireHall:{name:'Hall of the three guilds',links:['fireRow','fireHearth'],desc:'Three tables of exactly equal length. A little brass rule nailed down in the middle for settling disputes.'},
  fireTown:{name:'The rim of Stoke',links:['fireRow','fireHall'],desc:'A circular road with a fine view of the country in one direction and a drop of eight hundred feet in the other.'},
  fireLift:{name:'The old lift',links:['fireTown','fireCut'],desc:'Two vertical rails disappear into the swirling cloud over the Kettle. Every few minutes a little bell goes ping.'},
}
const items={
  ...brigadeItems,
  ...travelItems,
  fireKey:{name:'Ada’s stop key',desc:'The key that can stop a whole shift when one hand is in danger.',tags:'tool metal key',slot:'offhand',traits:{guard:1,craft:1},value:10},
  ...Object.fromEntries(keys.slice(1).map(k=>[k,{name:ores[k][0]+' ore',desc:ores[k][3],tags:'metal ore',value:3+keys.indexOf(k)}])),
  fireMedal:{name:'Assayer’s medal',desc:'Twenty-one metals in a knot, each touching every other.',tags:'metal award',slot:'charm',traits:{craft:2,focus:2},value:40},
  fireBrand:{name:'Master’s stamp',desc:'A set of initials with a star underneath. Old Su’s mark of approval.',tags:'tool metal',slot:'tool',traits:{craft:1,fire:1},value:15},
  fireClapper:{name:'Living clapper',desc:'The little tongue of a bell, warm as a bird.',tags:'metal instrument',slot:'charm',traits:{spirit:3,heart:1},value:25},
  fireDial:{name:'Slivered dial',desc:'A second hand caught between two sheets of glass.',tags:'glass tool',slot:'tool',traits:{lore:1,sight:1},value:18},
  fireKnife:{name:'Child’s filleting knife',desc:'A tiny blade lodged under a tiny chair.',tags:'weapon knife blade metal',slot:'offhand',traits:{blade:1,focus:1},value:15},
  fireGauge:{name:'Gauge of the old water',desc:'Read in fathoms below the lost streets of Stoke.',tags:'tool metal',slot:'tool',traits:{sail:2,dig:2},value:18},
  fireFork:{name:'Aunt’s fork',desc:'Three tines tuned to one low note.',tags:'instrument metal',slot:'offhand',traits:{speech:2,spirit:1},value:17},
  fireCollar:{name:'Founders’ chain',desc:'One link per hearth of the lost city.',tags:'metal chain',slot:'charm',traits:{might:2,guard:1,fire:2},value:32},
  fireSeal:{name:'City seal of Stoke',desc:'A hundred chimneys engraved into an iron ring.',tags:'metal seal',slot:'charm',traits:{speech:3,heart:1},value:36},
  fireMinute:{name:'The spare minute',desc:'A chip of still time. The tip of your finger goes numb when you hold it.',tags:'glass relic',slot:'charm',traits:{speed:3,focus:2},value:42},
}
const screens={fireLane:laneScene,fireRow:rackScene,fireHearth:forgeScene,fireCut:pitScene,fireTown:cityScene,fireHall:hallScene,fireLift:belowScene}
const actions={fireLane:lane,fireRow:rack,fireHearth:forge,fireCut:pit,fireTown:city,fireHall:hall,fireLift:below}
export default {
  id:'fire',title:'The fires of Stoke',
  needs:['lists','shrine','foundry'],
  guide:{at:'red',text:'Find Old Su on Nail Row to work strange ores, take guild commissions and raise a city above a buried clock.'},
  items,places,
  init:()=>({
    brigade:company(),twins:null,bankBest:0,reunion:'',
    welcomed:false,made:0,draft:null,page:'',sel:0,worn:0,packed:{},rack:[],book:{},sample:'',metals:[],heard:[],doors:[],unlocked:{},
    cut:null,lane:caseDefaults(),houses:Object.fromEntries(clans.map(k=>[k,{done:0,patents:0}])),guild:'',fair:null,
    bests:{knives:0,water:0,singers:0},city:cityDefaults(),lower:lowerDefaults(),resolution:'',
  }),
  scene(c){
    const f=c.f
    if(c.at==='firePump')return house(f)
    if(c.at==='red') return legacy(f)||(f.city.great?'Over the ridge the new city of Stoke shines all night like a second sky.':undefined)
    if(!Object.hasOwn(screens,c.at)) return
    const r=reminder(f)
    const help=c.at==='fireRow'&&!f.made?'\n\nTake Su’s iron and start at the smithy. A bell for the Mouths needs voice 6. Ring the iron twice while it’s hot.':''
    return screens[c.at](f)+help+(r&&['fireHearth','fireRow'].includes(c.at)?'\n\nOrder · '+r:'')
  },
  actions(c,add){
    if(c.at==='firePump')return brigade(c,add)
    if(c.at==='fireRow'&&!c.f.welcomed) add('start','Take Su’s iron sand',{group:'First work',hint:'Four measures of ore and a first lesson.'},()=>{
      c.f.welcomed=true
      c.give('ore',4)
      c.log('“You have thirty years to learn patience,” says Su. “You can learn to make a bell today.” She gives you two scoops of iron for the body, two to make it all over again when it goes wrong. “Heat back to the middle between blows. Hang it in the air when you’re done.”')
    })
    if(Object.hasOwn(actions,c.at)) actions[c.at](c,add)
    else rings(c,add)
  },
  modify,after,bonuses,
  journal(c){
    const f=c.f,w=carried(f)
    if(f.twins)return 'Two banks · return to the Volunteer pump house to finish the crossing.'
    if(f.brigade.p)return 'Volunteer pump · '+f.brigade.p.won.length+' parcels safe. Return to the pump house off Sawyers’ Lane.'
    if(!f.welcomed&&!f.made&&!f.draft&&!f.cut&&!f.lower.visits&&!f.lane.incident) return
    const tabs=[]
    if(f.lane.incident&&!f.lane.mended) tabs.push('Sawyers’ Lane · '+(!f.lane.claim?'hear the claim.':!f.lane.workshop?'help Ada find a trade.':'rebuild the viaduct.'))
    if(w) tabs.push('Stoke gear · '+w+'.')
    if(f.draft) tabs.push('One piece on Su’s anvil.')
    if(f.cut) tabs.push('A bag waits in the cut.')
    if(reminder(f)) tabs.push(reminder(f))
    if(!f.resolution){
      if(f.lower.room) tabs.push('Lift · beat '+f.lower.beat+'/8.')
      else if(f.lower.awake) tabs.push('Stoke Lower · '+f.lower.saved.length+'/3 companies safe.')
      else if(f.city.great) tabs.push('Visit the old lift.')
      else if(f.city.begun) tabs.push('Stoke · '+f.city.people+' families. Aim for 12 with a charter.')
      else tabs.push('Nail Row, Kettle Country. Lay iron in the rim of Stoke to found a town.')
    }
    if(tabs.length) return tabs.join(' ')
  },
  tests,
}
