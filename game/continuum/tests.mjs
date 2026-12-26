const a=seq=>seq.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):'continuum:'+x)
const root=a('@green @vine @free @spire @continuumEye')
const turns=seq=>seq.split(' ').map(k=>'continuum:turn'+k)
const bright=turns('2 -3 4 -5 6 -3 1')
const street=[root,'continuum:begin',bright]
const once=[street,a('hearB15 hearR34 hearG35 field')]
const draw=(key,answer)=>['continuum:enter'+key,{id:'continuum:chart',answer},'continuum:draw']
const lung=[once,draw('lung','EEE SS WWW NN')]
const bottle=[lung,a('home plan blue2 aim236 bend2 bend5 bend2 bend1 bend4 bend2 bend3 bend2 bottle')]
const nine=[bottle,a('hearB12 hearG23 hearB45 hearG56 hearR16'), 'rest',a('shelf wild236 backStreet plan blue2 aim234 seat hearR14 field borrow')]
const withRope=[a('@green @market'),'buy:rope','buy:cloth','go:green','go:inn',nine,'continuum:rig']
export default [
  {name:'Two torn skies make a lens',steps:[root,a('begin turn0 turn0 turn0 turn0 turn0 turn0 backEye resume'),bright],check:c=>c.f.eye&&c.f.broken===2&&c.f.saved&&c.has('continuumVisor')},
  {name:'Two faces on each citizen',steps:[nine,a('home readR bookR13 bookR36 bookR46 shut readB bookB14 bookB24 bookB25 shut readG bookG25 bookG26 bookG36 shut')],check:c=>c.f.met.length===18&&c.has('continuumSleeve')},
  {name:'One timetable through two universes',steps:[withRope,
    draw('hours','EEE SSSSSS WW NNNN WW S WW NNN EEE'),
    a('backEye @spire @brass @clock'),'loop:monday','loop:runfirst',{id:'loop:railPrint',answer:'BBBBBBBB'},'loop:fileMonday',
    'loop:runvera',{id:'loop:railPrint',answer:'WBRWWFBBF'},'loop:fileMonday','go:loopHall','loop:guardMail',
    'go:loopBoard','loop:leaveMonday',a('@brass @spire @continuumEye field'),draw('rail','NN EEEE SS EE SS WWWW NN WW'),
    'continuum:toMonday','loop:punchOffice','loop:printO','loop:clip','loop:toStreet'],
    check:c=>c.done('continuum:dispatch')&&c.f.extras.rail&&!c.has('continuumParcel')&&c.state.flags.loop.monday.print==='FFPPPP··PP··'&&c.at==='continuumField'},
  {name:'Seven lights and two mouths',steps:[root,'continuum:begin',turns('0'),a('undo backEye resume'),bright,a('hearB15 hearR34 hearG35 field enterlung runE walkS walkS walkW walkW walkW walkN walkN draw')],check:c=>c.f.extras.lung&&c.has('continuumVisor')&&c.count('continuumFloss')===2},
  {name:'Third tear restores the same sky',steps:[root,a('begin turn0 turn0 turn0 turn0 turn0 turn0 turn0')],check:c=>c.f.broken>0||c.f.saved},
  {name:'Tether two centuries',steps:[bottle,'rest',a('shelf wild236 backStreet plan blue4 aim436 seat bottle plan blue4 aim466 seat bottle'),'rest',a('shelf trade')],check:c=>c.done('continuum:trade')&&c.has('bread',3)&&c.f.trade===1},
  {name:'Find every home',steps:[withRope,
    draw('night','EEEEEE SSS WW N WW SSSS WW NNNNNN'),
    draw('rain','NNN EEE SSSS EE SS WWWWW NNN'),
    draw('museum','W NNNNNN EE SSSSSS W'),
    draw('hours','EEE SSSSSS WW NNNN WW S WW NNN EEE'),
    draw('ring','WWW NNNN EE NN EE SS EE SSSS WWW')],
    check:c=>c.done('continuum:three')&&c.has('continuumParcel')&&c.has('continuumCloud')&&c.has('continuumCradle')&&c.has('continuumPearl')},
  {name:'Catch the street alone',steps:[lung,draw('night','EEEEEE SSS WW N WW S WW NNN'),draw('ring','WWW NNNN EEEE SSSS W')],check:c=>c.f.future==='street'&&c.has('continuumDoor')},
  {name:'The drawing survives a walk and an invalid edit',steps:[once,a('enterlung walkE backEye @spire @continuumEye field'),{id:'continuum:chart',answer:'ESW'},a('runE walkS walkS runW')],check:c=>c.f.path==='EEESSWWWW'}
]
