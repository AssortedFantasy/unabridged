import { createGame } from './engine.mjs'
import modules from './world.mjs'

const game=createGame(modules)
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
  const b=button('',()=>take(a),'action')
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
function take(a){
  try {
    const next=game.act(state,a.id)
    // Keep just the new event in the reading pane, even after history fills up.
    const prior=state.log.at(-1)
    const i=next.log.findLastIndex(l=>l.hour===prior?.hour && l.text===prior?.text)
    let start=state.log.length
    if(next.log.length>=80)start=i+1
    if(start>=next.log.length && !a.id.startsWith('go:') && i>=0)start=i
    next.last={start,delta:changes(state,next)}
    const view=game.view(next)
    trail.push(game.save(state))
    if(trail.length>40)trail.shift()
    state=next; current=view
    store()
    paint()
    window.scrollTo(0,0)
  }catch(e){$('error').textContent='Could not complete “'+a.label+'”. '+e.message}
}
function paint(){
  if(!blocked && persistent)$('error').textContent=''
  $('undo').disabled=!trail.length
  const s=state
  $('status').replaceChildren(
    el('b','date',date(s.hour)),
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
  for(const [name,actions] of groups) if(!['Travel','Essentials'].includes(name)) choices.append(make(name,actions))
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
    for(const j of current.journal) p.append(section(j.title,para(j.text)))
    const marks=Object.values(s.marks).reverse()
    if(marks.length) p.append(section('Deeds · '+marks.length,...marks.map(m=>para(m.title+' · Day '+(1+Math.floor(m.hour/24))))))
    if(!p.childNodes.length)p.append(para('Your leads and deeds will be recorded here.'))
  } else if(panel==='Pack'){
    const c=game.context(s,'core')
    p.append(section('Skills',el('div','stats',...game.skills.map(k=>{
      const r=c.rank(k)
      return row(cap(k)+' '+r,sub(r===10?'Max':s.xp[k]+'/'+((r+1)**2)))
    }))))
    const bag=section('Inventory')
    for(const [k,n] of Object.entries(s.bag).sort(([x],[y])=>item(x).localeCompare(item(y)))) {
      bag.append(el('details','',el('summary','',item(k)+' × '+n),para(game.items[k]?.desc||'')))
    }
    p.append(bag)
  } else if(panel==='Map') renderMap(p)
  else for(const l of [...s.log].reverse())p.append(section(date(l.hour),para(l.text)))
}
function renderMap(p) {
  const routes=new Map([[state.at,[]]])
  for(const [k,path] of routes)for(const dest of game.places[k].links)if(!routes.has(dest)) routes.set(dest,[...path,dest])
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
        const a=current.actions.find(x=>x.id==='go:'+path[0])
        if(a)d.append(button('Go to '+game.places[path[0]].name,()=>take(a)))
        list.append(d)
      }
    }
    if(!list.childNodes.length)list.append(para('No matching roads.'))
  }
  search.oninput=()=>{filter=search.value; draw()}
  p.append(section(Object.keys(state.seen).length+' places visited',para('Public roads from here. Other routes open through local choices.')),search,list)
  draw()
}
function dialog(title,...body){
  $('dialog-title').textContent=title
  $('content').replaceChildren(...body)
  if(!$('dialog').open)$('dialog').showModal()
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
    section('Time and health',para('Each choice shows how many hours it takes. Choices without a time are instant. Your other ventures keep running. Rest to heal. If you fall, you wake at the inn eight hours later and lose up to three coin.')),
    section('Supplies and skills',para('Take day work on the green. Trade supplies at Cloth Market. Gain skill ranks through practice. The numbers beside a rank show progress toward the next.')),
    section('Keeping your game',para('Progress saves in this browser. Undo goes back up to 40 moves this session. Use Saves to keep branches or export a backup before changing browsers or moving the game file.')),
    theme)
}
$('saves').onclick=saves
$('close').onclick=()=>$('dialog').close()
$('undo').onclick=()=>{
  if(!trail.length)return
  state=game.load(trail.pop()); current=game.view(state); store(); paint(); window.scrollTo(0,0)
}
document.documentElement.classList.toggle('dark',read('theme')==='dark')
state=restore();current=game.view(state);store();paint()
