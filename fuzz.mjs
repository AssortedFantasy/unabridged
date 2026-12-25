// node fuzz.mjs --help
import { isDeepStrictEqual, parseArgs } from 'node:util'
import { checkText, loadSubset } from './check.mjs'
import { createGame } from './engine.mjs'

const help = `node fuzz.mjs [module ...] [--only] [--runs 6] [--steps 32] [--seed 0]

Play independent seeded walks per adventure. Fork from authored routes, including
their endings, and favor enabled alternatives rarely used by those routes.
  --runs N      Consecutive walk seeds per module, starting at --seed
  --steps N     Exploratory actions per walk, excluding the replay prefix
  --only        Load core, atlas, named modules and their declared dependencies
  --needs a,b   Include extra modules with --only
  --summary     Print totals (success is silent by default)
  --trace       Print action IDs, state summaries, fork points and error stacks
  --coverage    Per target, list enabled action IDs still untried in these walks

Example: node fuzz.mjs sail --only --seed 7 --runs 1 --trace
Use node check.mjs for authored assertions. A walk may depart early if its
game seed changes a prerequisite. Untried actions may still be reachable.`

// Separate from the game's RNG. A seed must work alone, regardless of other
// walks' coverage, ordering, failures, or the number of modules selected.
function random(seed, id) {
  let x = seed
  for (const ch of id) x = Math.imul(x ^ ch.charCodeAt(0), 16777619)
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    return x / 4294967296
  }
}

const stepId = step => typeof step === 'string' ? step : step?.id
function campaign(game, mod) {
  const tests = (mod.tests ?? []).map(t => ({ ...t, steps: t.steps.flat(Infinity) }))
  const owns = mod.id === 'core'
    ? id => !id.startsWith('go:') && !game.modules.some(m => id.startsWith(m.id + ':'))
    : id => id.startsWith(mod.id + ':')
  const frequency = new Map()
  for (const test of tests) for (const step of test.steps) {
    const id=stepId(step)
    if (id) frequency.set(id, (frequency.get(id) ?? 0) + 1)
  }
  return { tests, owns, frequency, id: mod.id, places: Object.keys(mod.places ?? {}) }
}

// Prefer a road back after leaving or falling in battle. Gated places with no
// roads need their own actions, so also remember where those were offered.
function towards(game, at, goals) {
  const queue = [[at]], seen = new Set([at])
  for (const [here, first] of queue) {
    if (goals.has(here)) return first
    for (const next of game.places[here].links) {
      if (seen.has(next)) continue
      seen.add(next)
      queue.push([next, first ?? 'go:' + next])
    }
  }
}

function choose(game, target, state, available, walk) {
  const { rng, hits, bases, hazards, reckless } = walk
  const local = available.filter(a => target.owns(a.id))
  const roads = available.filter(a => a.id.startsWith('go:'))
  const pick = xs => xs[Math.floor(rng() * xs.length)]
  if (walk.returnTo) {
    const back = towards(game, state.at, new Set([walk.returnTo]))
    walk.returnTo = null
    if (back) return back
  }
  // Exercise a whole night away and a return to the same menu.
  if (!reckless && local.length && roads.length && !walk.detour && rng() < .15) {
    walk.detour = state.at
    return pick(roads).id
  }
  if (walk.detour) {
    walk.returnTo = walk.detour
    walk.detour = null
    return 'rest'
  }
  if (!local.length) {
    const back = towards(game, state.at, bases)
    if (back && rng() < .85) return back
    if (roads.length && rng() < .55) return pick(roads).id
  }
  if (!reckless && rng() < .08) return rng() < .5 ? 'rest' : 'wait'
  if (reckless && rng() < .65) {
    const risks = available.filter(a => hazards.has(a.id))
    if (risks.length) return pick(risks).id
  }
  // Weighted sampling without building a bag of repeated choices. Even
  // familiar actions remain possible, e.g. to open a second tier of options.
  const pool = local.length && rng() < .88 ? local : available
  let sum = 0, chosen
  for (const { id } of pool) {
    const weight = 1 / ((1 + Math.sqrt(target.frequency.get(id) ?? 0)) * (1 + 4 * (hits.get(id) ?? 0)))
    sum += weight
    if (rng() * sum < weight) chosen = id
  }
  return chosen
}

