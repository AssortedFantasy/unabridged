const crew=['go:green','go:steelPost','steel:join','steel:cart','steel:casepin','steel:close','go:green','steel:look','steel:carry']
const play=s=>s.split(' ').map(k=>k.includes(':')||k==='rest'?k:'steel:'+k)
const saved=[crew,play('actline0 actstrap0 extract')]
function call(key,path,turns){
  const route=path.split(' ').map(k=>'go:'+k)
  return [play('case'+key+' close'),route,play('look carry '+turns+' extract'),route.slice(0,-1).reverse(),play('go:steelPost rest cart story'+key)]
}
const returnHome=[saved,play('go:steelPost rest cart storypin'),
  call('float','green market quay','actstrap0 actaway actline1 actline1 actstrap1'),
  call('teeth','green market quay free','actline0 actstrap0 actaway'),
  call('seam','green market pass ruin','actstep actjack actstrap0 actcover actsled'),
  call('kiln','green woods fell red','actline0 actstrap0'),
  call('wheel','green market','actline0 actline1 actstrap1 actstrap0')
]
function trial(k,actions){return play('set'+k+' close go:green go:woods look findpig patrol '+actions+' extract go:green go:steelPost rest cart')}
const trials=[returnHome,play('foundcourt sendfloat sendwheel wear:steelRoll'),
  trial('far','actstep actturncart actaway'),
  trial('watch','actstep actsheet actstep actstep actcover'),
  trial('divide','actstep actturncart actaway actstrap1 actturncart actsled actaway')]
export default [
  {name:'One pony and three field certificates',steps:[trials,play('offduty wear:steelCoach')],check:c=>c.wears('steelCoach')&&c.done('steel:carriage')&&!c.f.wins},
  {name:'A hearing for the ambulance',steps:[returnHome,play('foundcourt sendfloat sendkiln close go:green look findrat fight acthouse flee')],
    check:c=>c.has('steelValley')&&c.f.cart.patients===8&&c.f.cart.extra==='float'&&c.f.cart.partner==='kiln'&&c.done('steel:court')},
  {name:'Two new wheels',steps:[returnHome,play('foundvalley close go:green look findrat fight acthouse flee')],check:c=>c.done('steel:valley')&&c.has('steelJack')},
  {name:'White canvas',steps:saved,check:c=>c.f.cart.early===1&&c.has('steelJack')&&!c.f.wins},
  {name:'Return for the stretcher',steps:[crew,play('flee rest look carry actline0 actstrap0 extract')],check:c=>c.f.cart.partner==='pin'}
]
