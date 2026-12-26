const road=['go:green','go:woods','go:fell','go:red','go:hungerpitLip']
const trek=(...steps)=>[road,...steps.map(s=>typeof s==='number'?'hungerpit:lane'+s:s.includes(':')||s==='rest'||s==='wait'?s:'hungerpit:'+s)]
const cow=['herder',2,1,1,'soup',1,1,'soup',1,'lark',0,1,1]
const town=[...cow,'soup',2,'dig',2,'dig',1,'pip']
const run=[...town,'dairy','run','light',0,1,'dig',2,'feed',2,'feed',1,'feed',1,0,1,0,1,1,2,'weigh']
export const tests=[
  {name:'cow',steps:['go:green','go:market','buy:rope','go:green','go:inn',trek(...cow,'land','sell','whistle','hunter','call')],check:c=>c.f.home&&c.f.r.cats===2&&c.count('coin')===20},
  {name:'two families',steps:trek(...town,'land'),check:c=>c.f.home&&c.f.pip&&!c.f.dairy},
  {name:'win and feed',steps:trek(...run,'wing','land'),check:c=>c.f.dairy&&c.f.wins===1&&c.f.awake&&c.has('hungerpitSail')},
  {name:'press',steps:trek(...run,'cake','beyond',1,'cut'),check:c=>c.f.pantry&&c.has('hungerpitCake',3)&&c.f.drift.at===25},
  {name:'sleeves',steps:trek('packbread','raft','rules',2,1,'salad',1,'pack','cut','raft',2,1,1,'splice'),check:c=>c.done('hungerpit:drift')&&!c.f.drift},
  {name:'drift in sleep',steps:trek('herder',2,1,1,1,1,1,'lark','rest'),check:c=>c.at==='inn'&&!c.f.r&&c.f.drift.at===8},
]

