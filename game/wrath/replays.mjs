const steps=(...keys)=>keys.map(k=>k.startsWith('@')?'go:'+k.slice(1):k.startsWith('.')?k.slice(1):'wrath:'+k)
const seek=steps('@green','@market','@pass','@high','@sky','@clock','@veil','see')
const gate=[seek,{id:'wrath:cry',answer:'Strike for the harbor'},steps('@clock','@sky','findheight','@high','@pass','@mine','findpit','@pass','@market','@quay','@coast','findsea','@sun','@clock','@veil','enter')]
const travel=steps(...'salt star port wake hammer salt star wake star port'.split(' ').map(k=>'ship'+k))
const city=[gate,travel,'wrath:swear']
const hand=steps('towrCourt','drawsled',...'swing pin swing run1 swing duck run1 run1 swing run0'.split(' ').map(k=>'strike'+k),'back')
const rain=steps('towrFall','pan',...[...'10301212132'].map(k=>'tilt'+k),'pour','back')
const mouth=steps('towrCry','sing',...'door moon bee wolf sea red'.split(' ').map(k=>'note'+k),'host','back')
const crown=steps('towrCrown','climb','aim1','blowiron','blowsalt','blowbreath','blowiron','blowsalt','blowsalt','blowiron','blowsalt','killmace')
const lastFire=['wrath:kindle',{id:'wrath:ash',answer:'ASH'}]
const burn=['wrath:towrCrown',lastFire]
const ashes=[city,rain,mouth,burn,steps('climb','aim1','blowiron','blowsalt','blowbreath','blowiron','blowsalt','blowsalt','blowiron','killflood','dawnash','out')]
export const tests=[
  {name:'Ash cannot rebuild a broken god',steps:[city,hand,rain,mouth,crown.slice(0,-2),lastFire],
    check:c=>c.f.ash&&c.f.war.open&&c.f.war.turn===7&&c.f.war.hp.join()==='0,0,0,1'&&c.f.war.city===0},
  {name:'Set the stair back under the city',steps:[city,hand,rain,mouth,steps('towrCrown','climb','blowbreath','blowbreath','kindle','never','blowrally')],
    check:c=>!c.f.ash&&c.f.war.city===9&&c.f.war.power===4&&c.f.war.used.includes('rally')&&c.f.war.hp[0]===2},
  {name:'five rescues and a cracked hull',steps:[gate,travel.slice(0,-1),steps('shipwake','swear','towrBlast'),travel],check:c=>c.has('wrFoam')&&c.count('wrBell')===1&&c.count('wrFlag')===1&&c.f.rescued.length===5},
  {name:'the anvil cannot restore a burned crown',steps:[city,hand,mouth,burn,steps('climb','blowiron','aim2','blowbreath','blowbreath')],check:c=>c.f.war.hp[1]===8&&c.f.war.hp[2]===5},
  {name:'king in the pit',steps:[ashes,'wrath:ashes'],check:c=>c.done('wrath:dead')&&c.has('wrShard')&&c.f.ash},
  {name:'four fires after the last fire',steps:[ashes,steps('@clock','@sky','look','@high','@pass','@mine','look','@pass','@market','@quay','@coast','look','@quay','@market','@green','@inn','look')],check:c=>c.done('wrath:world')&&['Ossa','Miri','Zet','Red Tam'].every(name=>c.state.log.some(e=>e.text.includes(name)&&e.turn>ashes.flat(Infinity).length))},
  {name:'knowledge of the workshop',steps:[steps('.path:past','.path:pastmill','.path:traincraft','.path:takeclock'),city,rain,hand,steps('towrCrown','climb','blowcalling','blowpast')],check:c=>c.f.war.hp[0]===0&&c.f.war.career==='clock'&&c.f.origin==='mill'},
  {name:'thrower of bones',steps:[steps('.path:past','.path:pastchart','.path:trainlore','.path:takeoracle'),city,rain,hand,steps('towrCrown','climb','blowcalling','blowpast')],check:c=>c.f.war.hp[1]===6&&c.f.origin==='chart'},
  {name:'the city behind three fires',steps:city,check:c=>c.at==='wrCity'&&c.f.rescued.length===5&&c.done('wrath:untouched')},
  {name:'hammer',steps:[city,hand],check:c=>c.has('wrHook')},
  {name:'flood',steps:[city,rain],check:c=>c.done('wrath:torrent')},
  {name:'voices',steps:[city,mouth],check:c=>c.has('wrTimbrel')&&c.f.harmony},
  {name:'all parts',steps:[city,hand,rain,mouth,crown,steps('dawngirl','dawnTam','dawnM','out','return')],check:c=>c.done('wrath:dead')&&c.has('wrHorse')&&c.has('wrMace')},
  {name:'typed refusal',steps:[city,rain,mouth,steps('towrCrown','kindle','ash')],check:c=>!c.f.ash&&c.at==='wrCrown'},
  {name:'ashes forever',steps:[city,rain,mouth,burn,steps('out','enter')],check:c=>c.f.ash&&c.trait('heart')===-1&&c.trait('might')===2}
]
