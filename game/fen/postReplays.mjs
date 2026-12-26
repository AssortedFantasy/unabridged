const f=(...ids)=>ids.map(id=>'fen:'+id)
const start=['go:green','go:woods','go:fen','go:fenLock','go:fenLane','go:fenSlip','fen:seedpost']
const run=(letters,keys)=>f('mailletters',...letters.split(' ').map(k=>'load'+k),'maildesk','castpost',...keys.split(' ').map(k=>'post'+k))
const red=run('onion','ford fair pool home')
const house=i=>f('reedlot'+i,'reedplant')
const second=[...f('mailgrow'),house(1),...f('reeddesk')]
const pair=run('wage ferry','ford crane spit crane fair crane fair pool bell home')
const third=[...f('mailgrow'),house(2),house(3),...f('reeddesk','mailfleet','hitch2','maildesk')]
const families=[red,second,pair,third]
const grow=f('mailresidents','workseed','worklinen','workpost','backpost')
const answer=run('reply','ford crane rain fair ford pool bell school rain spit home')
const late=run('vigil','spit crane fair school rain school sea bell home')
const packet=route=>f('packetboat',...route.split(' ').map(k=>k==='+'?'packet':'post'+k))
const growCode=(n,code)=>f('reedlot'+n,'reedbuds',...[...code].map(x=>'reedbud'+x),'reedcancel','reedplant')
const sealed=['go:green','go:woods','go:fen','go:fenLock','go:fenRafts','fen:hobb','go:fenLock',...f('strip','in','west','east','out','sea','spring','east','out','voices'),'go:fenLane','go:fenSlip','fen:seedpost']
export default [
  {name:'chartered nursery',steps:[sealed,red,second,...f('mailresidents','workseed','backpost'),'rest','rest','rest','go:fenLane','go:fenRafts','fen:share'],check:c=>c.f.slip.landings.onion>=2&&c.has('fenPearl')},
  {name:'the ferryman’s other face',steps:[start,families,run('music rain','ford crane rain school sea bell home'),...f('mailgrow','reedlot2','reedbase','reedstrain4','reedplant','reeddesk'),run('mirror','pool school sea bell home')],check:c=>c.f.slip.done.mirror},
  {name:'three breeds',steps:[start,families,run('music rain','ford crane rain school sea bell home'),...f('mailgrow'),growCode(0,'OGKKGO'),growCode(1,'BBBGGK'),growCode(2,'WLKWLK'),...f('reeddesk','mailshows','maildesk'),packet('ford crane rain spit'),...f('posttug')],check:c=>c.done('fen:exhibit')&&c.has('fenSeed')},
  {name:'four fares',steps:[start,families,packet('+ ford + fair + pool bell + sea bell home')],check:c=>c.f.slip.express&&c.has('fenBoat')},
  {name:'a red boot full of seed',steps:[start,red],check:c=>c.done('fen:post')&&c.f.slip.done.onion},
  {name:'wake a hybrid',steps:[start,...f('mailgrow','reedlot1','reedpollen','reedstrain0','reedlong','reedpos','reeddonor'),{id:'fen:reedplant',answer:'Clover'}],check:c=>c.f.slip.lots[1].name==='Clover'&&c.f.slip.lots[1].code==='GGBKOB'},
  {name:'post under a green flag',steps:[start,families,grow,answer,...f('mailresidents','livepost','collectonion','backpost'),run('music rain','ford crane rain school sea bell home')],check:c=>c.f.slip.landings.onion===2&&c.has('fenKeel')&&c.has('fenAwl')},
  {name:'seven night bells',steps:[start,families,answer,...f('mailfleet','turnhouse2','maildesk'),late],check:c=>c.done('fen:vigil')&&c.has('fenWick')},
  {name:'kin on the wet road',steps:[start,families,answer,...f('mailresidents','refuge','backpost','mailgrow','reedlot0','reedbase','reedstrain1','reedplant','reeddesk','mailresidents','guests')],check:c=>c.f.slip.guests&&c.has('fenPearl')},
  {name:'old names beneath the post',steps:[start,families,run('oath','bell school fair crane spit crane ford home')],check:c=>c.done('fen:oath')},
  {name:'homes on six strokes',steps:[start,families,grow,'go:fenLane','go:fenLock',...f('in','west','east','out','sea','spring')],check:c=>c.f.slip.landings.ferry===2&&c.f.runs===1},
  {name:'try again after the steam tug',steps:[start,...f('mailletters','loadonion','maildesk','castpost','postford','posttug','castpost','postford','postfair','postpool','posthome')],check:c=>c.f.slip.done.onion}
]
