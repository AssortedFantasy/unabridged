// Starts off red at fireRow. fire:smith / fire:master / fire:assayer are
// craft distinctions. fire:knives, fire:water, fire:singers are guild books.
// fire:city is great Stoke. fire:lower resolves the clock permanently
// (fire:journey, fire:hinge or fire:garden). fire:chorus covers all five bells.
// Equipment stays in the private rack. Inspect c.state.flags.fire?.worn (serial)
// and .rack for flavour only. Consumable ore IDs and durable trophies below.
import {ores,keys,forge,forgeScene,active,tag} from './fire/forge.mjs'
import {rack,rackScene,modify,after,rings} from './fire/rack.mjs'
import {pit,pitScene} from './fire/cut.mjs'
import {hall,hallScene,reminder,clans} from './fire/guilds.mjs'
import {city,cityScene,cityDefaults} from './fire/city.mjs'
import {below,belowScene,legacy,lowerDefaults} from './fire/lower.mjs'
import tests from './fire/tests.mjs'

const places={
  fireRow:{name:'Nail Row',links:['red'],desc:c=>c.f.city.great?'You have to turn sideways today to pass the loaded handcarts. Above the crowds the smiths have hung their iron signs from a single great bar.':'Ten thousand old roof nails stand upright in the sand, each a little needle pointing down into the Kettle. Old Su has a forge here and a barrow that serves as a shop.'},
  fireCut:{name:'The drowned cut',links:['fireRow'],desc:'The miners have taken a long slice out of the hill. Half of an old staircase goes up to a landing in thin air.'},
  fireHearth:{name:'Su’s smithy',links:['fireRow','fireCut'],desc:'A boy whose sole duty is to open the door for the wind sits on a pile of ploughshares with a book on his knees.'},
  fireHall:{name:'Hall of the three guilds',links:['fireRow','fireHearth'],desc:'Three tables of exactly equal length. A little brass rule nailed down in the middle for settling disputes.'},
  fireTown:{name:'The rim of Stoke',links:['fireRow','fireHall'],desc:'A circular road with a fine view of the country in one direction and a drop of eight hundred feet in the other.'},
  fireLift:{name:'The old lift',links:['fireTown','fireCut'],desc:'Two vertical rails disappear into the swirling cloud over the Kettle. Every few minutes a little bell goes ping.'},
}
const items={
  ...Object.fromEntries(keys.slice(1).map(k=>[k,{name:ores[k][0]+' ore',desc:ores[k][3]}])),
  fireMedal:{name:'Assayer’s medal',desc:'Twenty-one metals in a knot, each touching every other.'},
  fireBrand:{name:'Master’s stamp',desc:'A set of initials with a star underneath. Old Su’s mark of approval.'},
  fireClapper:{name:'Living clapper',desc:'The little tongue of a bell, warm as a bird.'},
  fireDial:{name:'Slivered dial',desc:'A second hand caught between two sheets of glass.'},
  fireKnife:{name:'Child’s filleting knife',desc:'A tiny blade lodged under a tiny chair.'},
  fireGauge:{name:'Gauge of the old water',desc:'Read in fathoms below the lost streets of Stoke.'},
  fireFork:{name:'Aunt’s fork',desc:'Three tines tuned to one low note.'},
  fireCollar:{name:'Founders’ chain',desc:'One link per hearth of the lost city.'},
  fireSeal:{name:'City seal of Stoke',desc:'A hundred chimneys engraved into an iron ring.'},
  fireMinute:{name:'The spare minute',desc:'A chip of still time. The tip of your finger goes numb when you hold it.'},
}
const screens={fireRow:rackScene,fireHearth:forgeScene,fireCut:pitScene,fireTown:cityScene,fireHall:hallScene,fireLift:belowScene}
const actions={fireRow:rack,fireHearth:forge,fireCut:pit,fireTown:city,fireHall:hall,fireLift:below}
export default {
  id:'fire',title:'The fires of Stoke',
  guide:{at:'red',text:'Find Old Su on Nail Row to work strange ores, take guild commissions and raise a city above a buried clock.'},
  items,places,
  init:()=>({
    welcomed:false,made:0,draft:null,page:'',sel:0,worn:0,rack:[],book:{},sample:'',metals:[],heard:[],doors:[],unlocked:{},
    cut:null,houses:Object.fromEntries(clans.map(k=>[k,{done:0,patents:0}])),guild:'',fair:null,
    bests:{knives:0,water:0,singers:0},city:cityDefaults(),lower:lowerDefaults(),resolution:'',
  }),
  scene(c){
    const f=c.f
    if(c.at==='red') return legacy(f)||(f.city.great?'Over the ridge the new city of Stoke shines all night like a second sky.':undefined)
    if(!Object.hasOwn(screens,c.at)) return
    const r=reminder(f)
    const help=c.at==='fireRow'&&!f.made?'\n\nTake Su’s iron and start at the smithy. A bell for the Mouths needs voice 6. Ring the iron twice while it’s hot.':''
    return screens[c.at](f)+help+(r&&['fireHearth','fireRow'].includes(c.at)?'\n\nOrder · '+r:'')
  },
  actions(c,add){
    if(c.at==='fireRow'&&!c.f.welcomed) add('start','Take Su’s iron sand',{group:'First work',hint:'Four measures of ore and a first lesson.'},()=>{
      c.f.welcomed=true
      c.give('ore',4)
      c.log('“You have thirty years to learn patience,” says Su. “You can learn to make a bell today.” She gives you two scoops of iron for the body, two to make it all over again when it goes wrong. “Heat back to the middle between blows. Hang it in the air when you’re done.”')
    })
    if(Object.hasOwn(actions,c.at)) actions[c.at](c,add)
    else rings(c,add)
  },
  modify,after,
  journal(c){
    const f=c.f,w=active(f)
    if(!f.welcomed&&!f.made&&!f.draft&&!f.cut&&!f.lower.visits) return
    const tabs=[]
    if(w) tabs.push('Equipped · '+tag(w)+' ('+w.wear+'/'+w.max+').')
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
