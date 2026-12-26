const steps=(...ids)=>ids.map(k=>k.startsWith('@')?'go:'+k.slice(1):k.startsWith('.')?k.slice(1):'pilgrim:'+k)
const enter=steps('@green','@market','@pass','@pgHouse','enter')
const beds=steps('@pgBeds')
const table=steps('@pgTable')
const term=steps('navfinish','vote')
const begin=(k,withFriend=false)=>steps('@pgRoad','road'+k,withFriend?'together':'alone','@pgHouse','@pass')
const halt=steps('stop','keepfast')
const short=steps('stop','keeprite')
const coldPot=[enter,begin('hearth'),halt,steps('@market'),halt,steps('@green'),halt,steps('@inn'),halt]
const watch=steps('book','roadrest','put')
const four=['path:past','path:pastmill','path:traincraft','path:takeclock',enter,begin('hearth'),
  steps('stop','keepstudy','@market'),short,watch,steps('@green','stop','keephand','@inn'),halt,
  steps('@green','@market','@pass','book')]
const trip=[
  begin('hearth',true),short,watch,steps('@market'),short,watch,
  steps('@green'),short,watch,steps('@inn'),short
]
const cases=[beds,steps('casebed','register','organize','joint','back','caseword','hold','read','night','bury','believemortal','back')]
const convert=[
  enter,steps('@pass','@ruin','@glass','@shNave','@shKiln','.shrine:joincoal','@shNave','@glass','@ruin','@pass','@market'),
  Array(6).fill('buy:wood'),
  steps('.shrine:pray','.shrine:anathema','@pass','@ruin','@glass','@shNave','@shChapter','.shrine:draft','.shrine:writecoin','.shrine:writeox','.shrine:writeox','.shrine:sign','@shNave','@glass','@ruin','@pass','@pgHouse'),
  table,steps('navparties','admit','nav','@pgHouse','@pass','doorhome','relief','escort','doorvoices','serve4','@pgHouse'),table,term,
  steps('@pgHouse','@pass','doorhome','doorvoices','serve4','companion')
]
export const tests=[
  {name:'return to the stove for testimony',steps:[four,'pilgrim:returnfile'],check:c=>c.done('pilgrim:livinghearth')&&c.done('pilgrim:returnhearth')&&!c.f.towns.pass.fed},
  {name:'serve without a public record',steps:[four,'pilgrim:returnwork'],check:c=>!c.done('pilgrim:livinghearth')&&c.f.towns.pass.fed&&c.f.towns.pass.peace},
  {name:'the sack is still full',steps:[enter,begin('flour'),steps('@market','@green'),short,steps('@woods'),halt,steps('@green','@vine'),halt,steps('@orchard'),halt],check:c=>c.f.walks.flour.includes(5)&&!c.f.towns.green.fed},
  {name:'clockmaker proves the kitchen girls’ claim',steps:[
    'path:past','path:pastmill','path:traincraft','path:takeclock',enter,begin('hearth',true),
    steps('stop','keepstudy','@market','stop','keepstudy','@green'),halt,steps('@inn'),short,
    steps('@green','@market','@pass','doorhome','doorpledge','agree0')],
    check:c=>c.done('pilgrim:livinghearth')&&c.rank('lore')<4&&c.f.towns.pass.voice===0&&c.f.walks.hearth.includes(3)&&!c.f.towns.pass.fed},
  {name:'raise a generation of the fifth party',steps:[convert,steps('@market','.sell:gem','.buy:rope','@green','.helm','@woods','.cut:2','.cut:1','.wait','.wait','.wait','.window','@green','.tell','@woods','.home','@green','@vine','@orchard','@glass','speak','patient')],check:c=>c.f.visitor===4&&c.done('pilgrim:friend4')},
  {name:'the chair changes hands',steps:[enter,steps('@pass','@market','@quay','doorhome','relief','companion','doorvoices','serve3')],check:c=>c.f.visitor===1&&c.f.towns.quay.chair===3&&c.maxHp===20},
  {name:'the houses get their stipend',steps:[enter,steps('@pass','@market','@quay','doorhome','relief','companion','@market','@pass','@pgHouse'),table,term],check:c=>c.f.enacted.includes('endow')&&c.f.visitor===1&&c.trait('spirit')===1},
  {name:'escort past the watch tower',steps:[enter,steps('@pass','doorhome','escort','companion','@ruin','@court','@ruin','speak','patient','speak','send','@pass','@pgHouse','rejoin0')],check:c=>c.done('pilgrim:friend0')&&c.trait('guard')===1&&c.trait('sight')===1},
  {name:'bearers cross',steps:[enter,steps('@pass','@market','@quay','doorhome','relief','companion','@market','@green','.bake','.bake','@market','@quay','@free','@court','@still','speak','patient')],check:c=>c.maxHp===25&&c.trait('spirit')===1},
  {name:'tenant in the Yearwood',steps:[enter,steps('@pass','@market','@green','doorhome','relief','companion','.bake','.bake','@vine','@orchard','speak','patient')],check:c=>c.done('pilgrim:friend2')&&c.trait('wild')===1},
  {name:'the cooper',steps:[enter,steps('@pass','@mine','doorhome','relief','companion','@pass','.oil','.oil','@high','@sky','@clock','@brass','speak','patient')],check:c=>c.done('pilgrim:friend3')&&c.trait('craft')===1},
  {name:'hospice equipment',steps:[enter,steps('@pgBench','worktrade','shoppgBoard','workkit','fitpgCrutch','.wear:pgCrutch')],check:c=>c.trait('haul')>=2},
  {name:'skill and stock',steps:[enter,steps('@pgBench','batchbread','processbread','scull','worktrade','sendpgLoaf','shoppgBoard','workkit','fitpgCrutch')],check:c=>c.has('pgCrutch')&&c.has('pgLoaf',4)},
  {name:'road of kitchens',steps:[enter,trip,steps('book','ways','wayhearth','@green','.bake','.bake','.bake','.bake','book','usemeal')],check:c=>c.done('pilgrim:withhearth')&&c.f.count===0&&c.has('pgMitts')},
  {name:'a letter without Ada',steps:[enter,begin('hearth',true),halt,steps('@market'),halt,steps('@green'),short,steps('@inn'),short],check:c=>!c.done('pilgrim:withhearth')&&c.f.towns.pass.peace&&c.f.towns.pass.fear===1&&c.state.log.some(l=>l.text.includes('take down the address'))},
  {name:'wait up for Ada',steps:[enter,begin('hearth',true),halt,steps('@market'),halt,steps('@green','stop','reunite','keephand','@inn','stop','keephand')],check:c=>c.done('pilgrim:withhearth')&&c.f.towns.pass.fed&&!c.f.towns.pass.want&&!c.f.towns.pass.peace},
  {name:'carry a cold pot',steps:coldPot,check:c=>c.f.walks.hearth.includes(2)&&!c.f.towns.pass.fed&&c.has('pgMitts')},
  {name:'lobby past a sworn proxy',steps:[coldPot,steps('@green','@market','@pass','@pgHouse','@pgBench'),
    Array(22).fill('pilgrim:scull'),'pilgrim:worktrade',Array(15).fill('pilgrim:shoppgPage'),
    steps('@pgHouse','@pgTable'),Array(6).fill(term),steps('navlobby','amend'),Array(5).fill('pilgrim:move0'),
    c=>{
      if(c.f.towns.free.voice!==0||c.f.towns.vine.voice!==-1)throw Error('Press lane was already carried by Well ward')
      return 'pilgrim:nav'
    },term],check:c=>c.f.riders.includes(0)&&c.f.term===7},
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
