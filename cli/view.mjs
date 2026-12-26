// Output uses the same public views and panels as the browser. Only inventory
// in hand, displayed costs and explicitly offered actions supply item names.
import { weather } from '../game/weather/climate.mjs'
import { catalog, characterPanel as panel, roads, roadList, linkedStories } from '../catalog.mjs'
import { articles } from '../wiki.mjs'

export { panel, roads }
export const stamp = h => 'D'+(Math.floor(h/24)+1)+' '+String(h%24).padStart(2,'0')+':00'
const signed = n => (n>0?'+':'')+n
const stats = obj => Object.entries(obj).filter(([,n])=>n).map(([k,n])=>k+signed(n)).join(' ')
const match = (s,q) => q.toLowerCase().trim().split(/\s+/).every(w=>s.toLowerCase().includes(w))
// Keep partial matches, but an ID copied from the guide or map should still
// work with --limit 1, even if dozens of closer places mention it.
const exact = (id,name,q) => id.toLowerCase()===q?2:name?.toLowerCase()===q?1:0
const join = lines => lines.filter(Boolean).join('\n')

// Numbering is independent of page, panel and search filters. Put controls
// from the character dialog last so newcomers can see 1..N in the main view.
export function numbered(view) {
  const local=Map.groupBy(view.actions.filter(a=>!panel(a)),a=>a.group)
  return [...Array.from(local.values()).flat(),...view.actions.filter(panel)]
    .map((action,i)=>({...action,n:i+1}))
}
export function format(game,a,brief=false) {
  const cost=Object.entries(a.cost).filter(([,n])=>n).map(([id,n])=>n+' '+game.items[id].name)
  const terms=[...(a.hours?[a.hours+'h']:[]),...cost]
  const input=a.input?' =text ('+(a.input.label||'input')+', max '+a.input.limit+
    (a.id==='profile:note'?' · replaces notes, use note to append':
      a.input.initial?' · default '+JSON.stringify(a.input.initial):'')+')':''
  return (a.n?a.n+' ':'')+a.id+' '+a.label+(terms.length?' ['+terms.join(', ')+']':'')+
    input+(!brief&&a.hint?' — '+a.hint:'')+(a.disabled?' × '+a.disabled:'')
}
// Remember only menus the player has seen. Action numbers can shift when a
// single option disappears, so a partial menu uses stable IDs exclusively.
export function menuChanges(game,before,view,opt) {
  const local=v=>v.actions.filter(a=>!panel(a))
  const prior=new Map(local(before).map(a=>[a.id,a]))
  const rows=[]
  for(const a of local(view)){
    const old=prior.get(a.id)
    prior.delete(a.id)
    const line=format(game,a,opt.brief)
    if(!old||old.group!==a.group||line!==format(game,old,opt.brief))
      rows.push((old?'~ ':'+ ')+line)
  }
  // An activity switch can replace a whole screen. Give a normal, pageable
  // menu when that is shorter or when changes wouldn't fit on one page.
  if(rows.length>(opt.limit||20)||rows.length+prior.size>local(view).length)
    return options(game,view,opt)
  if(prior.size)rows.push('Gone · '+[...prior.keys()].join(' '))
  return rows.length?rows.join('\n'):'Choices unchanged.'
}
export function page(list,opt,draw=x=>x,limit=16) {
  if(!list.length) return 'No matches.'
  const size=opt.limit||limit, count=Math.ceil(list.length/size)
  if(opt.page>count) return 'Only '+count+' page'+(count===1?'':'s')+'.'
  const first=(opt.page-1)*size
  const rows=list.slice(first,first+size).map(draw)
  if(count>1) rows.push(list.length+' matches · page '+opt.page+'/'+count+(opt.page<count?' · --page '+(opt.page+1):''))
  return join(rows)
}
// Roads, equipment and resting are supplied by core everywhere. They don't
// locate an adventure. Other choices can belong to a story even when their
// action ID and label have nothing in common with its guide ID.
const storyOf = a => a.module==='core'&&['Travel','Equipment','Essentials'].includes(a.group)?'':a.module
export function options(game,view,opt,group='local',q='') {
  const query=q.toLowerCase()
  const choices=numbered(view).filter(a=>{
    if(group==='local'&&panel(a)) return false
    if(group!=='local'&&group!=='all'&&panel(a)!==group) return false
    if(query&&storyOf(a)===query)return true
    return match([a.id,a.group,a.label,a.hint,a.disabled,...Object.keys(a.cost).map(k=>game.items[k].name)].join(' '),q)
  })
  // In the taproom, "actions inn" should find what to do before go:inn.
  if(query)choices.sort((a,b)=>exact(b.id,storyOf(b),query)-exact(a.id,storyOf(a),query))
  let prev
  return page(choices,opt,a=>{
    const title=a.group===prev?'':'['+a.group+']\n'
    prev=a.group
    return title+format(game,a,opt.brief)
  },20)
}
export function header(game,state,slot,detail=false) {
  const w=weather(game.context(state,'core'))
  return game.places[state.at].name+' · '+stamp(state.hour)+' · '+w.season+' '+w.kind+' '+w.temp+'°'+
    (detail?' · '+w.region+' wind '+w.direction+' '+w.wind+'/5':'')+' · HP '+state.hp+'/'+state.maxHp+
    ' · '+(state.bag.coin||0)+' coin · '+slot.name+' #'+state.turns
}
export function changes(game,a,b) {
  const out=[]
  const diff=(n,name)=>{if(n)out.push(signed(n)+' '+name)}
  diff(b.hp-a.hp,'HP')
  for(const k of new Set([...Object.keys(a.bag),...Object.keys(b.bag)]))
    diff((b.bag[k]||0)-(a.bag[k]||0),game.items[k]?.name||k)
  for(const k of game.skills) diff(b.xp[k]-a.xp[k],k+' XP')
  for(const [k,m] of Object.entries(b.marks)) if(!a.marks[k]) out.push(m.title)
  return out.join(' · ')
}
export function recent(state) {
  return join([...state.log.slice(state.last?.start??-1).map(e=>e.text),state.last?.delta])
}
function skills(game,state) {
  const c=game.context(state,'core')
  return join([game.skills.map(k=>{
    const base=c.baseRank(k),rank=c.rank(k)
    return k+' '+rank+(rank===base?'':' (base '+base+')')+' '+(base===10?'MAX':state.xp[k]+'/'+(base+1)**2)
  }).join(' · '),stats(game.bonuses(state))])
}
export function character(game,state,view,tab,opt,q='') {
  const rows=[]
  const context=m=>game.context(state,m.id)
  if(tab==='character'||tab==='identity') {
    const profile=game.modules.find(m=>m.id==='profile')
    if(profile?.profile) rows.push(profile.profile(context(profile)))
  }
  if(tab==='character') {
    rows.push(skills(game,state))
    const worn=game.slots.filter(k=>state.gear[k]).map(k=>k+' '+game.items[state.gear[k]].name)
    rows.push('Worn: '+(worn.join(' · ')||'nothing'))
  }
  if(tab==='training'||tab==='character') {
    for(const m of game.modules) if(m.training) rows.push(m.training(context(m)))
  }
  rows.push(tab==='character'?'Use training, gear or identity for choices.':options(game,view,opt,tab,q))
  return join(rows)
}
function pack(game,s,opt,q) {
  const c=game.context(s,'core')
  const rows=Object.keys(s.bag).sort((a,b)=>game.items[a].name.localeCompare(game.items[b].name,'en'))
    .map(k=>{
      const item=c.item(k)
      return item.name+' ×'+s.bag[k]+(c.wears(k)?' (worn)':'')+
        (item.slot?' · '+item.slot+' '+stats(item.traits||{}):'')+
        ' — '+item.desc+(item.tags.length?' ['+item.tags.join(' ')+']':'')
    }).filter(line=>match(line,q))
  return rows.length?page(rows,opt,undefined,10):(q?'No matching items.':'Empty pack.')
}

