const steps=(...ids)=>ids.map(k=>k.startsWith('@')?'go:'+k.slice(1):k.startsWith('.')?k.slice(1):'pilgrim:'+k)
const enter=steps('@green','@market','@pass','@pgHouse','enter')
const beds=steps('@pgBeds')
const table=steps('@pgTable')
const term=steps('navfinish','vote')
const begin=(k,withFriend=false)=>steps('@pgRoad','road'+k,withFriend?'together':'alone','@pgHouse','@pass')
const halt=steps('stop','keepfast')
const short=steps('stop','keeprite')
const watch=steps('book','roadrest','put')
const trip=[
  begin('hearth',true),short,watch,steps('@market'),short,watch,
  steps('@green'),short,watch,steps('@inn'),short
]
const cases=[beds,steps('casebed','register','organize','joint','back','caseword','hold','read','night','bury','believemortal','back')]
export const tests=[
  {name:'hospice equipment',steps:[enter,steps('@pgBench','worktrade','shoppgBoard','workkit','fitpgCrutch','.wear:pgCrutch')],check:c=>c.trait('haul')>=2},
  {name:'skill and stock',steps:[enter,steps('@pgBench','batchbread','processbread','scull','worktrade','sendpgLoaf','shoppgBoard','workkit','fitpgCrutch')],check:c=>c.has('pgCrutch')&&c.has('pgLoaf',4)},
  {name:'road of kitchens',steps:[enter,trip,steps('book','ways','wayhearth','@green','.bake','.bake','.bake','.bake','book','usemeal')],check:c=>c.done('pilgrim:withhearth')&&c.f.count===0&&c.has('pgMitts')},
  {name:'ward relief and canvass',steps:[enter,steps('@pass','doorhome','relief','escort','doorpledge','agree1','doorvoices','serve3','@pgHouse'),table,steps('navmap','inspectpass','nav','navlobby','nav'),term],check:c=>c.f.term===1&&c.f.shifts===4&&c.f.towns.pass.roll.reduce((a,b)=>a+b)===12},
  {name:'lodging and convictions',steps:[enter,cases],check:c=>c.done('pilgrim:servants')&&c.done('pilgrim:deathbed')&&c.trait('speech')>=1},
  {name:'militia and responsibility',steps:[enter,steps('@pass','doorhome','raid','doorpledge','buy0','@pgHouse'),beds,steps('caseguilt','admit','admit')],check:c=>c.f.answered===2&&c.done('pilgrim:answered')},
  {name:'open testimony',steps:[enter,beds,steps('caserope','remember','@pgHouse','@pass','statementarms','@ruin','@court','statementcourt','@free','@quay','statementpost','@market','@pass','@pgHouse','@pgBeds','hearing','openfile')],check:c=>c.done('pilgrim:panel')&&c.f.towns.court.school},
  {name:'the ninth chair',steps:[enter,table,Array(6).fill(term),steps('@pgHouse','@pgBeds','caseelect','indirect','@pgHouse','@pgTable'),term],check:c=>c.done('pilgrim:guardian')&&c.f.term===7&&c.has('pgPaper')},
  ...[
    ['steps',['ruin','court','free','quay']],
    ['flour',['market green','woods','green vine','orchard']],
    ['coal',['mine','under','still','ink']],
    ['ridge',['high','frost','red','fell']],
    ['salt',['market quay coast','rim','jade','sun']]
  ].map(([k,legs])=>({name:'walk '+k,steps:[enter,begin(k),legs.map(leg=>[steps(...leg.split(' ').map(a=>'@'+a)),halt])],check:c=>c.done('pilgrim:'+k)}))
]
