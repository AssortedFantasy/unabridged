// Plain names are the local incident verbs. Day jobs are marked with +.
const route=(...parts)=>parts.flatMap(s=>s.split(/\s+/).filter(Boolean).map(k=>
  k.startsWith('@')?'go:'+k.slice(1):k.startsWith('+')?k.slice(1):k.includes(':')||k==='rest'||k==='wait'?k:'bare:'+k))
const start='@green @market @pass notice hire'
const quay=start+' @market @quay +fish edge fish in'
const wood=start+' @market @green @woods +wood edge wood left'
const wheels=start+' @market @green +spin edge spin'
const mine=start+' @mine +ore edge ore watch'
const past=(p,k,j)=>'path:past path:past'+p+' path:train'+k+' path:take'+j
const hired=p=>p+' '+start+' +oil edge split @market @green +spin edge split @market @quay @free edge curtain six'
const play='@quay @market @green @inn edge someone'
const pole='@green @listsYard @listsLanding lists:ferry lists:promise lists:loadscull lists:side lists:loadmid lists:cross lists:loadfamily lists:side lists:loadren lists:loadcutters lists:cross lists:law lists:loadgrain lists:loaddeeds lists:side lists:loadpress lists:cross wear:listsPole @quay @market @pass notice hire @market @quay +fish edge fish in'
const bench=start+' +oil edge bench'
const week=bench+' seat0 seat1 door0 seat2 seat3 door2 breadpot shut rooms '+
  'seat1 seat3 door1 seat0 seat2 door3 breadpot shut young '+
  'seat4 seat2 door2 seat1 seat0 work shut ashes '+
  'seat3 seat4 door1 print2 shut break '+
  'seat0 seat2 door0 seat1 seat3 work print0 shut dark seat1 seat3 door1 shut'
const trial='lower lower fill lower weight haul fill haul haul'
const relief='secure bed0 bed1 bed2 bed2 bed0 bed1 @mine edge bench secure lower pipe lower fill lower weight haul fill haul haul pump '+trial+
  ' @pass @market @quay edge bench secure cast0 move2 cast1 move1 cast2 @coast edge bench secure hand @quay edge bench empty @market @pass edge bench open'
