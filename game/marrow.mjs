// Enter at bone via mrRib. Stable milestones for neighboring adventures:
// marrow:concord (both ages awake), :dog (Ard remembered), :field / :yard
// (permanent doors to woods / still), :raft, :school, :warden, :whole.
// :duet, :chorus, :unworn, :workvisitor at the Hall off the White Nursery.
// Body changes persist after exit. Outside work only responds if opted in.
// Resource and souvenir IDs live here. See marrow/common.mjs for grafts,
// roads.mjs for the public graph and wiki/marrow.md for player-facing rules.
// :carried for the first two-watch trip, :atlas and mrAtlas for all nine.
import {lodgings,tenancy,tenantsText,startTenants,carry} from './marrow/lodgings.mjs'
import {unsafe} from './marrow/common.mjs'
import {body,bodyText,outside,harvest,startBody} from './marrow/body.mjs'
import {places,roads,roadText} from './marrow/roads.mjs'
import {hunt,huntText,startHunt} from './marrow/hunt.mjs'
import {gut,gutText,startGut} from './marrow/gut.mjs'
import {air,airText,startAir} from './marrow/air.mjs'
import {head,headText,startHead} from './marrow/head.mjs'
import {heart,heartText,startHeart} from './marrow/heart.mjs'
import {benchInit} from './marrow/kit.mjs'
import {supplies,goods,fieldwork,bonuses,newWorks} from './marrow/work.mjs'
import {rehab,rehabLead,rehabText,limbInit,handTools} from './marrow/ena.mjs'
import {tests} from './marrow/tests.mjs'
import {wardTests} from './marrow/wardtests.mjs'
import {wardInit,wardItems,challenge,war,warText} from './marrow/battle.mjs'
import {hall,hallText,wardLead,job,duet,complete} from './marrow/hall.mjs'

const init=()=>({
  ...wardInit(),
  ...limbInit(),...benchInit(),...newWorks(),...startBody(),...startTenants(),...startHunt(),...startGut(),...startAir(),...startHead(),...startHeart(),stops:[]
})
const items={...goods,...handTools,...wardItems}
function clear(f) {
  f.wardPanel=''
  f.panel=false;f.slot=-1
  if(f.hunt) f.hunt.active=false
  if(f.run) f.run.active=false
  f.inside=-1
  f.flying=null
}
const focused=f=>unsafe(f) || f.inside>=0
export default {
  id:'marrow',title:'Inside Ard',places,items,init,tests:[...tests,...wardTests],bonuses,needs:['after','deep','parasite'],
  guide:{at:'bone', text:'Enter a rib at Stitcher’s Landing. Grow a body that can carry you through the cities of a living god.'},
  scene(c) {
    const f=c.f
    if(challenge(c))return warText(c)
    if(!Object.hasOwn(places,c.at)) return rehabText(c)
    if(f.panel) return bodyText(f)
    return [roadText(c),hallText(c),huntText(c),gutText(c),airText(c),headText(c),heartText(c),tenantsText(c),rehabText(c)].filter(Boolean).join('\n\n')
  },
  actions(c,add) {
    const f=c.f
    if(challenge(c))return war(c,add,complete)
    if(c.at==='parasiteAcre')job(c,add)
    if(!Object.hasOwn(places,c.at)) {
      if(!f.visits) return
      carry(c,add)
      if(c.at==='bone' && f.rule==='depart') add('lane','Take the Nine Chimneys road',{},()=>{
        c.log('Seth waves from a flat roof above the river.')
        c.move('mrTable')
      })
      outside(c,add)
      fieldwork(c,add)
      rehab(c,add)
      if(c.at==='afterGate') head(c,add)
      if(c.at==='woods' || c.at==='still') heart(c,add)
      return
    }
    if(focused(f)) {
      duet(c,add)
      if(f.hunt?.active) return hunt(c,add)
      if(f.run?.active) return gut(c,add)
      if(f.flying) return air(c,add)
      return head(c,add)
    }
    if(!f.panel) {
      if(hall(c,add))return
      job(c,add)
      roads(c,add)
      lodgings(c,add)
      supplies(c,add)
      rehab(c,add)
      hunt(c,add)
      gut(c,add)
      air(c,add)
      head(c,add)
      heart(c,add)
      outside(c,add)
    }
    body(c,add)
  },
  modify(c) {
    if(c.f.hunt?.active)return a=>{
      if(a.id==='rest')a.hint+=' Withdraw from the hunt. The creature recovers.'
    }
  },
  after(c,a,prev) {
    const f=c.f
    if(!f.abroad)f.watch=''
    if(a.id==='rest'&&f.hunt?.active){
      f.hunt.active=false
      c.log('Someone has drawn a blanket over you. Long since, the hoof marks have filled up with blood. You will have to pick up the trail again.')
    }
    if(c.at!==prev.at) {
      f.watch=''
      if(prev.at==='marrowWard')f.wardRun=null
      if(f.fitting) f.fitting=false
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
    if(wardLead(f))notes.push(wardLead(f))
    if(rehabLead(f)) notes.push(rehabLead(f))
    if(tenancy(c)) notes.push(tenancy(c))
    if(!f.concord) notes.push('For an audience, collect both palace passes and balance the model heart.')
    if(!f.portrait) notes.push('Restore the three memories in the Night Orchard and visit the Quiet Room.')
    if(f.portrait && f.concord && !f.homeland) notes.push('Take the tag to the Two Thrones.')
    if(f.letter==='sealed') notes.push('Carry Ida’s letter to the chapel in the ear. Whistle from Blue Chimney or follow a shout at the Tall Nest.')
    if(f.letter==='delivered') notes.push('Bring the verger’s answer to Ida at the Tall Nest.')
    if(f.letter==='read') notes.push('Admit reading the letter in the chapel or return it to Ida at the Tall Nest.')
    if(f.letter==='invited') notes.push('Meet the verger at Blue Chimney. Grow four wings there and bring two lung fleece from Sneeze Meadow.')
    if(f.hand==='calling') notes.push('Find the cord at the Eastern Register in Aul.')
    if(f.hand==='reply') notes.push('Bring the reply to the chapel in Ard’s ear.')
    if(f.homeland) notes.push('The door stands in '+(f.homeland==='field'?'Hartwood.':'Stillwater.'))
    return notes.join(' ')
  }
}
