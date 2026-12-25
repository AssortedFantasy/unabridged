export const tap = 'innTap'
export const names = {net:'Nettle',oat:'Oates',lin:'Linnet',jaw:'Jaw',ros:'Rosamund',reed:'Reed',war:'Warril',pet:'Petrich'}
export const ids = Object.keys(names)
export const trust = (c,id) => c.f.trust[id] || 0
export function bond(c,id,n=1) {
  const score = trust(c,id)
  c.f.trust[id] = Math.min(6,score+n)
  if (score<2 && score+n>=2) c.log(names[id]+' keeps a place for you on the bench. You can ask for a confidence.')
}
export const guests = day => [ids[4+(day-1)%4],ids[4+day%4]]
export const away = (c,id)=>c.f.accused===id&&c.f.pace===4&&c.f.returning>c.hour
export const here = c => ids.filter((id,i)=>!away(c,id)&&(i<4 || guests(c.day).includes(id) || c.f.invite[id]>c.hour))
export const list = group => (add,id,label,hint,fn,options={}) => add(id,label,{group,hours:0,hint,...options},fn)
export const enter = (c,mode,text) => { c.f.mode=mode; c.log(text) }
export const knows = (c,key) => c.done('inn:'+key)
export const holds = (c,key) => !!c.state.bag[key]
