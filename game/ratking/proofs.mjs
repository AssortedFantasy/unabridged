const enter=['go:green','go:woods','go:fen','go:under','go:bone','go:ratkingJaw','ratking:join']
const act=s=>s.split(' ').map(v=>'ratking:'+v)
const house=act('cases case0 open act0 actX actX actX actX actX')
const breath=act('cases case0 open act0 act0 actX act0')
export const tests=[
  {name:'A fixed address',steps:[enter,house,act('shop loaf')],check:c=>c.f.winners[0]===1&&c.has('bread',4)},
  {name:'A breath held',steps:[enter,breath],check:c=>c.f.air===1&&c.f.cash===3},
]
