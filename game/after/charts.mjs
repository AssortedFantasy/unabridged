// Hex cells A1..D4 run 0..f. These routes prove both petitions can be
// settled without reversals, crossovers, money or an extra tow.
const go=s=>s.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):'after:'+x)
const start=go('@green @woods @fen @under @still cross @afterHall @afterCourt @afterReed @afterBasin')
const map=(i,route,k=0)=>['after:map'+i,...Array.from(route,x=>'after:swim'+parseInt(x,16)),'after:award'+k]
const first=[start,map(0,'37')]
const state=[first,map(1,'659840',1),map(2,'6abfed9562',1),map(3,'3765489a67b',1),map(6,'37ba95621048cdeabf')]
export const chartTests=[
  {name:'a country on the water',steps:[state,map(7,'65489ab73210459defba'),go('embassy countyafterGate launchFree countyafterRow')],check:c=>c.has('afterBell')&&c.has('afterTurns')&&c.at==='afterRow'},
  {name:'shaded shirts',steps:[first,map(1,'65984'),map(2,'6abfe'),map(3,'3765489a'),go('greenShirts soupCart seaBed')],check:c=>c.has('cloth',2)&&c.f.fruit===2&&c.f.stew>=3},
  {name:'before the evening class',steps:[first,map(4,'67baedc8'),map(5,'659ab7321'),go('bottling littleTug map1 tug0 tow3 undoSwim backMap')],check:c=>c.f.cargo[0]===1&&c.f.basin.gift},
  {name:'an afternoon at school',steps:[first,map(4,'67baedc84562',1),map(5,'659ab73210459d',1),go('nightSchool')],check:c=>c.has('afterReed',2)}
]
