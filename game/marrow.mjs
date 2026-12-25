// Enter at bone via mrRib. Stable milestones for neighboring adventures:
// marrow:concord (both ages awake), :dog (Ard remembered), :field / :yard
// (permanent doors to woods / still), :raft, :school, :warden, :whole.
// Body changes persist after exit. Outside work only responds if opted in.
// Resource and souvenir IDs live here. See marrow/common.mjs for grafts,
// roads.mjs for the public graph and wiki/marrow.md for player-facing rules.
import {lodgings,tenancy,tenantsText,startTenants} from './marrow/lodgings.mjs'
import {unsafe} from './marrow/common.mjs'
import {body,bodyText,outside,harvest,startBody} from './marrow/body.mjs'
import {places,roads,roadText} from './marrow/roads.mjs'
import {hunt,huntText,startHunt} from './marrow/hunt.mjs'
import {gut,gutText,startGut} from './marrow/gut.mjs'
import {air,airText,startAir} from './marrow/air.mjs'
import {head,headText,startHead} from './marrow/head.mjs'
import {heart,heartText,startHeart} from './marrow/heart.mjs'
import {tests} from './marrow/tests.mjs'

const init=()=>({
  ...startBody(),...startTenants(),...startHunt(),...startGut(),...startAir(),...startHead(),...startHeart(),stops:[]
})
const items={
  mrSilk:{name:'Nerve silk',desc:'Spin in Threadneedle. Carries you between linked ports. Patches a barge or pulls you close on a hunt.'},
  mrSap:{name:'White sap',desc:'Feed a cast in Ard’s White Nursery. Helps recover images in the Court of Light.'},
  mrLens:{name:'Ib’s eyepiece',desc:'Stop the flow after a single drop at the House of Pulse.'},
  mrTag:{name:'Brass name tag',desc:'Home, in the lettering of an old inn. Bring to the Two Thrones after the audience.'},
  mrHome:{name:'The long leash',desc:'One end is tied to a little door. The other end is wound round your wrist.'}
}
function clear(f) {
  f.panel=false;f.slot=-1
  if(f.hunt) f.hunt.active=false
  if(f.run) f.run.active=false
  f.inside=-1
  f.flying=null
}
const focused=f=>unsafe(f) || f.inside>=0
export default {
  id:'marrow',title:'Inside Ard',places,items,init,tests,needs:['after','deep'],
  guide:{at:'bone', text:'Enter a rib at Stitcher’s Landing. Grow a body that can carry you through the cities of a living god.'},
  scene(c) {
    const f=c.f
    if(!Object.hasOwn(places,c.at)) return
    if(f.panel) return bodyText(f)
    return [roadText(c),huntText(c),gutText(c),airText(c),headText(c),heartText(c),tenantsText(c)].filter(Boolean).join('\n\n')
  },
  actions(c,add) {
    const f=c.f
    if(!Object.hasOwn(places,c.at)) {
      if(!f.visits) return
      if(c.at==='bone' && f.rule==='depart') add('lane','Take the Nine Chimneys road',{},()=>{
        c.log('Seth waves from a flat roof above the river.')
        c.move('mrTable')
      })
      outside(c,add)
      if(c.at==='afterGate') head(c,add)
      if(c.at==='woods' || c.at==='still') heart(c,add)
      return
    }
    if(focused(f)) {
      if(f.hunt?.active) return hunt(c,add)
      if(f.run?.active) return gut(c,add)
      if(f.flying) return air(c,add)
      return head(c,add)
    }
    if(!f.panel) {
      roads(c,add)
      lodgings(c,add)
      hunt(c,add)
      gut(c,add)
      air(c,add)
      head(c,add)
      heart(c,add)
      outside(c,add)
    }
    body(c,add)
  },
  after(c,a,prev) {
    const f=c.f
    if(c.at!==prev.at) {
      if(Object.hasOwn(places,prev.at)) clear(f)
      if(!Object.hasOwn(places,prev.at) && Object.hasOwn(places,c.at)) {
        if(!f.visits) c.log('“You are inside Ard,” says the man on the porch. “Mind how you go. He feels everything.” He ties a red thread around your thumb to lead you home.')
        f.visits++
      }
    }
    if(f.abroad) harvest(c,a)
  },
  defeat(c,where) {
    if(Object.hasOwn(places,where)) clear(c.f)
  },
  journal(c) {
    const f=c.f
    if(!f.visits) return
    const notes=[f.known.length+'/30 shapes · '+Object.keys(f.results).length+'/6 hunts · '+f.landed.length+'/6 houses.']
    if(tenancy(c)) notes.push(tenancy(c))
    if(!f.concord) notes.push('For an audience, collect both palace passes and balance the model heart.')
    if(!f.portrait) notes.push('Restore the three memories in the Night Orchard and visit the Quiet Room.')
    if(f.portrait && f.concord && !f.homeland) notes.push('Take the tag to the Two Thrones.')
    if(f.hand==='calling') notes.push('Find the cord at the Eastern Register in Aul.')
    if(f.hand==='reply') notes.push('Bring the reply to the chapel in Ard’s ear.')
    if(f.homeland) notes.push('The door stands in '+(f.homeland==='field'?'Hartwood.':'Stillwater.'))
    return notes.join(' ')
  }
}
