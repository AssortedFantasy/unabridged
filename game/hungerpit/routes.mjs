const road=['go:green','go:woods','go:fell','go:red','go:hungerpitLip']
const trek=(...steps)=>[road,...steps.map(s=>typeof s==='number'?'hungerpit:lane'+s:s.includes(':')||s==='rest'||s==='wait'?s:'hungerpit:'+s)]
const cow=['herder',2,1,1,'soup',1,1,'soup',1,'lark',0,1,1]
const town=[...cow,'soup',2,'dig',2,'dig',1,'pip']
const run=[...town,'dairy','run','light',0,1,'dig',2,'feed',2,'feed',1,'feed',1,0,1,0,1,1,2,'weigh']
const watch='path:past path:pastsiege path:trainblade path:takeedge mud:face mud:winter mud:hunt go:green mud:speak mud:believe mud:draft go:market mud:draft go:quay mud:tarn wear:mudCord mud:paper go:market go:green mud:shoes go:inn'.split(' ')
const torn=trek('herder','salad',2,2,'soup',2,'patch',1,'dig',1,2,'soup',1,0,'soup',0,1,1,2)
export const tests=[
  {name:'A shield catches the last root at Goodwife',steps:[watch,torn,'hungerpit:run'],check:c=>c.hp===1&&c.f.city&&c.f.r.race&&c.f.r.root===1&&!c.state.flags.mud.guard},
  {name:'No watch at the twelfth ring',steps:[watch.filter(k=>k!=='mud:shoes'),torn],check:c=>c.at==='inn'&&!c.f.city&&!c.f.r&&c.f.drift.at===12},
  {name:'Green food',steps:trek('herder',2,2,1,1,1,1,0,1,1,2,'dig',2,'dig',1,'drove','run'),check:c=>c.done('hungerpit:drove')&&c.f.r.drove&&c.f.r.herd>=4},
  {name:'cow',steps:['go:green','go:market','buy:rope','go:green','go:inn',trek(...cow,'land','sell','whistle','hunter','call')],check:c=>c.f.home&&c.f.r.cats===2&&c.count('coin')===20},
  {name:'two families',steps:trek(...town,'land'),check:c=>c.f.home&&c.f.pip&&!c.f.dairy},
  {name:'win and feed',steps:trek(...run,'wing','land'),check:c=>c.f.dairy&&c.f.wins===1&&c.f.awake&&c.has('hungerpitSail')},
  {name:'Three lights under the wreck',steps:trek(...run.slice(0,run.lastIndexOf('feed')+1),'cut','rest',
    'raft',2,1,1,'soup',2,2,'soup',1,2,1,1,0,0,'patch',1,'rest','run',0,1,2,1,'hook'),
    check:c=>!c.f.awake&&c.f.r.share===3&&!c.f.drift&&c.f.r.ring===16},
  {name:'press',steps:trek(...run,'cake','beyond',1,'cut'),check:c=>c.f.pantry&&c.has('hungerpitCake',3)&&c.f.drift.at===25},
  {name:'sleeves',steps:trek('packbread','raft','rules',2,1,'salad',1,'pack','cut','raft',2,1,1,'splice'),check:c=>c.done('hungerpit:drift')&&!c.f.drift},
  {name:'All the mouths before supper',steps:trek('herder',2,2,1,'cut','raft',2,2,'hook'),check:c=>c.done('hungerpit:drift')&&!c.f.drift&&c.f.r.herd===6&&c.f.r.shell===0&&c.f.r.grass===10},
  {name:'drift in sleep',steps:trek('herder',2,1,1,1,1,1,'lark','rest'),check:c=>c.at==='inn'&&!c.f.r&&c.f.drift.at===8},
]

