import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { loadSubset } from '../check.mjs'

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
