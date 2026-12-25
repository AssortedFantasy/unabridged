// From sky → voidArch. Milestones void:flight, void:contact, void:cradle,
// void:kin, void:moor, void:free. Exports voidGlass, voidSpore, voidPearl.
import {flight,shipPlaces,aboard,place} from './void/flight.mjs'
import {tests} from './void/routes.mjs'

const campaigns=[]
const places={
  ...shipPlaces,
  voidRim:place('Cinder','The sun hangs forever above a snowbound city.'),
  voidChoir:place('Lilt','A hollow sea full of singing wire.'),
  voidPith:place('Quince','Islands of porous green flesh.'),
  voidSpoke:place('Loom','A mill town on the ring.'),
  voidTooth:place('Black','A field of ivory teeth.')
}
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
    return 'Through the kitchen at the Blue Stair. '+(f.solved?'Black is on the chart.':'Take sightings aboard the Small Mercy in two orbits and fit the dark planet’s period. '+f.sights.length+'/2.')
  },
  tests:[...tests,...campaigns.flatMap(p=>p.tests||[])]
}
