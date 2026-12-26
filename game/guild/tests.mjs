const g=s=>s.trim().split(/\s+/).map(k=>'guild:'+k)
const start=['go:green','go:market','go:guildHouse',g('sign')]
const call='pickNoll pickMoss pickIone'
const first=g('board planbell '+call+' send')
const finish=g('main reports waitbell waitbell waitbell paybell main board readbell votea')
const train=(id,drills)=>g('meet'+id+' '+drills+' roll')
const route=[
  'go:green',Array(15).fill('bake'),'go:market',Array(6).fill('buy:rope'),'go:guildHouse',g('sign roll'),
  train('Noll','train1 train1 train2 train2 train3'),
  train('Moss','train0 train0 train2 train3 train3'),
  train('Ione','train0 train0 train0 train1 train1 train3'),
  g('meetNoll bring roll meetMoss bring camp fire homeNoll homeMoss main board'),
]
function job(id){
  return g('plan'+id+' '+call+' terms setcareful orders send main reports '+('wait'+id+' ').repeat(3)+'pay'+id+' main board')
}
const country=(id,vote)=>[job(id),g('read'+id+' vote'+vote),job(id)]
const locks={
  bell:'ring ring ring ring wolf ring ring',
  mill:'fill0 pour0 dump1 pour0 fill0 pour0 dump1',
  bow:'boat1 boat3 boat0 boat1 boat2 boat3 boat1',
  lace:'swap2 swap1 swap0 swap2 swap1',
  red:'hand0 hand0 hand2 hand2 gold1 gold1 gold3 gold3',
  old:'door0 door2 door3',
}
const below=(id,ending='remember')=>g('enter'+id+' trap '+locks[id]+' actorNoll move3 '+(id==='bell'||id==='mill'?'':'actorMoss move3 ')+ending)
const witnesses=[route,country('bell','a'),country('mill','b'),country('bow','b'),country('lace','a'),country('red','a'),
  g('main roll meetNoll bring roll meetMoss bring main maps'),
  below('bell'),below('mill'),below('bow'),below('lace'),below('red')]
