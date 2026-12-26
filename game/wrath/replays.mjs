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
const fourFires=steps('@clock','@sky','look','@high','@pass','@mine','look','@pass','@market','@quay','@coast','look','@quay','@market','@green','@inn','look')
const pane=[city,[...mouth.slice(0,-2),'wrath:loose','wrath:back'],rain,
  steps('towrCrown','climb','blowhowl','blowbreath','blowbreath'),lastFire,
  steps('blowiron','blowhowl','blowpast','blowsalt','blowiron','killwheel','dawnash','out'),fourFires,
  steps('@green','@market','@pass','@high','@sky','@clock','@veil','ashes','upper','voices','guidepane','startrise','aidused')]
const upper=[city,hand,rain,mouth,crown,'wrath:upper']
// Read a digit as one of the six front strokes, a space as the next animal.
const drive=(name,path)=>steps('start'+name,...[...path.replaceAll(' ','')].map(x=>'drive'+Math.floor(+x/2)+(+x%2)))
const first=drive('rise','504 5314')
const country=[upper,first,drive('silver','5333 150 5224441'),drive('rain','2214 12034545451 12014251'),drive('field','1220 23013 35222441'),drive('dark','0505454542 234304 5313 13303024')]
const steer=steps('low','out','@clock','@sky','look','@clock','@veil','return','upper','herd','seat0','fillwolf','seat1','fillmoon','seat2','fillsharp','seat3','fillheart','raise','inherit0','inherit0','bornsky','upfield','.wear:wrathYoke')
const atHouse=steps('low','out','@ink','@still','@curseRookery')
const curse=s=>s.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):'curse:'+x)
const toBed=[atHouse,curse('@curseTable readdog hunt fly1 bury2 fly3 seal readhare hunt turn0 fly1 bury2 fly0 seal readeel hunt fly3 bury0 bury2 fly3 seal @curseRookery below enterpot sink sowBack1 sowBack5 sowForward4 enterember sink sowForward5 sowForward3 sowForward5 sowForward0 sowBack1 rise')]
const fire=[upper,first,toBed,steps('@still','@ink','@veil','return','upper'),drive('red','2210 4544541')]
const paired=['1123322','100100','30012217','01122003223','00021121101','13310216','512200'].map((text,n)=>['curse:door'+n,...[...text].map(x=>'curse:'+(x>=4?'alone':'step')+(+x%4))])
export const tests=[
  {name:'Grass on the other side of the glass',steps:[pane,steps('drive21','drive00','drive10','low','dawnsill','upper')],
    check:c=>c.done('wrath:pane')&&c.f.herd.drive.queue.join()==='nun,calf,stone,red,cowrie'&&c.f.herd.drive.hp===32&&c.f.herd.drive.leg===1},
  {name:'The window collects twice',steps:[pane,steps('drive00','drive00','drive00')],
    check:c=>!c.done('wrath:pane')&&c.f.herd.drive.queue[0]==='nun'&&c.f.herd.drive.hp===18},
  {name:'Take a house back into the night',steps:[fire,atHouse,'curse:pair',paired,'curse:bridge',steps('@still','@ink','@veil','return','upper','voices','guidehouse','startrise','drive21','aidused')],check:c=>c.done('curse:above')&&c.has('curseShoe')&&c.f.herd.drive.pace===7},
  {name:'All five long drives and a calf born in the Blue Stair',steps:[country,steer,steps('hard'),drive('dark','0354 33021 1210 355251')],check:c=>c.has('wrathGold')&&c.trait('speed')===5&&c.f.herd.owned.includes('moon')&&c.done('wrath:blackdark')},
  {name:'Take a wish from the red house and return a bell',steps:[fire,steps('startrise','aidspark')],check:c=>c.has('curseSpark')&&c.has('wrathEmber')&&c.f.herd.drive.silent},
  {name:'What ash cannot call back',steps:[ashes,steps('ashes','upper','voices','guideash','startrise','aidused','aidvow','low','upper')],check:c=>c.f.herd.drive.pin&&c.f.herd.drive.guard===6&&c.f.ash},
  {name:'Ash cannot rebuild a broken god',steps:[city,hand,rain,mouth,crown.slice(0,-2),lastFire],
    check:c=>c.f.ash&&c.f.war.open&&c.f.war.turn===7&&c.f.war.hp.join()==='0,0,0,1'&&c.f.war.city===0},
  {name:'Set the stair back under the city',steps:[city,hand,rain,mouth,steps('towrCrown','climb','blowbreath','blowbreath','kindle','never','blowrally')],
    check:c=>!c.f.ash&&c.f.war.city===9&&c.f.war.power===4&&c.f.war.used.includes('rally')&&c.f.war.hp[0]===2},
  {name:'five rescues and a cracked hull',steps:[gate,travel.slice(0,-1),steps('shipwake','swear','towrBlast'),travel],check:c=>c.has('wrFoam')&&c.count('wrBell')===1&&c.count('wrFlag')===1&&c.f.rescued.length===5},
  {name:'the anvil cannot restore a burned crown',steps:[city,hand,mouth,burn,steps('climb','blowiron','aim2','blowbreath','blowbreath')],check:c=>c.f.war.hp[1]===8&&c.f.war.hp[2]===5},
  {name:'king in the pit',steps:[ashes,'wrath:ashes'],check:c=>c.done('wrath:dead')&&c.has('wrShard')&&c.f.ash},
  {name:'four fires after the last fire',steps:[ashes,fourFires],check:c=>c.done('wrath:world')&&['Ossa','Miri','Zet','Red Tam'].every(name=>c.state.log.some(e=>e.text.includes(name)&&e.turn>ashes.flat(Infinity).length))},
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
