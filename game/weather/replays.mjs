const w=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):'weather:'+k)
const start=w('@green @weatherYard sign')
const watch=[start,w('@green watch')]
const roof=[start,w('@green @market'),'buy:wood','buy:wood','buy:cloth',w('@green watch gang approach'),'rest']
const year=[start,w('@green @market @quay @coast @giantShale'),'giant:first','giant:build','giant:launch','giant:shore']
const lastPot=[start,w('@weatherLab buy @weatherYard @green watch draw labour labour @market'),
  'buy:iron','buy:ink','buy:oil',w('@green @weatherYard @weatherLab stillclear stillstorm @weatherYard @green watch jars delay pourclear jars pourstorm approach decide')]
const glassworks=[start,w('@weatherLab buy @weatherYard @green watch draw labour labour @market'),'buy:rope',w('@green watch post pledge jars')]
export const tests=[
  {name:'First roofs',steps:[start,'go:green','go:market','buy:rope','go:green',w('watch warn gang approach save1 decide @weatherYard cash')],check:c=>c.f.saves===1&&c.done('weather:rescuer')&&c.done('weather:watch')},
  {name:'A timer outlasts an immediate gale',steps:lastPot,check:c=>c.f.saves===1&&!c.f.damage.orr},
  {name:'Rain breaks the promise of fog',steps:[glassworks,w('pourrain approach decide')],check:c=>!c.f.proofs&&c.f.damage.orr===2&&c.f.recent[1].includes('promised fog')},
  {name:'Open after the glassworks closes',steps:[glassworks,w('delay pourrain approach decide')],check:c=>c.f.proofs===1&&c.f.saves===1&&c.f.pay===9},
  {name:'A white gale still strips the roofs',seed:32,steps:[start,w('@weatherLab buy @weatherYard @green watch draw labour labour @market'),
    'sell:wood','sell:wood',Array(4).fill('buy:salt'),'buy:herb','buy:herb','buy:iron',
    w('@green @weatherYard @weatherLab stillrain stillrain stillsnow stillstorm stillblizzard @weatherYard @green watch jars pourblizzard decide')],
    check:c=>c.f.damage.orr===2},
  {name:'Finish the roof on the bell',steps:[roof,'weather:repair'],check:c=>c.f.damage.orr===1},
  {name:'Finish the roof too late',steps:[roof,'wait','weather:repair'],check:c=>c.f.damage.orr===2&&c.f.works.orr},
  ...[['a year',['giant:long']],['four seasons',Array(4).fill('giant:next')]].map(([label,steps])=>({
    name:'Away for '+label,steps:[year,steps],check:c=>Object.keys(c.f.damage).length===10&&Object.values(c.f.damage).every(n=>n===4)
  })),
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
const regular=[start,'go:weatherWash',Array(5).fill(w('accept byhand finish'))]
tests.push(
  {name:'Rain finishes the rinse',steps:[w('@green @weatherYard @weatherWash accept line attend basket byhand finish')],check:c=>c.hour===19&&c.count('coin')===22&&!c.f.signed},
  {name:'A forgotten rack',steps:[start,w('@green @market'),'buy:wood','buy:wood',w('@green @weatherYard @weatherWash rack accept inside'),Array(6).fill('rest')],check:c=>c.f.load.site==='basket'&&c.f.load.soil===4},
  {name:'Fold the ballot curtains in bottled fog',steps:[regular,w('@weatherYard @green @market'),'buy:salt','buy:salt','buy:herb','buy:wood',
    w('@green @weatherYard @weatherLab buy stillrain stillfog @weatherYard @green watch jars pourfog @weatherYard @weatherWash accept line hour basket byhand finish')],
    check:c=>c.f.index===6&&c.has('weatherShirt')&&c.state.log.at(-1).text.includes('Five extra coins')}
)
