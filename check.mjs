// node check.mjs --help
import { parseArgs, isDeepStrictEqual } from 'node:util'

const help = `node check.mjs [module ...] [--test "name"] [--trace] [--coverage] [--purity]
node check.mjs --explore [--seed 42] [go:green go:market buy:oil ...]

Loads the entire world. Filters select the replays to run.
  --test NAME   Match a test name exactly
  --trace       Show action IDs, time, inventory and latest log entry
  --coverage    List visited places and exercised, unused and locked action IDs
  --purity      Check that views leave saves untouched and repeat exactly
  --explore     Print final state, location and available actions for a route`

function summary(s) {
  const bag = Object.entries(s.bag).map(([k, v]) => k + '×' + v).join(' ')
  return `${s.at} h${s.hour} hp${s.hp} ${bag}`
}

function same(a, b, label) {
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
  const show = value => String(JSON.stringify(value)).slice(0, 120)
  throw Error(`${path} differs (${show(a)} vs ${show(b)})`)
}

export function coverage() {
  return { places: new Set(), seen: new Set(), enabled: new Set(), used: new Set() }
}

export function replay(game, moduleId, test, options = {}, stats = coverage()) {
  let state, saved, view, step = 0, action = 'start'
  function observe() {
    const original = options.purity && structuredClone(state)
    view = game.view(state)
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
      if (typeof action !== 'string') throw Error('Expected action ID')
      const found = view.actions.find(a => a.id === action)
      if (!found) throw Error(`Missing action ${action} at ${state.at}`)
      if (found.disabled) throw Error(`${action} disabled: ${found.disabled}`)
      state = game.act(state, action)
      saved = game.act(saved, action)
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
  if (!detail) return
  const list = (title, ids) => console.log(title + ': ' + ([...ids].sort().join(' ') || '—'))
  list('Visited', places)
  list('Unverified places', all.filter(p => !places.has(p)))
  list('Used', used)
  list('Enabled but untried', [...enabled].filter(id => !used.has(id)))
  list('Only seen disabled', [...seen].filter(id => !enabled.has(id)))
}

function explore(game, steps, options) {
  const seed = Number(options.seed ?? 42)
  if (!Number.isSafeInteger(seed)) throw Error('Expected integer seed')
  const { state, view, error, step, action } = replay(game, 'core', { seed, steps }, options)
  if (state && view) {
    console.log(game.save(state))
    console.log([view.name, view.desc, ...view.scene].join('\n'))
    for (const a of view.actions) {
      console.log(`${a.id}  ${a.label}${a.disabled ? ' [' + a.disabled + ']' : ''}`)
    }
  }
  if (error) throw Error(`Step ${step} ${action}: ${error.message}`)
}

async function main() {
  const { positionals, values: options } = parseArgs({
    allowPositionals: true,
    options: {
      trace: { type: 'boolean' }, coverage: { type: 'boolean' },
      purity: { type: 'boolean' }, explore: { type: 'boolean' },
      seed: { type: 'string' }, test: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  })
  if (options.help) return console.log(help)
  const { createGame } = await import('./engine.mjs')
  const { default: modules } = await import('./world.mjs')
  const game = createGame(modules)
  if (options.explore) return explore(game, positionals, options)
  if (options.seed != null) throw Error('Use --seed with --explore')

  const selected = positionals.length ? positionals : game.modules.map(m => m.id)
  const stats = coverage(), failures = new Map(), untested = []
  let count = 0, failed = 0, steps = 0
  for (const id of new Set(selected)) {
    const m = game.modules.find(m => m.id === id)
    if (!m) throw Error('Unknown module ' + id)
    if (!m.tests?.length) untested.push(id)
    for (const test of m.tests ?? []) {
      if (options.test != null && test.name !== options.test) continue
      count++
      if (options.trace) console.log(id, test.name, 'seed', test.seed ?? 42)
      const result = replay(game, id, test, options, stats)
      steps += result.step
      if (!result.error) continue
      failed++
      const { error, state, step, action } = result
      const reason = error.message ?? String(error)
      if (options.trace) console.error(error.stack ?? error)
      if (!failures.has(reason)) failures.set(reason, { count: 0, example:
        `${id} "${test.name}" step ${step} (${action}) ${state ? summary(state) : ''}\n  node check.mjs ${id} --test ${JSON.stringify(test.name)}${options.purity ? ' --purity' : ''} --trace` })
      failures.get(reason).count++
    }
  }
  for (const [message, { count, example }] of failures) {
    console.error(`FAIL ×${count} ${message}\n  ${example}`)
  }
  if (untested.length) console.log('No replays: ' + untested.join(' '))
  if (!count) throw Error('No matching replays')
  console.log(`${count - failed}/${count} passed, ${steps} steps.`)
  report(game, stats, options.coverage)
  if (failed) process.exitCode = 1
}

if (import.meta.main) main().catch(error => {
  console.error(error.stack ?? error)
  process.exitCode = 1
})
