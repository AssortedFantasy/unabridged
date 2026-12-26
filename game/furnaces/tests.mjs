const start=['go:green','go:woods','go:fell','go:red','go:furnacesRain','furnaces:board']
function play(s){return s.split(' ').map(x=>x.startsWith('!')?{id:'furnaces:write',answer:x.slice(1)}:x.startsWith('@')?'go:'+x.slice(1):x.startsWith('-')?x.slice(1):'furnaces:'+x)}
const twins=[start,play('rolls !F3PRF3RFP run12 bench twin drive B')]
const chorus=[twins,play('switch rolls !F3LFJ run12 !P switch drive P')]
const school=[chorus,play('street lead2 heat letglass lead2 lead2 lead3 lead3 lead3 letelm lead0 cool cool letsheets')]
const parcel=[start,play('rolls !F3PLFRFLFRFP run32 drive parcel')]
const response='go:green go:steelPost steel:join steel:cart steel:casepin steel:close go:green steel:look steel:carry steel:actline0 steel:actstrap0 steel:extract go:steelPost rest steel:cart steel:storypin steel:close'.split(' ')
const roof=[response,start,play('F F H H bridgeC3 bench jack drive X @red @fell @woods @green @steelPost -rest -steel:cart -steel:caserain -steel:close @green @woods @fell @red @furnacesRain -steel:look -steel:carry -steel:actstrap0 -steel:actaway -steel:actline1 -steel:actline1 -steel:actstrap1 -steel:extract')]
const meals=[chorus,play('bench tow express take rolls relay shuttle rolls proof run4 loop express take rolls !JFHRFFP run12')]
const wedding=[meals,play('switch bench tow rolls !F3JRFPLF'),play('run12 switch express take transfer switch rolls !B3RF2RFP run12 express take rolls !BRF3P run12')]
export default [
  {name:'The second sack rides the clock',steps:[start,play('rolls relay shuttle rolls proof wind @red -rest -rest -rest')],check:c=>c.count('bread')===4&&c.f.step===24&&c.f.round==='b'&&!c.f.crew[0].flour},
  {name:'Two loaves from the hot cupboard',steps:[start,play('F F F P B B B H P H H F F F P')],check:c=>c.count('bread')===4&&c.f.crew[0].p===5&&!c.f.crew[0].flour},
  {name:'A route over a rift',steps:[twins,play('switch map'),{id:'furnaces:chart',answer:'D1'},play('run12')],check:c=>c.f.crew[1].pos==='D1'},
  {name:'A roll for both pilots',steps:[twins,play('rolls relay shuttle rolls shelf'),{id:'furnaces:savecard0',answer:'First water'},play('switch loadcard0 run4')],check:c=>c.f.crew[1].pos==='D4'&&c.f.crew[1].w===2&&c.f.shelf[0].label==='First water'},
  {name:'Two towels for a bride',steps:wedding,check:c=>c.has('furnacesCab')&&c.f.ran.length===4},
  {name:'A rule instead of an odometer',steps:[start,play('rolls relay'),{id:'furnaces:wire',answer:'A D4 P *F'},play('rolls !A run4')],check:c=>c.f.paid.b&&c.f.crew[0].pc===1},
  {name:'Cyclic relay fails closed',steps:[start,play('rolls relay'),{id:'furnaces:wire',answer:'A D4 P A'},play('rolls !A run4')],check:c=>!c.f.crew[0].wires&&c.f.step===0},
  {name:'The catchers go back to the roof',steps:[roof,play('bench harness drive Y')],check:c=>c.done('steel:porterrain')&&c.f.crew[0].pos==='C4'&&c.has('steelRoof')},
  {name:'Three doors and a load of iron',steps:[school,play('lead1 load lead0 lead3 lead0 ship')],check:c=>c.has('furnacesRein')&&c.has('iron')&&c.has('salt')},
  {name:'A frozen summer',steps:[parcel,play('rolls !BV2RFRFLF4RFP run32')],check:c=>c.has('furnacesScale')},
  {name:'The cricket in the ice',steps:[parcel,play('rolls !BRFRFLF4RFP run32')],check:c=>c.has('furnacesCricket')},
  {name:'The root under the plain',steps:[start,play('rolls !F3PRF3RFPFPFPBBRFPRFPBLB run32 run12 drive root')],check:c=>c.f.roots&&c.has('furnacesSap')},
  {name:'A note in each hand',steps:chorus,check:c=>c.f.chorus&&c.has('furnacesBell')},
  {name:'A street full of bread',steps:[start,play('F F F P visitb mother B B B H H rise')],check:c=>c.has('furnacesStarter')},
  {name:'A roll while away',steps:[start,play('rolls !F3P proof wind @red -rest')],check:c=>c.f.paid.b&&c.f.wind===0},
  {name:'Catch the roof',steps:[start,play('F F H H bridgeC3')],check:c=>c.f.land.C3==='%'&&c.has('furnacesPlug')}
]
