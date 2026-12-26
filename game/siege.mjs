// Optional at an active deedsYard. One real crisis per save. The only
// permanent property consequences are applied in deeds/aftermath.mjs.
// Marks siege:night, alive / gone, scar, outside, pack, closed, full.
// Flags siege.result.folk records the fate of each adult who was there.
import {make,estate,building,zero,say,arena,alive,teeth,timer} from './siege/site.mjs'
import {tab,go,walk,combat,edgeActions,links,drive,choices,personal} from './siege/turn.mjs'
import {kit,tools,signal,medicine} from './siege/tools.mjs'
import {read,warning} from './siege/read.mjs'
import {advance,after,tick,modify,bonuses,report} from './siege/outcome.mjs'
import {tests} from './siege/tests.mjs'
import {kennel,centre} from './siege/kennel.mjs'
import {enlist,head,describe,partner,bird} from './siege/partner.mjs'
import {model,offer,table,bench,coaching,caption} from './siege/drills.mjs'
// :leads unlocks flags.siege.partner (tin/peg/ash/rush) for the real
// household and Glory. :house adds four orders. :whelps brings a litter
// back to the lakes. The result remains the sole receipt for deeds.
const items={
  siegeCoach:{name:'Coach’s slate',desc:'Chalk in three colours for the three beats ahead.',slot:'tool',tags:'stone slate tool',traits:{sight:2,focus:1},value:20},
  siegePipe:{name:'Mari’s two-note pipe',desc:'High for the first collar and low for the second. The reeds are glass.',slot:'tool',tags:'instrument glass',traits:{wild:1,speech:1},value:10},
  siegeHarness:{name:'Watchman’s harness',desc:'Three buckles and enough give to get a man up a flight of stairs.',slot:'back',tags:'leather rope',traits:{haul:3,guard:1},value:24},
  siegeLitter:{name:'Folding litter',desc:'An armspan wide, from the reflection under the lakes of Glory.',slot:'offhand',tags:'wood tool',traits:{haul:2,heart:1},value:22},
  siegeSlate:{name:'Rubbing of the doorstep',desc:'The house you remember in a thin film of soot.',slot:'charm',tags:'paper',traits:{focus:2,spirit:1},value:10},
}
const places={
  siegeModel:{name:'The model house',links:[],desc:'A square of silver, thick as a thumb. A tiny figure has opened an upstairs window and is peering out at you.'},
  siegeHush:{name:'The warm kennels',links:['glass'],desc:'Under a lean-to in the Glass Marches a woman is dressing a bite on her forearm. A litter of pack beasts is drinking milk from a baking dish. Each has a bright red collar.'},
  siegePorch:{name:'Fresh tracks',links:[],desc:'Something has been under the window. Long grooves in the sill.'},
  siegeNight:{name:'Under the Door',links:[],desc:'Six seconds a beat. Reading and choosing a page take no time.'}
}
function scene(c) {
  if(c.at===model)return table(c)
  if(c.at==='siegeHush')return centre(c)
  if(c.at==='siegePorch') return warning(c)+(c.f.partner?' Your partner at the warm kennels will answer the whistle.':'')+(c.done('bastion:crown')?' The Queen of Birds offers '+(c.done('bastion:double')?'two flights':'one flight')+' from outside.':'')
  if(c.at===arena&&c.f.game){
    const g=c.f.game
    return caption(g)+head(g)+(['hound','bird'].includes(g.menu)?describe(g):read(c))
  }
}
function actions(c,add) {
  const f=c.f
  if(c.at===model)return bench(c,add)
  if(c.at==='siegeHush')return kennel(c,add)
  if(c.at==='deedsYard'&&estate(c)?.menu==='main'&&building(c)) {
    offer(c,add)
    if(!f.result&&!f.game) add('look','Check the marks on the sill',{...zero,hint:'Preview a one-time home siege. No danger until you choose to begin.'},()=>c.move('siegePorch'))
    else if(f.result?.home===estate(c).at) add('remember','Look under the door',{...zero,hint:'Who was here that night.'},()=>c.log(report(f.result)))
    if(f.result&&!f.lessons.house)add('kennels','Look for a second night',{hours:0,hint:'Visit the warm kennels in the Glass Marches. Remember the household without changing the outcome.'},()=>{c.move('siegeHush');c.log('Mari meets you in the looking glass. “I heard about the house.”')})
    return
  }
  if(c.at==='siegePorch') {
    offer(c,add)
    add('school','Visit the warm kennels',{...zero,hint:'Leave safely for the Glass Marches. Train a former pack beast for rescue work. Return through your house when ready.'},()=>{
      c.move('siegeHush');c.log('A long way off in the window glass, a little girl is walking a slink on a piece of string.')
    })
    add('back','Leave the tracks alone',zero,()=>c.move('deedsYard'))
    add('begin','Begin the attack · permanent risk',{...zero,hint:'Only once in this save. Deaths, building damage and lasting injury are possible.'},()=>{
      const h=building(c)
      f.game=make(c,h);enlist(c,f.game);go(f.game)
      c.move(arena)
      c.log('A weight against the door. A long scrape. Through the gap underneath you see the pads of a foot. Then the next pair. Then the next.')
    })
    return
  }
  if(c.at!==arena||!f.game) return
  const g=f.game
  // A rehearsal can spend only virtual copies of items held. Apply costs
  // inside advance so undo restores those copies alongside the house.
  if(g.drill)c=Object.create(c,{has:{value:(k,n=1)=>(c.state.bag[k]||0)-(g.drill.spent[k]||0)>=n}})
  function play(id,label,options,act) {
    if(g.drill&&options.cost){
      const cost=options.cost,real=act
      options={...options,cost:{},hint:(options.hint||'')+' Rehearsal copy only.'}
      act=()=>{
        for(const [k,n] of Object.entries(cost))g.drill.spent[k]=(g.drill.spent[k]||0)+n
        real()
      }
    }
    add(id,label,{...options,...zero},()=>advance(c,act,id==='still'||id.startsWith('go')))
  }
  if(g.menu==='main') {
    coaching(c,add)
    walk(c,add,play)
    combat(c,add,play)
    if(g.hound?.n)tab(g,add,'hound','Whistle to your partner','hound','House','Send the beast through a door or drag a passenger to safety.')
    if(g.bird&&!g.bird.used)tab(g,add,'bird','Signal the Queen of Birds','bird','House','Rescue a passenger from an outside path.')
    tab(g,add,'edges','Doors and windows','edges','House','Brace an opening, lay a rope or reach through.')
    if(alive(g).length) tab(g,add,'people','Give orders or help','people','House','Move people toward shelter. Treat or carry the injured.')
    tab(g,add,'tools','Search this space','tools','House','Use the loose objects here.')
    tab(g,add,'kit','Open your pack','kit','House','Use food, glass, cloth, fuel or a heavy object.')
    tab(g,add,'signal',g.alarm?'Make a noise':'Call for help','signal','House','Speed the watch or draw the pack.')
    tab(g,add,'map','Inspect the plan','map','Read','Check doors, weather and outside paths.')
    tab(g,add,'pack','Listen to the pack','pack','Read','Read the signs and likely moves.')
    return
  }
  const render={hound:partner,bird,edges:links,edge:edgeActions,people:choices,person:personal,push:drive,tools,kit,spend:kit,signal}[g.menu]
  render?.(c,add,play)
  if(g.menu==='person')medicine(c,add)
  const back={person:'people',edge:'edges',spend:'kit'}[g.menu]
  if(g.menu==='spend'&&g.focus.patient!=null)tab(g,add,'back','Back','person','Read','',g.focus.patient)
  else if(back) tab(g,add,'back','Back',back,'Read')
  tab(g,add,'main','Return to the room','main','Read')
}
function journal(c) {
  const g=c.f.game,r=c.f.result
  if(g?.drill)return caption(g)
  if(g) return 'Shelter at '+g.exitName+'. Help in '+(g.limit-g.turn)+' beats. Leaving the defence to Wait or Rest puts everyone else at risk.'
  if(c.f.exercise)return 'A pair is waiting at the warm kennels in the Glass Marches. '+c.f.exercise.left+' calls left.'+(r?.scar?' '+report(r):'')
  if(r?.scar) return report(r)
}
export default {id:'siege',title:'Under the Door',needs:['deeds','host'],
  guide:{at:'green',text:'Manage a house through the County Land Office. Check the sill to preview a one-time night attack. Losses can be permanent. Train a rescue pair separately at the warm kennels in the Glass Marches.'},
  items,init:()=>({lessons:{},partner:'',exercise:null,passes:{}}),
  places,scene,actions,journal,after,tick,modify,bonuses,tests}