function inspect(game, state, checkpoint) {
  const saved = game.save(state)
  const view = game.view(state) // engine also checks duplicate IDs, hours and costs
  checkText(view,state)
  if (game.save(state) !== saved) throw Error('View mutated state')
  if (checkpoint) {
    const copy = game.load(saved)
    if (!isDeepStrictEqual(state, copy)) {
      const key = Object.keys(state.flags).find(k => !isDeepStrictEqual(state.flags[k], copy.flags[k]))
      throw Error('Reload changed ' + (key ? 'flags.' + key : 'state'))
    }
    if (!isDeepStrictEqual(view, game.view(copy))) throw Error('Reload changed view')
  }
  for (const a of view.actions) {
    if (typeof a.id !== 'string' || !a.id.trim() || !a.label.trim()) throw Error('Invalid action ' + a.id)
    for (const key of ['hint', 'group', 'disabled']) {
      if (typeof a[key] !== 'string') throw Error('Invalid ' + key + ' for ' + a.id)
    }
    if (!a.disabled) for (const [id, cost] of Object.entries(a.cost)) {
      if ((state.bag[id] ?? 0) < cost) throw Error('Unaffordable action ' + a.id)
    }
  }
  return view.actions
}

function walk(game, target, seed, options, stats) {
  const rng = random(seed, target.id)
  // Rotate the mode between cycles so each route eventually gets all four,
  // even when the number of authored routes is a multiple of four.
  const n = target.tests.length || 1
  const test = target.tests[seed % n]
  const mode = (seed % n + Math.floor(seed / n)) % 4
  const steps = test?.steps ?? []
  const first = Math.max(0, steps.findIndex(step => stepId(step) && target.owns(stepId(step))))
  const fork = mode === 0 ? steps.length : first + Math.floor(rng() * (steps.length - first + 1))
  const gameSeed = mode === 0 && test ? test.seed ?? 42 : Math.floor(rng() * 2 ** 32)
  const policy = { rng, hits: new Map(), hazards: new Set(), reckless: mode >= 2, bases: new Set(target.places) }
  const trace = (...args) => { if (options.trace) console.log(...args) }
  let state, available, action = 'start', step = 0
  function observe(checkpoint) {
    trace(`  ${step} ${action} → ${state.at} h${state.hour} hp${state.hp} coin${state.bag.coin ?? 0}`)
    const actions = inspect(game, state, checkpoint)
    available = actions.filter(a => !a.disabled)
    if (!available.length) throw Error('No playable actions at ' + state.at)
    for (const a of actions) if (target.owns(a.id)) {
      policy.bases.add(state.at)
      if (!a.disabled) stats.enabled.add(a.id)
    }
  }
  function play(a, last = false, answer) {
    step++
    action = a.id
    const prev = state
    state = game.act(state, action, answer)
    const extra = state.hour - prev.hour - a.hours
    if (state.turns !== prev.turns + 1 || (extra !== 0 && extra !== 8)) throw Error('Unexpected turn or clock change')
    if (state.hp <= 0 || state.hp > state.maxHp) throw Error('Invalid health')
    if (extra === 8) {
      stats.defeats++
      if (state.at !== 'inn') throw Error('Defeat failed to return to inn')
    }
    if (extra || state.hp < prev.hp) policy.hazards.add(action)
    policy.hits.set(action, (policy.hits.get(action) ?? 0) + 1)
    if (target.owns(action)) stats.used.add(action)
    stats.turns++
    observe(last || !!extra || step % 8 === 0)
  }
  try {
    trace(`${target.id} seed ${seed}, game seed ${gameSeed}, ${test?.name ?? 'fresh start'}`)
    state = game.fresh(gameSeed)
    observe(true)
    for (const entry of steps.slice(0, fork)) {
      action = 'resolve step'
      const resolved = typeof entry === 'function' ? entry(game.context(structuredClone(state), target.id)) : entry
      const id = stepId(resolved)
      const next = available.find(a => a.id === id)
      if (!next) break
      play(next, false, resolved?.answer)
    }
    trace('  Exploring after', step, 'steps')
    for (let i = 0; i < options.steps; i++) {
      action = choose(game, target, state, available, policy)
      const selected = available.find(a => a.id === action)
      if (!selected) throw Error('Missing choice ' + action)
      play(selected, i === options.steps - 1)
    }
  } catch (error) {
    trace(error.stack ?? error)
    return { error, seed, step, action, at: state?.at, id: target.id }
  }
}