const sparse='shut rooms shut turn shut ashes shut break shut dark shut'
export default [
 {name:'One shift is one witness',steps:route(bench,'+oil +oil edge bench seat0 seat1 door0 print0 shut rooms'),check:c=>c.f.week.pledge[0]===5&&!c.f.week.witness.length&&c.f.week.signed.includes(0)},
 {name:'A bad trial never costs anyone the old rescue',steps:route(bench,sparse,'boss @market @quay edge bench secure move1 move0 move2 move0 move1 restart let'),
   check:c=>!c.f.week.duty&&!c.f.saw.fish&&!c.f.week.records.length},
 {name:'The short bench and all four gates',steps:route(week,'rotate',relief,'circle rolls endbench'),check:c=>c.done('bare:rotation')&&c.done('bare:openrow')&&c.done('bare:places')&&!c.f.week.lock.length&&c.f.week.witnessed},
 {name:'Keep a private pay window',steps:route(bench,sparse,'boss +oil edge bench draw'),check:c=>c.f.week.lock.length===4&&c.has('coin',29)&&c.done('bare:contract')},
 {name:'A second week survives being put aside',steps:route(bench,sparse,'retry off rest return edge bench shut enough'),check:c=>c.f.week.again&&c.f.week.day===1&&c.f.week.box===5},
 {name:'Workers sleep under one roof',steps:route(week,'rent bedtime'),check:c=>c.done('bare:roof')&&c.has('bread')&&c.hp===c.maxHp},
 {name:'The word for the road',steps:[...route(start,'+oil edge split'),{id:'bare:palm',answer:'Occur'},...route('+oil edge split palm edge oil +oil edge split palm +oil edge split palm +oil edge split +oil')],check:c=>c.f.walkWord==='Occur'&&c.f.claps===4&&!c.f.handHere&&!c.f.slip},
 {name:'The other side',steps:route(past('mill','craft','join'),start,'+oil edge oil edge shape'),check:c=>c.f.beam==='handle'&&c.f.saw.shape==='watched'},
 {name:'Outside the line',steps:route(wood,'hang'),check:c=>c.f.saw.wood==='caught'&&c.hp===15},
 {name:'An outrider',steps:route(past('siege','blade','wolf'),wood,'bark @green @market @pass edge cart'),check:c=>c.f.saw.wood==='out'&&c.f.saw.cart==='want'},
 {name:'A witness',steps:route(past('court','heart','oath'),wheels,'lash wrong @inn edge witness'),check:c=>c.f.saw.spin==='fired'},
 {name:'The stool',steps:route(wheels,'lash hit @inn edge witness'),check:c=>c.f.saw.spin==='hit'&&c.f.beater==='Wayfarer'},
 {name:'The coat',steps:route('path:past path:pastcell',wheels,'over @inn edge witness'),check:c=>c.f.saw.spin==='cloth'},
 {name:'The other oven',steps:route('path:past path:pastcourt wear:pathRing',start,'@market @green +bake edge bake bread'),check:c=>c.f.saw.bake==='loaf'},
 {name:'A fight',steps:route(start,'@market @green +bake edge bake bread takeBlow'),check:c=>c.f.saw.bake==='blood'},
 {name:'A guide',steps:route(past('field','wild','ford'),quay,'ferry outward @market @green @inn edge meeting'),check:c=>c.f.saw.fish==='sf'&&c.f.saw.meeting==='inside'},
 {name:'At the steps',steps:route('path:past path:pastsiege wear:rope',quay,'bo loop'),check:c=>c.f.saw.fish==='bs'&&!c.has('rope')},
 {name:'Tess’s pole can lift a ferry',steps:route(pole,'bo lever'),check:c=>c.f.saw.fish==='bf'&&c.hp===18&&c.wears('listsPole')},
 {name:'Tess’s pole cannot cut a hem',steps:route(pole,'sis'),check:c=>c.f.saw.fish==='none'&&c.hp===15},
 {name:'Kept his sister',steps:route(start,'@market buy:rope wear:rope wear:knife @quay +fish edge fish in sis loop'),check:c=>c.f.saw.fish==='sf'&&c.hp===17},
 {name:'An hour',steps:route('path:past path:pastsiege',quay,'bo wait @market @green @inn edge meeting'),check:c=>c.f.saw.fish==='b'&&c.f.missed},
 {name:'The last man lets go',steps:route('path:past path:pastsiege',quay,'bo wait'),check:c=>c.f.saw.fish==='b'&&!c.f.active&&c.state.log.some(l=>l.text.includes('Only Bo got out.'))},
 {name:'Walk away from the bar',steps:route(quay,'@market'),check:c=>c.f.saw.fish==='none'&&!c.f.active&&c.state.log.some(l=>l.text.includes('Nobody got out.'))},
 {name:'No reply',steps:route(mine,'@pass rest @mine goDown'),check:c=>c.f.saw.ore==='late'},
 {name:'The missing syllable',steps:route(past('chart','lore','folio'),mine,'say hour tap hour hour ear off @pass rest return @mine long goDown repeat edge house'),check:c=>c.f.saw.house==='voice'},
 {name:'The name',steps:[...route(mine,'say hour hour hour tap long goDown'),{id:'bare:repeat',answer:'Ab'},...route('edge house')],check:c=>c.f.gave==='Ab'&&c.f.saw.house==='name'},
 {name:'A roofing stamp',steps:route(past('cell','guile','palm'),start,'@market @green @woods @fen +herb edge herb turnHim hide @woods @green @market edge letter'),check:c=>c.f.saw.letter==='stamp'},
 {name:'The pan',steps:route(start,'@market @quay @coast +salt edge salt'),check:c=>c.f.saw.salt==='pan'},
 {name:'Behind a partition',steps:route(hired('path:past path:pastcell'),'property',play),check:c=>!c.has('pathCoat')&&c.f.saw.someone==='house'},
 {name:'Missed a shift',steps:route(start,'+oil edge split +oil edge split +oil edge split +oil edge split +oil edge split rest rest rest rest rest rest rest rest rest rest +oil edge pay under nothing'),check:c=>!c.f.slip&&c.f.saw.pay==='wrong'}
]
