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
export const tests=[
  {name:'eight lengths',steps:[school,strip('hand','WNWWNNN','walk0 walk1 turnD4 ride1 ride0 walk0 turnD2 walk0 ride3 ride2')],check:c=>c.has('lanternLace',8)&&c.done('lantern:apart')},
  {name:'two on a pillow',steps:[school,strip('hand','WNWWNNN..SSSSW','walk0 walk1 walk3 turnB4 ride0 lamp ride1 walk2 walk3 skip2 ride0 turnB2 turnB2 walk2')],check:c=>c.done('lantern:joint')&&c.has('lanternSecond')},
  {name:'a city in lace',steps:safe,check:c=>c.has('lanternLace',4)&&c.done('lantern:heart')},
  {name:'hospital',steps:[path,first,ward,run('talkward mats talkwash swim wash help help pull')],check:c=>c.has('lanternApron')&&c.f.pacts.wash==='swim'&&!c.f.run},
  {name:'black sun',steps:[path,first,run('talkwash black ward ink walk3')],check:c=>c.f.run.ink===24}
]
