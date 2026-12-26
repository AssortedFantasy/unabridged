const road=['go:green','go:vine','go:free','go:spire','go:tenementYard','tenement:join']
const t=s=>s.split(' ').map(k=>'tenement:'+k)
const out=k=>['go:spire','go:'+k]
const home=['go:spire','go:tenementYard']
const boat=(s,p)=>['tenement:launch'+s,...[...p].map(x=>{
  const k=parseInt(x,16)
  return 'tenement:'+['row','brake','long'][Math.floor(k/4)]+k%4
}),'tenement:land']
const flood=t('serve serve serve visit1 shift swap5 visit4 shift swap0 pantry chore chore chore chore chore table rain boat')
const first=boat(0,'001111222233300')
const all=[flood,first,'tenement:boat',boat(0,'221110000333322'),...['0012902b032','29134b0','a8'].map(p=>['tenement:boat',boat(4,p)])]
export default [
  {name:'A harbour for a house',steps:[road,all,...Array.from({length:9},(_,j)=>t('guest'+j+' packet')),t('builder endship haul')],check:c=>c.done('tenement:windows')&&c.done('tenement:relics')&&c.f.sent.length===9},
  {name:'Finding a nursery',steps:[road,flood,first,t('guest0 bed1 table serve serve')],check:c=>c.f.stays[0]===1},
  {name:'The letter on the beach',steps:[road,t('visit0 meet0 line1 line3 line6 seal'),out('ink'),'tenement:send',home,t('table serve visit0 business welcome')],check:c=>c.f.postEnd==='home'&&c.has('tenementNib')},
  {name:'Meet Venn',steps:[road,t('visit1 meet1 sitall sit0 sit1 sit2 sit1 sit5 sit6 sitend'),out('brass'),t('green room'),home,t('dar mind')],check:c=>c.has('tenementClogs')&&c.has('iron')&&c.done('tenement:polly')},
  {name:'Two pans together',steps:[road,t('visit2 meet2 table visit3 meet3 heat1 heat2 heat3 heat2 heat1 pan010 pan003 pan100 pan112 fire copperown')],check:c=>c.has('tenementApron')&&c.f.boon[2]==='trade'},
  {name:'The dance',steps:[road,t('visit4 meet4 call1 call2 call2 recital call0 call2 call0 call2 recital call3 call1 call4 call2 recital call1 saveball nameball table serve'),out('free'),'tenement:tour'],check:c=>c.has('tenementSpurs')&&c.f.notes.length>3},
  {name:'A double',steps:[road,t('visit5 meet5 bird1 route1'),out('ink'),'tenement:loose','rest',home,t('timebird bird2 route2'),out('brass'),'tenement:loose','rest',home,'tenement:timebird'],check:c=>c.done('tenement:loft')&&c.f.wins.length===2},
  {name:'A long spoon',steps:[road,t('visit4 shift swap1 visit3 helpwater table visit5 helpsun table serve')],check:c=>c.done('tenement:feast')&&c.has('tenementLadle')},
  {name:'Washing up',steps:[road,t('serve dishes note25 keep0 table pantry invite25 table visit5 shift swap3 undo serve')],check:c=>c.f.friends['25']===1&&c.f.order[1]===5}
]
