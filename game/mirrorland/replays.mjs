const r=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):k.startsWith('!')?k.slice(1):'mirrorland:'+k)
const open=r('@green @market @pass @ruin @glass @mirrorlandShop found')
const league=[open,r('year year')]
const knot=r('pick0 turn1 back pick1 turn4 back pick3 turn2 back pick4 turn1 back year')
const rescue=[
  r('@green @market !buy:wood @pass @ruin @glass @mirrorlandShop found year year'),
  r('pick3 turn1 back pick0 turn1 back pick7 turn1 back council launchlinnet row5 row2 nall trim trim3 angle0 row1 row0 stove stoke row3 row6 band row3 row4 dock'),
  r('launchot row7 row8 hold hold die row5 row4 dock')
]
const wear='wear:mirrorlandLens'
const m=s=>s.split(' ').map(k=>'mirror:'+k)
export const tests=[
  {name:'Lose the cutter, pause its replacement and return to the nursery',
    steps:[open,r('year council launchot row5 row8 launchlinnet row1 out !rest enter row0 stove row3 row4 dock')],
    check:c=>c.f.saved.includes(0)&&c.f.year===1&&c.f.voyage===null},
  {name:'File a plate and find it by source',steps:[open,wear,r('out @glass focus focus atlas nextRegion nextRegion nextRegion nextRegion placeglass set2 pick2')],
    check:c=>c.f.tiles[2]==='glass'},
  {name:'The bucket girl takes a bow',steps:[rescue,r('depose rulebreak back roads giftbread back out @glass @ruin @pass @market !buy:wood @pass @ruin @glass @mirrorlandShop enter council revival'),
    r('row7 row8 hold hold die row5 row2 nall trim trim3 angle0 row1 row0 stove stoke row3 row6 band row3 row4 dock')],
    check:c=>c.f.third&&c.f.saved.length===4&&c.done('mirrorland:revival')},
  {name:'Two horses under two suns',steps:[league,wear,r('out @glass @miStair'),m('look cover oath honest'),r('@miBank'),
    m('mint writsaddle head tail strike under strike edge strike writwages strike tail edge strike head strike head head strike drawer'),
    r('@miStair'),m('stable rideOt'),...'222213144003'.split('').map(n=>'mirror:stride'+n),m('appeal mare wish pleapair yard'),
    r('focus !wear:mirrorGown'),m('expressPike collectPost expressReed sendGlass expressPike'),r('focus focus pick5 plates fitmiStair back pick1 turn1 back pick4 graze back year')],
    check:c=>c.done('mirror:stampPike')&&c.f.album.includes('miLodge')&&c.f.council.includes('pot')},
  {name:'Nine towns under plain glass',steps:[league,wear,r('year year out @glass @red @fell focus @woods @fen focus @woods @fell @sky @clock @veil focus @clock @sky @high @pass focus @mine focus focus'),
    r('pick0 plates fitfell land back pick2 plates fitfen land back pick8 plates fitveil land back pick5 plates fitpass land back pick7 plates fitmine land back year year')],
    check:c=>c.f.council.length===9&&c.has('mirrorlandCoat')},
  {name:'Catch a year',steps:[league,knot],check:c=>c.has('mirrorlandRing')},
  {name:'Barging home with the mint',steps:rescue,check:c=>c.has('mirrorlandKeel')&&c.done('mirrorland:rescue')},
  {name:'A shadow of a ring',steps:[rescue,r('depose hearing back'),knot.slice(3),r('council rulecrew !wear:mirrorlandRing stampcharm !remove:mirrorlandRing'),wear],
    check:c=>c.trait('focus')===2&&c.trait('luck')===1&&c.done('mirrorland:crew')},
  {name:'The mice get a crown',steps:[league,wear,r('roads giftbread back plans save0 pick4 turn1 back plans recall0')],
    check:c=>c.done('mirrorland:league')&&c.trait('craft')===1&&c.count('bread')===3&&c.f.board[4]===0},
  {name:'Ferry and swap',steps:[open,r('pick0 plates fitpot land back pick4 lift back year')],
    check:c=>c.f.tiles[0]==='pot'&&c.f.pop[0]===1&&c.f.pop[4]===0&&c.f.ark===1},
  {name:'A road to an image',steps:[league,wear,r('out @glass focus @ruin focus @pass focus @ruin @glass focus pick1 plates fitruin back year roads landruin')],
    check:c=>c.at==='ruin'&&c.f.council.includes('ruin')}
]
