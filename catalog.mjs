// Shared player navigation. A local activity may have the same title as
// a character panel. Only specific controls belong off the main page.
export function characterPanel(a) {
  if(a.id.startsWith('wear:')||a.id.startsWith('remove:'))return 'gear'
  if(a.group==='Training'&&a.id.startsWith('path:'))return 'training'
  if(a.id.startsWith('profile:')) {
    if(a.group==='Identity')return 'identity'
    if(a.group==='Loadouts')return 'gear'
  }
}

export function roads(game,s) {
  const paths=new Map([[s.at,[]]])
  for(const [at,path] of paths)
    for(const id of game.places[at].links)
      if(!paths.has(id)) paths.set(id,[...path,id])
  return paths
}

// Remember places where the player actually did something. Travelling
// through a dozen road segments should not displace an old destination.
export function remember(before,after,action) {
  if(!action||action.group==='Travel'||characterPanel(action))return
  const old=Array.isArray(before.stops)?before.stops:[]
  after.stops=[before.at,...old.filter(k=>k!==before.at)].slice(0,16)
  const id=action.module
  if(id&&action.group!=='Essentials'&&!/^(buy|sell):/.test(action.id)){
    const recent=Array.isArray(before.recent)?before.recent:[]
    after.recent=[id,...recent.filter(k=>k!==id)].slice(0,16)
  }
}

export function roadList(game,s){
  const paths=roads(game,s)
  const stops=(Array.isArray(s.stops)?s.stops:[]).filter(k=>paths.has(k)&&k!==s.at).slice(0,5)
  return [...new Set([s.at,...stops,...paths.keys()])].map(id=>[id,paths.get(id),stops.includes(id)])
}

// Look up real crossovers in the public part of the player wiki. Index both
// directions. Prefer explicit Connections over passing references in a lead.
const relations=new WeakMap()
function references(pages){
  if(relations.has(pages))return relations.get(pages)
  const graph=new Map()
  function connect(from,to,info){
    if(!graph.has(from))graph.set(from,new Map())
    const edges=graph.get(from)
    if(!edges.has(to)||info.strong&&!edges.get(to).strong)edges.set(to,info)
  }
  for(const [id,article] of Object.entries(pages)){
    let strong=false
    for(const raw of article.split('\n')){
      const line=raw.trim()
      if(/^##\s+Spoilers\s*$/i.test(line))break
      if(line.startsWith('## '))strong=/connections|elsewhere|other adventures/i.test(line)
      const links=/\[([^\]]+)\]\((?:\.\/)?([\w-]+)\.md(?:#[^)]*)?\)/g
      for(const [,label,to] of line.matchAll(links)){
        if(!pages[to]||id===to)continue
        const body=line.startsWith('|')?label:line.replace(links,'$1').replace(/^(?:- |\* |\d+\. )/,'').replace(/\*\*|\u0060/g,'')
        const info={source:id,body,strong}
        connect(id,to,info);connect(to,id,info)
      }
    }
  }
  relations.set(pages,graph)
  return graph
}
export function linkedStories(entries,pages,s,focus=''){
  const graph=references(pages)
  const titles=new Map(entries.map(a=>[a.id,a.title]))
  const past=[...new Set([...(s.recent||[]),...Object.keys(s.marks).reverse().map(k=>k.split(':')[0])])].filter(k=>titles.has(k))
  const origins=focus?[focus]:past.length?past.slice(0,5):['key']
  const out=new Map()
  for(const [i,k] of origins.entries()){
    for(const [id,r] of graph.get(k)||[]){
      if(!titles.has(id)||id===focus)continue
      const score=i+(r.strong?0:6)+(past.includes(id)?12:0)
      if(!out.has(id)||out.get(id).score>score)
        out.set(id,{score,from:titles.get(k),source:titles.get(r.source),body:r.body})
    }
  }
  return out
}

// Existing adventures predate guide metadata. New ones can declare guide in place.
const hooks = {
  after: 'Cross the river to dispute an inheritance among the dead.',
  atlas: 'Survey the old roads for the Crown and learn shortcuts.',
  bar: 'Argue cases before a bench of three kings.',
  below: 'Lower a bathysphere into the Lantern Sea.',
  core: 'Work in town or follow the missing woodcutters.',
  crag: 'Hire a climbing party and bring them back alive.',
  deep: 'Ride the cage down and chart the flooded tunnels.',
  feast: 'Cook to order by balancing three flavours.',
  fen: 'Work the sluices and guide the moon eels home.',
  hall: 'Find the missing wedding guests in a living house.',
  heist: 'Recruit a crew to steal back what the court seized.',
  host: 'Take command of a siege or bargain for peace.',
  key: 'Go upstairs to see what the hedge knight left behind.',
  kite: 'Ride the winds as a racer or a privateer.',
  library: 'Weigh evidence from the stacks and publish a verdict.',
  lists: 'Learn seven fencing styles and enter the tournament.',
  loop: 'Relive a railway disaster until you can stop it.',
  pack: 'Hunt with a wolf pack and walk among humans.',
  pair: 'Settle a family feud over a wedding breakfast.',
  plot: 'Tend a croft and breed strange new crops.',
  road: 'Trade goods and carry messages across the passes.',
  sail: 'Captain the Magpie and dive on a wreck.',
  school: 'Choose a course, join a club and investigate a conspiracy.',
  silk: 'Run a silk mill and negotiate with its workers.',
  stage: 'Write a play and take your company on tour.',
  tower: 'Build a tower and choose who lives above the clouds.',
  void: 'Leave the moon’s kitchen on a voyage among the stars.',
  words: 'Use grammar to move heat, weight and voices between objects.'
}

// A replay can suggest where a gated adventure starts. Never execute test functions.
function firstStop(m) {
  for (const test of m.tests || []) {
    let at = 'inn'
    if (!Array.isArray(test.steps)) continue
    for (const step of test.steps.flat(Infinity)) {
      if (typeof step !== 'string') break
      if (step.startsWith(m.id + ':')) return at
      if (step.startsWith('go:')) {
        if (Object.hasOwn(m.places || {},step.slice(3))) return at
        at = step.slice(3)
      }
    }
  }
}

export function catalog(game) {
  return game.modules.map(m => {
    const own = m.places || {}
    const valid = ids => [...new Set(ids.filter(id => Object.hasOwn(game.places,id)))]
    let entries = valid([m.guide?.at].flat())
    if (!entries.length && m.id === 'core') entries = valid(['inn'])
    if (!entries.length && m.id === 'atlas') entries = valid(['quay'])
    if (!entries.length) entries = valid(Object.values(own)
      .flatMap(p => p.links || []).filter(id => !Object.hasOwn(own,id)))
    if (!entries.length) entries = valid([firstStop(m)])
    if (!entries.length) entries = Object.keys(own).slice(0,1)
    return {id:m.id, title:m.title, entries, hook:m.guide?.text ?? (Object.hasOwn(hooks,m.id) ? hooks[m.id] : '')}
  })
}
