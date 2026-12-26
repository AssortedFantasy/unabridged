// node check.mjs --help
import { parseArgs, isDeepStrictEqual } from 'node:util'
import { availableParallelism } from 'node:os'
import { Worker, parentPort, workerData } from 'node:worker_threads'

const help = `node check.mjs [module ...] [--only] [--test "name"] [--trace] [--coverage] [--purity]
node check.mjs --explore [--seed 42] [go:green go:market buy:oil ...]

Loads the entire world by default. Filters select the replays to run.
  --only        Load core, atlas, named modules and their declared dependencies
  --isolated    Test each module separately with just its own --only dependencies
  --needs a,b   Include extra modules with --only (also works with --explore)
  --summary     Print counts instead of staying silent on success
  --brief       Print only replay and step counts
  --state       Include the full save with --explore
  --timing      Print module count and elapsed time for setup and play
  --jobs N      Replay workers (whole suite defaults to up to 8, trace stays serial)
  --test NAME   Match a test name exactly
  --trace       Show action IDs, time, inventory and latest log entry
  --coverage    List visited places and exercised, unused and locked action IDs
  --purity      Check that views leave saves untouched and repeat exactly
  --branches    Try the other enabled actions from replay positions, one move each
  --explore     Print final state, location and available actions for a route`

function summary(s) {
  const bag = Object.entries(s.bag).map(([k, v]) => k + '×' + v).join(' ')
  return `${s.at} h${s.hour} hp${s.hp} ${bag}`
}

export function same(a, b, label) {
  if (isDeepStrictEqual(a, b)) return
  let path = label
  while (a && b && typeof a === 'object' && typeof b === 'object') {
    const k = [...Object.keys(a), ...Object.keys(b)].find(key =>
      !Object.hasOwn(a, key) || !Object.hasOwn(b, key) || !isDeepStrictEqual(a[key], b[key]))
    if (k == null) break
    path += '.' + k
    a = a[k]
    b = b[k]
  }
  const show = value => Object.is(value,-0)?'-0':typeof value==='number'?String(value):String(JSON.stringify(value)).slice(0, 120)
  throw Error(`${path} differs (${show(a)} vs ${show(b)})`)
}

export function coverage() {
  return { places: new Set(), seen: new Set(), enabled: new Set(), used: new Set(),
    branched: new Set(), landings: new Set() }
}

function mergeCoverage(target, source) {
  for (const [key, ids] of Object.entries(source)) for (const id of ids) target[key].add(id)
}

// Catch missing interpolations before someone clicks an invalid offer.
// Only scan what players can read, not optional data fields or private flags.
export function checkText(view, state) {
  function inspect(text, where) {
    if (typeof text !== 'string') return
    const match = /\b(?:NaN|undefined)\b|\[object Object\]/.exec(text)
    if (match) throw Error(`Suspicious text in ${where}: ${text.slice(Math.max(0,match.index-30),match.index+45)}`)
  }
  inspect(view.desc, state.at)
  for (const line of view.scene) inspect(line,'scene at '+state.at)
  for (const note of view.journal) inspect(note.text,note.id+' journal')
  for (const a of view.actions) {
    inspect(a.label,a.id)
    inspect(a.hint,a.id+' hint')
    inspect(a.disabled,a.id+' requirement')
  }
  for(let i=state.log.length-1;i>=0 && state.log[i].turn===state.turns;i--) inspect(state.log[i].text,'log')
}

// Fork from real positions, including the ending. One branch per enabled ID
// per worker, independent of the number of checkpoints offering the same menu.
// Keep scripted coverage separate. A branch validates just its first move.
function branch(game, state, view, stats) {
  for (const a of view.actions) {
    if (a.disabled || stats.branched.has(a.id) || stats.used.has(a.id)) continue
    try {
      const next=game.act(state,a.id)
      const save=game.save(next)
      const result=game.view(next)
      checkText(result,next)
      const restored=game.load(save)
      same(next,restored,'Branch reload')
      same(result,game.view(restored),'Branch view')
      stats.branched.add(a.id)
      stats.landings.add(next.at)
    } catch (e) {
      throw new Error(`Branch ${a.id}: ${e.message}`, {cause:e})
    }
  }
}