const callout=[
  'go:green','go:market','buy:oil','buy:rope','buy:wood','go:guildHouse',
  g('sign aid stores packlamp materialoil stores packlines materialrope stores packtimber materialwood stores packfood materialbread'),
  g('aid callgreen predict answer post usetimber uselamp uselines usefood returnWatch'),
  'go:market','go:green',g('wire onsite worktrack worksling workrefuge'),'rest','rest',
]
const allDistricts=['green','fen','free','court','under','steppe','frost','sky','brass','jade','ink','orchard','rim']
const reconstruction=[
  'go:green',Array(20).fill('bake'),'go:market',
  ['wood','rope','rope','oil','oil'].map(k=>'buy:'+k),
  ['wood','wood','rope','rope','rope','cloth','cloth','oil','oil','herb','herb'].map(k=>'buy:'+k),
  'go:guildHouse',g('sign aid stores packtimber materialwood materialwood stores packlines materialrope materialrope materialrope'),
  g('stores packcloth materialcloth materialcloth stores packlamp materialoil materialoil stores packmedicine materialherb materialherb stores packfood materialbread materialbread aid'),
  allDistricts.slice(0,-1).map(k=>[g('call'+k+' answer'),'rest','rest','rest',g('account petition buildroad aid')]),
  g('stores packtimber materialwood stores packlines materialrope materialrope stores packlamp materialoil materialoil stores packfood materialbread materialbread aid'),
  g('callrim answer post usetimber uselamp uselamp uselines uselines usefood usefood returnWatch'),
  'go:market','go:quay','go:coast','go:rim',g('wire special'),'rest',g('onsite workrefuge workledger'),'rest','rest','go:coast','go:quay','go:market','go:guildHouse',
  g('account petition buildroad'),
]
export const tests=[
  {name:'The first stretcher in from the Green',steps:['go:green','bake','bake','go:market','buy:herb','buy:cloth','buy:oil','go:guildHouse',
    g('sign aid stores packlamp materialoil stores packmedicine materialherb stores packcloth materialcloth aid callgreen answer post usecloth uselamp usemedicine')],
    check:c=>c.f.watch.cover===2&&c.f.watch.cases[3].place===1&&!c.f.watch.cases[3].hit&&!c.has('guildAid')},
  {name:'Two letters qualify a litter captain and a host',steps:[
    'go:green','bake','bake','go:market','buy:ink','buy:ink',callout.slice(2),'go:market','go:guildHouse',
    g('account followIone letter recount appoint1 back bring main roll meetNoll career letter recount appoint2 back bring camp partnerIone partnerNoll')],
    check:c=>c.f.careers.Ione.post===1&&c.f.careers.Noll.post===2&&c.f.partner==='Noll'&&c.trait('heart')===1&&!c.trait('haul')},
  {name:'Peony keeps the next crew in step',steps:[callout,'go:market','go:guildHouse',g('aid callfen answer neighbours invitegreen next next next')],
    check:c=>c.f.calls.green.helped==='fen'&&c.f.watch.neighbour==='green'&&c.f.watch.warm},
  {name:'The winter fleet and all thirteen district crews',steps:reconstruction,
    check:c=>c.done('guild:circle')&&c.has('guildColours')&&c.f.calls.rim.safe===4},
  {name:'A joiner lifts the stand',steps:['go:green',Array(13).fill('spin'),'go:market','go:guildHouse',g('sign aid callgreen answer next'),'go:market','go:green',g('wire special')],
    check:c=>c.done('guild:helpgreen')},
  {name:'Relief, letters and an escort on the road',steps:[callout,
    'go:market','go:guildHouse',g('account followMoss letter partners appoint0 back bring camp partnerMoss')],
    check:c=>c.done('guild:safegreen')&&c.done('guild:handsgreen')&&c.trait('sight')>=2&&c.f.pairs.length===1},
  {name:'Rebuild the Green on site',steps:[callout,'go:market','buy:wood','go:guildHouse',g('account petition stores packtimber materialwood'),
    'go:market','go:green',g('branch buildroad cache')],
    check:c=>c.done('guild:roadgreen')&&c.has('guildSling')},
  {name:'An understaffed watch and a public vigil',steps:[start,g('aid callgreen fresh crewNoll answer logs predict'),'rest','rest','rest',
    g('account followNoll letter leave'),'go:market','go:green',g('branch remembered')],
    check:c=>c.f.calls.green.remembered&&c.f.careers.Noll.losses>0&&c.f.leave.Noll>c.hour},
  {name:'A manual written in borrowed kit',steps:['go:green','go:market','buy:ink','buy:wood','go:guildHouse',
    g('sign kit makepike rack drawpike'),'wear:guildPike',g('kit roll meetMoss teach noterear kit rack pegpike kit roll meetMoss wearpike')],
    check:c=>!c.has('guildPike')&&!c.wears('guildPike')&&c.f.manuals.Moss.index===0&&c.f.people.Moss.kit==='pike'},
  {name:'Carrying medicine through a front',steps:[start,g('board planbell '+call+' terms setexpress pack2 orders send main reports checkbell waitbell waitbell waitbell paybell')],
    check:c=>c.f.archive[0].includes('°C')},
  {name:'The first letter',steps:[start,first,finish,'go:market','go:green',g('officebell')],
    check:c=>c.has('wood',5)&&c.f.people.Noll.lead===1&&c.f.country.bell==='a'},
  {name:'On the road with Moss',steps:[start,g('roll meetMoss talk talk bring camp aidMoss'),'go:market','buy:herb','go:green','go:woods',g('askMoss'),
    'wood','go:fell',g('settleMoss homeMoss')],
    check:c=>c.done('guild:friendMoss')&&c.state.xp.wild===6&&!c.f.aid},
  {name:'Adjacent schools, officer and peg rail',steps:['go:green','bake','bake','go:market','buy:ink','buy:cloth','buy:wood','buy:wood','buy:wood','go:guildHouse',
    g('sign plan site0 buildyard site7 buildschool main kit makepike roll meetNoll wearpike train0 main'),first,finish,job('bell'),'rest','rest',
    g('main council advance badgeNoll ruleshare')],
    check:c=>c.f.people.Noll.office&&c.f.people.Noll.v[0]===5&&c.f.law==='share'},
  {name:'Two simultaneous jobs, one captain alone',steps:[start,g('board planbell pickNoll terms setoath orders send planmill pickMoss pickIone send main reports supplymill forcemill'),
    'go:market','rest','rest','go:guildHouse',g('paybell paymill')],
    check:c=>c.f.wins===1&&c.f.people.Noll.jobs===1&&c.f.archive.length===2},
  {name:'The fire doors and the family table',steps:[witnesses,below('old','family')],
    check:c=>c.done('guild:family')&&c.f.truce.length===6&&!c.f.run&&c.f.wins===10&&!c.has('guildBlue')&&!c.done('guild:stone')},
  {name:'Stay in the burning kitchen to save both heirlooms',steps:[witnesses,
    g('enterold trap '+locks.old+' actorNoll move0 actorMoss move2 actorNoll move1 actorMoss move3 actorNoll move3 refuge hearth main home kitchen'),'wear:guildBlue'],
    check:c=>c.done('guild:stone')&&c.done('guild:shirt')&&c.trait('fire')>=3&&c.count('bread')===8},
]
