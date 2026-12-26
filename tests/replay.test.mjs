import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import core from '../game/core.mjs'
import path from '../game/path.mjs'
import { createGame } from '../engine.mjs'
import { replay, coverage, loadSubset } from '../check.mjs'
import { remember } from '../catalog.mjs'

test('the journal tracks the actual adventure across unprefixed and colon-bearing choices',()=>{
  const game=createGame([core])
  let s=game.fresh()
  s.recent=['key']
  for(const id of ['go:green','helm','go:woods','cut:2','wait']){
    const action=game.actions(s).find(a=>a.id===id)
    const next=game.act(s,id)
    remember(s,next,action)
    assert.deepEqual(next.recent,id==='go:green'?['key']:['core','key'])
    s=next
  }
})

// v1.json was saved with core and an earlier "old" module, seed 0,
// go:green go:market buy:wood old:wheel. The wager has two hours to run.
const v1 = readFileSync(new URL('v1.json', import.meta.url), 'utf8')
test('survey lines warn before doubling back or entering a blind alley',async()=>{
  const modules=await loadSubset(['atlas'])
  const alley={id:'lane',title:'Lane',places:{deadEnd:{name:'Alley',links:['vine'],desc:'A wall.'}}}
  const g=createGame([...modules,alley])
  const route=modules.find(m=>m.id==='atlas').tests.find(t=>t.name==='First chain')
  let s=replay(g,'atlas',route).state
  s=g.act(s,'atlas:line')
  const hint=id=>g.actions(s).find(a=>a.id==='go:'+id).hint
  assert.match(hint('deadEnd'),/Dead end/)
  assert.equal(hint('steppe'),'')
  s=g.act(s,'go:deadEnd')
  assert.match(g.view(s).scene.join(' '),/Reel it in/)
  assert.match(hint('vine'),/breaks/)
  s=g.act(s,'go:vine')
  assert.equal(s.flags.atlas.line,null)
  assert.equal(hint('deadEnd'),'')
})

test('winding a spare hour speeds up work but still waits for the next watch', async () => {
  const game=createGame(await loadSubset(['path','port']))
  let s=game.fresh()
  for(const id of ['path:past','path:pastmill','path:traincraft','path:takeclock','path:use',
    'go:green','go:market','go:quay','go:coast','go:portGate','port:people'])s=game.act(s,id)
  assert.equal(s.hour,13)
  const waiting=game.actions(s).find(a=>a.id==='port:later')
  assert.equal(waiting.hours,5)
  s=game.act(s,waiting.id)
  assert.equal(s.hour,18)
  assert.equal(s.flags.path.charge,3)
  s=game.act(game.act(s,'go:coast'),'salt')
  assert.equal(s.hour,20)
  assert.equal(s.flags.path.charge,2)
})

test('Winter sleeper sees the same duration in the menu, clock and log', () => {
  const game = createGame([core, path])
  let s = game.fresh()
  for (const id of ['path:past','path:pastfield','path:trainwild','path:takebear','go:green','go:woods'])
    s = game.act(s,id)
  for (const [rank,hours] of [[3,8],[6,6],[9,4]]) {
    while (game.context(s,'path').baseRank('wild') < rank) s = game.act(s,'wood')
    const start = s.hour
    assert.equal(game.actions(s).find(a=>a.id==='rest').hours, hours)
    s = game.act(s,'rest')
    assert.equal(s.hour-start,hours)
    assert.ok(s.log.some(l=>l.turn===s.turns && l.text.includes(hours+' hours')))
  }
})
const wheel = {
  id: 'old', title: 'Wheel',
  init: () => ({ due: null, spin: null, results: [] }),
  tick(c, from, to) {
    if (from < c.f.due && c.f.due <= to) {
      c.f.results.push([c.f.spin, c.rand(100)])
      c.f.due = null
    }
  },
}

test('v1 loads with defaults, outstanding wager and original RNG stream', () => {
  const game = createGame([core, wheel, { id: 'new', init: () => ({ visits: [] }) }])
  let s = game.load(v1)
  assert.deepEqual(s.flags.new, { visits: [] })
  assert.deepEqual(s.flags.old, { spin: 26, due: 13, results: [] })
  assert.equal(game.context(s, 'old').rank('guile'), 2)
  assert.deepEqual(s.marks['old:spin'], { title: 'Made a bet', hour: 10 })
  assert.equal(s.bag.wood, 1)
  s = game.act(s, 'go:green')
  assert.deepEqual(s.flags.old.results, [])
  const restored = game.load(game.save(s))
  const expected = game.act(s, 'wait')
  assert.deepEqual(game.act(restored, 'wait'), expected)
  assert.deepEqual(expected.flags.old.results, [[26, 0]])
  assert.deepEqual(game.act(expected, 'rest').flags.old, expected.flags.old)
})

