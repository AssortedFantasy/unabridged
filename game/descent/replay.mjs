import {holds} from './holds.mjs'
export const start=['go:green','go:market','go:pass','go:high','go:descentCrane']
export const play=(...xs)=>xs.flatMap(x=>typeof x==='string'?'descent:'+x:x)
export const save=(i,wax=true)=>play('enter'+i,...holds[i][wax?'gold':'route'])
export const full=holds.map((_,i)=>save(i))
const fast=holds.map((_,i)=>save(i,false))
const short=[fast[0],fast[1],fast[2],fast[6]]
const papers=holds.map((_,i)=>save(i,[5,7,11,14].includes(i)))
const dive=['go:high','go:pass','go:mine','deep:descend',Array(5).fill('deep:down'),'deep:board','deep:bdive','deep:sailspire']
const grab=['deep:btrim','deep:bvalve3','deep:border0','deep:border3','deep:bring','deep:btrim','deep:bvalve1','deep:border1','deep:border3','deep:bring']
const path=s=>play(...s.split(' '))
const alive=(i,route)=>play('repeat',...(i>=8?['turnpage']:[]),'enter'+i,...route)
const drive=['deep:border0','deep:border3','deep:bring']
// The first backwards bell wets the screw. On entering the third eye the
// previous attack is bell four, including its two extra water.
const echoDive=['deep:becho','deep:bring','deep:btrim','deep:bvalve0',drive,drive,'deep:sailboiler',drive,drive,'deep:sailpike',drive,drive,'deep:sailthroat','deep:becho','deep:border0','deep:bring']
const races=[
  'stop cast be wide cast',
  'stop an stop ae cast dash ae cast',
  'aw stop as bn cast an stop ae dash ae wide cast',
  'stop cast stop bn be cast stop wait wait wait bn aw be cast bw bw dash as wide cast',
  'be dash ae cast cast an ae stop ae stop be dash an cast',
  'dash bs stop as stop be wide cast dash ae cast cast',
  'stop an stop an wide cast bs stop bw stop bw cast aw ae cast',
  'stop bw stop cast dash aw wide cast stop aw wide cast stop as bw cast ae bs cast'
].map((p,i)=>play('seine','pool'+i,...p.split(' ').map(x=>'net'+x)))
const hunt=path('hunt fitarmour route0 moor resume flye flyn flyn fitbarb route0 flyn flyw flys fitline route0 flyn flys flye fitbell route0 flys flys flyw flye')
const trial=path('run fitarmour route0 flyw flye flye flye flyw flyn fitbarb route0 flyn flyn flyw flye fitkeel route0 flys flyw flye fitchest route0 flyn flyn flye flys flyw flys flye fitline route0 flyn flye flyw fittwins route0 flyn flyn flye flys flyw flys flye fitbell route0 flys flyw flyn flye')
export const tests=[
  {name:'Call Harrow without a hunt',steps:[start,fast,alive(3,'esen'),alive(10,'enesswsenwse'),path('recall run fitgun route0 decoy moor resume flystay')],check:c=>c.f.birds.length===3&&c.done('descent:harrow')&&c.has('descentJesses')&&c.f.air.called&&!c.f.air.cover&&c.f.air.hull===c.f.air.max},
  {name:'Save the whole valley',steps:[start,fast,path('stove state close gant snowgun snow1 snowprop snowback snow2 snowprop snowback snow3 snowprop snowgate2 snowback snow4 snowprop snowback snowcommit snow7 snowvisit')],check:c=>c.done('descent:roofs')&&c.done('descent:town')},
  {name:'Dig them out after the report',steps:[start,papers,path('stove ask7 show7 enough ask8 show5 enough ask0 show11 enough safe close gant snowcommit snow0 snowdig snowback snow1 snowdig snowback')],check:c=>c.f.snow.dug.length===2},
  {name:'The flying seine and the clock below',steps:[start,fast.slice(0,3),races,dive,echoDive],check:c=>c.done('descent:whole')&&c.has('descentSeine')&&c.state.flags.deep.march.boat.chimes===1&&c.state.flags.deep.march.boat.water[4]===3},
  {name:'Take a Merlin engine down and a diving bell up',steps:[start,short,path('lift fitarmour route0 flyn flyn flyw flyn fitkeel route0 flyn flyw flys flye flyn fitbell route0 flys flyw flyn flye flys fitchest route0 flys flyw flyn flye flys'),dive,'deep:broll',grab,'deep:cash','deep:platform','deep:out','go:pass','go:high','go:descentCrane','descent:lift'],check:c=>c.has('deepBathysphere')&&c.has('descentWing')&&c.f.air.mods.includes('bell')},
  {name:'stand at the hearing',steps:[start,full,path('evidence next close stove state reopen ask7 show1 show7 enough ask8 show5 enough ask10 show9 enough ask12 show2 enough ask14 show13 enough ask0 show11 enough stand close hunt')],check:c=>c.done('descent:stand')&&c.f.air.mods.includes('twins')},
  {name:'seventh ribbon and all seals',steps:[start,full,hunt,trial,'descent:loose'],check:c=>c.done('descent:flags')&&c.f.harrow&&c.has('descentJesses')&&c.done('descent:wings')&&c.done('descent:clear')&&c.has('descentGlass')},
  {name:'flight tricks and bail out',steps:[start,short,path('lift fitgun route1 airhelp clamp aim0 trade belay kick belay ward flystay land')],check:c=>!c.f.air&&c.at==='descentCrane'},
  {name:'return to the instant',steps:[start,save(0,false),play('repeat','enter0','hook','hook0','s','out','repeat','enter0','undo','release','help','again',...holds[0].gold)],check:c=>c.f.proofs.length===1&&c.f.wings.length===1}
]


