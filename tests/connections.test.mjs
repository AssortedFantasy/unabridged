import { test } from 'node:test'
import assert from 'node:assert/strict'
import { linkedStories } from '../catalog.mjs'

const entries=['key','salt','well','ox','tin'].map(id=>({id,title:id.toUpperCase()}))
const pages={
  key:'Find the [well](well.md).\n## Connections\n- Bring **salt** from [the mine](./salt.md#play).\r\n## Spoilers\r\n[Tin](tin.md)',
  well:'## Connections\nLower [the key](key.md) into the water.',
  salt:'See [the ox](ox.md).',
  ox:'## Connections\nTake [salt](salt.md) through the pass.\n[More](Start.md)',
  tin:'', Start:'[Tin](tin.md)'
}

test('new arrivals see leads from the key, including reverse links but no endings',()=>{
  const leads=linkedStories(entries,pages,{marks:{}})
  assert.deepEqual([...leads.keys()].sort(),['salt','well'])
  assert.equal(leads.get('salt').body,'Bring salt from the mine.')
  assert.equal(leads.get('well').source,'WELL')
  assert.equal(leads.get('well').from,'KEY')
})

test('recent leads prefer new territory, explicit choices restrict the origin',()=>{
  const state={recent:['salt'],marks:{'ox:met':1}}
  const leads=linkedStories(entries,pages,state)
  assert.ok(leads.get('key').score<leads.get('ox').score)
  assert.deepEqual([...linkedStories(entries,pages,state,'ox').keys()],['salt'])
})
