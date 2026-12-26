const dock=['go:green','go:market','go:pass','go:high','go:frost','go:winterJetty']
const w=text=>text.split(' ').map(x=>'winter:'+x)
const open=[dock,w('light givebread givebread pageyard makewall maketrap')]
const night=[open,Array(18).fill('rest')]
const circuit=[dock,w('light givebread givebread pageice pack12 loadgrub loadgrub inviterem toYard dogs toGulf lookred lookmill lookseed toSill chip toTooth lookred lookmill lookseed sound rope pageyard prism pagestars starred set11 starmill set4 starseed set8')]
const mirror=[circuit,Array.from({length:3},(_,i)=>c=>'winter:shutter'+c.f.patterns[i]),w('starmill vane0 vane0 vane2 vane2 vane2')]
const stoke=c=>c.f.heat<20?'winter:stoke':'winter:line'
const kitchen=[mirror,w('pagehearth'),stoke,stoke,stoke,w('pagestars starred send send letter note starmill send send pagehearth'),stoke,stoke,stoke,w('pagestars roof first')]
const keeper=[kitchen,w('pagehearth'),stoke,stoke,stoke,w('pageice loadgrub loadgrub inviteoss toGarden crop toTower keeper wick woman nurse toCamp')]
const station=[keeper,w('pageyard makewall maketrap pagehearth line line line line line'),Array(14).fill('rest'),w('pagetable station launch land leave supply')]
const tagged=[dock,w('pantry pageice loadgrub loadblocks toYard bone rope leave')]
const parish=[dock,w('pantry pagecrew seenoll talk sleep pageice invitebell pack12 toYard toGulf throw pull pull give hold give pull give pull lung belfry')]
const pier=[dock,w('light leave pier')]
const deep=[pier,w('lower floodW coastM floodM wire winch lower floodM coastE floodM coastW core brake coastE coastE nest winch')]
const birds=[deep,w('lower coastE coastE floodE coastE floodM coastM hatch wind trainfloat trainknife trainrag brake climbM coastE coastW brake haul floodW climbW climbM coastW coastW coastW land')]
const garden=[birds,w('atlas isle0 plot1 plantb plot2 plantc green isle1 plot0 plantm green isle2 plot5 plantm green')]
const picture=[pier,w('lower floodW coastM floodM wire winch west coastW trace coastE coastE coastE ink floodM climbE develop climbW climbW coastW land stairs back pagetable picture')]
export const tests=[
  {name:'A name down the pipe',steps:[parish,w('ringnoll breath barrel')],check:c=>!c.f.crew.noll.still&&c.f.restored===1&&c.f.warmth===16&&c.done('winter:belfry')},
  {name:'Heat from the parish',steps:[parish,w('pipe rope')],check:c=>c.at==='winterCamp'&&c.f.nextBreath>c.f.watch&&c.f.heat>=8},
  {name:'A ship before she sailed',steps:[picture,w('printcrew')],check:c=>c.has('winterProof')&&c.f.crew.noll.trust===1},
  {name:'The moving floor',steps:[picture,w('printsea')],check:c=>c.f.cross&&c.f.lane},
  {name:'An engraved hub',steps:[picture,w('printburn pageyard gear pageice loadgrub loadgrub toYard dogs kennel')],check:c=>c.f.auto&&c.f.copper},
  {name:'Three new lands',steps:[garden,w('deedcrew shut stairs back pageice flyTooth sound flyCamp')],check:c=>c.done('winter:countries')&&c.f.soundings&&c.f.prism&&c.f.lane&&c.at==='winterCamp'},
  {name:'A bad patch of weather',steps:[garden,w('isle1 plot0 plantb original index deedpaper shut')],check:c=>c.has('winterAtlas')&&c.f.deep.plan[1]==='mrbtac'},
  {name:'Continental brood',steps:[birds,w('stairs back pageice loadgrub toYard updraft bone rope pageice haulwinterYard')],check:c=>c.has('winterSash')&&!c.f.stashes.winterYard&&c.done('winter:wings')},
  {name:'The sleeping coast',steps:deep,check:c=>c.has('winterMedal')&&c.f.watch===0&&c.f.hour===3},
  {name:'Tank and pointer',steps:[pier,w('lower floodW coastW load14 climbE coastE climbE coastE land lower coastE floodE coastE load19 coastW coastW climbW load31 climbM load24 climbW floodE land stairs back')],check:c=>c.f.deep.tank&&c.f.deep.gyro&&c.f.deep.airbag&&c.f.grub===14},
  {name:'Sunday finds food on a full sledge',steps:[dock,w('pantry pageice loadgrub loadgrub loadblocks loadblocks loadblocks toYard dogs bone bone kennel toCamp stoke pageice toYard fetch')],check:c=>c.f.bag.grub===5&&!c.f.stashes.winterYard.grub},
  {name:'The last heat goes over the ice',steps:[dock,w('pantry ovenoff pageice pack12 inviterem toYard'),'wait'],check:c=>c.f.watch===1&&c.f.crew.oss.still&&c.f.mate==='rem'},
  {name:'Open the new station',steps:station,check:c=>c.done('winter:station')&&c.done('winter:family')&&c.has('winterSeal')&&c.f.shadowOnly},
  {name:'A living keeper can speak for herself',steps:[station,w('back hear votechart hear voteno hear voteask hear votetree hear votebaby')],check:c=>c.f.theftChoice==='ask'&&c.f.caseChoice==='tree'&&c.f.nameChoice==='baby'},
  {name:'Bring Leven home after the shadows meet',steps:[station,w('back pageice pack6 toYard toGulf landing rope pagetable land')],check:c=>c.done('winter:ashore')&&!c.f.shadowOnly},
  {name:'Rescue line and a choice of cargo',steps:[tagged,w('back stoke pageice loadgrub loadgrub toYard fetchblocks')],check:c=>c.f.bag.blocks===4&&c.f.stashes.winterYard.grub===1&&c.f.stashes.winterYard.blocks===1},
  {name:'Hear the captain after thawing him',steps:[dock,w('coal pagecrew seenoll talk pagehearth'),'rest','rest',w('pagetable hear pagecrew seenoll sleep pagehearth stoke pagecrew seenoll wake pagetable votestand')],check:c=>c.f.chartChoice==='stand'&&c.f.restored===1},
  {name:'Meet yourself at the wreck',steps:kitchen,check:c=>c.has('winterSun')&&c.has('winterReceipt')},
  {name:'Return the keeper and the baby',steps:[keeper,w('stoke pageice pack6 toYard toGulf landing')],check:c=>c.done('winter:landing')&&c.done('winter:woman')},
  {name:'Down to the last serving',steps:[night,w('pagetable launch leave packet')],check:c=>c.done('winter:unbroken')&&c.at==='coast'&&c.has('winterPin')},
  {name:'Solve the three sight pairs',steps:mirror,check:c=>c.done('winter:three')&&c.has('winterFlame')&&c.done('winter:mill')},
  {name:'Whale and bees',steps:[dock,w('pantry pageice invitebell pack12 toYard toGulf throw pull hand give hold hold pull give hand rope stoke pageice pack6 toGarden bee rope leave')],check:c=>c.done('winter:breath')&&c.has('winterHoney',2)},
  {name:'Emergency sleep and recovery',steps:[dock,w('coal ovenoff'),'rest','rest','rest','rest',w('ovenhigh stoke stoke pagecrew seerem wake')],check:c=>!c.f.crew.rem.still&&c.f.restored===1},
  {name:'Letters in lemon juice',steps:[dock,w('coal pagecrew seenoll talk secret pageyard makewall boat boat boat pagetable hear voteadmit pagehearth stoke stoke pageice invitenoll pack12 toYard toGulf sail toCamp pagecrew seerem talk pagetable launch')],check:c=>c.done('winter:night')},
]