export function replay(game, moduleId, test, options = {}, stats = coverage()) {
  let state, saved, view, step = 0, action = 'start'
  function observe() {
    const original = options.purity && structuredClone(state)
    view = game.view(state)
    checkText(view,state)
    if (options.purity) {
      same(view, game.view(state), 'Repeated view')
      same(original, state, 'View changed state')
    }
    stats.places.add(state.at)
    for (const a of view.actions) {
      stats.seen.add(a.id)
      if (!a.disabled) stats.enabled.add(a.id)
    }
    if (options.trace) {
      console.log(`  ${step} ${action} → ${summary(state)}\n    ${state.log.at(-1)?.text ?? ''}`)
    }
    saved = game.load(game.save(saved))
    same(state, saved, 'After reload')
    same(view, game.view(saved), 'Reloaded view')
    if(options.branches)branch(game,state,view,stats)
  }
  function evaluate(fn) {
    const copy = structuredClone(state)
    const result = fn(game.context(copy, moduleId))
    same(state, copy, 'Test changed state')
    return result
  }
  try {
    state = game.fresh(test.seed ?? 42)
    saved = game.fresh(test.seed ?? 42)
    observe()
    if (!Array.isArray(test.steps)) throw Error('Expected steps array')
    for (const entry of test.steps.flat(Infinity)) {
      step++
      action = 'resolve step'
      action = typeof entry === 'function' ? evaluate(entry) : entry
      const answer=action?.answer
      if(typeof action==='object'&&action!==null)action=action.id
      if (typeof action !== 'string') throw Error('Expected action ID')
      const found = view.actions.find(a => a.id === action)
      if (!found) throw Error(`Missing action ${action} at ${state.at}`)
      if (found.disabled) throw Error(`${action} disabled: ${found.disabled}`)
      state = game.act(state, action, answer)
      saved = game.act(saved, action, answer)
      stats.used.add(action)
      observe()
    }
    action = 'check'
    if (test.check !== undefined && !evaluate(test.check)) throw Error('Check failed')
    return { state, view, step }
  } catch (error) {
    return { error, state, view, step, action }
  }
}

function report(game, stats, detail) {
  const { places, seen, enabled, used } = stats
  const all = Object.keys(game.places)
  console.log(`Visited ${places.size}/${all.length} places. Used ${used.size}/${seen.size} observed action IDs (${enabled.size} ever enabled).`)
  if(stats.branched.size)console.log(`Including one-move branches: ${places.union(stats.landings).size} places, ${used.union(stats.branched).size} action IDs. ${enabled.difference(used).difference(stats.branched).size} enabled IDs untried.`)
  if (!detail) return
  const list = (title, ids) => console.log(title + ': ' + ([...ids].sort().join(' ') || '—'))
  list('Visited', places)
  list('Unverified places', all.filter(p => !places.has(p)))
  list('Used', used)
  if(stats.branched.size)list('Only branched',stats.branched.difference(used))
  list('Enabled but untried', [...enabled].filter(id => !used.has(id)&&!stats.branched.has(id)))
  list('Only seen disabled', [...seen].filter(id => !enabled.has(id)))
}

function explore(game, steps, options) {
  const seed = Number(options.seed ?? 42)
  if (!Number.isSafeInteger(seed)) throw Error('Expected integer seed')
  const { state, view, error, step, action } = replay(game, 'core', { seed, steps }, options)
  if (state && view) {
    console.log(options.state ? game.save(state) : summary(state))
    console.log([view.name, view.desc, ...view.scene].join('\n'))
    for (const a of view.actions) {
      console.log(`${a.id}  ${a.label}${a.disabled ? ' [' + a.disabled + ']' : ''}`)
    }
  }
  if (error) throw Error(`Step ${step} ${action}: ${error.message}`)
}

// No directory scan. Sort by filename just like world.mjs so ticks run in the
// same order. A Set extends its iteration to include dependencies added below.
export async function loadSubset(ids, load = async id => (await import('./game/' + id + '.mjs')).default) {
  const pending = new Set(['core', 'atlas', ...ids])
  const loaded = new Map()
  for (const id of pending) {
    if (typeof id !== 'string' || !/^\w[\w-]*$/.test(id)) throw Error('Invalid module ID: ' + id)
    const mod = await load(id)
    if (mod?.id !== id) throw Error(`Expected module ${id} in game/${id}.mjs`)
    if (!Array.isArray(mod.needs ?? [])) throw Error(id + '.needs must be an array of module IDs')
    loaded.set(id + '.mjs', mod)
    for (const dep of mod.needs ?? []) pending.add(dep)
  }
  return [...loaded.keys()].sort().map(k => loaded.get(k))
}

