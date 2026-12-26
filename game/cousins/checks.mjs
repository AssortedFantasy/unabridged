import {kin} from './kin.mjs'
import {dispute,rows} from './rows.mjs'

const play=(...acts)=>acts.map(a=>'cousins:'+a)
const start=['go:green','go:market','go:quay','go:coast','go:rim','go:cousinsHulk','cousins:join']
const island='@green @vine @pairHall door work jo sober @pairKitchen mo stand fat @pairLoft se act petal @pairHall ready plan seatF seatM seatJ seatS seatP serve commons chairs chairsReal oathH chairsBack @vine @green @market @quay @coast @rim @cousinsHulk'.split(' ').map(s=>s[0]==='@'?'go:'+s.slice(1):'pair:'+s)
const sisters=play('visit0','help','home','deck1','visit4','help','home','table','seat4','deck0','seat0','seat1','soup','rows','visit0','secret','rows','visit4','secret','rows')
const office=[start,play('table','seat0','seat3','keep','soup','table','soup','office')]
const careers=kin.flatMap(k=>{
  const t=kin.find(p=>p.deck!==k.deck&&p.talent===k.wants&&!dispute(p.i,k.i))
  const switchDeck=k.i>0&&k.i%4===0?['deck'+k.deck]:[]
  return play(...switchDeck,'visit'+k.i,'help','seat'+k.i,'deck'+t.deck,'seat'+t.i,'spoon0','soup','deck'+k.deck,'visit'+k.i,'future1','home')
})
const scandals=rows.flatMap(({pair:[i]})=>play('visit'+i,'secret','rows','tell'+i))
const cast=job=>[office,play('hire'+job,'choose0','choose3','begin')]
const lesson=play('listen','listen','listen',...[0,1,2,3,4,5].flatMap(i=>['floor'+i,'room'+i]),'prove','proof','hearing')
const crossing=play('load1','load4','load3','cross','cross','sing','load0','load2','load5','cross')
const mothers=[cast('wedding'),play('act0g1','contract','sailaway','hirewindow','begin'),lesson,play('hiremove','begin'),
  play('load1','load4','load3','cross','cross','load0','load2','load5','cross','bury','home','table','clear','seat1','deck1','seat6','seat4','deck2','seat10','seat9','spoon2','soup','table','soup',
  'table','clear','seat9','deck0','seat3','soup','mother','bunk0','assign1','dorm1','assign6','tuck','bunk1','dorm0','assign3','dorm2','assign9','tuck','bunk2','assign10','dorm1','assign4','tuck')]
export const tests=[
  {name:'the whole family',steps:[start,careers,play('rows'),scandals],check:c=>c.has('cousinsCloth')&&c.has('cousinsSpoon')},
  {name:'birthday',steps:[start,play('visit0','help','seat0','seat1','soup','party','birthday0','tellGuest1','partyTable','seat1','seat2','seat3','deck1','seat6','keep','toast','table','toast','table','soup','party','cake')],check:c=>c.f.parties[0]===1},
  {name:'pilot boat',steps:[island,play('join','table','deck1','seat5','deck2','seat8','spoon0','keep','soup','table','soup','pilotRoom','dorm1','assign5','dorm2','assign8','tuck','pilotBoat'),'pair:chairsflag','pair:chairsnocks','pair:chairsAunt'],check:c=>c.at==='cousinsHulk'&&c.has('cousinsFlag')&&c.state.flags.pair.chair.seals===7},
  {name:'Mother',steps:[mothers,play('launch','home','out','return')],check:c=>c.at==='cousinsHulk'&&c.has('cousinsCoat')},
  {name:'mariners',steps:[cast('wedding'),play('act0g1','contract','sailaway','mailwedding','reply')],check:c=>c.has('cousinsSilk')},
  {name:'laugh',steps:[cast('wedding'),play('act0g1','act3g2','act0g1','act3g2','laugh')],check:c=>c.f.clients.wedding==='laugh'},
  {name:'class',steps:[cast('window'),lesson,play('mailwindow','reply')],check:c=>c.has('ink',3)},
  {name:'funeral',steps:[cast('move'),crossing,play('climb','mailmove','reply')],check:c=>c.has('cousinsHat')},
  {name:'interpreter',steps:[start,sisters,play('table','deck2','seat8','deck1','seat4','deck0','seat1','seat0','soup','deck1','visit4','future2')],check:c=>c.f.settled[0]===1&&c.f.career[4]===2},
  {name:'scandal',steps:[start,sisters,play('tell4')],check:c=>c.f.settled[0]===3&&c.f.trust[4]===0},
  {name:'acorns and spare fish',steps:[start,play('deck1','visit7','help','seat7','deck0','seat2','toast','deck1','visit7','future1','seat7','seat6','soup')],check:c=>c.has('fish',2)&&c.f.career[7]===1}
]
