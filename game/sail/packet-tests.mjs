const board=['go:green','go:market','go:quay','go:coast','sail:board']
const run=s=>s.split(' ').map(k=>'sail:'+k)
const strip=(k,s)=>['sail:packet','sail:packet'+k,...s.split('').map(d=>'sail:packet'+d),'sail:packetSend','sail:packetOut']
const proof=strip('E3','ENWN')
const orders=answer=>['sail:tender',{id:'sail:plot',answer},'sail:tenderOut']
const read=run('tender takeBearing reelLaunch tenderOut')
const refit=c=>c.f.hull<7?'sail:yard':'wait'
const five=[board,proof,orders('W'),'sail:N',read,'sail:W',refit,run('tender reelLaunch tenderOut'),
  orders('WWW'),run('W S E N'),read,refit,
  run('S W S'),refit,run('tender reelLaunch tenderOut'),orders('WNN'),run('S E E'),read,refit,
  run('W W N'),refit,run('tender reelLaunch tenderOut'),orders('S'),run('S W W'),read,refit,
  run('N N'),refit,run('E E tender reelLaunch tenderOut'),orders('ES'),run('W W'),refit,run('N N tender takeBearing')]
const circuit=[board,proof,
  run('S S'),strip('E5','WEWWNNE'),refit,
  run('W W N'),strip('C4','SSWSWSSNNNNE'),refit,
  run('N W W'),strip('A3','NNWSSSSEENN'),refit,
  run('S S'),strip('A5','SEEEEWSWNWNNN'),refit,
  run('N N'),refit,run('N N E'),strip('B1','NESSEENWWSWNNNE'),refit,
  run('S E E'),strip('D2','NWWSWSWW')]
export const packetTests=[
  {name:'Little launch brings a tin back',steps:[board,proof,orders('.'),run('N tender reelLaunch tenderOut')],check:c=>c.has('sailTin')&&c.f.tender.at==='E2'&&!c.f.tender.load},
  {name:'Five lines and the pilots',steps:[five,run('housepilots changeEnds')],check:c=>c.done('sail:mirren')&&c.f.p==='D4'&&c.f.tender.at==='A1'&&c.f.tender.house==='pilots'},
  {name:'Restore the undersea post',steps:[circuit,strip('play','NWWWSWNWNNSEEEEWSSEESW'),strip('dark','SSSWWSWNNNEEEENEE')],check:c=>c.done('sail:post')&&c.done('sail:show')&&c.done('sail:night')&&c.has('sailMice')},
  {name:'Passenger and cargo go together',steps:[board,proof,run('W N'),strip('D2','NWWSWSWW'),run('load packet slingE3')],check:c=>c.f.p==='E3'&&c.f.hold[0].from==='D2'&&c.count('coin')===21},
  {name:'Store a strip and correct a call',steps:[board,run('packet packetE3 packetN packetOut packet packetUndo packetE packetN packetW packetN packetSend')],check:c=>c.has('sailPilot')&&c.f.post.best.E3===4}
]