async function main() {
  const { positionals, values: options } = parseArgs({
    allowPositionals: true,
    options: {
      trace: { type: 'boolean' }, coverage: { type: 'boolean' },
      purity: { type: 'boolean' }, branches: { type: 'boolean' }, explore: { type: 'boolean' },
      seed: { type: 'string' }, test: { type: 'string' },
      only: { type: 'boolean' }, isolated: { type: 'boolean' }, needs: { type: 'string' },
      brief: { type: 'boolean' }, timing: { type: 'boolean' },
      summary: { type: 'boolean' }, state: { type: 'boolean' },
      jobs: { type:'string' },
      help: { type: 'boolean', short: 'h' },
    },
  })
  if (options.help) return console.log(help)
  if (options.isolated && (options.explore || options.only || options.needs != null))
    throw Error('Use --isolated on its own or with replay filters, without --only, --needs or --explore')
  if (options.branches && options.explore) throw Error('Use --branches with replays, without --explore')
  if (options.needs != null && !options.only) throw Error('Use --needs with --only')
  if (options.only && !options.explore && !positionals.length) throw Error('Name the modules to test with --only')
  const extra = options.needs?.split(',').map(id => id.trim()) ?? []
  const start = performance.now()
  const { createGame } = await import('./engine.mjs')
  const modules = options.only || (options.isolated && positionals.length)
    ? await loadSubset([...(options.explore ? [] : positionals), ...extra])
    : (await import(options.explore || positionals.length ? './world.mjs?focused' : './world.mjs')).default
  const game = createGame(modules)
  const ready = performance.now()
  if (options.explore) return explore(game, positionals, options)
  if (options.seed != null) throw Error('Use --seed with --explore')

  const selected = positionals.length ? positionals : game.modules.map(m => m.id)
  const stats = coverage(), failures = new Map(), untested = []
  const jobs = options.trace ? 1 : workerData?.jobs ?? Number(options.jobs ?? (positionals.length ? 1 : Math.min(8,availableParallelism())))
  if(!Number.isSafeInteger(jobs)||jobs<1||jobs>32)throw Error('Use --jobs 1 to 32')
  // Only serializable counters and small sets leave the worker. Module functions
  // stay local. In isolation keep each module and its branch history on one worker.
  const peers = parentPort ? [] : Array.from({length:jobs-1},(_,i)=>new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url),{argv:process.argv.slice(2),workerData:{index:i+1,jobs}})
    w.once('message',resolve)
    w.once('error',reject)
    w.once('exit',code=>reject(Error('Replay worker exited before reporting ('+code+')')))
  }))
  const worker = workerData?.index ?? 0
  let count = 0, failed = 0, steps = 0, index=0
  for (const id of new Set(selected)) {
    const m = game.modules.find(m => m.id === id)
    if (!m) throw Error('Unknown module ' + id)
    if (!m.tests?.length) untested.push(id)
    if (options.isolated && index++ % jobs !== worker) continue
    const results = options.isolated ? coverage() : stats
    let local = options.isolated ? null : game
    for (const test of m.tests ?? []) {
      if (options.test != null && test.name !== options.test) continue
      if (!options.isolated && index++ % jobs !== worker) continue
      local ??= createGame(await loadSubset([id]))
      count++
      if (options.trace) console.log(id, test.name, 'seed', test.seed ?? 42)
      const result = replay(local, id, test, options, results)
      steps += result.step
      if (!result.error) continue
      failed++
      const { error, state, step, action } = result
      const reason = error.message ?? String(error)
      if (options.trace) console.error(error.stack ?? error)
      if (!failures.has(reason)) {
        const deps = [...new Set([...positionals, ...extra])].filter(other => other !== id)
        let command = `node check.mjs ${id} --test ${JSON.stringify(test.name)}`
        if (options.only) command += ' --only' + (deps.length ? ' --needs ' + deps.join(',') : '')
        if (options.isolated) command += ' --only'
        if (options.purity) command += ' --purity'
        if (options.branches) command += ' --branches'
        failures.set(reason, { count: 0, example:
          `${id} "${test.name}" step ${step} (${action}) ${state ? summary(state) : ''}\n  ${command} --trace` })
      }
      failures.get(reason).count++
    }
    if (options.isolated) mergeCoverage(stats, results)
  }
  if(parentPort)return parentPort.postMessage({stats,count,failed,steps,failures})
  for(const run of await Promise.all(peers)){
    count+=run.count; failed+=run.failed; steps+=run.steps
    mergeCoverage(stats, run.stats)
    for(const [k,err] of run.failures) {
      if(failures.has(k))failures.get(k).count+=err.count
      else failures.set(k,err)
    }
  }
  for (const [message, { count, example }] of [...failures].slice(0,options.trace?Infinity:4)) {
    console.error(`FAIL ×${count} ${message.slice(0,240)}\n  ${example}`)
  }
  if (!options.trace && failures.size>4) console.error('Additional failure groups: '+(failures.size-4))
  if ((options.summary || options.coverage) && untested.length) console.log('No replays: ' + untested.join(' '))
  if (!count) throw Error('No matching replays')
  const timings = options.timing
    ? ` ${modules.length} modules, ${Math.round(ready - start)} ms setup, ${Math.round(performance.now() - ready)} ms play.` : ''
  const prefix = options.isolated ? 'Isolated: ' : options.only ? 'Subset: ' : ''
  if (options.summary || options.brief || options.timing || options.coverage) console.log(`${prefix}${count - failed}/${count} passed, ${steps} steps.` + timings)
  if (options.summary || options.coverage) report(game, stats, options.coverage)
  if (failed) process.exitCode = 1
}

if (import.meta.main) main().catch(error => {
  console.error(process.argv.includes('--trace') ? error.stack : error.message)
  process.exitCode = 1
})
