import { createGame } from './engine.mjs'
import modules from './world.mjs'
import { catalog, characterPanel as inCharacter, roads as publicRoads, remember, roadList, linkedStories } from './catalog.mjs'
import pages from './articles.mjs'
import { hasPage, wiki } from './reader.mjs'
import { weather } from './game/weather/climate.mjs'
import { trades as callings, past as origins } from './game/path/trades.mjs'

const game=createGame(modules)
const adventures=catalog(game)
const owner=Object.fromEntries(modules.flatMap(m=>Object.keys(m.places||{}).map(k=>[k,m.id])))
const leads=Object.fromEntries(adventures.map(a=>[a.id,a]))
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
let pinned, lastHere='',actionSearch
let samePage=false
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
  const label=el('span','label',el('span','verb',a.label))
  if(a.hours)label.append(el('span','time',a.hours+'h'))
  b.append(label)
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
function take(a,path,answer,quantity=1){
  try {
    const focus=document.activeElement?.dataset?.id
    const keyPress=focus&&document.activeElement.matches(':focus-visible')
    const oldTop=focus?document.activeElement.getBoundingClientRect().top:0
    const before=state.at
    let next=state
    if(path){
      for(const at of path) {
        next=game.act(next,'go:'+at)
        if(next.at!==at || next.hp<state.hp)break
      }
    } else if(quantity>1){
      // A batch still plays each trade. Never overcharge on an expired discount.
      for(let i=0;i<quantity;i++){
        const offer=game.actions(next).find(x=>x.id===a.id)
        if(!offer||offer.disabled||offer.hours||JSON.stringify(offer.cost)!==JSON.stringify(a.cost))break
        next=game.act(next,offer.id)
        if(next.at!==state.at||next.hp!==state.hp)break
      }
    } else next=game.act(state,a.id,answer)
    const start=next.log.findIndex(l=>l.turn>state.turns)
    next.last={start:start<0?next.log.length:start,delta:changes(state,next),action:a?.id,count:next.turns-state.turns,
      module:a?.module,group:before===next.at?a?.group:undefined}
    remember(state,next,a)
    const view=game.view(next)
    trail.push(game.save(state))
    if(trail.length>40)trail.shift()
    samePage=next.at===before&&current.desc===view.desc
    state=next; current=view
    store()
    paint()
    const again=focus&&before===state.at&&[...document.querySelectorAll('main button[data-id]')].find(b=>b.dataset.id===focus&&!b.disabled&&b.getClientRects().length)
    if(again&&window.scrollY>60&&state.log.slice(state.last.start).map(l=>l.text).join('').length<300){
      const entered=$('scene').querySelector('.event')
      const top=entered?window.scrollY+entered.getBoundingClientRect().top-16:Infinity
      window.scrollTo(0,Math.min(top,window.scrollY+again.getBoundingClientRect().top-oldTop))
    }else window.scrollTo(0,0)
    if(keyPress&&again)again.focus({preventScroll:true})
  }catch(e){$('error').textContent='Could not complete “'+(a?.label||'Travel')+'”. '+e.message}
}
function paint(){
  if(!blocked && persistent)$('error').textContent=''
  $('undo').disabled=!trail.length
  const s=state
  const w=weather(game.context(s,'core'))
  const sky=el('span','sky',cap(w.season)+' · '+cap(w.kind)+' '+w.temp+'°')
  sky.title=w.region+' · wind '+w.direction+' '+w.wind+'/5'
  $('when').replaceChildren(el('span','date',date(s.hour)),sky)
  const job=s.flags.path?.job,origin=s.flags.path?.past
  const who=button(s.identity?.name||'Character',()=>character(!origin&&!job?'Training':'Equipment'),'charButton')
  const hint=job?callings[job]?.name:origin?origins[origin]?.[0]:'Choose a past'
  who.append(el('span','who',hint))
  $('status').replaceChildren(
    who,el('div','vitals',el('span',s.hp<=6?'low':'','Health ',el('b','',s.hp+' / '+s.maxHp)),
    el('span','','Coin ',el('b','',s.bag.coin||0))))
  $('saves').title=blocked?'Autosave paused':persistent?'Autosaved in this browser':'Export to save'
  const scene=$('scene')
  scene.replaceChildren(el('h1','',current.name))
  const batch=s.last?.count>1&&/^(buy|sell):/.test(s.last.action)
  const last=s.log.slice(s.last?.start??Math.max(0,s.log.length-1))
    .filter((l,i,ls)=>batch?ls.findIndex(x=>x.text===l.text)===i:!i||l.text!==ls[i-1].text)
  const description=el('p','place',current.desc)
  const long=last.reduce((n,l)=>n+l.text.length,0)>700||current.scene.join('').length>850
  if(long||samePage&&(last.length||current.scene.length))scene.append(el('details','recall',el('summary','','Look around'),description))
  else scene.append(description)
  if(last.length||s.last?.delta){
    const event=el('div','event',...last.map(l=>para(l.text)))
    if(batch)event.prepend(sub(s.last.count+' trades'))
    if(s.turns===0)event.classList.add('opening')
    if(s.last?.delta)event.append(el('p','change',s.last.delta))
    scene.append(event)
  }
  for(const detail of current.scene)scene.append(el('p','detail',detail))
  // Adventure authors can use the same headings as character controls.
  const here=current.actions.filter(a=>!inCharacter(a))
  const groups=Map.groupBy(here,a=>a.group)
  const roads=$('roads'), choices=$('choices')
  roads.replaceChildren(); choices.replaceChildren()
  const make=(name,actions)=>el('section','',...(name?[heading(name)]:[]),el('div','options',...actions.map(choice)))
  const travel=groups.get('Travel')||[]
  if(travel.length){
    const travelHeading=heading('Travel')
    travelHeading.append(button('Map',()=>{panel='Map';filter='';showPanel();$('panel').querySelector('input')?.focus()},'toMap'))
    const way=(a)=>{
      const b=choice(a)
      const dest=a.id.startsWith('go:')?a.id.slice(3):null
      if(dest&&owner[dest]!==owner[s.at]&&owner[dest]!=='core'&&owner[dest]!=='atlas')
        b.title=leads[owner[dest]]?.hook||leads[owner[dest]]?.title||''
      return b
    }
    const first=travel.length>7?5:travel.length
    roads.append(travelHeading,...travel.slice(0,first).map(way))
    if(first<travel.length){
      const more=el('details','ways',el('summary','','All destinations ('+travel.length+')'),...travel.slice(first).map(way))
      if(lastHere===s.at&&expandedWays)more.open=true
      else expandedWays=false
      more.ontoggle=()=>{if(more.isConnected)expandedWays=more.open}
      roads.append(more)
    }
  }
  if(lastHere!==s.at){pinned=read('first.'+s.at);lastHere=s.at;tradeCount=1}
  const sections=[...groups].filter(([k])=>!['Travel','Essentials'].includes(k))
  if(!groups.has(pinned))pinned=null
  const body=el('div'),searchResults=el('div'),line=row()
  compose(sections,body,s)
  const basics=groups.get('Essentials')||[]
  const rest=basics.filter(a=>a.id==='rest'||a.id==='wait')
  const other=basics.filter(a=>!rest.includes(a))
  if(other.length)body.append(make('',other))
  const common=el('div','common')
  for(const a of rest){
    const b=choice(a);b.title=a.hint
    common.append(b)
  }
  if(travel.length)common.append(button('Travel',()=>$('roads').scrollIntoView({block:'center'}),'mobileLink'))
  body.append(common)
  const field=el('input')
  field.type='search';field.placeholder='Find a choice or destination'
  field.setAttribute('aria-label','Find a choice or destination')
  const update=()=>{
    const q=field.value.trim().toLowerCase()
    const words=q.split(/\s+/)
    const found=q?here.filter(a=>{
      const text=[a.label,a.group,a.hint,...Object.keys(a.cost).map(item)].join(' ').toLowerCase()
      return words.every(w=>text.includes(w))
    }):[]
    body.hidden=!!q
    searchResults.replaceChildren()
    if(q){
      searchResults.append(found.length?make('Matches · '+found.length,found):para('No matching choices here.'))
      const elsewhere=adventures.filter(a=>words.every(w=>(a.title+' '+a.hook+' '+a.entries.map(k=>game.places[k].name).join(' ')).toLowerCase().includes(w)))
      if(elsewhere.length)searchResults.append(button('See '+elsewhere.length+' in the adventure guide',()=>{guideQuery=q;guideFrom='';guide()}))
    }
  }
  field.oninput=update
  field.onkeydown=e=>{
    if(e.key==='Escape'){field.value='';update();field.blur();line.hidden=true}
    if(e.key==='Enter'){
      const ready=searchResults.querySelectorAll('button:enabled')
      if(ready.length===1)ready[0].click()
      else if(ready.length)ready[0].focus()
    }
  }
  line.append(field,button('Close',()=>{field.value='';update();line.hidden=true}))
  line.hidden=true
  line.className='choiceSearch'
  const again=here.find(a=>a.id===s.last?.action&&!a.input&&!a.disabled&&!['Travel','Essentials'].includes(a.group)&&!/^(buy|sell):/.test(a.id))
  actionSearch=()=>{line.hidden=false;field.focus();field.select()}
  const utility=el('div','utilities')
  if(here.length>13)utility.append(button('Find a choice  /',actionSearch))
  if(again&&here.length>13)utility.append(button('Again · '+again.label,()=>take(again),'repeat'))
  const shortcuts=$('shortcuts')
  shortcuts.replaceChildren()
  if(travel.length)shortcuts.append(button('Travel',()=>$('roads').scrollIntoView({block:'start'})))
  for(const tab of ['Journal','Pack','Map','Log']){
    shortcuts.append(button(tab,()=>{
      panel=tab;filter='';showPanel()
      $('tabs').scrollIntoView({block:'start'})
    }))
  }
  choices.append(utility,line,searchResults,body)
  $('choices').className=here.length>13?'busy':''
  showPanel()
}
let expandedWays=false,tradeCount=1
function trading(as,s){
  const table=el('table','trade'),header=el('tr')
  for(const name of ['Goods','Pack','Buy','Sell'])header.append(el('th','',name))
  const body=el('tbody')
  table.append(el('thead','',header),body)
  const sizes=el('nav','sizes',sub('Quantity'))
  for(const n of [1,5,10]){
    const b=button(n,()=>{tradeCount=n;paint()})
    b.setAttribute('aria-pressed',n===tradeCount)
    sizes.append(b)
  }
  function price(a,value){
    if(!a)return el('td','',sub('—'))
    const units=Math.min(tradeCount,a.id.startsWith('sell:')?s.bag[a.id.slice(5)]||0:value?Math.max(1,Math.floor((s.bag.coin||0)/value)):tradeCount)
    const b=button((tradeCount>1?units+' × ':'')+value,()=>take(a,null,undefined,units))
    b.dataset.id=a.id;b.disabled=!!a.disabled
    b.title=[a.label,a.disabled||a.hint].filter(Boolean).join(' · ')
    b.setAttribute('aria-label',a.label+' · '+units+' at '+value+' coin each')
    return el('td','',b)
  }
  const remarks=new Set()
  for(const a of as.filter(a=>a.id.startsWith('buy:'))){
    const k=a.id.slice(4)
    const sell=as.find(x=>x.id==='sell:'+k)
    const about=el('td','',item(k))
    if(s.gear[game.items[k].slot]===k)about.append(sub(' · worn'))
    const tr=el('tr','',about,el('td','',s.bag[k]||'–'),price(a,a.cost.coin||0),price(sell,Number(sell?.label.match(/(\d+) coin/)?.[1])||0))
    body.append(tr)
    if(a.hint)remarks.add(a.hint)
  }
  return el('section','shop',row(heading('Nan’s stall'),sizes),table,
    sub('Prices in coin. '+(tradeCount>1?'Trade up to '+tradeCount+' at the displayed price. ':'')+[...remarks].join(' ')))
}
function compose(sections,body,s){
  if(!sections.length)return
  const provider=owner[s.at]
  const moduleOf=a=>a.module
  const active=s.last?.module
  const related=a=>moduleOf(a)===provider
  const local=sections.some(([,as])=>as.some(related))
  const shop=s.at==='market'?current.actions.filter(a=>/^(buy|sell):/.test(a.id)):[]
  if(shop.length)sections=sections.map(([name,as])=>[name,as.filter(a=>!shop.includes(a))]).filter(([,as])=>as.length)
  const key=s.at==='inn'&&!s.flags.key?.sword
  const count=sections.reduce((n,[,a])=>n+a.length,0)
  const dense=count>9
  const weight=([name,as])=>{
    if(name===pinned)return 100
    if(name===s.last?.group&&as.some(a=>a.module===active))return 97
    if(as.some(a=>a.id===s.last?.action))return 96
    if(as.some(a=>moduleOf(a)===active)&&active!=='core')return 95
    if(key&&as.some(a=>moduleOf(a)==='key'))return 90
    if(as.some(related)&&provider!=='core'&&provider!=='atlas')return 85
    if(as.some(related))return 70
    return as.some(a=>!a.disabled)?20:10
  }
  sections.sort((a,b)=>weight(b)-weight(a))
  const root=el('div','primary'),minor=el('div','secondary')
  const engaged=active!=='core'&&sections.some(([,as])=>as.some(a=>moduleOf(a)===active))
  let shown=0
  if(shop.length&&!engaged&&!pinned){root.append(trading(shop,s));shown=shop.length}
  for(const [name,as] of sections){
    const w=weight([name,as])
    const primary=!shown || w>=90 || (w>=85&&shown<10) || (!key&&(!local||w>=70)&&shown<5)
    const fold=dense&&!primary&&as.length>1
    const showLabel=sections.length>1&&as.length>1&&(!key||!primary)
    const head=fold?el('summary','',name+' ('+as.length+')'):heading(name)
    const part=el(fold?'details':'section','choicePart')
    if(showLabel||fold)part.append(head)
    if(dense&&sections.length>1&&as.length>1){
      const fix=button(name===pinned?'Unpin':'Pin first',()=>{
        pinned=pinned===name?null:name;write('first.'+s.at,pinned||'')
        paint();$('choices').scrollIntoView({block:'start'})
      },'pin')
      if(fold)part.append(fix)
      else if(showLabel)head.append(fix)
    }
    const options=el('div','options')
    for(const a of as)options.append(choice(a))
    part.append(options)
    if(primary){root.append(part);shown+=as.length}
    else minor.append(part)
  }
  if(shop.length&&(engaged||pinned))minor.prepend(el('details','shop',el('summary','','Trade at Nan’s stall'),trading(shop,s)))
  body.append(root)
  if(minor.childNodes.length){
    if(engaged&&shown>=4&&minor.childNodes.length>2){
      body.append(el('details','other',el('summary','','Other activities · '+minor.childNodes.length),minor))
    }else body.append(minor)
  }
}
function showPanel() {
  $('tabs').replaceChildren(...['Journal','Pack','Map','Log'].map(name=>{
    const b=button(name,()=>{panel=name; filter=''; showPanel()})
    b.setAttribute('aria-pressed',panel===name)
    return b
  }))
  $('tabs').append(button('↑ Choices',()=>$('choices').scrollIntoView({block:'start'}),'mobileLink'))
  const p=$('panel'),s=state
  p.replaceChildren()
  if(panel==='Journal'){
    const tracked=read('lead')
    const rank=id=>id===tracked?-1:s.recent?.includes(id)?s.recent.indexOf(id):100
    const notes=[...current.journal].sort((a,b)=>rank(a.id)-rank(b.id))
    if(s.identity?.note)p.append(section('Personal notes',para(s.identity.note)))
    const extra=el('details','',el('summary','','Other leads · '+(notes.length-4)))
    notes.forEach((j,i)=>{
      const note=section(j.title,para(j.text))
      if(notes.length>1||tracked===j.id){
        const pin=button(j.id===tracked?'Unpin':'Pin',()=>{
          write('lead',j.id===tracked?'':j.id);showPanel()
          if(i>=4)p.scrollIntoView({block:'start'})
        },'pin')
        pin.title='Keep this lead first in the journal'
        note.firstChild.append(pin)
      }
      const parent=i<4?p:extra
      parent.append(note)
    })
    if(notes.length>4)p.append(extra)
    const marks=Object.values(s.marks).reverse()
    if(marks.length) p.append(el('details','',el('summary','','Deeds · '+marks.length),...marks.map(m=>para(m.title+' · Day '+(1+Math.floor(m.hour/24))))))
    if(!p.childNodes.length)p.append(para('Your leads and deeds will be recorded here.'))
  } else if(panel==='Pack'){
    const c=game.context(s,'core')
    p.append(section('Skills',el('div','stats',...game.skills.map(k=>{
      const r=c.baseRank(k),bonus=c.rank(k)-r
      return row(cap(k)+' '+r+(bonus?' + '+bonus:''),sub(r===10?'Max':s.xp[k]+'/'+((r+1)**2)))
    }))))
    const bag=section('Inventory')
    if(Object.keys(s.bag).length>8){
      const search=el('input');search.type='search';search.placeholder='Find item or material'
      search.setAttribute('aria-label',search.placeholder)
      search.oninput=()=>{
        const q=search.value.trim().toLowerCase()
        for(const d of bag.querySelectorAll('details'))d.hidden=!d.textContent.toLowerCase().includes(q)
      }
      bag.append(search)
    }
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
const paths=()=>publicRoads(game,state)
function travel(path){
  const dest=game.places[path.at(-1)].name
  return button('Walk to '+dest+' · '+path.length+'h',()=>{
    $('dialog').close()
    take(null,path)
  })
}
function renderMap(p) {
  const routes=roadList(game,state)
  const search=el('input'), list=el('div')
  search.type='search'; search.placeholder='Find a place'; search.value=filter
  search.setAttribute('aria-label',search.placeholder)
  function draw(){
    list.replaceChildren()
    for(const [k,path,recent] of routes){
      const name=game.places[k].name
      if(filter&&!name.toLowerCase().includes(filter.toLowerCase()))continue
      const line=row(name,sub(path.length?path.length+'h':'Here'))
      if(!path.length)list.append(line)
      else {
        const d=el('details','',el('summary','',name+' · '+path.length+'h'+(recent?' · recent':'')),para(path.map(id=>game.places[id].name).join(' → ')))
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
let guideQuery='',guideFrom=''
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
    const sorted=links?entries.filter(a=>links.has(a.id)).sort((a,b)=>links.get(a.id).score-links.get(b.id).score):entries
    for(const a of sorted) {
      const haystack=[a.title,a.hook,...a.entries.map(k=>game.places[k].name),a.id].join(' ').toLowerCase()
      if(!words.every(w=>haystack.includes(w)))continue
      const lead=section(a.title)
      if(a.hook)lead.append(para(a.hook))
      const link=links?.get(a.id)
      if(link)lead.append(el('details','crossing',el('summary','','Connection to '+link.from),
        para(link.body),sub('From '+link.source)))
      if(a.path?.length)lead.append(travel(a.path))
      else if(a.name)lead.append(sub(a.path?'Here · '+a.name:'Start at '+a.name+' · no direct road from here'))
      if(hasPage(a.id))lead.append(button('Read wiki',()=>wiki(dialog,a.id,guide),'read'))
      list.append(lead)
    }
    if(!list.childNodes.length)list.append(para('No matching adventures.'))
  }
  let links
  const origin=el('select','origin')
  origin.setAttribute('aria-label','Find adventures by distance or connection')
  origin.add(new Option('All adventures by distance',''))
  origin.add(new Option('From your travels','+'))
  const group=el('optgroup')
  group.label='Connected to'
  for(const a of [...entries].sort((a,b)=>a.title.localeCompare(b.title)))
    group.append(new Option(a.title,a.id))
  origin.append(group)
  origin.value=guideFrom
  origin.onchange=()=>{
    guideFrom=origin.value
    links=guideFrom?linkedStories(entries,pages,state,guideFrom==='+'?'':guideFrom):null
    draw()
  }
  search.oninput=draw
  dialog('Adventure guide',row(search,button('Player wiki',()=>wiki(dialog,'',guide))),origin,list)
  origin.onchange()
  search.focus()
  $('dialog').scrollTop=0
}
$('guide').onclick=()=>{guideQuery='';guideFrom='';guide()}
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
    const actions=current.actions.filter(a=>inCharacter(a)&&a.group==='Training')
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
  blocked=false; trail.length=0; state=s; filter=''; panel='Journal';samePage=false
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
function applyType(){
  const root=document.documentElement
  for(const name of ['white','dark'])root.classList.toggle(name,read('theme')===name)
  root.classList.toggle('sans',read('font')==='sans')
  root.style.fontSize=(Number(read('size'))||16)+'px'
}
function reading(){
  function settings(name,key,initial,opts){
    const choose=el('nav')
    for(const [value,label] of opts){
      const b=button(label,()=>{write(key,value);applyType();reading()})
      b.setAttribute('aria-pressed',(read(key)||initial)===String(value)); choose.append(b)
    }
    return section(name,choose)
  }
  dialog('Reading',settings('Page','theme','ivory',[['ivory','Ivory'],['white','White'],['dark','Night']]),
    settings('Text','font','serif',[['serif','Serif'],['sans','Sans serif']]),
    settings('Size','size','16',[[14,'Small'],[16,'Standard'],[18,'Large'],[20,'Larger']]),
    el('p','sample',current.desc))
}
$('type').onclick=reading
$('help').onclick=()=>{
  dialog('How to play',
    section('Choose a lead',para('Follow the sword upstairs, step outside to find work, or leave town. You can pursue several stories at once. Look in Journal for leads, Pack for skills and item details, Map for roads and Log for recent events.')),
    section('Your character',para('Open Character to choose your past and train in a calling. Identity lets you set your name and keep notes. Your learned rank unlocks abilities. Equip items to improve ranks and protect yourself. Spending your last copy of an equipped item takes it off.')),
    section('Time and health',para('Each choice shows how many hours it takes. Choices without a time are instant. Your other ventures keep running. Rest to heal. If you fall, you wake at the inn eight hours later and lose up to three coin.')),
    section('Supplies and skills',para('Take day work on the green. Trade supplies at Cloth Market. Gain skill ranks through practice. The numbers beside a rank show progress toward the next.')),
    section('Keeping your game',para('Progress saves in this browser. Undo goes back up to 40 moves this session. Use Saves to keep branches or export a backup before changing browsers or moving the game file.')),
    section('Finding choices',para('Press / to search local actions and travel. Enter takes the only available match. Pin an activity to keep it first on future visits, or pin a lead in your Journal. Search Pack by material or Guide for a route to an adventure.')),
    row(button('Player wiki',()=>wiki(dialog,'',()=>$('help').onclick())),button('Reading settings',reading)))
}
$('saves').onclick=saves
$('close').onclick=()=>$('dialog').close()
$('undo').onclick=()=>{
  if(!trail.length)return
  state=game.load(trail.pop()); current=game.view(state);samePage=false; store(); paint(); window.scrollTo(0,0)
}
applyType()
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!$('dialog').open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('input,textarea')){
    e.preventDefault();actionSearch()
  }
})
state=restore();current=game.view(state);store();paint()
