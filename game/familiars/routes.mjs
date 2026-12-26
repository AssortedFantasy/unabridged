export const steps=s=>s.split(' ').map(k=>k.includes(':')||k.startsWith('!')?k.replace(/^!/,''):'familiars:'+k)
export const start=steps('go:green go:woods go:fell go:familiarsWheel sign wear:familiarsLead')
export const raise=(id,song,a,b)=>steps('choose'+id+' song'+song+' open wake'+id+' seek'+a+' answer0 wheel open seek'+b+' answer1 wheel open wakeself close')
export const family=[start,raise('hare','thorns','woods','high'),raise('bird','hush','sky','court'),raise('pike','bells','fen','coast')]
export const tests=[
  {name:'four bodies',steps:[family,steps('open wakebird magic singbette wakehare magic hole1 back wakepike magic water back wakeself close')],check:c=>c.rank('heart')>=2&&c.f.holes[1]==='familiarsWheel'&&c.done('familiars:pike')},
  {name:'two stations',steps:[start,steps('choosehare'),{id:'familiars:songhush',answer:'The very last bus'},steps('open wakehare seekwoods answer1 wakeself wakehare go:fell go:familiarsWheel seekhigh answer0 magic hole0 back wakeself wakehare wheel open'),steps('seeksun answer0 magic hole1 jump0 wakeself remove:familiarsLead')],check:c=>c.at==='familiarsWheel'&&c.f.pack.hare.at==='high'&&c.f.pack.hare.name==='The very last bus'&&!c.trait('speed')},
  {name:'salt to fish',steps:[start,raise('pike','bells','fen','under'),steps('open wakepike seekcoast answer1 !salt magic gulpsalt back wakeself call fetchpike close choosepike songthorns')],check:c=>c.has('fish',3)&&c.f.pack.pike.song==='thorns'}
]


const leave=steps('open wakehare seeksun answer0 wheel open wakebird seekfree answer1 wheel open wakeself close')
const letter=steps('hunt begin orderbird step4 beat undo beat step0 beat')
const bells=steps('begin step1 orderbird step0 orderpike step7 beat orderhare step2 orderbird spell beat orderpike step8 beat')
const tide=steps('begin step5 orderbird step6 orderpike step7 beat orderbird step0 orderhare step2 beat beat step5 orderbird step3 beat step4 orderhare step4 beat')
const trap=steps('begin step1 orderbird step2 orderpike step5 beat beat')
const loose=steps('begin step5 orderbird step0 orderpike step7 orderself spell beat orderbird spell orderpike step8 orderhare step2 beat spell orderbird step6 beat orderhare spell beat orderbird spell beat')
const finish=[family,leave,letter,bells,tide,trap,loose,steps('meck bette')]
tests.push(
  {name:'turn the shirt',steps:[finish,steps('knot outside open tiehare wakepike')],check:c=>c.done('familiars:loose')&&c.done('familiars:knot')&&c.trait('speed')>=3&&c.has('familiarsThread',4)},
  {name:'let the dog go',steps:[finish,steps('cut errand quit outside open wakebird seekfree wakeself call fetchbird')],check:c=>c.done('familiars:cut')&&c.f.pack.bird.at===c.at},
  {name:'a missed mouse',steps:[start,raise('bird','hush','court','sky'),steps('hunt begin beat beat beat beat beat beat outside hunt step4 beat step0 beat')],check:c=>c.f.night===1}
)

const pack=s=>s.split(' ').map(k=>'pack:'+k)
tests.push({name:'wolf goes through the shirt',steps:[family,steps('go:fell'),pack('hide listen calve drive0 push steady bolt sluice drive1 steady push easy steady push easy push easy drive2 push steady easy steady push steady easy steady push sailbird vote0 ribs out'),steps('go:familiarsWheel hunt begin orderwolf spell beat')],check:c=>c.f.run.actors.wolf.uses===0&&c.state.flags.pack.calf.guest==='bird'})

tests.push(
  {name:'the other half of the bargain',steps:[family,leave,steps('open wakehare borrow !rest !rest wakeself wakebird borrow !rest !rest wakepike seekunder answer1 borrow !rest !rest')],check:c=>c.done('familiars:days')&&c.has('familiarsGate')&&c.f.pack.self.at==='coast'},
  {name:'arrive ahead of your own hands',steps:[family,leave,steps('open wakehare borrow seeksun suggest2 wakeself wakehare borrow seekwoods suggest1 seekhigh suggest0')],check:c=>c.has('familiarsGrey')&&c.f.letters.hare.join('')==='210'&&c.f.pack.self.at==='high'}
)


const walkingHome=pack('hide listen calve drive0 push steady bolt sluice drive1 steady push easy steady push easy push easy drive2 push steady easy steady push steady easy steady push sailbird vote0 ribs out')
const daylight=[family,steps('go:fell'),walkingHome,steps('go:familiarsWheel'),letter,steps('outside wolf open wakewolf scent')]
const changeWolf=pack('hide hills hill1 trailfish pad bite home hills hill2 trailram pad pad bite trailram pad bite home circle kin2 gift share secret bond pup back wheel turn circle teach back wheel turn circle heir out')
tests.push(
  {name:'A wolf older than the heir',steps:[family,steps('go:fell'),walkingHome,steps('go:familiarsWheel'),letter,steps('outside wolf go:fell'),changeWolf,steps('go:familiarsWheel open wakewolf scent'),pack('dayhunt bay')],
    check:c=>c.f.pack.wolf.generation===0&&c.state.flags.pack.generation===1&&c.state.flags.pack.track.air===6},
  {name:'Two on a grey lead',steps:[finish,steps('knot outside go:fell'),walkingHome,steps('go:familiarsWheel wolf open tiewolf wakewolf')],
    check:c=>c.f.loop==='wolf'&&c.trait('sight')===2&&c.trait('wild')===2},
  {name:'wolf in daylight',steps:[daylight,pack('dayhunt pad pad cast pad pad bay invite dayback')],check:c=>c.done('pack:daylight')&&c.done('familiars:wolf')&&c.state.flags.pack.calf.sizes.deer===1&&c.at==='high'&&c.trait('sight')>=2},
  {name:'walk out of a wild chase',steps:[daylight,pack('dayhunt dayback'),steps('open wakeself call fetchwolf close')],check:c=>c.f.pack.wolf.at===c.at&&c.at==='familiarsWheel'&&!c.state.flags.pack.track}
)
