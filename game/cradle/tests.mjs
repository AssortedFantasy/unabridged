const cstep=s=>s.split(' ').map(id=>id.startsWith('@')?'go:'+id.slice(1):'cradle:'+id)
export const door=cstep('@green @vine @orchard @cradleRow stay baby')
export const childhood=(answers,visits='')=>[...answers].map((i,k)=>cstep('say'+i+' '+(visits?visits+' ':'')+'quilt sew0'))
export const tests=[
  {name:'Leave home',steps:[door,childhood('000000000','n say0 p say0 pair say0')],check:c=>c.done('cradle:family')&&c.f.pair===8&&c.has('cradleQuilt')},
  {name:'Bena keeps drawing',steps:[door,childhood('111111111','b say0 rota givepay')],check:c=>c.f.b>=8&&c.done('cradle:pGrown')},
  {name:'Visitors at the college',steps:[door,cstep('say2 trip visitscHall @orchard @vine @scHall picnic @vine @orchard @cradleRow quilt sew1')],check:c=>c.f.quilt[0].t==='Silver thread'},
  {name:'A pigeon loft',steps:[door,cstep('say0 trip visitfree @orchard @vine @free picnic @vine @orchard @cradleRow house fitr rota given quilt'),{id:'cradle:caption',answer:'For the distant child'},'cradle:sew1'],check:c=>c.f.nr===4&&c.f.quilt[0].m==='For the distant child'}
]

