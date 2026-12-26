import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {rmSync} from 'node:fs'

// Exercise only the public terminal. Keep the player's slots out of the test.
function terminal(t){
  const root=new URL('../',import.meta.url)
  const slot='test-'+randomUUID(), branch=slot+'-b'
  t.after(()=>{
    for(const id of [slot,branch])rmSync(new URL('.unabridged/play-'+id+'.sav',root),{force:true})
  })
  function launch(args,input,code=0){
    const r=spawnSync(process.execPath,['play.mjs','--slot',slot,...args],{cwd:root,encoding:'utf8',input})
    assert.equal(r.status,code,(r.stderr||r.stdout||'').slice(-220))
    return r.stdout
  }
  const run=(...args)=>launch(['--brief',...args],undefined,args.includes('missing:action')?1:0)
  const repl=(...lines)=>launch(['--repl','status'],[...lines,'quit',''].join('\n'))
  return {slot,branch,run,repl,launch}
}

test('changed menus preserve discoveries, hidden costs, return visits and a full view on demand',t=>{
  const {launch}=terminal(t)
  const route=['helm','go:woods','cut:2','cut:1','wait','wait','wait','window','go:green','tell',
    'go:market','buy:iron','missing:action','look','quit',''].join('\n')
  const text=launch(['--changes','--repl','go:green'],route)
  assert.match(text,/Gone · helm/)
  assert.match(text,/^~ cut:2 .*Needs 3 more rings/m)
  assert.match(text,/^\+ window Open the oak door/m)
  assert.match(text,/^\+ tell Tell Kit about Rue/m)
  assert.equal(text.match(/Work the bread oven/g)?.length,1)
  assert.match(text,/^~ buy:gem .*Need 6 Coin/m)
  assert.equal(text.match(/^\d+ go:quay /gm)?.length,3)
  assert.match(text,/Stopped at 1\/1/)
})

test('terminal numbers, text input, interrupted batches and checkpoints survive restart',t=>{
  const {slot,branch,run,repl}=terminal(t)
  const n=run('actions','go:green').match(/^(\d+) go:green /m)?.[1]
  assert.ok(n)
  const batch=run(n,'bake','missing:action','go:market')
  assert.ok(batch.includes('2 completed')&&batch.includes('Brackenford Green')&&batch.includes('15 coin'))
  const fork=repl('save '+branch,'"profile:name=Mira Bell"')
  assert.ok(fork.includes('Saved '+branch)&&fork.includes('Mira Bell'))
  assert.ok(run('load',branch).includes(slot+' #2'))
  const restored=repl('undo','character')
  assert.ok(restored.includes(slot+' #3')&&restored.includes('Mira Bell'))
})

test('changing rooms within a single map location reveals the new prose',t=>{
  const {repl}=terminal(t)
  const trip=repl('go:green --limit 1','actions core','walk mine','deep:descend deep:down deep:down','map inn','walk inn')
  assert.match(trip,/^\d+ helm /m)
  assert.match(trip,/2C · Penny Drop — .+\n/)
  assert.match(trip,/3C · Tern Station — .+\n/)
  assert.equal(trip.match(/Off the public roads/g)?.length,2)
})

test('an adventure ID finds local choices and a lead, and a return restores the board',t=>{
  const {launch}=terminal(t)
  const route=['guide ball --limit 1','ball:quick','journal ball','ball:study','go:spire','go:ballWash','quit',''].join('\n')
  const out=launch(['--changes','--repl','walk','ballWash'],route)
  assert.match(out,/^ball · .+Local choices \(actions ball\)/m)
  assert.match(out,/^Nine Shutters — .+/m)
  const hint=out.match(/^Ask for a line\n(.+)$/m)?.[1]
  assert.ok(hint)
  // The hint first appears as a report. On return it's part of the scene.
  assert.equal(out.split(hint).length-1,2)
  assert.match(out,/^Wash court · .+\n[^]*Choices unchanged\.\s*$/m)
  assert.equal(out.match(/^Wash court · /gm)?.length,3)
})

test('interactive paging keeps a search or character panel without replaying any move',t=>{
  const {slot,repl}=terminal(t)
  const out=repl('actions go: --limit 1','--page 2','-p 3','profile:name=Mira --limit 1','--page 2','status')
  assert.equal(new Set(out.match(/^\d+ go:\S+/gm)).size,3)
  assert.match(out,/^\d+ profile:note /m)
  assert.ok(out.includes(slot+' #1')&&out.includes('Undo 1'))
})

test('guide and map prefer exact IDs, and each page of connections keeps its evidence',t=>{
  const {repl}=terminal(t)
  const out=repl('go:innTap --limit 1','actions inn --limit 1','go:inn',
    'guide LAST --limit 1','guide +last --full --limit 1','--page 2','guide +last --full',
    'walk LASTHALL','map INN --limit 1','status')
  assert.match(out,/^\d+ inn:/m)
  assert.match(out,/^last · .+\(walk lastHall · /m)
  assert.match(out,/^inn · The Fox and Firkin · \d+h /m)
  assert.match(out,/^The arch of the Short King · D/m)
  // The same paragraph links the road to several other adventures.
  assert.match(out,/^↔ .+ · same passage as \w+/m)
  assert.match(out,/^↔ .+\n[^·\n]+ — .+\n.+page 1\/.+\n.+\n↔ .+\n[^·\n]+ — .+/m)
})

test('field notes append without retyping old clues, respect capacity and undo',t=>{
  const {repl}=terminal(t)
  const out=repl('note Ask Hester','note Take the railway','note '+'x'.repeat(2500),'note','undo','note')
  assert.match(out,/Notes exceed.+\nAsk Hester\nTake the railway\n/)
  assert.ok(out.trim().endsWith('\nAsk Hester'))
})