async function main() {
  const { positionals, values: options } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' }, trace: { type: 'boolean' }, coverage: { type: 'boolean' },
      summary: { type: 'boolean' },
      only: { type: 'boolean' }, needs: { type: 'string' },
      runs: { type: 'string', default: '6' }, steps: { type: 'string', default: '32' },
      seed: { type: 'string', default: '0' },
    },
  })
  if (options.help) return console.log(help)
  if (options.only && !positionals.length) throw Error('Name the modules to test with --only')
  if (!options.only && options.needs != null) throw Error('Use --needs with --only')
  for (const key of ['runs', 'steps', 'seed']) {
    const value = Number(options[key])
    if (!Number.isSafeInteger(value) || value < (key === 'seed' ? 0 : 1)) throw Error('Invalid --' + key)
    options[key] = value
  }
  if (options.seed + options.runs > 2 ** 32) throw Error('Walk seeds must fit in 32 bits')
  const ids = [...new Set(positionals)]
  const loaded = [...new Set([...ids, ...(options.needs?.split(',').map(s => s.trim()) ?? [])])]
  const game = createGame(options.only ? await loadSubset(loaded) : (await import('./world.mjs')).default)
  const targets = ids.length ? ids : game.modules.map(m => m.id)
  const failures = new Map()
  let turns = 0, defeats = 0, used = 0, enabled = 0, failed = 0
  for (const id of targets) {
    const mod = game.modules.find(m => m.id === id)
    if (!mod) throw Error('Unknown module ' + id)
    const target = campaign(game, mod)
    const stats = { used: new Set(), enabled: new Set(), turns: 0, defeats: 0 }
    for (let i = 0; i < options.runs; i++) {
      const result = walk(game, target, options.seed + i, options, stats)
      if (!result) continue
      failed++
      const reason = result.error.message ?? String(result.error)
      const group = failures.get(reason) ?? { count: 0, shortest: result }
      group.count++
      if (result.step < group.shortest.step) group.shortest = result
      failures.set(reason, group)
    }
    turns += stats.turns
    defeats += stats.defeats
    used += stats.used.size
    enabled += stats.enabled.size
    if (options.coverage) {
      const missing = [...stats.enabled].filter(a => !stats.used.has(a)).sort()
      console.log(`${id} ${stats.used.size}/${stats.enabled.size} enabled. Untried: ${missing.join(' ') || '—'}`)
    }
  }
  const examples = [...failures].sort((a, b) => a[1].shortest.step - b[1].shortest.step)
  for (const [message, { count, shortest }] of examples.slice(0, 4)) {
    const { id, seed, step, action, at } = shortest
    const other = loaded.filter(k => k !== id)
    const subset = options.only ? ' --only' + (other.length ? ' --needs ' + other.join(',') : '') : ''
    const detail = `${message} (${id} step ${step} ${action} at ${at})`.replace(/\s+/g, ' ').slice(0, 180)
    console.error(`FAIL ×${count} ${detail}
  node fuzz.mjs ${id}${subset} --seed ${seed} --runs 1 --steps ${options.steps} --trace`)
  }
  if (examples.length > 4) console.error(`${examples.length - 4} more failure groups. Narrow by module or seed.`)
  const runs = targets.length * options.runs
  if (options.summary) console.log(`${runs - failed}/${runs} walks passed, ${turns} turns, ${defeats} defeats. Used ${used}/${enabled} observed enabled target IDs.`)
  if (failed) process.exitCode = 1
}

if (import.meta.main) main().catch(error => {
  console.error(error.message ?? error)
  process.exitCode = 1
})
