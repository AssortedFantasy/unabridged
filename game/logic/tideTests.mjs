const play=(...steps)=>steps.map(s=>'logic:pool'+s)
const start=['go:green','go:vine','go:free','go:spire','go:brass','go:lgYard','logic:join','go:lgHouse','go:logicBath',play('start')]
const screen=s=>play('screen',...[...s].map(k=>'cue'+k),'admit')
const flight=s=>[play('next','write'),{id:'logic:poolink',answer:s},play('land')]
const home=[start,screen('R'),flight('PPPGYYYG'),flight('BPPPGYYYG'),
  screen('Y'),flight('GPPRPROPBBBYYYYO'),flight('RRYBYYGPPRPGBBG'),
  screen('OR'),flight('RBPPGYBYG'),flight('PPPGYYYG'),
  screen('YGR'),flight('POPPGYYYG'),flight('RRBPPPGORYRRYYGO'),
  screen('GRP'),flight('RBPPPGPBRPBGYBRYYRYG'),flight('PYPPPGPGYPYPG'),flight('OYYBYGPPPPGYYYYG')]
const signal=word=>play(...[...word].map(k=>'send'+k))
const taught=s=>[play('next','write'),{id:'logic:poolink',answer:s},play('lesson','try','land')]
export default [
  {name:'Wool learns to dive',steps:[start,screen('R'),taught('PPPGYYYG'),taught('BPPPGYYYG'),screen('Y'),taught('GPPRPROPBBBYYYYO')],check:c=>c.done('logic:masterdiver')&&c.has('lgHeart')&&c.has('lgReed',3)},
  {name:'Dorr at the kitchen table',steps:home,check:c=>c.done('logic:light')&&c.done('logic:auditor')&&c.has('logicLung')&&c.has('logicGlass')},
  {name:'share a punched reply',steps:[start,screen('R'),play('next'),signal('PPPGYYY'),play('undo','sendY','sendG','punch','land','shelf','map0','write','echo','land')],check:c=>c.f.echoTape==='PPPGYYYG'&&c.f.pool.wins[0].tape.length===8}
]

