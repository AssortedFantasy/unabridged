// Single source of rules for the browser and the replay tools. No I/O, no wall clock.
const skills = ['blade','lore','craft','guile','wild','heart']
const slots=['head','body','hand','offhand','feet','charm','tool','back','mount']
const object = x => x !== null && typeof x === 'object' && !Array.isArray(x)
function assert(ok, message) { if (!ok) throw new Error(message) }
function amount(n, min = 0) {
  assert(Number.isSafeInteger(n) && n >= min, 'Invalid quantity ' + n)
  return n
}
function lookup(table, id, type) {
  assert(Object.hasOwn(table, id), 'Unknown ' + type + ': ' + id)
  return table[id]
}
function define(table, id, value) {
  assert(typeof id === 'string' && id && !(id in table), 'Duplicate or invalid id ' + id)
  table[id] = value
}
export function createGame(modules) {
  const places = {}, items = {}, byId = {}, providers = {}
  for (const m of modules) {
    define(byId,m.id,m)
    for (const [key,p] of Object.entries(m.places || {})) {
      define(places,key,{...p, links:[...new Set(p.links || [])]})
      providers[key] = m.id
    }
    for (const [key,i] of Object.entries(m.items || {})) define(items,key,{...i})
  }
  // Materials are indexed once. No linear scans through the entire catalogue on a turn.
  const tags = value => Array.isArray(value)?value:(value||'').split(/\s+/).filter(Boolean)
  for (const m of modules) for(const [id,extra] of Object.entries(m.enrich||{})) {
    const i=items[id]
    if(!i)continue
    i.tags=[...tags(i.tags),...tags(extra.tags)]
    i.slot??=extra.slot; i.value??=extra.value
    if(extra.traits)i.traits={...extra.traits,...i.traits}
  }
  for(const [id,i] of Object.entries(items)){
    i.tags=[...new Set(tags(i.tags))]
    if(i.slot)assert(slots.includes(i.slot),'Bad gear slot '+i.slot+' on '+id)
  }
  const place = id => lookup(places,id,'location')
  const item = id => lookup(items,id,'item')
  for (const [key,p] of Object.entries(places)) for (const link of p.links) {
    const back = place(link).links
    if (!back.includes(key)) back.push(key)
  }
  const defaults=modules.map(m=>[m.id,Object.entries(m.init?.()??{})])
  function fresh(seed=42) {
    const s = {
      version:1, seed:seed>>>0, rng:seed>>>0, at:'inn', hour:8, hp:20, maxHp:20,
      bag:{coin:12,bread:2,knife:1,key:1}, xp:Object.fromEntries(skills.map(k=>[k,0])),
      flags:{}, marks:{}, seen:{inn:1}, log:[], turns:0, gear:{}
    }
    for (const m of modules) s.flags[m.id] = m.init?.() ?? {}
    s.log.push({hour:8,text:'The hedge knight died in the night. By breakfast both boots had walked off, the cloak had slipped under the door and the sword was halfway up the stairs.\n\nThe only thing willing to be inherited was a little brass key. It sits in your palm, warm as a bird.'})
    return s
  }

  const sources=modules.filter(m=>m.bonuses)
  const cached=new WeakMap()
  function bonuses(s){
    if(cached.has(s))return cached.get(s)
    const out=Object.create(null)
    function include(stats){
      if(stats)for(const k of Object.keys(stats)){
        assert(Number.isFinite(stats[k]),'Invalid trait '+k)
        out[k]=(out[k]||0)+stats[k]
      }
    }
    for(const id of Object.values(s.gear))if(s.bag[id])include(item(id).traits)
    for(const m of sources) include(m.bonuses(context(s,m.id)))
    cached.set(s,out)
    return out
  }
  function refresh(s){
    cached.delete(s)
    s.maxHp=20+Math.max(0,Math.min(40,Math.floor(bonuses(s).vigor||0)))
    s.hp=Math.min(s.hp,s.maxHp)
  }
  function context(s,id) {
    const f = lookup(s.flags,id,'adventure')
    function count(k) { item(k); return s.bag[k] || 0 }
    function log(text) {
      assert(typeof text === 'string' && text.trim(),'Missing narrative in ' + id)
      s.log.push({hour:s.hour,text,turn:s.turns})
      if (s.log.length > 80) s.log.splice(0,s.log.length-80)
    }
    function rand(n) {
      amount(n,1)
      // Mulberry32: state is the single unsigned counter, including zero.
      let t = s.rng = (s.rng + 0x6d2b79f5) >>> 0
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n)
    }
    function baseRank(skill) { return Math.min(10,Math.floor(Math.sqrt(lookup(s.xp,skill,'skill')))) }
    function trait(k){return bonuses(s)[k]||0}
    function rank(skill){return Math.max(0,Math.min(10,baseRank(skill)+trait(skill)))}
    return {
      state:s, f, place, item, items, log, rand, rank, baseRank, trait, count,
      get name(){return s.identity?.name || 'Wayfarer'},
      get past(){return s.flags.path?.past || ''},
      get job(){return s.flags.path?.job || ''},
      get fame(){return Object.keys(s.marks).length},
      tagged:tag=>Object.keys(s.bag).filter(k=>items[k]?.tags.includes(tag)),
      wears:k=>!!s.bag[k] && Object.values(s.gear).includes(k),
      get at(){return s.at}, get hour(){return s.hour}, get day(){return 1+Math.floor(s.hour/24)},
      get time(){return s.hour%24}, get hp(){return s.hp}, get maxHp(){return s.maxHp},
      // Net injury since the start of a turn. Losing maximum HP (e.g. changing
      // a coat) can lower current HP without the player taking any damage.
      injury:before=>Math.max(0,Math.min(before.hp,s.maxHp)-s.hp),
      pick:xs=>xs[rand(xs.length)], has:(k,n=1)=>count(k)>=n,
      give(k,n=1) { const total=amount(count(k)+amount(n)); if(total) s.bag[k]=total },
      take(k,n=1) {
        const rest = count(k)-amount(n)
        assert(rest>=0,'Insufficient ' + k + ' in ' + id)
        if (rest) s.bag[k]=rest
        else {
          delete s.bag[k]
          const slot=items[k].slot
          if(slot && s.gear[slot]===k){delete s.gear[slot]; cached.delete(s)}
        }
      },
      heal(n) { s.hp=Math.min(s.maxHp,s.hp+amount(n)) },
      hurt(n) { s.hp=Math.max(0,s.hp-Math.max(0,amount(n)-Math.min(5,Math.max(0,Math.floor(trait('guard')))))) },
      xp(k,n=1) {
        const was = baseRank(k)
        s.xp[k] = amount(s.xp[k]+amount(n))
        if (baseRank(k)>was) log(k[0].toUpperCase()+k.slice(1)+' reached rank '+baseRank(k)+'.')
      },
      done:key=>Object.hasOwn(s.marks,key),
      mark(key,title) {
        const full = id+':'+key
        if (Object.hasOwn(s.marks,full)) return false
        s.marks[full] = {title,hour:s.hour}
        return true
      },
      move(k) {
        place(k)
        s.at=k
        s.seen[k]=(s.seen[k]||0)+1
      }
    }
  }
  // Opt-in systems such as equipped relics can alter costs and durations.
  // Evaluate each active modifier once per view, not once per adventure per choice.
  const adjusters = modules.filter(m=>m.modify)
  const reactions = modules.filter(m=>m.after)
  function actions(s, callbacks) {
    const out = [], ids = new Set()
    const modifiers = adjusters.map(m=>m.modify(context(s,m.id))).filter(Boolean)
    function bind(m,c) {
      return (key,label,options,effect) => {
        const id = m.id==='core' ? key : m.id+':'+key
        assert(!ids.has(id),'Duplicate action ' + id)
        ids.add(id)
        assert(typeof label==='string' && label && typeof effect==='function', 'Invalid action ' + id)
        const {hint='',group=m.title,hours=1,cost={}}=options
        const action={id,module:m.id,label,hint,group,hours,cost:{...cost},disabled:options.disabled||''}
        if(options.scheduled)action.scheduled=true
        if(options.input)action.input={limit:64,initial:'',...options.input}
        for(const modify of modifiers) modify(action)
        amount(action.hours)
        const missing=[]
        for (const [k,n] of Object.entries(action.cost)) {
          if (!c.has(k,amount(n))) missing.push((n-c.count(k))+' '+item(k).name)
        }
        if (!action.disabled && missing.length) action.disabled='Need '+missing.join(', ')
        out.push(action)
        callbacks?.set(id,effect)
        return action
      }
    }
    const core = context(s,'core'), add = bind(byId.core,core)
    for (const key of place(s.at).links) {
      add('go:'+key,place(key).name,{group:'Travel'},()=>core.move(key))
    }
    for (const m of modules) {
      const c = context(s,m.id)
      m.actions?.(c,bind(m,c))
    }
    for(const k of Object.keys(s.bag)){
      const i=items[k]
      if(!i?.slot)continue
      const on=s.gear[i.slot]===k
      const hint=Object.entries(i.traits||{}).map(([key,n])=>(n>0?'+':'')+n+' '+key).join(' · ')
      add((on?'remove:':'wear:')+k,(on?'Remove ':'Equip ')+i.name,
        {group:'Equipment',hours:0,hint},()=>{
          if(on)delete s.gear[i.slot]
          else s.gear[i.slot]=k
          core.log((on?'You put away ':'You equip ')+i.name+'.')
        })
    }
    const rest=add('rest','Rest',{hours:8,group:'Essentials',hint:'Recover all health.'},()=>{
      core.heal(s.maxHp)
      core.log('You rest for '+rest.hours+(rest.hours===1?' hour':' hours')+' and wake with your strength restored.')
    })
    const wait=add('wait','Wait',{group:'Essentials'},()=>core.log(wait.hours===1?'An hour passes.':wait.hours+' hours pass.'))
    return out
  }
  function tick(s,hours) {
    if (!hours) return
    const from = s.hour
    s.hour=amount(s.hour+hours)
    for (const m of modules) if (m.tick) m.tick(context(s,m.id),from,s.hour)
  }
  function act(state,id,answer) {
    // All-or-nothing even if a module throws. Closures bind to the working copy.
    const s = structuredClone(state), callbacks = new Map()
    const a = actions(s,callbacks).find(x=>x.id===id)
    assert(a,'No action '+id+' at '+s.at)
    assert(!a.disabled, id+' unavailable: '+a.disabled)
    const c = context(s,'core')
    for (const [k,n] of Object.entries(a.cost)) c.take(k,n)
    s.turns++
    if(a.input){
      const value=answer??a.input.initial
      assert(typeof value==='string'&&value.length<=a.input.limit,'Invalid input for '+id)
      callbacks.get(id)(value.trim())
    }else callbacks.get(id)()
    refresh(s)
    tick(s,a.hours)
    for (const m of reactions) m.after(context(s,m.id),a,state)
    if (s.hp<=0) {
      const loss=Math.min(3,c.count('coin'))
      c.take('coin',loss)
      const fell = s.at
      c.move('inn')
      s.hp=10
      for (const m of modules) if (m.defeat) m.defeat(context(s,m.id),fell)
      tick(s,8)
      s.hp=Math.max(1,s.hp)
      c.log('Someone got you home to the Fox and Firkin. Eight hours gone, '+loss+' coin lighter. You live.')
    }
    if(sources.length)refresh(s)
    return s
  }
  function view(s) {
    const p = place(s.at), scene = [], journal = []
    const desc = typeof p.desc === 'function' ? p.desc(context(s,providers[s.at])) : p.desc
    for (const m of modules) {
      const c = context(s,m.id), extra = m.scene?.(c), note=m.journal?.(c)
      if (extra) scene.push(extra)
      if (note) journal.push({id:m.id,title:m.title,text:note})
    }
    return {name:p.name,desc,scene,journal,actions:actions(s)}
  }
  const save = s => JSON.stringify(s)
  function load(json) {
    const s = JSON.parse(json)
    // JSON.parse revivers visit every scalar. Walk containers only.
    const pending=[s]
    while(pending.length) {
      const obj=pending.pop()
      if(!obj || typeof obj!=='object')continue
      for(const k of Object.keys(obj)) {
        assert(k!=='__proto__' && k!=='constructor' && k!=='prototype','Invalid save key')
        if(typeof obj[k]==='object')pending.push(obj[k])
      }
    }
    assert(s?.version===1,'Unrecognized save version')
    place(s.at)
    for (const k of ['bag','seen','flags','xp','marks']) assert(object(s[k]),'Invalid '+k)
    s.gear??={}
    assert(object(s.gear),'Invalid gear')
    for(const [slot,k] of Object.entries(s.gear)) if(!s.bag[k]||items[k]?.slot!==slot) delete s.gear[slot]
    for (const k of ['hour','turns','seed','rng','hp','maxHp']) amount(s[k])
    assert(s.hp>0 && s.maxHp>=s.hp,'Invalid health')
    assert(Array.isArray(s.log) && s.log.every(l=>typeof l.text==='string' && Number.isSafeInteger(l.hour)),'Invalid history')
    for (const n of Object.values(s.bag)) amount(n)
    for (const k of skills) amount(s.xp[k] ??= 0)
    for (const [id,entries] of defaults) {
      const f = s.flags[id] ??= {}
      assert(object(f),'Invalid adventure '+id)
      for (const [k,v] of entries) if (!Object.hasOwn(f,k)) f[k]=structuredClone(v)
    }
    refresh(s)
    return s
  }
  return {fresh,save,load,context,actions,act,view,places,items,skills,slots,modules,bonuses}
}
