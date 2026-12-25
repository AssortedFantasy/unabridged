import { createGame } from './engine.mjs'
import modules from './world.mjs'
import { catalog } from './catalog.mjs'
import { hasPage, wiki } from './reader.mjs'
import { weather } from './game/weather/climate.mjs'

const game=createGame(modules)
const adventures=catalog(game)
const $ = id=>document.getElementById(id)
function el(tag,cls,...children) {
  const n=document.createElement(tag)
  if(cls)n.className=cls
  n.append(...children)
  return n
}
function button(label,fn,cls='') {
  const b=el('button',cls,label)
  b.onclick=fn
  return b
}
const row=(...kids)=>el('div','row',...kids)
const para=text=>el('p','',text)
const sub=t=>el('small','',t)
const heading=t=>el('h2','',t)
const section=(name,...kids)=>el('section','',el('h3','',name),...kids)
const cap=s=>s[0].toUpperCase()+s.slice(1)
const date=h=>'Day '+(Math.floor(h/24)+1)+' · '+String(h%24).padStart(2,'0')+':00'
const item=k=>game.items[k]?.name||k
const fresh=()=>game.fresh(crypto.getRandomValues(new Uint32Array(1))[0])
const prefix='unabridged.v1.'
const trail=[]
let state, current, panel='Journal', filter='', blocked=false, persistent=true
function read(key) {
  try {return localStorage.getItem(prefix+key)}
  catch { persistent=false; return null }
}
function write(key,value) {
  try { localStorage.setItem(prefix+key,value); return true }
  catch { persistent=false; $('error').textContent='Browser storage unavailable. Export your save to keep this game.'; return false }
}
function openSave(raw) {
  const s=game.load(raw)
  game.view(s)
  return s
}
function store(){
  if(!blocked && persistent) write('auto',game.save(state))
}
function restore() {
  const raw=read('auto')
  if(raw) try {return openSave(raw)} catch {
    blocked=true
    $('error').textContent='Could not open your autosave. It is preserved. Use Saves to download it, load another, or start over.'
  }
  if(!persistent) $('error').textContent='No browser storage. Export a save to keep this game.'
  return fresh()
}
function choice(a) {
  const b=button('',()=>a.input?ask(a,value=>take(a,null,value)):take(a),'action')
  b.dataset.id=a.id
  b.disabled=!!a.disabled
  const cost=Object.entries(a.cost).filter(([,n])=>n).map(([k,n])=>n+' '+item(k).toLowerCase()).join(', ')
  b.append(el('span','label',a.label,el('span','time',a.hours?a.hours+'h':'')))
  if(a.hint)b.append(sub(a.hint))
  if(cost)b.append(el('small','cost',cost))
  if(a.disabled)b.append(el('small','reason',String(a.disabled)))
  return b
}
function changes(a,b) {
  const out=[]
  const diff=(name,x,y)=>{
    const n=(y||0)-(x||0)
    if(n)out.push((n>0?'+':'−')+Math.abs(n)+' '+name.toLowerCase())
  }
  diff('health',a.hp,b.hp)
  for(const k of new Set([...Object.keys(a.bag),...Object.keys(b.bag)]))diff(item(k),a.bag[k],b.bag[k])
  for(const k of game.skills)diff(k+' XP',a.xp[k],b.xp[k])
  for(const [k,m] of Object.entries(b.marks))if(!a.marks[k])out.push(m.title)
  return out.join(' · ')
}
function ask(a,submit,cancel){
  const form=el('form'), field=el(a.input.limit>120?'textarea':'input')
  const label=el('label','',a.input.label||a.label,field)
  field.value=a.input.initial;field.maxLength=a.input.limit
  const ok=el('button','','Confirm'), back=button('Cancel',()=>{
    if(cancel)cancel()
    else $('dialog').close()
  })
  back.type='button'
  form.onsubmit=e=>{e.preventDefault();$('dialog').close();submit(field.value)}
  form.append(label,row(ok,back));dialog(a.label,form);field.focus();field.select()
}
function take(a,path,answer){
  try {
    let next=state
    if(path){
      for(const at of path) {
        next=game.act(next,'go:'+at)
        if(next.at!==at || next.hp<state.hp)break
      }
    } else next=game.act(state,a.id,answer)
    const start=next.log.findIndex(l=>l.turn>state.turns)
    next.last={start:start<0?next.log.length:start,delta:changes(state,next)}
    if(a?.id.includes(':')) {
      const module=a.id.split(':')[0]
      next.recent=[module,...(state.recent||[]).filter(x=>x!==module)].slice(0,16)
    }
    const view=game.view(next)
    trail.push(game.save(state))
    if(trail.length>40)trail.shift()
    state=next; current=view
    store()
    paint()
    window.scrollTo(0,0)
  }catch(e){$('error').textContent='Could not complete “'+(a?.label||'Travel')+'”. '+e.message}
}
function paint(){
  if(!blocked && persistent)$('error').textContent=''
  $('undo').disabled=!trail.length
  const s=state
  const w=weather(game.context(s,'core'))
  const sky=el('span','sky',cap(w.season)+' · '+cap(w.kind)+' '+w.temp+'°')
  sky.title=w.region+' · wind '+w.direction+' '+w.wind+'/5'
  $('status').replaceChildren(
    el('b','date',date(s.hour)),sky,
    button(s.identity?.name||'Character',()=>character(!s.flags.path?.past&&!s.flags.path?.job?'Training':'Equipment'),'charButton'),
    el('span',s.hp<=6?'low':'','Health ',el('b','',s.hp+' / '+s.maxHp)),
    el('span','','Coin ',el('b','',s.bag.coin||0)),
    sub(blocked?'Autosave paused':persistent?'Autosaved':'Export to save'))
  const scene=$('scene')
  scene.replaceChildren(el('h1','',current.name),el('p','place',current.desc))
  const last=s.log.slice(s.last?.start??Math.max(0,s.log.length-1))
  if(last.length||s.last?.delta){
    const event=el('div','event',...last.map(l=>para(l.text)))
    if(s.last?.delta)event.append(el('p','change',s.last.delta))
    scene.append(event)
  }
  for(const detail of current.scene)scene.append(el('p','detail',detail))
  const groups=Map.groupBy(current.actions,a=>a.group)
  const roads=$('roads'), choices=$('choices')
  roads.replaceChildren(); choices.replaceChildren()
  const make=(name,actions,grid=true)=>el('section','',heading(name),el('div',grid && actions.length>1?'options grid':'options',...actions.map(choice)))
  if(groups.has('Travel'))roads.append(make('Travel',groups.get('Travel'),false))
  for(const [name,actions] of groups) if(!['Travel','Essentials','Equipment','Training','Identity','Loadouts'].includes(name)) choices.append(make(name,actions))
  if(groups.has('Essentials')) choices.append(make('Essentials',groups.get('Essentials')))
  showPanel()
}
function showPanel() {
  $('tabs').replaceChildren(...['Journal','Pack','Map','Log'].map(name=>{
    const b=button(name,()=>{panel=name; filter=''; showPanel()})
    b.setAttribute('aria-pressed',panel===name)
    return b
  }))
  const p=$('panel'),s=state
  p.replaceChildren()
  if(panel==='Journal'){
    const rank=id=>s.recent?.includes(id)?s.recent.indexOf(id):100
    const notes=[...current.journal].sort((a,b)=>rank(a.id)-rank(b.id))
    if(s.identity?.note)p.append(section('Personal notes',para(s.identity.note)))
    const extra=el('details','',el('summary','','Other leads · '+(notes.length-4)))
    notes.forEach((j,i)=>(i<4?p:extra).append(section(j.title,para(j.text))))
    if(notes.length>4)p.append(extra)
    const marks=Object.values(s.marks).reverse()
    if(marks.length) p.append(el('details','',el('summary','','Deeds · '+marks.length),...marks.map(m=>para(m.title+' · Day '+(1+Math.floor(m.hour/24))))))
    if(!p.childNodes.length)p.append(para('Your leads and deeds will be recorded here.'))
  } else if(panel==='Pack'){
    const c=game.context(s,'core')
    p.append(section('Skills',el('div','stats',...game.skills.map(k=>{
      const r=c.rank(k)
      return row(cap(k)+' '+r,sub(r===10?'Max':s.xp[k]+'/'+((r+1)**2)))
    }))))
    const bag=section('Inventory')
    for(const [k,n] of Object.entries(s.bag).sort(([x],[y])=>item(x).localeCompare(item(y)))) {
      const i=game.items[k]
      const d=el('details','',el('summary','',item(k)+' × '+n+(c.wears(k)?' · worn':'')),para(i?.desc||''))
      if(i?.tags?.length)d.append(sub(i.tags.join(' · ')))
      if(i?.slot){
        const a=equipment(k)
        if(a)d.append(choice(a))
      }
      bag.append(d)
    }
    p.append(bag)
  } else if(panel==='Map') renderMap(p)
  else for(const l of [...s.log].reverse())p.append(section(date(l.hour),para(l.text)))
}
function paths() {
  const routes=new Map([[state.at,[]]])
  for(const [k,path] of routes)for(const dest of game.places[k].links)if(!routes.has(dest)) routes.set(dest,[...path,dest])
  return routes
}
function travel(path){
  const dest=game.places[path.at(-1)].name
  return button('Walk to '+dest+' · '+path.length+'h',()=>{
    $('dialog').close()
    take(null,path)
  })
}
function renderMap(p) {
  const routes=paths()
  const search=el('input'), list=el('div')
  search.type='search'; search.placeholder='Find a place'; search.value=filter
  search.setAttribute('aria-label',search.placeholder)
  function draw(){
    list.replaceChildren()
    for(const [k,path] of routes){
      const name=game.places[k].name
      if(filter&&!name.toLowerCase().includes(filter.toLowerCase()))continue
      const line=row(name,sub(path.length?path.length+'h':'Here'))
      if(!path.length)list.append(line)
      else {
        const d=el('details','',el('summary','',name+' · '+path.length+'h'),para(path.map(id=>game.places[id].name).join(' → ')))
        d.append(travel(path))
        list.append(d)
      }
    }
    if(!list.childNodes.length)list.append(para('No matching roads.'))
  }
  search.oninput=()=>{filter=search.value; draw()}
  p.append(section(Object.keys(state.seen).length+' places visited',para('Public roads from here. Other routes open through local choices.')),search,list)
  draw()
}
let guideQuery=''
function guide(){
  const routes=paths(), list=el('div'), search=el('input')
  search.type='search'; search.placeholder='Search adventures and places'
  search.value=guideQuery
  search.setAttribute('aria-label',search.placeholder)
  const entries=adventures.map(a=>{
    const distance=k=>routes.get(k)?.length??Infinity
    const at=[...a.entries].sort((x,y)=>distance(x)-distance(y))[0]
    return {...a,at,path:routes.get(at),steps:distance(at),name:game.places[at]?.name||''}
  }).sort((x,y)=>x.steps-y.steps||x.title.localeCompare(y.title))
  function draw(){
    guideQuery=search.value
    list.replaceChildren()
    const words=search.value.trim().toLowerCase().split(/\s+/)
    for(const a of entries) {
      const haystack=[a.title,a.hook,a.name,a.id].join(' ').toLowerCase()
      if(!words.every(w=>haystack.includes(w)))continue
      const lead=section(a.title)
      if(a.hook)lead.append(para(a.hook))
      if(a.path?.length)lead.append(travel(a.path))
      else if(a.name)lead.append(sub(a.path?'Here · '+a.name:'Start at '+a.name+' · no direct road from here'))
      if(hasPage(a.id))lead.append(button('Read wiki',()=>wiki(dialog,a.id,guide),'read'))
      list.append(lead)
    }
    if(!list.childNodes.length)list.append(para('No matching adventures.'))
  }
  search.oninput=draw
  dialog('Adventure guide',row(search,button('Player wiki',()=>wiki(dialog,'',guide))),list)
  draw()
  search.focus()
  $('dialog').scrollTop=0
}
$('guide').onclick=()=>{guideQuery=''; guide()}
function dialog(title,...body){
  $('dialog-title').textContent=title
  $('content').replaceChildren(...body)
  if(!$('dialog').open)$('dialog').showModal()
}
function equipment(k){return current.actions.find(a=>a.id==='wear:'+k||a.id==='remove:'+k)}
const statsText=obj=>Object.entries(obj||{}).filter(([,n])=>n).map(([k,n])=>(n>0?'+':'')+n+' '+k).join(' · ')
function character(tab='Equipment'){
  const s=state,c=game.context(s,'core')
  const nav=el('nav'),body=el('div','character')
  for(const k of ['Equipment','Training','Identity']) {
    const b=button(k,()=>character(k));b.setAttribute('aria-pressed',k===tab);nav.append(b)
  }
  function act(a){
    const b=choice(a)
    const execute=answer=>{
      const y=$('dialog').scrollTop
      take(a,null,answer)
      character(tab)
      const notices=state.log.slice(state.last?.start??state.log.length)
      if(notices.length||state.last?.delta){
        const note=el('div','event',...notices.map(l=>para(l.text)))
        if(state.last?.delta)note.append(sub(state.last.delta))
        $('content').querySelector('nav').after(note)
      }
      $('dialog').scrollTop=y
    }
    b.onclick=()=>a.input?ask(a,execute,()=>character(tab)):execute()
    return b
  }
  const skills=el('div','stats')
  for(const k of game.skills){
    const rank=c.baseRank(k)
    const bonus=c.rank(k)-rank
    skills.append(row(cap(k)+' '+rank+(bonus?' + '+bonus:''),sub(rank===10?'Master':s.xp[k]+'/'+((rank+1)**2)+' XP')))
  }
  const stats=section('Skills',skills)
  const effects=statsText(game.bonuses(s))
  if(effects)stats.append(para(effects))
  if(tab==='Equipment'){
    const presets=current.actions.filter(a=>a.group==='Loadouts')
    if(presets.length)body.append(el('details','',el('summary','','Outfits'),el('div','options',...presets.map(act))))
    for(const slot of game.slots){
      const group=section(cap(slot)), options=el('div','options')
      const available=Object.keys(s.bag).filter(k=>game.items[k]?.slot===slot)
      if(!available.length){group.replaceChildren(sub(cap(slot)+' · Empty'))}
      else{
        for(const k of available){
          const a=equipment(k)
          if(!a)continue
          const b=act(a)
          b.title=game.items[k].desc
          if(c.wears(k))b.classList.add('equipped')
          options.append(b)
        }
        group.append(options)
      }
      body.append(group)
    }
  }else if(tab==='Identity'){
    body.append(para(game.modules.find(m=>m.id==='profile')?.profile(cFor({id:'profile'}))||''))
    body.append(el('div','options',...current.actions.filter(a=>a.group==='Identity').map(act)))
  }else{
    const actions=current.actions.filter(a=>a.group==='Training')
    for(const m of game.modules)if(m.training){
      const note=m.training(cFor(m))
      if(note)body.append(para(note))
    }
    if(actions.length)body.append(el('div','options',...actions.map(act)))
  }
  dialog(state.identity?.name||'Character',stats,nav,body)
  function cFor(m){return game.context(s,m.id)}
}
function swap(s){
  if(!confirm('Replace current progress? Save a copy first if you want to keep it.'))return
  blocked=false; trail.length=0; state=s; filter=''; panel='Journal'
  current=game.view(state); store(); paint(); $('dialog').close(); window.scrollTo(0,0)
}
function download(raw){
  const a=el('a')
  a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
  a.download='Unabridged-'+state.turns+'.json'; a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function saves(){
  const slots=section('Saved copies')
  for(let i=1;i<=5;i++) {
    const key='slot'+i, raw=read(key)
    const save=button('Save',()=>{
      if(raw&&!confirm('Replace copy '+i+'?'))return
      if(write(key,game.save(state)))saves()
    })
    save.disabled=!persistent
    let summary='Empty', load
    if(raw)try{
      const copy=openSave(raw)
      summary=game.places[copy.at].name+' · '+date(copy.hour)
      load=button('Load',()=>swap(copy))
    }catch{summary='Unreadable'; load=button('Export',()=>download(raw))}
    slots.append(row(sub(i+'. '+summary),save,...(load?[load]:[])))
  }
  const picker=el('input')
  picker.type='file'; picker.accept='.json'; picker.hidden=true
  picker.onchange=async()=>{
    if(!picker.files[0])return
    try {swap(openSave(await picker.files[0].text()))}
    catch(e){alert('Could not load this save. '+e.message)}
    picker.value=''
  }
  dialog('Saves',slots,section('Files',row(button('Export game',()=>download(game.save(state))),button('Import game',()=>picker.click()),picker)),
    section('Start again',button('New game',()=>swap(fresh()))))
  if(blocked)$('content').prepend(button('Download original autosave',()=>download(read('auto'))))
}
$('help').onclick=()=>{
  const theme=button('Switch reading theme',()=>{
    const dark=document.documentElement.classList.toggle('dark')
    write('theme',dark?'dark':'light')
  })
  dialog('How to play',
    section('Choose a lead',para('Follow the sword upstairs, step outside to find work, or leave town. You can pursue several stories at once. Look in Journal for leads, Pack for skills and item details, Map for roads and Log for recent events.')),
    section('Your character',para('Open Character to choose your past and train in a calling. Identity lets you set your name and keep notes. Your learned rank unlocks abilities. Equip items to improve ranks and protect yourself. Spending your last copy of an equipped item takes it off.')),
    section('Time and health',para('Each choice shows how many hours it takes. Choices without a time are instant. Your other ventures keep running. Rest to heal. If you fall, you wake at the inn eight hours later and lose up to three coin.')),
    section('Supplies and skills',para('Take day work on the green. Trade supplies at Cloth Market. Gain skill ranks through practice. The numbers beside a rank show progress toward the next.')),
    section('Keeping your game',para('Progress saves in this browser. Undo goes back up to 40 moves this session. Use Saves to keep branches or export a backup before changing browsers or moving the game file.')),
    row(button('Player wiki',()=>wiki(dialog,'',()=>$('help').onclick())),theme))
}
$('saves').onclick=saves
$('close').onclick=()=>$('dialog').close()
$('undo').onclick=()=>{
  if(!trail.length)return
  state=game.load(trail.pop()); current=game.view(state); store(); paint(); window.scrollTo(0,0)
}
document.documentElement.classList.toggle('dark',read('theme')==='dark')
state=restore();current=game.view(state);store();paint()
