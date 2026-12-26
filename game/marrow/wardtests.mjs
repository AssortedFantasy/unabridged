// Live routes from Brackenford. A ward prefix is local to the Hall.
const q=s=>s.trim().split(/\s+/).map(t=>t.startsWith('@')?'go:'+t.slice(1):t.startsWith('!')?'parasite:'+t.slice(1):'marrow:'+t)
const w=s=>s.split(' ').map(t=>'marrow:ward'+t)
const road=q('@green @woods @fen @under @bone')
const hall=q('@mrRib @mrScar @mrNursery @marrowHall')
const pin=w('beginpin u0 push1 toH u1 trade accept')
const school=w('beginschool u0 trade u2 push0 u0 push3 u2 right toF u0 push0 u2 trade u1 left accept')
const roof=w('beginroof u2 push1 u2 right toC u0 push2 toF toK u1 trade u1 push1 accept')
const kiln=w('beginoven toB toC u0 trade u2 left u2 trade u2 push3 toL toK accept')
const church=w('beginmirror u3 right ward u1 push0 u2 left toH u3 push3 toC u0 left accept')
const loom=w('beginloom fire u3 trade u1 push2 toG u0 trade accept')
const steps=q('@parasiteAcre !enterlawn !bite1 !bite2 !save !enterwash !bite3 !bite4 !coast !save !entervows !bite4 !bite5 !bite5 !bite2 !save !enterfrost !bite1 !bite2 !bite3 !bite2 !save !entershore !coast !coast !bite1 !bite3 !bite4 !save !enterhands !coast !coast !bite3 !bite1 !bite6 !save @bone')
const picnic=w('beginsunday toE sun toA u1 trade toG u0 trade toC u2 left u2 trade toG toB u1 push2 accept')
export const wardTests=[
  {name:'Trade a flying body for a barge hand',steps:[road,hall,pin,q('body slot1 growfists body'),w('reserve wear1'),
    q('body human slot1 growhooks back slot4 growbladder body thread @mrTongue breathe @mrKite post0 wardchange land thread @mrTongue swallow hull launch wardchange')],
    check:c=>c.f.run.swaps===1&&c.f.wardReserve[1]==='fists'&&c.f.parts[1]==='hooks'&&c.f.run.step===0},
  {name:'The rights of the unworn',steps:[road,hall,pin,school,roof,kiln,church,loom,q('body slot0 growbark back slot2 growreed body'),w('service sendnurse'),q('@mrNursery wardmeet wardbeds')],
    check:c=>c.done('marrow:unworn')&&c.done('marrow:chorus')&&c.has('marrowShuttle')&&c.has('mrSap',2)&&c.f.appointments.includes('nurse')},
  {name:'Exchange a body under fire',steps:[road,hall,pin,q('body slot1 growfists back slot2 growteeth back slot3 growthorn body'),w('reserve wear1'),q('body human body @mrNursery @mrScar hunt guard wardchange bite bite')],
    check:c=>c.f.results[0]==='slain'&&c.f.wardReserve.every(v=>!v)&&c.f.parts[1]==='fists'},
  {name:'Pin house drill and a change of tactics',steps:[road,hall,pin,w('record drillpin rules u0 cut undo u0 back hint out'),q('body slot0 growvelvet back slot3 growantlers back faces save0 body'),w('cast wear2 record drillpin u1 trade out')],
    check:c=>c.f.wardRecord.pin.saved.length===2&&!c.f.wardRun&&c.at==='marrowHall'},
  {name:'On the other side of Sunday',steps:[road,steps,hall,pin,picnic,roof,school,loom,q('body slot1 growhooks back slot4 growbladder body'),w('service sendvisitor'),q('thread @bone @parasiteAcre wardmeet !eggs !edit0 !note4 !edit1 !note5 !back wardroadvisitor'),w('helper helphook record drillpin u1 ally u0 push1 accept')],
    check:c=>c.done('marrow:workvisitor')&&c.done('parasite:fair')&&c.has('marrowDoor')&&c.at==='marrowHall'}
]
