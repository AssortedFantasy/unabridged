const w=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):'weather:'+k)
const start=w('@green @weatherYard sign')
const watch=[start,w('@green watch')]
export const tests=[
  {name:'First roofs',steps:[start,'go:green','go:market','buy:rope','go:green',w('watch warn gang approach save1 decide @weatherYard cash')],check:c=>c.f.saves===1&&c.done('weather:rescuer')},
  {name:'Loss',steps:[watch,w('approach decide house')],check:c=>c.f.damage.orr===1},
  {name:'Sheets',steps:[start,w('@weatherWash accept soap soap wring wring wring finish')],check:c=>c.f.index===1}
]

const network=[watch,w('observe labour observe @market'),'buy:rope','buy:rope','go:green','go:woods','wood',w('@green watch observe observe post pledge warn approach observe decide @woods @fen watch post @woods @green @market @quay @coast watch post @quay @market @green @weatherYard @weatherLab buy master')]
tests.push(
  {name:'Turn the current',steps:[network,w('jet pairorr pairshore tiltcold')],check:c=>c.f.belts.orr.temp===6&&c.f.proofs===1&&c.has('weatherNeedle')},
  {name:'Weather pot',steps:[start,w('@weatherLab buy @weatherYard @green watch draw jars pourrain')],check:c=>c.f.shifts.length===2&&c.f.shifts[1].kind==='rain'}
)

tests.push(
  {name:'Delayed sunshine',steps:[start,w('@green @market'),'buy:ink','buy:oil',w('@green @weatherYard @weatherLab buy stillclear @weatherYard @green watch jars delay pourclear approach decide')],check:c=>c.f.saves===1},
  {name:'Laundry in the rain',steps:[start,w('@weatherWash accept line'),'rest',w('basket wring wring wring wring wring wring finish')],check:c=>c.f.index===1}
)
const wash=n=>w(['accept',...Array(n).fill('soap'),...Array(Math.ceil(3*n/2)).fill('wring'),'finish'].join(' '))
tests.push({name:'Register',steps:[start,'go:weatherWash',wash(2),wash(3),wash(2),wash(3),wash(2),'wear:weatherShirt'],check:c=>c.wears('weatherShirt')&&c.done('weather:hett')})
