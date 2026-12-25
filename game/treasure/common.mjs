import {chains,cases,stories,finds,known,discovered,cleared,next,progress,location,offended} from './catalogue.mjs'

export const home='trHouse',floor='trFloor',office='trRoom',market='trSale'
export const code=i=>'ABCDEFGHI'[i]
export const cells=()=>Array.from({length:9},()=>({objects:[],fit:''}))
export const listed=f=>f.rooms.flatMap(r=>r.objects)
export const rows=(s,prefix,fn)=>s.forEach((v,i)=>fn(prefix+i,v,i))
export const roomName=i=>['Well','Atrium','Balcony','Mill','Rotunda','Garden','Gate','Arcade','Wharf'][i]
export const record=f=>f.files[f.site]
export const issue=(c,t)=>offended(c.f,t).length>0
export const costText=cost=>Object.entries(cost).map(([k,v])=>v+' '+k).join(' + ')
export const kept=(c,id)=>!!c.state.bag[id]
export const wearing=(c,k)=>Object.values(c.state.gear||{}).includes(k)
export const attuned=(c,theme)=>Object.values(c.state.gear||{}).some(k=>finds[k]?.theme===theme)
export const rank=(c,s)=>c.rank(s)
export const direct=(c,k)=>c.f.map.includes(k)||discovered(c.f,k)||rank(c,'lore')>=3||c.trait('sight')>=3||kept(c,'atPass')
export const mark=(c,k)=>{
  if(!c.f.tips.includes(k))c.f.tips.push(k)
}
export function point(c,id) {
  mark(c,id)
  c.f.lead=id
  c.log('Field note · '+stories[id[0]].name+' · '+cases[id].lead+(direct(c,id)?' Try '+location(c,id)+'.':''))
}
export function shortLead(c,k) {
  if(!k||!cases[k])return ''
  const s=cases[k]
  return stories[s.t].name+' · '+(direct(c,k)?location(c,k)+' · ':'')+s.lead
}
export function reason(c,id) {
  const v=c.item(id)
  return [v.desc,v.slot?Object.entries(v.traits||{}).map(([k,n])=>'+'+n+' '+k).join(', '):''].filter(Boolean).join(' ')
}
export const ui=(add,group)=>(id,label,hint,run,hours=0,g=group,disabled='',cost={})=>add(id,label,{hint,hours,group:g,disabled,cost},run)
export const menu=(f,view='')=>{f.menu=view;f.page=0;f.pick=''}
export const move=(c,k,text)=>{menu(c.f);c.move(k);c.log(text)}
export function paginate(c,a,ids,fn,group='Collection',limit=6) {
  const f=c.f,n=Math.ceil(ids.length/limit)||1
  const p=Math.min(n-1,Math.max(f.page||0,0))
  if(n>1){
    const seek=(id,dir,label)=>a(id,label+' · '+(p+1)+'/'+n,'Browse the '+ids.length+' entries.',()=>{
      f.page=(p+dir+n)%n;c.log('Page '+(f.page+1)+' of '+n+'.')
    },0,group)
    seek('prev',-1,'Earlier');seek('next',1,'Later')
  }
  ids.slice(p*limit,(p+1)*limit).forEach((id,i)=>fn(id,p*limit+i))
}
export const missing=c=>chains.filter(t=>offended(c.f,t.id).length)
export function fileScene(c,t){
  const f=c.f,b=stories[t]
  return [b.name+' · '+b.pitch+' '+progress(f,t)+'/8 attributions.',
    ...b.list.map(s=>s.n+1+'. '+(cleared(f,s.id)?'✓ ':discovered(f,s.id)?'Open · ':'')+
      (known(f,s.id)?(direct(c,s.id)?location(c,s.id)+' · ':'')+s.name:'No lead'))].join('\n')
}
export function fileActions(c,a,t) {
  const f=c.f
  for(const s of stories[t].list)if(known(f,s.id))a('lead'+s.id,(s.n+1)+'. '+s.name,s.lead,()=>{
    f.lead=s.id
    if(discovered(f,s.id))c.log(s.story+'\n'+(cleared(f,s.id)?c.item(s.ids[s.answer]).desc:s.question))
    else point(c,s.id)
  },0,'Field notes')
  const k=f.lead
  if(k&&k[0]===t&&!direct(c,k))a('gazette','Locate in the gazetteer','Add an exact place name to this lead. Automatic at lore 3 or sight 3.',()=>{
    f.map.push(k); c.log('There are three places with a name like this. Only one has a road. '+location(c,k)+'.')
  },1,'Maps')
}
export function indexActions(c,a,prefix,go) {
  for(const t of chains)a(prefix+t.id,t.name+' · '+progress(c.f,t.id)+'/8',t.pitch,()=>{
    go(t.id)
    const k=next(c.f,t.id)
    if(k)point(c,k)
    else c.log('The whole file lies open. '+t.pitch)
  },0,'Case books')
}
