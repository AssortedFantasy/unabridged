// Witness routes only. No hand-built state, no direct calls to the physics.
// All glyphs may be applied with individual controls instead of text entry.
import {mod,view} from './base.mjs'
import {addresses} from './infinite.mjs'
const seq=line=>line.split(' ').filter(Boolean).map(k=>k.includes(':')?k:'outside:'+k)
const step=s=>seq([...s].join(' '))
const enter=seq('go:green go:market buy:salt buy:ink wear:key wear:knife go:quay go:free go:spire go:ink go:veil enter')
const margin=[enter,seq('first last through')]
const tooth=[margin,seq('turn intotooth'),step('xrrxrx'),seq('join rise')]
const write=code=>c=>{
  const raw=view(c.f,code.length),n=(code.length-1)/2
  const path='<'.repeat(n)+raw.map((v,i)=>['','+','-'][mod(+code[i]-v)]).join('>')+'<'.repeat(n)
  return {id:'outside:draw',answer:path}
}
const visit=(code,k)=>[write(code),seq('into'+k)]
const finish=seq('join rise')
const next=seq('join further')
const turn=line=>seq([...line].map(k=>k==='!'?'turn':(k===k.toUpperCase()?'col':'row')+'abcde'.indexOf(k.toLowerCase())).join(' '))
const skin=line=>seq([...line].map(k=>k==='x'?k:'dot'+k).join(' '))
const knee=[visit('101','knee'),step('xxrx'),finish]
const lash=[visit('212','lash'),skin('01'),finish]
const pass=[tooth,knee,lash]
const mouths=[pass,visit('12021','otVane'),seq('rise'),visit('20202','otBody'),seq('rise'),visit('21212','otCavity'),seq('faceotVane')]
const grid={id:'outside:print',answer:'102 302 502 601 011 611 531 441 152 271 681'}
const stream=seq([...'0020000110000'].map(i=>'mouth'+i).join(' '))
const three=[mouths,'outside:clearField',grid,seq('join faceotBody run join faceotCavity'),stream,finish]
const target=[three,write('0212010'),seq('under faceotVane clearField'),grid,seq('faceotBelow join fold arc')]
const visitSite=id=>[id?seq('blank aim'+id):[],...Array.from({length:7},(_,k)=>[
  ...(k?seq('scaleUp'):[]),
  ...[2,1].map(n=>addresses[id].map((code,i)=>Number(code[6-k])===n?seq(('plus'+i+' ').repeat(n)):[]))
]),seq('contact')]
const far=[target,visitSite(0),visitSite(1),visitSite(2)]
const through=[far,seq('blank rise'),visit('020','pair'),step('ruuu'),finish,'outside:reverseHand',
  write('1102201'),seq('null vane clearField rise null remove:key remove:knife still')]
