// The shared council route is passed in by the school. No state injection.
const line=s=>s.split(' ').map(id=>id.startsWith('@')?'go:'+id.slice(1):'words:'+id)
export const gate=line('below gamegate borrow2 beat borrow0 beat beat beat')
const wards=line('pagewards gametax borrow1 beat borrow0 beat borrow0 beat borrow0 beat beat beat beat beat pagewards gameriver borrow2 beat borrow1 beat beat beat beat')
const finale=line('gamepate borrow2 beat borrow0 beat borrow1 beat borrow2 beat beat beat beat beat beat pageseat seat2 hirehound hall gametrial recite case2 piece5 piece2 endpour beat borrow1 beat')
export function campaigns(council,cast){
  return [
    {name:'the night class comes back',steps:[council,gate,line('surface ring @ruin @pass @market'),cast(2,'bell','market','one'),line('repeat @green'),cast(1,'green','quill','one'),line('@market @pass @ruin @wdSchool fieldbook sendinn sendmarket sendgreen fieldtrip'),'rest','rest',line('fieldbook addresses bootgreen')],check:c=>c.at==='green'&&c.done('words:post')&&c.has('bread',5)&&c.f.bank.green[1]===4&&c.f.bank.market[2]===1},
    {name:'the man from next summer',steps:[council,gate,wards,finale,line('choosequiet surface twist')],check:c=>c.done('words:quiet')&&c.has('wordsCup')},
    {name:'all three wards by daylight',steps:[council,gate,line('surface ring'),cast(1,'bell','snow','one'),cast(1,'bell','stove','one'),line('repeat repeat'),cast(2,'snow','quill'),line('below pagewards savetax pagewards saveriver pagewards savefeast')],check:c=>c.done('words:wards')&&c.has('wordsFuture')},
    {name:'conditional in the streets',steps:[council,gate,line('surface ring'),cast(2,'bell','quill','one'),line('desk copyupper whenroad @ruin @pass')],check:c=>c.f.upper.uses===4&&c.f.bank.quill[2]===4},
    {name:'rewind an unkind if',steps:[council,gate,line('pagewards gamefeast borrow2 stand ifalways beat recall shift swap01 beat yield')],check:c=>!c.f.pit.bout&&!c.f.pit.wins.includes('feast')}
  ]
}
