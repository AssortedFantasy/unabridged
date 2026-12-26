import {walks} from './lamps.mjs'
const g=(...xs)=>xs.map(x=>'go:'+x)
export const w=(...xs)=>xs.map(x=>'coven:'+x)
export const start=[g('green','woods','fen','covenPool'),w('name')]
const pin='wear:covenPin'
const join=[start,w('join'),pin],found=[start,{id:'coven:found',answer:'Twelve Quills'},pin]
export const street=(i,j=0)=>w('street'+i,...walks[i][j].map(n=>'lamp'+n),'accept'+j)
export const crossing=[join,w('teach','dive'),street(0)]
export const dusk=(j=0)=>[crossing,...[1,2,3,7,4,5,6,8].map(i=>street(i,j))]
const firstRide=[crossing,w('wake','hunt','startride','runwoods','runfell')]
const iron=[firstRide,w('runred','finishride','startride','runglass','runorchard','runvine','runfree','finishride','startride')]
const wild=[firstRide,w('runsky','finishride','startride','runfell','runred','runglass','runorchard','runvine','runsteppe','finishride','startride')]
export const tests=[
  {name:'A tune under a wing',steps:[crossing,w('wake','round'),{id:'coven:write0',answer:'Long Walk'},w('edit0','off','back','finish'),g('fen'),w('open','sing0'),g('woods')],check:c=>c.f.scores[0].pointer===0&&c.f.pointer===1&&c.f.leaps===2},
  {name:'the herd elects a keeper',steps:[iron,w('runcourt','runruin','runpass','runmine','rununder','runstill','aid1','rununder','aid2','runfen','verdictlaw')],check:c=>c.has('covenBridle')},
  {name:'burn the old appointment',steps:[wild,w('runvine','runfree','runcourt','runstill','rununder','runfen','verdictfree')],check:c=>c.has('covenStag')&&c.f.herd==='steppe'},
  {name:'stand in your shadow’s path',steps:[crossing,w('wake','hunt','startride','runwoods','leavehunt'),g('fen','woods','fell'),w('open','hunt','runfell')],check:c=>c.f.hunt.life===4},
  {name:'a new keeper',steps:[iron,w('runcourt','runstill','rununder','runfen','verdictcrown')],check:c=>c.has('covenHorn')},
  {name:'Mally plays the spoons',steps:[
    crossing,w('wake'),g('fen','brewHouse','brewMapRoom'),'brew:maps','brew:model6',...Array.from('03201241',k=>'brew:pipe'+k),'brew:settle1',
    g('brewHouse','fen','covenPool'),w('doctor','round','edit0','elect6','first','back','finish'),g('fen')
  ],check:c=>c.has('brewKnot')&&c.f.source===2&&c.done('coven:doctor')},
  {name:'a street after the posts come down',steps:[dusk(),w('wake'),g('fen','woods'),'wood',w('open','nest','fold'),g('fen'),w('open','nest','pool','dive','fromfen','towoods'),
    ...Array.from({length:9},(_,i)=>c=>c.f.puzzle.path[i]?'coven:lamp'+c.f.puzzle.path[i]:'wait'),
    w('accept0','wake','roosts','dropwoods','dropfen','fold'),g('fen'),w('open','crosswoods')],check:c=>c.at==='woods'&&c.f.streets.length===1&&!c.f.roosts.length},
  {name:'bring Farbank into daylight',steps:[dusk(),w('wake','round','edit3','harmony','back','finish')],check:c=>c.f.bound===3&&c.has('covenDawn')&&c.f.members.length===6},
  {name:'let the shadows leave',steps:[dusk(1),w('street5','trick1','lamp3','trick0','lamp6','undo','undo','quit','wake')],check:c=>c.f.dawn==='below'&&c.done('coven:leave')&&c.has('covenFeather',6)},
  {name:'apron string',steps:[join,g('fen','woods'),'remove:covenPin',g('fen'),pin,g('woods')],check:c=>!c.f.leaps&&c.hour===15&&c.f.pointer===1},
  {name:'a beaver in the rain',steps:[found,g('fen')],check:c=>c.f.circle==='Twelve Quills'&&c.rank('craft')===3},
  {name:'third hand',steps:[found,w('round','edit0','flip','modelknife','back','finish'),g('fen'),'wear:knife'],check:c=>c.rank('blade')===1&&c.f.hand.item==='knife'},
  {name:'lesson on each bell',steps:[found,w('round','edit0','off','back','edit2','off','back','finish'),g('fen'),'herb','herb'],check:c=>c.f.pointer===1&&c.f.casts===2&&c.state.xp.wild===8},
  {name:'the goose learns a job',steps:[join,w('round','listen','finish'),g('fen'),'herb',g('covenPool'),w('round','edit2','signal','whenprint','back','finish'),g('fen'),'herb'],check:c=>c.has('herb',7)&&c.f.milk===1},
  {name:'two roosts',steps:[g('green','market'),'buy:wood','buy:wood',g('green','woods','fen','covenPool'),w('name','join'),pin,g('fen'),w('open','nest','fold'),g('woods'),w('open','nest','flyfen'),'rest','rest','rest',w('open','callwoods','callfen')],check:c=>c.has('wood')&&c.has('herb')&&!c.f.tides}
]
