const road=['go:green','go:vine','go:free','go:spire','go:tenementYard','tenement:join']
const t=s=>s.split(' ').map(k=>'tenement:'+k)
export default [
  {name:'A long spoon',steps:[road,t('visit4 shift swap1 visit3 helpwater table visit5 helpsun table serve')],check:c=>c.done('tenement:feast')&&c.has('tenementLadle')},
  {name:'Washing up',steps:[road,t('serve dishes note25 keep0 table pantry invite25 table visit5 shift swap3 undo serve')],check:c=>c.f.friends['25']===1&&c.f.order[1]===5}
]

