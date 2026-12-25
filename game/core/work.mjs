import {goods,places,trades,keys,byPlace,title,yard} from './goods.mjs'
import {active,shopInit,shift,bonus,working,trading,workLine} from './bench.mjs'
import {ovenScene,ovenActions,loomScene,loomActions} from './house.mjs'
import {pitScene,pitActions,forgeScene,forgeActions} from './woodiron.mjs'
import {riverScene,riverActions,panScene,panActions,panTick} from './water.mjs'
import {shedScene,shedActions,millScene,millActions} from './inkoil.mjs'
import {lead,livesActions,later} from './lives.mjs'
import {yardScene,yardActions} from './yard.mjs'

export {goods,places,shift,bonus,panTick}
export const initWork=()=>({
  piece:shopInit(),supplyPages:{},calling:'',drafts:[false,false,false],shallows:[0,0,0,0,0],riverNet:null,
  freight:[],out:null,panel:'',truck:false,hood:false,partner:false,receipts:0,profit:0,bookings:[0,0,0,0,0,0],
})
const shops={
  bake:[ovenScene,ovenActions], spin:[loomScene,loomActions], wood:[pitScene,pitActions],
  herb:[shedScene,shedActions], fish:[riverScene,riverActions], salt:[panScene,panActions],
  oil:[millScene,millActions], ore:[forgeScene,forgeActions],
}
export function workScene(c) {
  if (c.at===yard) return yardScene(c)
  const id=byPlace[c.at]
  if (!id) return
  if (working(c,id).tab==='talk') return lead(c,id)
  return [workLine(c,id),shops[id][0](c),active(c,id)?'':lead(c,id)].filter(Boolean).join('\n')
}
export function workChoices(c,add) {
  if (c.at===yard) return yardActions(c,add)
  const id=byPlace[c.at]
  if (!id) return
  if (!active(c,id)) {
    if (livesActions(c,add,id)) return
    later(c,add,id)
  }
  shops[id][1](c,add)
  if (!active(c,id)) trading(c,add,id)
}
export function workJournal(c) {
  const f=c.f
  const places=keys.filter(id=>active(c,id)).map(title)
  const lines=[
    f.out?'Piece Yard · '+f.out.pay+' coin '+(f.out.due>c.hour?'due in '+(f.out.due-c.hour)+' h.':'ready to collect.'):'',
    places.length?'Work under way · '+places.join(', ')+'.':'',
    f.riverNet?'Lower Stairs · net '+(f.riverNet.at>c.hour?'ready in '+(f.riverNet.at-c.hour)+' h.':'ready.'):'',
  ]
  return lines.filter(Boolean).join(' ')
}
