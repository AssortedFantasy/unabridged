const path=['go:green','go:woods','go:fen','go:under','go:lanternPier']
const run=s=>s.split(' ').map(id=>'lantern:'+id)
const first=run('wash walk0 walk0 ride1 walk3 walk0 walk2 ride3 walk2 walk2')
const ward=run('ward lamp ride3 lamp lamp ride0 walk1 skip1 walk3 ride2 ride1')
const foundry=run('foundry turnE3 walk0 walk0 ride3 walk0 turnA3 walk0 ride1 ride2 walk3 walk3')
const heart=run('heart turnB2 turnD2 ride1 ride2 walk0 lamp walk0 walk3 walk0 walk3 ride1 turnB4 ride3 turnC5 lamp turnC5')
const safe=[path,first,ward,foundry,heart]
const strip=(id,answer,route)=>[run(id),{id:'lantern:write',answer},run('duet '+route)]
const school=[safe,
  strip('bakery','WWWW','walk3 walk3 walk3 walk3 walk0 walk0 turnC3 ride1 walk2 walk2'),
  strip('vine invert','N.WWWWNN','walk1 walk0 lamp walk2 walk0 walk1 walk0 walk0 walk1 walk3 walk2 skip2 skip3'),
  strip('arch','WW..EEEE..S','walk0 walk0 ride3 turnD2 ride1 walk0 walk2 turnC2 walk3 ride2 walk3 turnD2 skip2')]
const twoSchools=[safe,'go:under','go:belowSlip',
  ['pen namecalf rail go mooneat toLoom moonwest mooneat home go toPost toChime mooneggs home',
    'pen carrypost rail go toPost mooneat toChime mooneast mooneast mooneat home',
    'pen other twinChime twinPost twinGlade twinon rail go toPost toDam toLoom home',
    'pen other twinChime twinPost twinDam twinDam twinCloud twinon rail hullfist go toLoom toDam toPost toChime toCloud home'
  ].join(' ').split(' ').map(x=>'below:'+x),'go:under','go:lanternPier']
export const tests=[
  {name:'the water is a way home',steps:[path,first,run('ward walk3 walk3 walk3 walk3 walk0 skip0 walk0 lamp lamp walk1 skip1 walk1 walk2 walk2 turnC3')],check:c=>c.done('lantern:ward')&&!c.f.records.ward.clean&&c.f.records.ward.lace},
  {name:'a lamp under a mountain',steps:[path,first,ward,run('talkward hook'),'go:under','go:belowSlip',
    'pen namecalf rail go mooneat toLoom moonwest mooneat home'.split(' ').map(x=>'below:'+x),
    'go:under','go:lanternPier',run('old wash walk0 lamp walk2 tooth hook')],check:c=>c.f.run.pos===15&&c.f.run.wall===-1&&c.f.run.tiles[15]==='.'},
  {name:'an extra beat from the sky',steps:[twoSchools,strip('bakery','WWWW','shift')],check:c=>c.f.run.clock===0&&c.f.run.offset===1},
  {name:'two kinds of company',steps:[safe,run('talkward hook old wash lamp walk0 hook pull old talkfoundry ice old wash ice walk0 walk0')],check:c=>c.f.run.clock===0&&c.f.run.beat===2},
  {name:'a sliver of time',steps:[path,first,'go:under','go:belowSlip','below:go','below:hook1','below:home','go:under','go:lanternPier',run('glass ward quick turnC3')],check:c=>c.f.run.beat===0&&!c.f.run.free},
  {name:'a travelling shadow',steps:[path,first,'go:under','go:belowSlip',
    'pen namecalf rail go mooneat toLoom moonpanel shade0 mooneat home'.split(' ').map(x=>'below:'+x),
    'go:under','go:lanternPier',run('ward walk0 walk0 tooth')],check:c=>c.has('belowTooth')&&c.f.run.wall===19},
  {name:'retrieve yesterday’s footsteps',steps:[school,strip('hand','WNWWNNN','walk0 walk1 turnD4 ride1 ride0 walk0 turnD2 walk0 ride3 ride2'),run('stairs sail archive tracewash useblack deck0')],check:c=>c.f.run.negative&&c.f.run.echo.length===10},
  {name:'collect the collector',steps:[safe,run('stairs sail deck0 ride1 walk0 ride0 walk3 walk2 walk3 walk3 walk2 turnA3 deck0 ride1 walk3 jump walk3 ride0 walk2 walk2 deck0 lamp ride0 jump walk0 ride0 walk3 walk3 walk3 turnB4 ride2 deck0 turnA3 turnC5 jump turnC1 walk1 walk1 walk2 walk2 turnC1 ride2 ride1')],check:c=>c.has('lanternBottle')&&c.f.heirlooms.length===4&&c.f.victories===1},
  {name:'four rough decks',seed:19,steps:[safe,run('stairs sail deck1 ride0 ride1 walk3 walk3 ride0 walk0 skip2 walk3 deck1 walk1 lamp ride0 walk3 turnD1 ride3 walk2 walk2 walk2 walk2 ride1 walk3 deck1 ride0 ride1 lamp ride3 walk2 ride2 walk1 turnA5 walk1 deck1 turnC5 lamp jump turnB2 walk1 walk1 walk2 walk2 ride1 ride2')],check:c=>c.done('lantern:bailiff')&&c.f.heirlooms.length===4},
  {name:'eight lengths',steps:[school,strip('hand','WNWWNNN','walk0 walk1 turnD4 ride1 ride0 walk0 turnD2 walk0 ride3 ride2')],check:c=>c.has('lanternLace',8)&&c.done('lantern:apart')},
  {name:'two on a pillow',steps:[school,strip('hand','WNWWNNN..SSSSW','walk0 walk1 walk3 turnB4 ride0 lamp ride1 walk2 walk3 skip2 ride0 turnB2 turnB2 walk2')],check:c=>c.done('lantern:joint')&&c.has('lanternSecond')},
  {name:'a city in lace',steps:safe,check:c=>c.has('lanternLace',4)&&c.done('lantern:heart')},
  {name:'hospital',steps:[path,first,ward,run('talkward mats talkwash swim old wash help help pull')],check:c=>c.has('lanternApron')&&c.f.pacts.wash==='swim'&&!c.f.run},
  {name:'black sun',steps:[path,first,run('talkwash black ward ink walk3')],check:c=>c.f.run.ink===24}
]
