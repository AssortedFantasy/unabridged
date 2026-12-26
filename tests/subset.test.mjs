import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { loadSubset } from '../check.mjs'
import core from '../game/core.mjs'

test('subset loads only requested modules, built-ins and transitive requirements once', async () => {
  const needs = { shore: ['mill', 'core'], mill: ['farm'], farm: ['mill'] }
  const calls = []
  const modules = await loadSubset(['shore', 'shore', 'farm-road'], id => {
    calls.push(id)
    return { id, needs: needs[id] }
  })
  assert.deepEqual(modules.map(m => m.id), ['atlas', 'core', 'farm-road', 'farm', 'mill', 'shore'])
  assert.equal(calls.length, modules.length)
})

test('reject invalid module paths and dependency declarations', async () => {
  await assert.rejects(loadSubset(['../world'], id => ({ id })), /Invalid module ID/)
  await assert.rejects(loadSubset([], id => ({ id, needs: 'wrong' })), /needs must be an array/)
  await assert.rejects(loadSubset([], () => ({ id: 'wrong' })), /Expected module core/)
})

test('isolated coverage excludes choices offered by other selected adventures', () => {
  // The inn adventure adds a road from the starting room. Selecting both
  // modules should leave the menu of a core-only route unchanged.
  function choices(...args) {
    const out = execFileSync(process.execPath, [
      'check.mjs', 'core', ...args, '--test', core.tests[0].name, '--coverage',
    ], { cwd: new URL('../', import.meta.url), encoding: 'utf8' })
    return out.trim().split(/\r?\n/).filter(line => /^(Used|Enabled but untried|Only seen disabled):/.test(line))
  }
  const alone = choices('--only')
  assert.equal(alone.length, 3)
  assert.deepEqual(choices('inn', '--isolated', '--jobs', '2'), alone)
  assert.notDeepEqual(choices('inn', '--only'), alone)
})

test('a seeded walk can begin after a route that includes typed answers', () => {
  const index=core.tests.findIndex(t=>t.steps.flat(Infinity).some(step=>step?.answer!==undefined))
  assert.notEqual(index,-1)
  // Pick the cycle in which this route forks at the end.
  const seed=index+((4-index%4)%4)*core.tests.length
  const output=execFileSync(process.execPath,[
    'fuzz.mjs','core','--only','--runs','1','--steps','1','--seed',String(seed),'--trace',
  ],{cwd:new URL('../',import.meta.url),encoding:'utf8'})
  assert.equal(Number(output.match(/Exploring after (\d+) steps/)?.[1]),core.tests[index].steps.flat(Infinity).length)
})

test('brief reports only selected tests, timing counts dependencies in the loaded world', async () => {
  const modules=await loadSubset(['core','lists','sail'])
  const expected=modules.find(m=>m.id==='core').tests.length
  const output = execFileSync(process.execPath, [
    'check.mjs', 'core', '--only', '--needs', 'lists,sail', '--brief', '--timing',
  ], { cwd: new URL('../', import.meta.url), encoding: 'utf8' })
  const match=/^Subset: (\d+)\/\1 passed, \d+ steps\. (\d+) modules, \d+ ms setup, \d+ ms play\.$/.exec(output.trim())
  assert.ok(match,output)
  assert.equal(Number(match[1]),expected)
  assert.equal(Number(match[2]),modules.length)
})
