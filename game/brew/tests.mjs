import {draws,signsOf} from './signs.mjs'
export const b=(...ids)=>ids.map(k=>'brew:'+k)
export const home=['go:green','go:woods','go:fen','go:brewHouse']
export const start=[home,b('lesson','mud','air'),'go:brewStill']
export const mate=(a,d,...mods)=>b('pick'+a,'pick'+d,...mods,'fire')
export const pair=(a,d,...mods)=>mate(draws[a],draws.find(k=>signsOf[k][1]===d),...mods)
export const tests=[
  {name:'first marriage',steps:[start,pair(0,0),pair(0,1),b('case','drinkbrewClover','purge0','shut')],check:c=>c.has('brewRoot')&&c.done('brew:boil')&&!c.f.heart.some(Boolean)},
  {name:'a rainy day',steps:[start,pair(3,5),b('case','usebrewRain','shut')],check:c=>c.at==='brewHouse'},
  {name:'two wings',steps:[start,pair(3,4),pair(3,2),b('case','drinkbrewLeague','drinkbrewAlbatross','shut'),'go:brewHouse','go:fen'],check:c=>c.done('brew:lynx')&&c.has('brewOil',2)&&c.has('fish',4)&&c.f.heart[0].n===4},
  {name:'permanent winds',steps:[start,pair(3,1),'go:brewHouse','go:fen','go:woods','go:green',b('setbrewWind','reapbrewWind')],check:c=>c.at==='brewHouse'&&c.f.shrines.brewWind===c.day},
  {name:'sulphur by suggestion',steps:[start,b('index','tab4','solve04','fire')],check:c=>c.has('brewOrchard')},
  {name:'work by the hearth',steps:[start,pair(2,3),pair(2,1),b('case','drinkbrewSummer','drinkbrewSmith'),'go:brewHouse','go:fen','herb'],check:c=>c.has('brewOil')&&c.has('iron')&&c.has('herb',3)},
  {name:'a travelling furnace',steps:[start,pair(3,0),'go:brewHouse','brew:fitbrewSwift','go:fen','herb',b('case','field','test','testherb','clear','index','solve00','fire','shut')],check:c=>c.f.fitted.brewSwift&&c.f.known.herb&&c.has('brewRoot',2)}
]
