export const route=['go:green','go:woods','go:fell','go:sky','go:singularHouse','singular:ticket']
export const act=(...ids)=>ids.map(id=>'singular:'+id)
const walk=answer=>({id:'singular:walk',answer})
export const film=(id,...takes)=>[...act('show'+id),...takes.flatMap((s,i)=>[walk(s),...act(i===takes.length-1?'develop':'print')])]
export const bus=film('bus','NE','SNEEE')
export const flood=film('flood','S.....NN','SSNEEENNNE')
export const weather=film('weather','SSEEE','NN..........EEE','SSEEEEWWWWNNEEEEE')
export const wood=film('wood','SS','EEEENNEE','ENNWESSEEEEEEEE')
export const booth=film('booth','NNEEEWWWSSSS','..EEEE','NNEESNWWSSSSEEEEEE')
export const night=act('shadow','hirenone','flyshift','k20','k21','r1','open')
export const letter=act('flyletter','k20','k21','r0','drift','open')
export const milk=act('flymilk','k01','k20','k20','drift','r0','r0','drift','open')
export const split=act('flysplit','k20','r1','k02','r0','r1','open')
export const town=act('flytown','k02','r0','r0','r0','drift','r1','r0','drift','open')
export const plays=[
  {name:'first print by hand',steps:[route,act('showbus','stepN','stepE','print','stepE','stepE','stepE','develop')],check:c=>c.has('singularTorch')&&c.done('singular:bus')},
  {name:'a dam in silver',steps:[route,bus,flood],check:c=>c.has('singularTin')},
  {name:'the sun',steps:[route,bus,weather],check:c=>c.has('singularVane')},
  {name:'the trial',steps:[route,bus,wood],check:c=>c.has('singularSeed')},
  {name:'second shift',steps:[route,bus,flood,wood,booth],check:c=>c.has('singularLeader')},
  {name:'carry a city',steps:[route,bus,flood,night,letter,milk,split,town],check:c=>c.done('singular:pilot')&&c.has('singularType')},
  {name:'hold on the tide',steps:[route,bus,flood,act('shadow','flyshift','b0','pauseFlight','stalls','lift','resume','undo','k20','k21','r1','open')],check:c=>c.done('singular:shift')&&!c.f.landed.shift.silver},
]
