import { parseArgs } from 'node:util'
import { readFileSync, readdirSync } from 'node:fs'
import { catalog } from './catalog.mjs'

const help = `node find.mjs [query] [--in MODULE] [--all]
  (no query)          Browse a few adventures and their likely starting places
  --guide [keyword]   Filter adventures by ID, title, entry place or hook
  --route jade        Public roads, replay steps and local description from the inn
  --tag fiber         Materials and holders of an equipment tag
  deep                Show a module's places, items, connections and marks
  deepHorn            Find an item or place and its likely uses
  place:fen           Specify a place when a module shares its name
  deep:river          Find an action or mark and references to it
  action:core:rest    Restrict to actions (core actions omit core: in play)
  mark:deep:river     Restrict to marks
  "railway choir"     Search source text, ignoring case. Use text: for literal searches.
  --in deep           Search one adventure
  --all               Show every matching line and lift result limits
Runtime definitions plus source hints. Computed IDs may be missed. Tests and
comments may match. Locations after @ suggest where to start.`

const {values, positionals} = parseArgs({allowPositionals:true, options:{
  help:{type:'boolean',short:'h'}, all:{type:'boolean',short:'a'}, in:{type:'string'},
  guide:{type:'boolean',short:'g'}, route:{type:'string'}, tag:{type:'string'}
}})
if (values.help) { console.log(help); process.exit(0) }

const base = new URL('./game/',import.meta.url)
if(values.route) {
  const {createGame}=await import('./engine.mjs')
  const {default:core}=await import('./game/core.mjs')
  const {default:atlas}=await import('./game/atlas.mjs')
  const game=createGame([core,atlas])
  const paths=new Map([['inn',[]]])
  for(const [id,path] of paths)for(const k of game.places[id].links)if(!paths.has(k))paths.set(k,[...path,'go:'+k])
  for(const id of values.route.split(',')){
    const p=game.places[id]
    if(!p){console.error(id+' is outside the core atlas. Try place:'+id);process.exitCode=1;continue}
    console.log(id,p.name,'·',paths.get(id).join(' '),'· links',p.links.join(' '))
    console.log(p.desc)
  }
  process.exit(process.exitCode||0)
}
const query = positionals.join(' ').trim()
const browsing = values.guide || (!query && !values.in)
const modules = [], skipped=[]
const places = new Map(), items = new Map()
for (const file of readdirSync(base).filter(k=>/^[\w-]+\.mjs$/.test(k)).sort()) {
  try {
    const url = new URL(file,base)
    const m = (await import(url)).default
    if (!m?.id || !m.title || typeof m.actions !== 'function') throw Error('incomplete export')
    const lines = browsing ? [] : readFileSync(url,'utf8').split(/\r?\n/)
    const entry = {m,file,lines,parts:[{file,start:0}],refs:new Set(),marks:new Set(),uses:new Set(),calls:[]}
    modules.push(entry)
    for (const key of Object.keys(m.places || {})) places.set(key,entry)
    for (const key of Object.keys(m.items || {})) items.set(key,entry)
  } catch (e) {
    skipped.push(file.slice(0,-4))
    if (values.all) console.error(file,String(e.message).split('\n')[0].slice(0,100))
  }
}
if (skipped.length && values.all) console.error('Skipped',skipped.join(' '))

if(values.tag){
  const {createGame}=await import('./engine.mjs')
  const game=createGame(modules.map(e=>e.m))
  const found=Object.entries(game.items).filter(([id,row])=>row.tags.includes(values.tag)&&(!values.in||items.get(id)?.m.id===values.in))
  console.log(found.length,values.tag)
  for(const [id,row] of found.slice(0,values.all?Infinity:10))console.log(items.get(id).m.id,id,row.name,row.slot||'')
  process.exit(0)
}
if (browsing) {
  const world = {modules:modules.map(e=>e.m),places:Object.assign({},...modules.map(e=>e.m.places))}
  const nearby = ['inn','green','market','woods','quay','pass','fen','mine','coast','ruin']
  const rank = row => nearby.includes(row.entries[0]) ? nearby.indexOf(row.entries[0]) : nearby.length
  const rows = catalog(world).filter(({id,title,entries,hook}) =>
    (!values.in || id===values.in) &&
    [id,title,hook,...entries,...entries.map(k=>world.places[k]?.name)].join(' ').toLowerCase().includes(query.toLowerCase()))
    .sort((a,b)=>rank(a)-rank(b))
  const limit = values.all ? Infinity : 7
  for (const row of rows.slice(0,limit)) {
    console.log(row.id,row.title,'@',row.entries.join(',') || '?',row.hook)
  }
  if (!rows.length) console.log('No guide matches for',query)
  if (rows.length>limit) console.log('+'+(rows.length-limit),'more. Use --all or --guide KEYWORD.')
  process.exit(0)
}

