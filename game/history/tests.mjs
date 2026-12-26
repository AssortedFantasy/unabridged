const h=s=>s.trim().split(/\s+/).map(k=>'history:'+k)
const travel='go:green go:market go:pass go:high go:sky go:clock go:hsCut history:hire'.split(' ')
const section=h('dig0 dig1 dig2 dig3')
const dates=['put3 put1 put0 put2','put2 put0','put1 put3','put0 put1 put3','put3 put0 put2 put1']
  .map((s,d)=>[d?h('page'+d):[],section,h(s+' enter')])
const trains=h('route3 route0 route1 route2 send walk3 boy out')
const sluices=h('walk2 east west walk1 ot pipe chute walk3 race walk0 break boats out')
const dogs=h('scent0 walk1 rules scent3 walk2 scent1 scent2 walk3 scent4 scent5 mask walk0 rub0 rub2 rub3 sniff rub1 rub4 rub3 sniff rub2 rub5 rub3 sniff walk3 hound out')
const treaty=h('learn0 walk1 learn1 walk2 learn2 say0 say1 say2 walk3 siblings seal names out')
const herd=h('walk3 meet beat lead0 prep0 lead2 lead1 deliver home walk3 skin out')
const city=h('report town street2 raise2 rubbing square invite0 invite1 invite2 invite3 invite4 charter last')

export const tests=[
  {
    name:'Glass boots and a ticket home',
    steps:[travel.slice(0,2),'buy:iron',travel.slice(2),dates[0],h('expand0 route3 route1 route0 route2 send walk1 eyes walk2 firstTrain hospital ride')],
    check:c=>c.at==='clock'&&c.done('history:passage')&&c.done('history:warrants')&&c.f.works[0]===7
  },
  {
    name:'Fish under cover while the warrants survive',
    steps:[travel.slice(0,2),'buy:iron','go:pass','go:mine','ore',travel.slice(2),dates[0],h('expand0 route0 route2 route1 route3 send walk2 wheels')],
    check:c=>!c.done('history:warrants')&&c.f.works[0]===13&&c.has('ink',3)&&c.count('ore')===1
  },
  {
    name:'Mail arrives after the report',
    steps:[travel,dates[0],trains,dates[1],sluices,dates[2],dogs,dates[3],treaty,dates[4],herd,h('report'),'go:clock',h('waitPost post')],
    check:c=>c.has('hsStamp')&&c.hour===c.f.postDue+1
  },
  {
    name:'A charter fed by the Stone fishery',
    steps:[travel,dates[0],trains,dates[1],sluices,dates[2],dogs,dates[3],
      h('say0 walk1 say1 say2 walk3 seal siblings names out page1 enter paint out town street3 raise3 square invite0 invite1 invite2 charter')],
    check:c=>c.f.paint&&c.f.charter&&c.f.roots.join('')==='0103'
  },
  {
    name:'Sixth layer',
    steps:[travel,dates[0],trains,dates[1],sluices,dates[2],dogs,dates[3],treaty,dates[4],herd,city,
      h('street0 rubbing raise1 rubbing raise3 rubbing raise4 rubbing raise0 square locals trail path2 path1 path0 baths petition pipework trip3 fold'), 'go:clock',h('post minute')],
    check:c=>c.has('hsMap')&&c.has('hsMinute')&&c.has('hsStamp')&&c.f.boy&&c.done('history:last')&&c.f.pipes&&c.at==='hsTown'
  },
  {
    name:'Recover disturbed deposits and keep the Queen soft',
    steps:[travel,h('tool dig0 dig1 dig2 dig3 sieve0 sieve1 sieve2 put1 put3 put2 put0 put3 put1 put0 put2 page1 tool'),
      section,h('put2 put0 enter break walk2 east west walk1 chute chute walk3 bypass walk0 break walk1 law')],
    check:c=>c.has('hsClay')&&c.f.firstLaw&&c.f.drowned>0
  },
  {
    name:'Older roads through later walls',
    steps:[travel,dates[0],h('out'),dates[1],h('out'),dates[2],h('out'),dates[3],
      h('say1 walk1 say0 say2 walk3 seal out'),dates[4],
      h('walk3 meet prep3 lead0 prep0 beat lead2 lead1 deliver roam out page2 enter translate carry walk2 scent2 walk3 scent5 walk1 scent3 walk0 rub2 rub5 rub3 sniff out page0 enter next2 escort route3 route0 route2 send')],
    check:c=>c.f.guard&&c.f.gann===7&&c.f.first==='roam'&&c.f.sent
  }
]

const loan=(n,s,p)=>h('loan'+n+' '+[...s].map(k=>'soil'+'NESW'.indexOf(k)).join(' ')+' collect'+p)
const opened=[travel,...dates.map(d=>[d,h('out')]),h('cabinet')]
const objects=['W','SW','SWW','SSWW','SESEE'].map((s,i)=>loan(i,s,0))
const echoes=['S','NN','SSE','NNNN','EEESS'].map((s,i)=>loan(i,s,1))
tests.push(
  {name:'A missing name after dispatch',steps:[travel,h('dig0 dig1 dig2 put3 put1 put0 put2 enter route3 route0 route1 route2 send out cabinet'),echoes[0],h('shut enter ledger walk3 boy')],check:c=>c.f.read&&c.f.boy&&c.f.samples[0]===7},
  {name:'All the unimportant things',steps:[opened,objects,echoes,h('step shut enter walk3 meet sandal lead0 lead1 deliver roam')],check:c=>c.has('hsVarnish')&&c.has('hsHeel')&&c.f.wall.length===10&&c.done('history:calf')},
  {name:'Working wheel and street museum',steps:[travel.slice(0,2),'buy:wood',travel.slice(2),dates[0],h('out cabinet loan0 soil0 undo soil3 collect0 shut enter walk1 expand1 walk0 route3 route1 route1 route2 send out cabinet exhibit chooseStand0 stand0 racks shut town')],check:c=>c.f.mounts[0]===0&&c.done('history:warrants')},
  {name:'The witness and her workbench',steps:[opened,echoes,h('remain loan4 fix0 soil2 fix2 soil1 undo giveBack'),objects.slice(1,4),h('shut page1 enter walk2 east walk1 chute walk0 sip out page2 enter plate jaw')],check:c=>c.f.gann===4&&c.count('fish')===2&&c.f.flow[0]===1}
)



