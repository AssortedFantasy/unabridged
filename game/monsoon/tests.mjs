const enter=['go:green','go:vine','go:steppe','go:sun','go:monsoonSlip']
const doIt=(...names)=>names.map(id=>'monsoon:'+id)
const first=[enter,doIt('tima','ride0','lesson','aim4','door2','aim3','door1','door1','aim1','door1','aim2','door2','door2','aim4','door2')]
export default [
  {name:'a mussel, a fig and a clean door',steps:first,check:c=>c.f.clean[0]&&c.f.bores.length===1&&c.f.seeds===1&&c.at==='monsoonSink'},
  {name:'slip a line and launch again',steps:[enter,doIt('ride0','aim2','door4','abort','ride0')],check:c=>c.f.mussels===1&&c.f.run.aim===3},
  {name:'straddle a pillar after the long pull',steps:[enter,doIt('ride0','aim5','door2','aim4','door2','door2','door2')],check:c=>c.at==='monsoonSlip'&&!c.f.run}
]
