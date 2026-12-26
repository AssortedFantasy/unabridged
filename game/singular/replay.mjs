export const route=['go:green','go:woods','go:fell','go:sky','go:singularHouse','singular:ticket']
export const act=(...ids)=>ids.map(id=>'singular:'+id)
const walk=answer=>({id:'singular:walk',answer})
export const film=(id,...takes)=>[...act('show'+id),...takes.flatMap((s,i)=>[walk(s),...act(i===takes.length-1?'develop':'print')])]
export const bus=film('bus','NE','SNEEE')
export const flood=film('flood','S.....NN','SSNEEENNNE')
export const weather=film('weather','SSEEE','NN..........EEE','SSEEEEWWWWNNEEEEE')
export const wood=film('wood','SS','EEEENNEE','ENNWESSEEEEEEEE')
export const booth=film('booth','NNEEEWWWSSSS','..EEEE','NNEESNWWSSSSEEEEEE')
export const plays=[
  {name:'first print by hand',steps:[route,act('showbus','stepN','stepE','print','stepE','stepE','stepE','develop')],check:c=>c.has('singularTorch')&&c.done('singular:bus')},
  {name:'a dam in silver',steps:[route,bus,flood],check:c=>c.has('singularTin')},
  {name:'the sun',steps:[route,bus,weather],check:c=>c.has('singularVane')},
  {name:'the trial',steps:[route,bus,wood],check:c=>c.has('singularSeed')},
  {name:'second shift',steps:[route,bus,flood,wood,booth],check:c=>c.has('singularLeader')},
]