const orbital=[...'021022111212220001002011012'].map(n=>seq('feed0 '.repeat(+n)+'mouth0'))
const approach=[margin,seq('drift startTide hand')]
const surface=(i,answer)=>['outside:sheet'+i,{id:'outside:traceSheet',answer},'outside:fixSheet']
const firstSheets=[tooth,seq('audio umbra'),surface(0,'ESS'),surface(1,'SSENS'),surface(2,'SSSNN')]
export default [
  {name:'A contact unwound for the exchange',steps:[tooth,seq('umbra'),surface(0,'ESS'),seq('pickWalk walkFace unwindWalk shiftWalk exit enter'),surface(1,'ESS')],check:c=>c.f.umbra.sample==='NWN'&&c.f.umbra.done[1]==='ESS'&&c.f.negative.back==='NWN'},
  {name:'The pin does not unlock a closed square',steps:[tooth,seq('umbra'),surface(0,'ESS'),seq('wear:outsideFilm sheet2'),{id:'outside:traceSheet',answer:'SSSN'},seq('staySheet walkN fixSheet')],check:c=>c.f.umbra.done[2]==='SSSNN'&&c.f.negative.back==='NSWW.'},
  {name:'Two feet under paper',steps:[firstSheets,surface(3,'ESSNSSWENEENN'),surface(4,'EEEWWSSSWNE'),surface(5,'EWEESNNSWW')],check:c=>c.done('outside:twin')&&c.has('outsideTwin')},
  {name:'Press and lift',steps:[firstSheets,seq('pressSheet stampreplace reverse')],check:c=>c.f.axis.join('')==='1'+'0'.repeat(80)&&c.done('outside:emulsion')},
  {name:'A game on the outer margin',steps:[firstSheets,seq('pressSheet lab0 walkE rise umbra walkS walkS fixSheet pressSheet stampadd')],check:c=>c.done('outside:contactPrint')&&c.f.negative.walk==='ESS'&&c.f.axis[0]===0},
  {name:'Under a held sheet',steps:[tooth,seq('umbra sheet0 wear:otPin staySheet walkE pin exit enter undoSheet release walkE walkS walkS fixSheet')],check:c=>c.has('outsideFilm')&&c.done('outside:umbra')},
  {name:'Through a third pit',steps:[three,seq('intootCavity wear:otEmpty carry2 exit go:ink')],check:c=>c.wears('otEmpty')&&c.f.matter.sides.length===14&&c.f.matter.sides.endsWith('2')},
  {name:'The last road left a single impression',steps:[three,seq('intootCavity wear:otEmpty carry2 exit go:ink go:veil enter back')],check:c=>c.f.matter.sides.length===14&&c.f.matter.input===3&&c.f.matter.sides.endsWith('2')},
  {name:'Rewinding does not reconnect a muted pit',steps:[three,seq('intootCavity wear:otEmpty carry0 mouth0 mute back')],check:c=>!c.f.matter.input&&c.f.matter.sides.length===13},
  {name:'A line dated twice',steps:[tooth,visit('020','pair'),step('ruuu'),seq('join rise full save close reverseHand next full echo0 empty0 close')],check:c=>c.f.hand===1&&c.f.p===0&&!c.f.cache.length},
  {name:'A second contact',steps:[target,visitSite(0),...Array.from({length:6},()=>c=>!c.f.world.echo.length&&c.f.world.t%6===0?'outside:echo':'outside:wait')],check:c=>c.f.world.echo.includes(0)},
  {name:'Bare point',steps:[through,seq('thread wear:otRoot exit tie go:ink tie step0 inward')],check:c=>c.done('outside:nadir')&&c.at==='otNadir'&&c.f.link[0]==='veil'},
  {name:'Second mouth',steps:[mouths,seq('clearField faceotCavity'),orbital],check:c=>c.done('outside:allWords')},
  {name:'Unmoving hand',steps:[tooth,seq('drift startTide beat beat beat beat beat beat stay stay catch0')],check:c=>c.f.caught[0]&&c.has('otGrain',2)},
  {name:'Across the circumference',steps:[seq('path:past path:pastcell path:trainguile path:takesalt'),approach],check:c=>c.f.p===27&&c.f.school.t===0},
  {name:'Under the same motion',steps:[seq('path:past path:pastmill path:traincraft path:takeclock'),approach],check:c=>c.f.p===0&&c.f.school.t===3},
  {name:'Read from the other side',steps:[enter,seq('first first last last through next')],check:c=>c.f.hand===-1&&c.f.p===80},
  {name:'Nine ahead in the other direction',steps:[seq('path:past path:pastchart path:trainlore path:takeglass'),enter,seq('audio first first last last through turn trade pin'),{id:'outside:draw',answer:'>9'}],check:c=>c.f.p===72&&c.f.axis[72]===1&&c.f.held.text.includes('Reading backward')},
  {name:'The recoil in the glass',steps:[seq('path:past path:pastcell path:trainguile path:takesalt'),margin,seq('drift startTide stay count pin beat')],check:c=>c.f.held.text.includes('→ ▲ □△○○ ▷')&&c.f.school.bodies[1].d===1},
  {name:'A false sequence stays inert',steps:[tooth,{id:'outside:draw',answer:'(>5)81'}],check:c=>c.f.p===0&&c.f.axis[0]===1&&!c.f.path},
  {name:'Measure and leave',steps:[enter,seq('audio first exit enter last through pin turn release ledger close reverse exit')],check:c=>c.at==='veil'&&c.done('outside:margin')&&c.f.axis[0]===0},
  {name:'Tooth',steps:[tooth,seq('intotooth further'),step('xrrxxrxlxrrx'),next,step('xrrxxrrrxlxrxrrrxx'),seq('join press incise intootVane')],check:c=>c.at==='otVane'&&c.done('outside:tooth3')},
  {name:'Parallax',steps:[tooth,visit('020','pair'),step('ruuu'),next,step('uurrrdlddlur'),next,step('rrdruulluururddldluldrd'),finish],check:c=>c.done('outside:pair3')},
  {name:'Solid angle',steps:[tooth,knee,seq('intoknee further'),step('xxxrxluxlxdxx'),next,step('lldxuxxlxxrxxxuxrxuuxrxrxxxllxxxurxlux'),finish],check:c=>c.done('outside:knee3')},
  {name:'Wave interference',steps:[tooth,visit('202','hiss'),step('rlxxr'),next,step('rxllxxrlxr'),next,step('llrrxlxlrrlxxrrl'),finish],check:c=>c.done('outside:hiss3')},
  {name:'The continuous seam',steps:[tooth,visit('121','cut'),turn('aBC'),next,turn('aAbCdBc'),next,turn('aCdE!bCDaA!eBd'),finish],check:c=>c.done('outside:cut3')},
  {name:'Ingest',steps:[tooth,lash,seq('intolash further readkey undo'),skin('x01201x2'),next,skin('12002x1122xx010'),finish],check:c=>c.done('outside:lash3')&&c.has('key')},
  {name:'Material coincidence',steps:target,check:c=>c.at==='otSpace'&&c.f.concord&&c.has('otArc')},
  {name:'A scale of distance',steps:far,check:c=>c.done('outside:space')},
  {name:'A crease in the utterance',steps:[tooth,{id:'outside:draw',answer:'(›↻)3‹'},'outside:opposite'],check:c=>c.f.p===0&&c.f.axis.filter(Boolean).length===1}
]
