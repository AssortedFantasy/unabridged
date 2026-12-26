const join=['go:green','go:cardsParlour','cards:join']
import {versoTests} from './verso-replays.mjs'
const act=s=>s.split(' ').map(k=>'cards:'+k)
const lesson=act('lesson rules return study return past return pick0 hand pick0 board0 pick0 board1 pick1 board0 pick1 board0 pick3 board1p pick1 board2 pick0 board0 pick1 board1p pick0 board2p')
export const tests=[
  ...versoTests,
  {name:'album',steps:[join,act('album suitM cardM4 slot0 boxes save1 starter boxes load1')],check:c=>c.f.deck[0]==='M4'},
  {name:'lesson and print shop',steps:[join,lesson,act('press ink packI back album suitO cardO4')],check:c=>c.f.won.lesson&&c.f.album.includes('O4')&&c.at==='cardsParlour'},
  {name:'plate and concession',steps:[join,'go:green','go:market','buy:wood','go:green','go:woods','go:fell','cards:rubM19','go:woods',act('meetM17 concede cancel concede resign')],check:c=>c.f.album.includes('M19')&&c.at==='woods'&&!c.f.games}
]
const game=line=>line.split(' ').map(m=>['cards:pick'+m[0],'cards:board'+m.slice(1)])
tests.push(
  {name:'portrait from Sila',seed:7,steps:[join,'go:green','go:woods','cards:meetM17',game('10 31 02 02 11p 02p 12 02 02')],check:c=>c.f.won.M17===1&&c.f.album.includes('M17')&&c.at==='woods'},
  {name:'bootmakers after a draw',steps:[join,act('events cupapprentices round'),game('30 11 02 31 11 12 30p 31 00'),
    'cards:round',game('00 20 12 10 31 32p 12 01 32'),'cards:round',game('20 30 32 01p 21 32 20 01p 02')],check:c=>c.f.cups.apprentices===1&&c.f.games===3},
  {name:'draft comeback',seed:7,steps:[join,act('events cupdraft draftG11 draftC5 draftO3 draftO8 draftG4 draftG6 draftQ7 draftO6 draftC15 draftM10 draftM1 draftO13 round'),
    game('31 01 10 10p 21 22p 31 21 00'),'cards:round',game('31 30 12p 10 21 31 02 22p 02'),
    'cards:round',game('30 12 11 02 01 10 10 32p 12p')],check:c=>c.done('cards:drafter')&&c.f.album.length===23&&!c.f.run}
)
tests.push({
  name:'restore the beekeeper and cross the white road',seed:7,
  steps:[join,'go:green','go:woods','cards:meetM17',game('10 31 02 02 11p 02p 12 02 02'),
    'go:green','go:market','buy:herb','go:green','go:woods','go:fell','cards:rubM19','go:woods','go:green','go:vine',
    'cards:rubM20','cards:meetM18',game('00 21p 11 30p 30 22 31 31 00'),
    'go:green','go:cardsParlour',act('files restoreM back sailings punch landM')],
  check:c=>c.at==='vine'&&c.f.album.includes('M21')&&c.has('cardsToken')
})

const engraving=act('press work work back studio block front setI1 wake setG1 condition setguest stamp setM engrave open seat0 take0 file')
tests.push({
  name:'Hire the shop and collect at the counter',steps:[join,act('press work work work back'),engraving,act('rent studio back'),
    'go:green','go:vine',act('circle supply bundle0 rare'),'rest','rest','rest','cards:rent'],
  check:c=>c.f.volumes[0].copies===2&&c.f.profit>0&&!c.f.groups.vine.payment
})
tests.push({
  name:'one sponsored run per new block',steps:[join,engraving,act('use seat1 take0 file')],
  check:c=>c.f.volumes.length===2&&c.f.volumes[0].copies===1&&c.f.volumes[1].copies===0
})
tests.push({
  name:'the back kitchen plays your own edition',seed:7,steps:[join,engraving,act('studio back'),'go:green','go:inn',
    act('circle supply bundle0 free visit'),game('00 31 02 10 01 22 20p 31p 02p'),act('leave'),'wear:cardsClip'],
  check:c=>c.done('cards:mirror')&&c.f.groups.inn.patron&&c.trait('focus')>=2&&c.f.deck[0]==='M3'
},{
  name:'paper, ink and delayed receipts',steps:['go:green','go:market','buy:ink','buy:cloth','go:green','go:cardsParlour','cards:join',engraving,
    act('runstock papercloth colourink studio back'),'go:green','go:vine',act('circle supply bundle0 rare leave'),'rest','rest','rest','go:green','go:cardsParlour',
    act('studio routes collect')],
  check:c=>c.f.profit>0&&c.f.volumes[0].copies>=3&&!c.f.groups.vine.payment
})

const pay=[join,act('stair sitbond post1'),game('00 11 10'),act('double'),game('20 20 12'),act('double'),game('32 12 02')]
tests.push(
  {name:'restore the wages',steps:[pay,act('return')],check:c=>c.count('coin')===12&&c.done('cards:wages')&&!c.f.purses},
  {name:'pocket the wages',steps:[pay,act('pocket sitbond post1')],check:c=>c.count('coin')===15&&c.done('cards:strike')&&c.f.game.b.brass[1]===2},
  {name:'call and lose',seed:7,steps:[join,act('stair sitbond post1'),game('00 21 30p'),act('double'),game('11p 32 12p'),act('double'),game('12 31 00')],
    check:c=>c.count('coin')===8&&c.f.purses===-4},
  {name:'optician makes Rees fold',seed:1,steps:['path:past','path:pastchart','path:trainlore','path:takeglass',join,act('stair'),{id:'cards:alias',answer:'Noonday'},
    act('sitlice post1'),game('01 31 30'),act('double')],check:c=>c.f.tableName==='Noonday'&&c.f.purses===1&&c.done('cards:fold')},
  {name:'optician checks a stolen Rushlight',seed:23,steps:['path:past','path:pastchart','path:trainlore','path:takeglass',join,
    act('stair sitlice post1'),game('01 31 30'),c=>c.f.game.b.units.some(x=>x.side&&x.id==='M1'&&x.rate===2)?'cards:trick':null],
    check:c=>c.f.game.night.spent&&c.f.game.b.units.some(x=>x.side&&x.id==='M1'&&x.rate===0)},
  {name:'letter an edition',steps:[join,act('press work work back studio block'),{id:'cards:caption',answer:'Wine ~ Smoke'},
    act('engrave open seat0 take0'),{id:'cards:file',answer:'Two Crowns'},act('studio mirror pick0 hand study return concede resign')],
    check:c=>c.f.volumes[0].title==='Two Crowns'&&c.f.open[0]===c.f.editions[0]}
)
