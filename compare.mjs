// Are backgrounds changing actual play? Sample all starting jobs using
// normal actions. Walk each public road tree once per identity, no teleporting.
import modules from './world.mjs'
import { createGame } from './engine.mjs'
import { past, trades } from './game/path/trades.mjs'
import { characterPanel } from './catalog.mjs'
const game=createGame(modules)
const results=new Map()
const utility=new Set(['Essentials','Travel'])
for(const [job,info] of Object.entries(trades)){
  const [origin,[,,,gear]]=Object.entries(past).find(([,p])=>p[1]===info.skill)
  let s=game.fresh()
  for(const step of ['path:past','path:past'+origin,'path:train'+info.skill,'path:take'+job,'wear:'+gear[0]])s=game.act(s,step)
  const seen=new Set(['inn']),queue=[s]
  for(let i=0;i<queue.length;i++){
    const state=queue[i],v=game.view(state)
    const record=results.get(state.at) || {menus:new Set(),scene:new Set(),open:new Set()}
    const actions=v.actions.filter(a=>!utility.has(a.group)&&!characterPanel(a))
    record.menus.add(JSON.stringify(actions))
    record.scene.add([v.desc,...v.scene].join('\n'))
    record.open.add(actions.filter(a=>!a.disabled).map(a=>a.id).sort().join(' '))
    results.set(state.at,record)
    for(const k of game.places[state.at].links)if(!seen.has(k)){
      seen.add(k)
      const next=game.act(state,'go:'+k)
      if(next.at===k)queue.push(next)
    }
    queue[i]=null
  }
}
if(process.argv.includes('--summary')){
  const rows=[...results.values()],different=key=>rows.filter(v=>v[key].size>1).length
  console.log(Object.keys(trades).length+' builds, '+rows.length+' public stops. Local differences: '+different('open')+' enabled choices, '+different('menus')+' menus, '+different('scene')+' scenes.')
}
if(process.argv.includes('--gaps'))console.log([...results].filter(([,r])=>r.menus.size===1&&r.scene.size===1).map(([k])=>k).join(' '))
