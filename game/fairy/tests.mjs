import {lines} from './play.mjs'
const p=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):k.includes(':')||k==='rest'?k:'fairy:'+k)
const ride=(id,s)=>['fairy:ride'+id,...s.split(' ').flatMap(k=>k==='song'?['fairy:song']:k==='g'?['fairy:go']:['fairy:pick'+k[0],'fairy:'+k.slice(1)]),'fairy:land']
const ford=p('@green @woods @fell @fairyFord ask')
const start=[ford,ride(0,'2k0 1l2'),'fairy:writ']
const coast=[p('@fell @woods @green @market @quay @coast'),ride(4,lines[4])]
const three=[start,coast,p('@quay @market @pass @ruin'),ride(2,lines[2]),
  p('lesson2 @glass @orchard'),ride(3,lines[3]),p('@vine @green @woods @fell @fairyFord')]
const finish=[three,ride(6,lines[6])]
export const tests=[
  {name:'first landing',steps:start,check:c=>c.f.won[0]&&c.has('fairyBridle')&&c.f.pairs.includes(12)},
  {name:'sing for a Doe',steps:[ford,ride(0,'song '+lines[0]),p('wear:fairyBridle bridle beasts beast1 pantry loafiron')],check:c=>c.has('iron')&&c.f.dew===5},
  {name:'pause in the river',steps:[ford,p('ride0 go pick0 pin undo pause @fell @fairyFord ride0 reset pick2 k0 pick1 l2 land')],check:c=>c.f.won[0]},
  {name:'tide and bubble',steps:[start,coast,p('wear:fairyBridle bridle beasts beast5 float')],check:c=>c.f.dew===4&&c.trait('sail')===2},
  {name:'brothers',steps:[start,p('@fell @woods @fen'),ride(1,lines[1]),p('lesson1 ride1 pick0 team1 quit')],check:c=>c.f.aid===1},
  {name:'fly',steps:[start,p('@fell @sky'),ride(5,lines[5]),p('lesson5')],check:c=>c.f.aid===5},
  {name:'sign the paper',steps:[finish,p('terms term0 ride6 pick1 wax')],check:c=>c.f.race.b.pins===2&&c.done('fairy:term0')&&c.f.law===2},
  {name:'take the road',steps:[three,ride(6,'g 0k1 4l0 1l2 g 2k1'),p('wear:fairyBridle bridle arm @fell @woods @fen')],check:c=>c.f.law===4&&c.f.dew===7},
  {name:'ride the Stag',steps:[three,ride(6,'5l1 0k5 0k3 g 2l0'),p('wear:fairyBridle bridle beasts beast4 leap leapcoast')],check:c=>c.at==='coast'&&c.f.dew===5}
]