// Nested files belong to the entry with the same stem. Keep an offset table
// instead of duplicating the owning module or the source text per match.
const byFolder=new Map(modules.map(entry=>[entry.file.slice(0,-4),entry]))
for (const path of readdirSync(base,{recursive:true}).sort()) {
  const file=path.replaceAll('\\','/')
  if(!file.includes('/') || !file.endsWith('.mjs'))continue
  const entry=byFolder.get(file.split('/')[0])
  if(!entry || values.in && entry.m.id!==values.in)continue
  entry.parts.push({file,start:entry.lines.length})
  const lines=readFileSync(new URL(file,base),'utf8').split(/\r?\n/)
  for (const line of lines)entry.lines.push(line)
}
const engine = {m:{id:'core'},file:'../engine.mjs',lines:readFileSync(new URL('engine.mjs',import.meta.url),'utf8').split(/\r?\n/),
  refs:new Set(),marks:new Set(),uses:new Set(),calls:[]}
// Recognize common contract calls, object keys, and the line-oriented story syntax.
// Keep file offsets so authors can jump straight to the relevant branch.
for (const entry of [...modules,engine]) {
  const {m,refs,marks,uses,calls,lines} = entry
  if (values.in && m.id!==values.in)continue
  for (const place of Object.values(m.places || {}))
    for (const id of place.links || []) refs.add(id)
  for (let i=0;i<lines.length;i++) {
    const line = lines[i].trim()
    const story = /^[\w@+>%?:-][^|'"`{}()]*\|[^|]/.test(line)
    const head = story ? line.split('|',1)[0] : line
    if (/^(?:\/\/|\*|%|import\b)/.test(head)) continue
    for (const match of head.matchAll(/['"`]([\w-]+)['"`]|\b(\w+)\s*:(?!:)/g)) {
      const id=match[1] || match[2]
      if (items.has(id) || match[2] || /\blinks:|\.includes\(\w+\.at\)/.test(head) ||
          /(?:\.at\s*[!=]+|\.(?:move|place)\()\s*$/.test(head.slice(0,match.index))) refs.add(id)
    }
    if (story || head.startsWith('@')) {
      for (const token of head.matchAll(/[@>+-]([\w-]+)/g)) refs.add(token[1])
      const verb = head.match(/^[\w-]+(?=\*?\s|\*?$)/)?.[0]
      if (verb) {
        calls.push({kind:'action',key:verb,i})
        if (line.split('|')[4]?.trim()) calls.push({kind:'mark',key:verb,i})
      }
    }
    for (const [,op,key,tail] of head.matchAll(/\b(add|choice|mark)\s*\(\s*['"`]([\w:-]+)(['"`]\s*\+?|\$\{)/g)) {
      const dynamic = tail.endsWith('+') || tail === '${'
      calls.push({kind:op==='mark'?'mark':'action',key,i,dynamic})
    }
    for (const [,id] of head.matchAll(/(?:\.done\s*\(\s*['"`]|#)([\w-]+:[\w-]+)/g))
      if (!id.startsWith(m.id+':')) uses.add(id)
  }
  for (const call of calls) if (call.kind==='mark') marks.add(m.id+':'+call.key+(call.dynamic?'*':''))
}

const [,kind='',term] = query.match(/^(?:(place|item|action|mark|text):)?(.*)$/s)
const pool = modules.filter(({m})=>!values.in || m.id===values.in)
const selected = pool.find(({m})=>m.id===term && !kind)
const limit = values.all ? Infinity : 15
function external(entry,map) {
  return [...entry.refs].filter(id=>map.has(id) && map.get(id)!==entry)
}
function describe(entry) {
  const {m,file,marks,uses} = entry
  console.log(`game/${file}  ${m.title}`)
  for (const [label,list] of [
    ['places',Object.entries(m.places || {}).map(([k,v])=>k+(v.links?.length?'('+v.links.join(',')+')':''))],
    ['items',Object.keys(m.items || {})], ['marks', [...marks]], ['outside places',external(entry,places)],
    ['outside items',external(entry,items)], ['checks',[...uses]]
  ]) if (list.length) console.log(' ',label,' ',values.all?list.join(' '):list.slice(0,12).join(' ')+(list.length>12?' … +'+(list.length-12):''))
}

if (!pool.length) {
  console.error('No adventures found',values.in || '')
  process.exitCode=1
} else if (selected || !query && values.in) describe(selected || pool[0])
else {
  const owner = kind==='place'?places.get(term):kind==='item'?items.get(term):
    kind ? undefined : places.get(term) || items.get(term)
  if (owner) {
    const {m,file}=owner
    console.log(term,(m.items?.[term] || m.places?.[term])?.name,'in game/'+file)
  }
  const text=(kind==='action'?term.replace(/^core:/,''):term).toLowerCase()
  const [prefix,...rest]=term.split(':')
  const results=[]
  if (pool.some(e=>e.m.id==='core') && !owner && kind!=='mark') pool.push(engine)
  for (const e of pool) {
    const {m,lines,calls}=e
    const hits=new Map()
    const local = prefix===m.id && rest.length ? rest.join(':') : m.id==='core' ? term : ''
    if (kind!=='text' && !owner && local)
      for (const {kind:op,key,i,dynamic} of calls)
        if ((!kind || kind===op) && (local===key || dynamic && local.startsWith(key)))
          hits.set(i,{at:lines[i].indexOf(key),score:0})
    for (let i=0;i<lines.length;i++) {
      if (hits.has(i)) continue
      const line=lines[i]
      const at=line.toLowerCase().indexOf(text)
      if (at<0) continue
      if (owner && !line.match(new RegExp('\\b'+term+'\\b'))) continue
      if (kind==='mark' && !/\.done\(|#/.test(line)) continue
      if (kind==='action' && (/\.done\(/.test(line) ||
          !["'",'"','`'].some(q=>line.toLowerCase().includes(q+text+q)))) continue
      const score=owner===e && new RegExp('^\\s*(?:[+>]'+term+'\\b|'+term+'\\s*:)').test(line)?0:
        /^\s*(?:\/\/|\*|%|.*\bsteps:)/.test(line)?3:
        /\.(done|mark|has|give|take|move|count)\(|\bat\s*[!=]|\blinks:|^[@>+]/.test(line)?1:2
      hits.set(i,{at,score})
    }
    if (!hits.size) continue
    const refs=[...hits].sort(([i,a],[j,b])=>a.score-b.score || i-j)
    results.push({e,refs,score:e===owner?-1:refs[0][1].score})
  }
  results.sort((a,b)=>a.score-b.score)
  for (const {e,refs} of results.slice(0,limit)) {
    const count=values.all ? refs.length : values.in ? 6 : 1
    for (const [i,{at}] of refs.slice(0,count)) {
      const start=Math.max(0,at-36)
      const line=e.lines[i]
      const snippet=(start?'…':'')+line.slice(start,start+112).trim()+(line.length>start+112?'…':'')
      const part=e===engine?{file:'engine.mjs',start:0}:e.parts.findLast(p=>i>=p.start)
      console.log(`${e===engine?'':'game/'}${part.file}:${i-part.start+1}`,snippet)
    }
    if (refs.length>count) console.log('  +'+(refs.length-count),'lines')
  }
  if (results.length>limit) console.log('+'+(results.length-limit),'more adventures (--all)')
  if (!results.length) console.log('No source matches for',query)
}
