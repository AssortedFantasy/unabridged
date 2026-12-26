import {lines} from './play.mjs'
const p=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):k.includes(':')||k==='rest'?k:'fairy:'+k)
const ride=(id,s)=>['fairy:ride'+id,...s.split(' ').flatMap(k=>k==='song'?['fairy:song']:k==='g'?['fairy:go']:['fairy:pick'+k[0],'fairy:'+k.slice(1)]),'fairy:land']
const ford=p('@green @woods @fell @fairyFord ask')
const start=[ford,ride(0,'2k0 1l2'),'fairy:writ']
const coast=[p('@fell @woods @green @market @quay @coast'),ride(4,lines[4])]
const three=[start,coast,p('@quay @market @pass @ruin'),ride(2,lines[2]),
  p('lesson2 @glass @orchard'),ride(3,lines[3]),p('@vine @green @woods @fell @fairyFord')]
const finish=[three,ride(6,lines[6])]
const roof=[start,p('wear:fairyBridle bridle beasts beast2 shut @fell @sky @clock @veil @mothHouse moth:welcome1 moth:upstairs moth:climb'),
  p('moth:rooftalent moth:imprint moth:tilego1 moth:tiletake0 moth:tilego0 moth:tileblanket moth:tilego4 moth:tiletake1 moth:tilego0 moth:comeDown'),
  p('moth:roofprints moth:fold0 moth:climb moth:tilego1 moth:tilego2 moth:tilego6 moth:tilego15 moth:tiletake9 moth:tilego14 moth:tileblanket moth:tilego10 moth:tilego9 moth:tilego5 moth:tilego0 moth:comeDown')]
const relay=[start,p('@fell @sky @clock @veil @mothHouse moth:welcome1 moth:upstairs moth:climb moth:tilego1 moth:tiletake0 moth:tilego0 moth:comeDown @veil')]
export const tests=[
  {name:'The Queen walks out of the first ride',steps:[ford,ride(0,'g 0k2 g 2pin'),'fairy:writ'],
    check:c=>c.f.answer&&c.f.pairs.includes(2)&&!c.f.won[6]},
  {name:'Embroider every Milk mount',steps:[start,coast,ride(4,'1k4 4k2'),ride(4,'4k1 3k4 1k2'),ride(4,'3l4 2l4 0l4'),
    p('@quay @market @green @vine @orchard'),ride(3,'g 3k0 g 1k0 1k3'),
    p('@vine @green @woods @fell @fairyFord silk line0 wear:fairyBridle bridle beasts beast5 float rest')],
    check:c=>c.done('fairy:silk0')&&c.f.lining===0&&c.f.dew===7},
  {name:'Turn a Cat into a travelling school',steps:[three,ride(6,'3l2 4k0 5l0 3l1'),
    p('wear:fairyBridle bridle beasts beast3 copy takeblade')],
    check:c=>c.f.law===3&&c.rank('blade')>=4&&c.rank('lore')>=4&&c.rank('wild')>=4},
  {name:'Seat two Queens and recall an older law',steps:[finish,p('@fell @sky'),ride(5,lines[5]),
    p('@fell @woods @fen'),ride(1,lines[1]),p('@woods @fell @fairyFord'),ride(6,'2k0 5l2 g 0l1 5k1'),
    p('terms term2 laws law2')],check:c=>c.done('fairy:term2')&&c.f.law===2&&c.f.laws[5]},
  {name:'A package from a roof',steps:[relay,ride(7,lines[7]),p('@mothHouse moth:climb moth:tilego4 moth:tilewait moth:tiletake1 moth:postLoad')],
    check:c=>c.done('fairy:ride7')&&!c.has('fairyPost')&&c.state.flags.moth.attic.includes(1)},
  {name:'Give a dog a letter',steps:[relay,'fairy:runners',ride(7,'1k0 0k3 2k0 2l3 1l2 2k1'),p('wear:fairyPockets pocket ride0 pick0 coat')],
    check:c=>c.f.race.b.coat===-1&&c.has('fairyPost',2)},
  {name:'Hound and Milk make a Morning errand',steps:[roof,p('moth:house moth:sewing moth:ride2 @veil @clock @sky ride5 pick0 heart pick1 pet')],
    check:c=>c.state.flags.moth.pets[2].kind===0&&c.f.race.b.r[0].l===0&&c.f.race.b.r[1].k===2&&c.f.race.b.pins===2},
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