const pit = {
  id: 'pit', title: 'The pit',
  init: () => ({ intervals: [], fell: null }),
  actions(c, add) {
    add('fall', 'Fall', { hours: 2, cost: { coin: 11 } }, () => {
      c.log('A very long drop.')
      c.hurt(21)
    })
    add('bad', 'Bad trade', { cost: { coin: 1 } }, () => {
      c.rand(5)
      c.take('coin', 20)
    })
  },
  tick(c, from, to) { c.f.intervals.push([from, to, c.at]) },
  defeat(c, place) { c.f.fell = place },
}

test('death advances the clock twice and charges only remaining coins', () => {
  const game = createGame([core, pit])
  const stats = coverage()
  const run = replay(game, 'pit', {
    steps: [['go:green'], c => c.at === 'green' && 'pit:fall'],
    check: c => c.at === 'inn' && c.hp === 10 && !c.has('coin') && c.f.fell === 'green',
  }, { purity: true }, stats)
  assert.ifError(run.error)
  assert.deepEqual(run.state.flags.pit.intervals, [[8, 9, 'green'], [9, 11, 'green'], [11, 19, 'inn']])
  assert.deepEqual([...stats.used], ['go:green', 'pit:fall'])
  assert.ok(stats.seen.has('pit:bad') && !stats.used.has('pit:bad'))
  assert.throws(() => game.act(run.state, 'pit:fall'), /unavailable/)
})

test('wound reactions ignore a falling health cap and account for earlier healing', () => {
  const coat = {
    id:'coat', title:'Tailor', items:{coat:{name:'Coat',slot:'body',traits:{vigor:4}}},
    actions(c,add){
      add('sew','Sew a coat',{},()=>c.give('coat'))
      add('scratch','Take a scratch',{},()=>c.hurt(3))
    },
    after(c,a,before){
      c.f.loss=c.injury(before)
      if(c.f.loss)c.heal(1)
      c.f.left=c.injury(before)
    }
  }
  const g=createGame([core,coat])
  let s=g.fresh()
  for(const id of ['coat:sew','wear:coat','rest'])s=g.act(s,id)
  assert.equal(s.hp,24)
  s=g.act(s,'remove:coat')
  assert.equal(s.hp,20)
  assert.deepEqual(s.flags.coat,{loss:0,left:0})
  s=g.act(g.load(g.save(s)),'coat:scratch')
  assert.deepEqual(s.flags.coat,{loss:3,left:2})
})

test('one-move branches probe endings, skip disabled actions and leave scripted play alone', () => {
  const fork={
    id:'fork',title:'A diversion',
    actions(c,add){
      if(c.at!=='green')return
      add('wrong','No',{disabled:'Closed'},()=>{throw Error('Unexpected attempt')})
      add('ask','Ask',{input:{initial:'Jill'}},name=>{
        if(name!=='Jill')throw Error('Lost default answer')
        c.give('coin',5)
        c.move('woods')
      })
    }
  }
  const game=createGame([core,fork]), stats=coverage()
  const t={steps:['go:green'],check:c=>c.at==='green'&&c.count('coin')===12}
  const result=replay(game,'fork',t,{branches:true},stats)
  assert.ifError(result.error)
  assert.deepEqual([...stats.used],['go:green'])
  assert.ok(stats.branched.has('fork:ask')&&!stats.branched.has('fork:wrong'))
  assert.ok(stats.landings.has('woods')&&!stats.places.has('woods'))
  const broken=createGame([core,pit])
  const failure=replay(broken,'pit',{steps:[]},{branches:true})
  assert.match(failure.error.message,/Branch pit:bad: Insufficient/)
})

test('throwing actions cannot consume player resources or RNG', () => {
  const game = createGame([core, pit])
  const state = game.fresh()
  assert.throws(() => game.act(state, 'pit:bad'), /Insufficient/)
  assert.deepEqual(state, game.fresh())
})

test('replays diagnose invalid steps, test cheats, lost data and impure views', () => {
  const game = createGame([core])
  const fail = (overrides, ...steps) => replay({ ...game, ...overrides }, 'core', { steps }, { purity: true })
  const missing = fail({}, 'go:green', 'missing')
  assert.equal(missing.step, 2)
  assert.match(missing.error.message, /missing at green/)
  assert.match(fail({}, c => { c.give('coin'); return 'wait' }).error.message, /Test changed state/)
  assert.match(fail({ load: text => ({ ...game.load(text), rng: 0 }) }).error.message, /After reload.rng/)
  assert.match(fail({ view: s => { s.rng++; return game.view(s) } }).error.message, /View changed state/)
  assert.match(fail({ view: s => {
    const v=game.view(s)
    v.actions[0].hint='Sell for NaN coin'
    return v
  }}).error.message, /Suspicious text in go:green hint: Sell for NaN coin/)
})
