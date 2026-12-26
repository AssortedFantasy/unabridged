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
const portrait=[walk('EEEE'),...act('print'),walk('....SSSS'),...act('print'),walk('EEEESSSSE'),...act('develop')]
const sky=[...act('stalls'),'go:sky','outside:enter','outside:first','outside:last','outside:through','outside:umbra']
const edit=answer=>[{id:'singular:assemble',answer},'singular:premiere']
const tour=[route,bus,flood,weather,wood,booth,night,act('stalls','camera'),'wear:singularCamera',
  'go:sky','go:clock','go:veil','go:clock','singular:edit',edit('1 2 3'),
  'go:veil',act('edit','clearStock'),'rest','rest','rest',edit('1 2 3'),
  'singular:coachsingularHouse',act('edit','clearStock'),
  'go:sky','go:fell','go:woods','wood','go:green','go:market','sell:wood','go:pass','go:mine','go:under','singular:edit',edit('4 5 7'),act('fish','clearStock'),
  'go:fen','herb','go:woods','wood','go:green','bake','go:vine','go:orchard','singular:edit',edit('2 4 6'),act('bark','clearStock'),
  'go:vine','go:green','rest','bake','rest','go:vine','go:orchard','go:glass','singular:edit',edit('3 4 5'),'singular:souvenir',edit('5 4 3'),'singular:souvenir']
export const plays=[
  {name:'The pedal only needs a passing foot',steps:[route,film('bus','ENSS','EEE')],check:c=>c.done('singular:bus')&&c.f.reels.bus.record===3},
  {name:'Shift the bus one frame for Exchange',steps:[route,bus,flood,night,sky,'outside:sheet0',{id:'outside:traceSheet',answer:'ESS'},'outside:fixSheet','outside:pickWalk','outside:walkFilm0','outside:shiftWalk','outside:sheet1',{id:'outside:traceSheet',answer:'EEWSSWE'},'outside:fixSheet'],check:c=>c.state.flags.outside.umbra.done[1]==='EEWSSWE'&&c.f.reels.bus.cut==='SNEEE'},
  {name:'image outlives the light',steps:[route,act('showbus'),walk('NE'),act('print','stepHold','print'),walk('EEE'),act('replace0','erase1','stepS','cut','pause','showbus')],check:c=>c.f.reels.bus.prints[0].path.at(-1)===9&&c.f.reels.bus.prints.length===1},
  {name:'the flash rewinds',steps:['go:green','go:market','buy:iron','buy:oil','buy:oil',route,bus,act('flash','showflood'),walk('SE'),act('cut','stepE')],check:c=>c.f.reels.flood.flash===2&&c.f.reels.flood.script==='SE'},
  {name:'first print by hand',steps:[route,act('showbus','stepN','stepE','print','stepE','stepE','stepE','develop')],check:c=>c.has('singularTorch')&&c.done('singular:bus')},
  {name:'a dam in silver',steps:[route,bus,flood],check:c=>c.has('singularTin')},
  {name:'the sun',steps:[route,bus,weather],check:c=>c.has('singularVane')},
  {name:'the trial',steps:[route,bus,wood],check:c=>c.has('singularSeed')},
  {name:'second shift',steps:[route,bus,flood,wood,booth],check:c=>c.has('singularLeader')},
  {name:'carry a city',steps:[route,bus,flood,night,letter,milk,split,town],check:c=>c.done('singular:pilot')&&c.has('singularType')},
  {name:'hold on the tide',steps:[route,bus,flood,act('shadow','flyshift','b0','pauseFlight','stalls','lift','resume','undo','k20','k21','r1','open')],check:c=>c.done('singular:shift')&&!c.f.landed.shift.silver},
  {name:'a portrait without the other walker',steps:[route,bus,flood,night,act('stalls','fromLift'),portrait,act('showbus','mirror0')],check:c=>c.has('singularPortrait')&&c.f.reels.bus.prints[0].path[0]===8},
  {name:'a live sheet becomes a film',steps:[route,bus,flood,night,sky,'outside:sheet0',{id:'outside:traceSheet',answer:'ESS'},'outside:fixSheet','outside:pickWalk','outside:walkFilm0','outside:exit','go:singularHouse',act('fromOutside'),portrait,act('lift','hireoutside','flyletter','flip')],check:c=>c.state.flags.outside.umbra.sample==='SNEEE'&&c.f.proof.plate===c.state.flags.outside.negative.grid&&c.f.flight.frames.at(-1).used&&c.has('singularPortrait')},
  {name:'five local premieres',steps:tour,check:c=>c.done('singular:tour')&&c.has('singularLight')&&c.has('singularTwins')},
  {name:'an unprecedented morning',steps:[route,bus,flood,night,letter,milk,split,town,act('stalls','city','hourR','hourL'),{id:'singular:twelve',answer:'RLSL RS.. RWWW'},act('enact','noon','harvest','noon','harvest','noon','harvest','heir','outsideTitle')],check:c=>c.done('singular:dawn')&&c.has('singularDawn')&&c.f.city.growth.S===3},
]
