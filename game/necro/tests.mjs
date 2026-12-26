const orders={w:'west',e:'east',n:'north',s:'south',r:'raise'}
export const nec=(...ids)=>ids.map(id=>'necro:'+id)
export const start=['go:green','go:vine','go:necroPress','necro:open']
export const steps=s=>nec(...[...s].map(k=>orders[k]))
export const dig=(id,s)=>[nec('plan','dig'+id),steps(s)]
export const per=[start,dig('per','rnnwnww')]
export const dog=[per,dig('dog','eeennn')]
export const doc=[per,dig('doc','rnseenne')]
export const band=[per,dig('band','rerenenn')]
export const lord=[dog,dig('lord','renwwwnn')]
export const seal=[lord,dig('doc','rnseenne'),dig('seal','swrnnneee')]
export const tests=[
  {name:'Take the whole cellar',steps:[seal,dig('roots','srnnwwn'),dig('band','rerenenn'),dig('mint','nrwesw')],
    check:c=>Object.keys(c.f.perfect).length===8&&c.done('necro:roots')&&c.at==='necroPress'},
  {name:'Suspend a possession and rewind the hunt',steps:[per,nec('plan','digdog','solo','choose12','east','pause'),'rest',nec('resume','undo','hold','choose5','east','again'),steps('eeennn')],
    check:c=>c.done('necro:dog')&&c.f.perfect.dog}
]
