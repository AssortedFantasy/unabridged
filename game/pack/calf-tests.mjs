const go=s=>s.split(' ').map(k=>k.startsWith('@')?k.slice(1):'pack:'+k)
const open=go('@go:green @go:woods @go:fell hide listen calve')
const ridge=go('drive0 push steady steady steady steady steady')
const river=go('drive1 steady push easy steady push easy push easy')
const antler=go('drive2 push steady easy steady push steady easy steady push')
const country=[open,ridge,river,antler]
const opposite=[open,go('drive0 push steady push steady easy drive1 steady push easy steady push block leap easy drive2 push steady easy steady push steady block push leap')]
const charter=[country,go('vote0 land landing snowpaw snowpaw caseshelf board vote1 land landing shoal board room1 settleghost heart vote2 land landing casedogs board')]
const two=[charter,go('twin0 twin1 twin2 reverse room0 settlefish heart vote0 land landing heatbreathe heatbreathe heatbreathe caseforge board room0 settlehare heart room1 settlefish heart vote1 land landing caseplatform board room1 settleghost heart vote2 land landing swift1 swift2 caseunion board')]
export const calfTests=[
  {name:'A ration on the brow saves a transplanted shoal',steps:[country,go('room2 putbread settlefish heart vote2 land landing casedogs board vote1 room2')],
    check:c=>c.at==='packBrow'&&c.f.calf.port==='under'&&c.f.calf.herds[2]==='fish'&&c.f.calf.stores[2]===1&&c.f.calf.sizes.fish===2&&c.has('fish',4)},
  {name:'a whole moving country',steps:[country,go('ribs hills hill2 mud trailram pad pad invite home listen room1 settleram putpackMeat heart vote0')],check:c=>c.done('pack:guide')&&c.f.calf.herds[1]==='ram'&&!c.f.taken.includes('ram')&&c.f.hills[2].stock===2},
  {name:'the other slope',steps:[opposite,go('vote0 land landing heatbreathe heatbreathe heatbreathe casepit board')],check:c=>c.f.calf.tales.red==='pit'&&c.f.calf.map.join('')==='425'},
  {name:'a pair of countries',steps:[two,go('decree reverse room0 scatter heart ribs marquissoft hills hill0 migrant pad pad bite home')],check:c=>c.has('packMantle')&&c.done('pack:twin')&&c.f.calf.marks.length===6&&c.f.hills[0].stock===3&&c.f.taken.includes('hare')},
  {name:'five measures',steps:[country,go('vote1 land landing cupsmall cuptobig cupsmall cuptobig cupsmall cuptobig cupemptybig cuptobig cupsmall cuptobig pour board ribs')],check:c=>c.f.calf.tales.under==='spring'},
  {name:'a different pasture',steps:[country,go('drive0 push heel push steady push steady easy room0 settlesow heart')],check:c=>c.f.calf.map[0]===4&&c.f.calf.herds[0]==='sow'&&c.f.calf.sizes.hare===1}
]

