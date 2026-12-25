// Optional at an active deedsYard. One real crisis per save. The only
// permanent property consequences are applied in deeds/aftermath.mjs.
// Marks siege:night, alive / gone, scar, outside, pack, closed, full.
// Flags siege.result.folk records the fate of each adult who was there.
import {make,estate,building,zero,say,arena,alive,teeth,timer} from './siege/site.mjs'
import {tab,go,walk,combat,edgeActions,links,drive,choices,personal} from './siege/turn.mjs'
import {kit,tools,signal} from './siege/tools.mjs'
import {read,warning} from './siege/read.mjs'
import {advance,after,tick,modify,bonuses,report} from './siege/outcome.mjs'
import {tests} from './siege/tests.mjs'
const places={
  siegePorch:{name:'Fresh tracks',links:[],desc:'Something has been under the window. Long grooves in the sill.'},
  siegeNight:{name:'Under the Door',links:[],desc:'Six seconds a beat. Reading and choosing a page take no time.'}
}
function scene(c) {
  if(c.at==='siegePorch') return warning(c)
  if(c.at===arena) return read(c)
}
function actions(c,add) {
  const f=c.f
  if(c.at==='deedsYard'&&estate(c)?.menu==='main'&&building(c)) {
    if(!f.result&&!f.game) add('look','Check the marks on the sill',{...zero,hint:'Preview a one-time home siege. No danger until you choose to begin.'},()=>c.move('siegePorch'))
    else if(f.result?.home===estate(c).at) add('remember','Look under the door',{...zero,hint:'Who was here that night.'},()=>c.log(report(f.result)))
    return
  }
  if(c.at==='siegePorch') {
    add('back','Leave the tracks alone',zero,()=>c.move('deedsYard'))
    add('begin','Begin the attack · permanent risk',{...zero,hint:'Only once in this save. Deaths, building damage and lasting injury are possible.'},()=>{
      const h=building(c)
      f.game=make(c,h);go(f.game)
      c.move(arena)
      c.log('A weight against the door. A long scrape. Through the gap underneath you see the pads of a foot. Then the next pair. Then the next.')
    })
    return
  }
  if(c.at!==arena||!f.game) return
  const g=f.game
  function play(id,label,options,act) {
    add(id,label,{...options,...zero},()=>advance(c,act,id==='still'||id.startsWith('go')))
  }
  if(g.menu==='main') {
    walk(c,add,play)
    combat(c,add,play)
    tab(g,add,'edges','Doors and windows','edges','House','Brace an opening, lay a rope or reach through.')
    if(alive(g).length) tab(g,add,'people','Give orders or help','people','House','Move people toward shelter. Treat or carry the injured.')
    tab(g,add,'tools','Search this space','tools','House','Use the loose objects here.')
    tab(g,add,'kit','Open your pack','kit','House','Use food, glass, cloth, fuel or a heavy object.')
    tab(g,add,'signal',g.alarm?'Make a noise':'Call for help','signal','House','Speed the watch or draw the pack.')
    tab(g,add,'map','Inspect the plan','map','Read','Check doors, weather and outside paths.')
    tab(g,add,'pack','Listen to the pack','pack','Read','Read the signs and likely moves.')
    return
  }
  const render={edges:links,edge:edgeActions,people:choices,person:personal,push:drive,tools,kit,spend:kit,signal}[g.menu]
  render?.(c,add,play)
  const back={person:'people',edge:'edges',spend:'kit'}[g.menu]
  if(back) tab(g,add,'back','Back',back,'Read')
  tab(g,add,'main','Return to the room','main','Read')
}
function journal(c) {
  const g=c.f.game,r=c.f.result
  if(g) return 'Shelter at '+g.exitName+'. Help in '+(g.limit-g.turn)+' beats. Leaving the defence to Wait or Rest puts everyone else at risk.'
  if(r?.scar) return report(r)
}
export default {id:'siege',title:'Under the Door',needs:['deeds','host'],
  guide:{at:'green',text:'Face a single night attack in a house you manage. Permanent losses possible.'},
  places,scene,actions,journal,after,tick,modify,bonuses,tests}