// Only traverse ordinary two-way public links. The guide can also name a
// gated starting point, but walking never synthesizes an entrance to it.
export const offRoadHint='Off the public roads. Use look or actions to find a local way out.'
function guide(game,s,view,opt,q) {
  const paths=roads(game,s)
  const distance=k=>paths.get(k)?.length??Infinity
  // Character panels are available everywhere and shouldn't outrank the
  // adventures actually happening here.
  const local=new Set(view.actions.filter(a=>!panel(a)).map(storyOf))
  const entries=catalog(game)
  const via=q.match(/^\+([\w-]*)(?:\s+|$)/)
  const links=via?linkedStories(entries,pages??=articles(),s,via[1].toLowerCase()):null
  if(via)q=q.slice(via[0].length)
  q=q.toLowerCase()
  const rows=entries.filter(a=>!links||links.has(a.id)).map(a=>{
    const at=[...a.entries].sort((x,y)=>distance(x)-distance(y))[0]
    const name=game.places[at]?.name
    const route=at===s.at?'here':paths.has(at)?'walk '+at+' · '+distance(at)+'h':'no public road'
    const link=links?.get(a.id)
    const why=link?'\n↔ '+link.from:''
    const passage=link&&opt.full?'\n'+link.source+' — '+link.body:''
    const here=local.has(a.id)
    const choices=here?' · Local choices (actions '+a.id+')':''
    const text=a.id+' · '+a.title+(name?' @ '+name+' ('+route+')':'')+choices+' — '+a.hook+why
    return {text,passage,id:a.id,d:here?0:distance(at),title:a.title,rank:link?.score||0,hit:exact(a.id,a.title,q)}
  }).filter(r=>match(r.text+r.passage,q)).sort((a,b)=>b.hit-a.hit||a.rank-b.rank||a.d-b.d||a.title.localeCompare(b.title,'en'))
  // A single wiki paragraph may point to several adventures. Show it once
  // per page, so even a standalone --page N remains self-contained.
  const seen=new Map()
  return join([!paths.has('inn')&&offRoadHint,page(rows,opt,({text,passage,id})=>{
    if(!passage)return text
    if(seen.has(passage))return text+' · same passage as '+seen.get(passage)
    seen.set(passage,id)
    return text+passage
  },10)])
}
let pages
function wiki(q,opt) {
  pages??=articles()
  const ids=Object.keys(pages),key=ids.find(k=>k.toLowerCase()===q.toLowerCase())
  const publicPart=id=>pages[id].split(/^## Spoilers\s*$/m)[0].trim()
  if(key) {
    const article=opt.spoilers?pages[key]:publicPart(key)
    const parts=[]
    for(const para of article.split(/\n\n+/)) {
      const i=parts.length-1
      if(i>=0 && parts[i].length+para.length<2600) parts[i]+='\n\n'+para
      else parts.push(para)
    }
    return join([page(parts,opt,undefined,1),article.length<pages[key].length?'Solutions folded · wiki '+key+' --spoilers':''])
  }
  const found=ids.filter(id=>match(id+' '+publicPart(id),q))
  return page(found,opt,id=>id+' · '+pages[id].split('\n',1)[0].slice(2),16)
}

export function display(game,slot,view,cmd,opt,q='') {
  const s=slot.state,head=header(game,s,slot)
  switch(cmd) {
    case 'look':
      return join([head,view.desc,recent(s),...view.scene,options(game,view,opt),
        !s.turns?'Choose a number or ID. Type training to choose a past.':'',
        'actions [filter] · character · pack · journal · map · guide · help'])
    case 'status':return join([header(game,s,slot,true),skills(game,s),'Undo '+slot.depth])
    case 'scene':return join([head,view.desc,recent(s),...view.scene])
    case 'actions':return options(game,view,opt,'all',q)
    case 'character':case 'identity':case 'gear':case 'training':return character(game,s,view,cmd,opt,q)
    case 'pack':return pack(game,s,opt,q)
    case 'journal':{
      const rank=id=>s.recent?.includes(id)?s.recent.indexOf(id):100
      const notes=[...view.journal].sort((a,b)=>rank(a.id)-rank(b.id))
      if(s.identity?.note) notes.unshift({title:'Personal notes',text:s.identity.note})
      const found=notes.filter(j=>j.id===q.toLowerCase()||match(j.title+' — '+j.text,q)).map(j=>j.title+' — '+j.text)
      return found.length?page(found,opt,undefined,7):'No matching leads. Use deeds for milestones.'
    }
    case 'deeds':return page(Object.values(s.marks).reverse().filter(m=>match(m.title,q)),opt,m=>stamp(m.hour)+' '+m.title)
    case 'log':return page([...s.log].reverse().filter(e=>match(e.text,q)),opt,e=>stamp(e.hour)+' '+e.text,7)
    case 'map':{
      const all=roadList(game,s)
      const routes=all.filter(([id])=>match(id+' '+game.places[id].name,q))
      if(q) {
        const rank=id=>exact(id,game.places[id].name,q.toLowerCase())
        routes.sort(([a],[b])=>rank(b)-rank(a))
      }
      return join([!all.some(([id])=>id==='inn')&&offRoadHint,page(routes,opt,([id,path,recent])=>id+' · '+game.places[id].name+' · '+(path.length?path.length+'h':'here')+(recent?' · recent':'')+
        (q&&path.length>1?' via '+path.slice(0,-1).map(k=>game.places[k].name).join(' → '):''),15)])
    }
    case 'guide':return guide(game,s,view,opt,q)
    case 'wiki':return wiki(q,opt)
  }
}
