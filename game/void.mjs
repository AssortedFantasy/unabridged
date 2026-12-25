// From sky → voidArch. Milestones void:flight, void:contact, void:cradle,
// void:kin, void:moor, void:free, void:roads. Exports voidGlass, voidSpore, voidPearl.
import {flight,shipPlaces,aboard} from './void/flight.mjs'
import {tests} from './void/routes.mjs'

import cinder from './void/cinder.mjs'
import lilt from './void/lilt.mjs'
import quince from './void/quince.mjs'
import loom from './void/loom.mjs'
import black,{guide} from './void/black.mjs'
const campaigns=[cinder,lilt,quince,loom,black]
const places={...shipPlaces}
const items={
  voidGlass:{name:'Pressure glass',desc:'Violet glass from Cinder. A single bubble can hold a thunderstorm.'},
  voidSpore:{name:'Walking seed',desc:'A little brown fist with green fingernails. From Quince, across the arch on the moon.'},
  voidPearl:{name:'Hour pearl',desc:'One hour from the factories of Loom, rolled between thumb and forefinger.'}
}
for(const part of campaigns) {
  Object.assign(places,part.places)
  Object.assign(items,part.items)
}
export default {
  id:'void',title:'The other side of March',places,items,
  init:()=>Object.assign({fuel:9,orbit:'Arch',dest:'',flown:[],sights:[]},...campaigns.map(p=>p.init?.())),
  actions(c,add) {
    if(c.at.startsWith('void')) flight(c,add)
    for(const p of campaigns) p.actions?.(c,add)
  },
  scene(c) {
    const lines=[c.at==='voidShip'?aboard(c):'',...campaigns.map(p=>p.scene?.(c))]
    return lines.filter(Boolean).join('\n\n')
  },
  journal(c){
    const f=c.f
    if(!f.lease)return
    if(f.end)return {
      moor:'Take the line from the Arch to the pool on Black. The village below the surface needs a guide for its dreams.',
      kin:'The inns are alongside. Try the green door at the Fox and Firkin.',
      roads:'The roads have chosen. Follow school parties through the kitchen at the Blue Stair or try the green door at the inn.',
      free:f.star?'The other world walks free. Your small yellow star fills the jars in an hour.':'Look for the last footprint on Black.'
    }[f.end]
    return 'Through the kitchen at the Blue Stair. '+(f.solved?'Black is on the chart. Take two clues to the nest and settle affairs on two worlds.':'Take sightings aboard the Small Mercy in two orbits and fit the dark planet’s period. '+f.sights.length+'/2.')+'\n'+guide(f)
  },
  tests:[...tests,...campaigns.flatMap(p=>p.tests||[])]
}
