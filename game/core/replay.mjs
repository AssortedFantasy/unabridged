const green='go:green',market='go:market',woods='go:woods',quay='go:quay',pass='go:pass'
const sign=['job:talk','job:left','job:adopt']
const oven=[green,'go:coreOven','oven:startbread','oven:shape0',Array(4).fill('oven:lip'),'oven:out']
const loom=[green,'spin','spin','go:coreLoft','loom:warpcloth','loom:choose0','loom:throw',
  Array(3).fill(['loom:tip','loom:throw'])]
const crossing=n=>c=>{
  const q=c.f.piece.herb.batch
  const row=[0,3,6].find(i=>new Set(q.tiles.slice(i,i+3)).size===3)
  return 'rush:cut'+(row+n)
}
const steelyard=i=>c=>{
  let n=c.f.piece.oil.batch.mass
  for (let j=0;j<i;j++) n=Math.round(n/3)
  const d=n-3*Math.round(n/3)
  return d?'mill:w'+i+(d+1):'wait'
}
const seat=k=>['go:coreBoar',{id:'boar:name',answer:'Old Seven'},'boar:seat'+k]
const tax=['boar:show','boar:duty']
const witness=['boar:ask','boar:labour']
export const replays=[
  {name:'Outeat the other army',steps:[seat('mouth'),'boar:match',...[0,3,8,9,13].map(n=>'boar:eat'+n),'go:inn',green,'bake'],
    check:c=>c.done('core:mouth')&&c.has('coreHare')&&c.f.supper.alias==='Old Seven'},
  {name:'An agreed divorce and an invitation',steps:[seat('kiss'),'boar:meet','go:inn',green,witness,market,witness,green,'go:inn','go:coreBoar',
    'boar:toast','boar:stage','boar:dance1','boar:stay'],
    check:c=>c.done('core:kiss')&&c.f.supper.date==='Dar'&&c.has('coreGarter')},
  {name:'One main and three taps',steps:[seat('tun'),'boar:start','go:inn',green,tax,market,tax,quay,tax,market,green,'go:inn','go:coreBoar','boar:cash'],
    check:c=>c.done('core:tun')&&c.done('core:square')&&c.has('coreKey')},
  {name:'Beck’s night shift and a consignment to the kitchens',steps:[oven,sign,green,'bake',market,'go:coreYard',
    'yard:cart','cart:loadcoreHare','cart:loadcoreHare','cart:dispatch','cart:go2','cart:wait','cart:bill','yard:call','yard:leave'],
    check:c=>!c.f.calling&&c.f.bookings[2]===1&&c.has('bread',4)&&c.f.piece.bake.shifts===1},
  {name:'Linen from the Slant Room',steps:[loom,sign,green,'spin'],
    check:c=>c.f.calling==='spin'&&c.has('coreSheet',2)&&c.has('coreTow',2)&&c.f.drafts[0]},
  {name:'Lay out a log and sharpen a saw',steps:[green,woods,'go:corePit','job:buy','wear:coreSaw',
    'pit:free','pit:roll','pit:cut4','pit:cut4','pit:cut2','pit:pack'],
    check:c=>c.wears('coreSaw')&&c.f.piece.wood.runs===1&&c.rank('blade')>=2},
  {name:'The floating cut',steps:[green,woods,'go:fen','herb','go:coreMarsh','rush:startherb',
    crossing(0),crossing(1),crossing(2),'rush:finish',sign],
    check:c=>c.has('coreMap')&&c.trait('sight')===1&&c.f.calling==='herb'},
  {name:'Follow two shoals',steps:[green,market,quay,'go:coreStair','river:out','river:cast1','river:cast1',
    'river:rig3','river:cast2','river:land',sign],
    check:c=>c.has('coreBream')&&c.has('corePerch')&&c.f.calling==='fish'},
  {name:'Cover salt pan, leave and return',steps:[green,market,quay,'go:coast','go:corePan','pan:fill','pan:cover',
    'go:coast','salt','salt','go:corePan','pan:skim','pan:shift','pan:shift','pan:rake',sign],
    check:c=>c.has('corePearl')&&c.has('coreFlake')&&c.f.piece.salt.prime===1},
  {name:'Three weights and an honest count',steps:[green,market,pass,'go:coreMill','mill:glean','mill:startcoreSeed',
    steelyard(0),steelyard(1),steelyard(2),c=>c.f.piece.oil.batch.moist?'mill:dry':'wait',
    c=>'mill:terms'+['cake','lamp','coin'][c.f.piece.oil.batch.who],'mill:oil',sign],
    check:c=>c.f.calling==='oil'&&c.has('coreHoney')&&c.trait('speech')===1},
  {name:'Steel from four equal divisions',steps:[green,market,'buy:iron',pass,'go:mine','go:coreHearth',
    'edge:startiron','edge:plan2','edge:0r','edge:2l','edge:set',sign],
    check:c=>c.has('coreSteel',2)&&c.has('coreNail')&&c.f.calling==='ore'},
]
