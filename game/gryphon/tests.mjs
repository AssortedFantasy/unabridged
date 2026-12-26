const a=s=>s.split(' ').map(k=>'gryphon:'+k)
const road=['go:green','go:market','go:quay','go:free','go:spire','go:gryphonCote']
const pair=[road,a('rideschool cC2 cE3 ridepair cB3 tD3')]
const free=[pair,a('ridebells bend cB3 bend cC5 cE4 tD3 ridebrine tC2 bend tA3 bend cB3 tB1 bend cC5 bend cA4 tD2 tE4 ridebride cC2 bend cA3 bend tD3 tC5 cC4 tE4 cA3 cB1')]
const crown=[free,a('ridecrown tD3 bend tC5 bend tE4 cB3 tC5 tD3 tE5 cA5')]
export default [
  {name:'Gold and hostages',steps:crown,check:c=>c.f.captive&&c.f.lord&&c.has('gryphonBolt')&&c.at==='gryphonCote'},
  {name:'Arms and replays',steps:[free,a('saddle watch bias practice rideschool cC2 cE3 ridecrown dart cA3 quit')],check:c=>c.f.silk&&!c.f.flight&&c.f.brine==='watch'}
]
