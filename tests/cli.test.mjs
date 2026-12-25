import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {rmSync} from 'node:fs'

// Exercise only the public terminal. Keep the player's slots out of the test.
test('terminal numbers, text input, interrupted batches and checkpoints survive restart',t=>{
  const root=new URL('../',import.meta.url)
  const slot='test-'+randomUUID(), branch=slot+'-b'
  t.after(()=>{
    for(const id of [slot,branch])rmSync(new URL('.unabridged/play-'+id+'.sav',root),{force:true})
  })
  function run(...args){
    const r=spawnSync(process.execPath,['play.mjs','--slot',slot,'--brief',...args],{cwd:root,encoding:'utf8'})
    const code=args.includes('missing:action')?1:0
    assert.equal(r.status,code,(r.stderr||r.stdout||'').slice(-220))
    return r.stdout
  }
  const n=run('actions','go:green').match(/^(\d+) go:green /m)?.[1]
  assert.ok(n)
  const batch=run(n,'bake','missing:action','go:market')
  assert.ok(batch.includes('2 completed')&&batch.includes('Brackenford Green')&&batch.includes('15 coin'))
  run('save',branch)
  assert.ok(run('profile:name=Mira Bell').includes('Mira Bell'))
  assert.ok(run('load',branch).includes(slot+' #2'))
  assert.ok(run('undo').includes(slot+' #3'))
  assert.ok(run('character').includes('Mira Bell'))
})
