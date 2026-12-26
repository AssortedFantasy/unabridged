// After void:contact, void:cradle, signal:life or tide:tomorrow, at quay.
// orbit:mouths gives orbitSpirit for Sleet Four. :river2 opens Oar.
// orbit:landing, orbit:houses and orbit:charter. Exports orbitRain.
import {accounts,siteNames} from './orbit/common.mjs'
import neighbours from './orbit/neighbours.mjs'
import fever from './orbit/fever.mjs'
import exchange,{tracking} from './orbit/exchange.mjs'
import war from './orbit/war.mjs'
import outer from './orbit/outer.mjs'
import riders from './orbit/riders.mjs'
import forge from './orbit/forge.mjs'
import lo from './orbit/lo.mjs'
import civic from './orbit/civic.mjs'
import hold from './orbit/hold.mjs'
import river from './orbit/river.mjs'
const campaigns=[neighbours,fever,exchange,war,outer,riders,forge,lo,civic,hold,river]
const places={},items={}
for(const p of campaigns){Object.assign(places,p.places);Object.assign(items,p.items)}
export default {
  id:'orbit',title:'The Inshore Stars',places,items,needs:['void','tide','path'],
  guide:{at:'quay',text:'Answer the sea on Lilt, enter the dark nursery, bring tomorrow to the lost fleets or rescue a voice at Sleet Four. Then look under the ferry for arrivals from March.'},
  init:()=>Object.assign({},...campaigns.map(p=>p.init?.())),
  bonuses(c){
    if(!c.f.lo&&!(c.f.fare>=0))return
    const b=lo.bonuses(c)
    for(const [k,n] of Object.entries(fever.bonuses(c)||{}))b[k]=(b[k]||0)+n
    return b
  },
  actions(c,add){
    if(!c.f.landed&&c.at!=='quay'&&c.at!=='orbitBarge')return
    for(const p of campaigns)p.actions(c,add)
  },
  scene(c){if(c.f.landed)return campaigns.map(p=>p.scene?.(c)).filter(Boolean).join('\n\n')},
  journal(c){
    const f=c.f
    if(!f.landed)return
    const tasks=siteNames((i,v)=>f.citizens[i]?'':v[1]+(f.houses[i]?' needs a ruling':' needs housing'))
    const lead=f.lo&&f.doors.every(d=>d.shop>=0)?(f.petitions.length===3?'':f.petitions.length===2&&!f.prosper?'Open all three workshops during the same shift at Lo.':'Convene the three streets at Lo to run shifts and hear petitions.'):
      f.lo?'Plan a city at Lo. Use the ruler on the king’s roads.':
      f.outer?'Take a rider from Wrack and light the Forge to reach Lo.':
      f.treaty?'Pass beyond the batteries at Oar.':
      f.ran?'Return to Oar to hear the testimony and set terms.':
      f.manifest||f.citizens.filter(Boolean).length>=2||c.done('orbit:witness')||c.done('orbit:river2')?'The convoy to Oar is sailing from the barge.':
      'Trade at the Cloth Market or house a family and visit the fever beds above the inn.'
    return ['Relief barge at Orr Ferry.',accounts(f),tracking(c),tasks&&tasks+'.',lead,f.brine.freed.length&&!f.brine.settled?'Ballast room · '+f.brine.freed.length+'/12 voices · '+f.brine.routes.length+'/3 river passages.':''].filter(Boolean).join(' ')
  },
  tests:campaigns.flatMap(p=>p.tests||[])
}
