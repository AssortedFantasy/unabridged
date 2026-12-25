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
export const tests=[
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
  {name:'The fire doors and the family table',steps:[route,country('bell','a'),country('mill','b'),country('bow','b'),country('lace','a'),country('red','a'),
    g('main roll meetNoll bring roll meetMoss bring main maps'),
    below('bell'),below('mill'),below('bow'),below('lace'),below('red'),below('old','family')],
    check:c=>c.done('guild:family')&&c.f.truce.length===6&&!c.f.run&&c.f.wins===10},
]