const voice=[...town,'land','newsage','raft','callPip',0,'callPip',1,2,'callPip',2,'soup',2,'soup',1,2,1,1,0,0,'patch',1]
const oldWeeks=[
  'count scrape rob','coat scrape rafters','horse rafters rob','inside scrape rafters',
  'dogs scrape rob','same scrape rob','hare scrape rafters',
].map(w=>('then '+w+' night').split(' ').map(k=>'hunger:'+k))
const cross=(k,t)=>['hunger:dispatch'+k,...[...t].map(v=>'hunger:pull'+v)]
tests.push(
  {name:'Up with Pip',steps:trek(...voice,'rest','son','soup',2,2,1,'soup',2,2,1,'soup',2,1,1),check:c=>c.f.reunion==='son'&&c.at==='hungerpitLip'},
  {name:'Down with Gilly',steps:trek(...voice,'land','visit',2,1,1,'soup',1,1,1,1,1,1,1,1,1,'run'),check:c=>c.f.reunion==='visit'&&c.f.r.grass===10},
  {name:'Twenty names',steps:[
    trek(...town,'dairy','land','newsboy'),'hunger:start',oldWeeks,'go:red','go:fell','go:woods','hunger:rill','hunger:ora',
    cross('stone','424313'),'hunger:bakeRye',cross('night','3514343'),cross('bones','52334242'),cross('toll','4154'),
    'hunger:feeproof',...'44331'.split('').map(v=>'hunger:pull'+v),'hunger:firstHouse',cross('chair','251313131'),
    'hunger:rillOut','go:fell','go:red','go:hungerpitLip','hungerpit:packhungerRye','hungerpit:ride','hungerpit:bothBells',
    'hungerpit:land','hungerpit:middle','hungerpit:ride','hungerpit:run'
  ],check:c=>c.done('hunger:line')&&c.done('hunger:chair')&&c.f.reunion==='half'&&c.f.r.shell===2},
)
const nursery=[...run,'wing','land','nurse','wear:hungerpitSail','pool0',
  'lure0',0,1,0,'lure0',0,'lure1',0,'lure2',1,'lure0',1,'soup',0,1,'lure0',2,'lure1',2,0,'keepCalf','land']
const winter=[...nursery,'rest','nurse','pool1',0,'lure1',0,'lure2',0,'lure0',0,'lure1',0,2,'lure0',0,'soup',1,2,1,'lure1',1,'dig',0,'wildCalf','land']
const pound=[...winter,'rest','nurse','pool2','lure2',0,'lure1',1,0,1,'lure1',2,'lure0',0,'lure2',0,1,'lure0',1,0,'lure1',2,'soup',0,'wildCalf','land']
tests.push(
  {name:'The mouth in the deep',steps:trek(...pound,'alone','guide3'),
    check:c=>c.f.guideRay===3&&c.f.reef===8&&c.f.nursery===3&&c.done('hungerpit:freeSong')&&c.has('hungerpitConch')},
  {name:'Willow ray',steps:trek(...run,'wing','land','nurse','pool0','lure0',0,'lure0',1,'lure0',2,'soup',1,
    'lure0',0,'lure0',0,'lure0',0,'soup',1,2,'lure2',2,'lure0',1,'lure0',1,'keepCalf','land','herder',0,0,0),
    check:c=>c.f.r.escort===0&&c.f.wards[0]==='Minnow'}
)
const aid=('hearths order1 ember3 ember6 ember4 hearths order1 ember2 ember6 ember1 ember3 hearths ember0 ember0 order2 ember7 ember5 ember2 '+
  'hearths ember6 order2 ember3 order0 ember7 ember4 ember4').split(' ').map(k=>'hunger:'+k)
tests.push({name:'Light reaches the nurseries',steps:[
  trek(...pound),'hunger:start',oldWeeks,'go:red','go:fell','go:woods','hunger:rill','hunger:ora',
  cross('stone','424313'),cross('night','3514343'),cross('bones','52334242'),cross('toll','4154'),
  'hunger:feeproof',...'44331'.split('').map(v=>'hunger:pull'+v),'hunger:firstHouse',aid,
  'hunger:rillOut','go:fell','go:red','go:hungerpitLip','hungerpit:raft'
],check:c=>c.done('hunger:hearth')&&c.f.r.coal})
tests.push({name:'Shares without winning',steps:trek(...run,'wing','land','wear:hungerpitSail','rest',
  'raft',2,1,1,'soup',2,2,'soup',1,2,1,1,0,0,'patch',1,'rest','pact',
  'room0',0,'room1',1,'room2',2,'room0',0,'room2',2,'room2',2,'room2',2,'soup',1,'room0',0,'patch',2,
  'dig',2,'dig',1,'weigh','cake','land'),check:c=>c.f.shared&&c.f.wins===1&&c.f.school&&c.f.pantry})
