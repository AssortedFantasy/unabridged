// One leaf = two years in the Row. All private ages advance only at the quilt.
// f.picks[person][leaf] = zero-based answer, -1 for days not taken.
// n = Nel, p = the younger child. n/p alone are confidence in you.
// h/v/r after an initial = Hands/Voice/Roaming, independent of confidence.
export const home='cradleRow'
export const hues=['h','v','r']
export const skills={h:'Hands',v:'Voice',r:'Roaming'}
export const cloth={h:'Gold',v:'Blue',r:'Green'}
export const rooms={h:'Tool shed',v:'Print room',r:'Pigeon loft'}
export const folk=['n','p','pair','b']
export const name=(f,k)=>({n:'Nel',p:f.boy,pair:'Both children',b:'Bena',table:'The kitchen table'})[k]
export const age=(f,k)=>Math.min(9,f.leaf)*2+(k==='n'?6:0)
export const old=(f,k)=>age(f,k)>=18
export const picked=(f,id,leaf=f.leaf)=>f.picks[id][leaf]??-1
export const said=(f,id,leaf,i)=>picked(f,id,leaf)===i
export const prose=(f,t)=>t.replaceAll('§',()=>f.boy).replaceAll('¤',()=>f.call)
export const initial=()=>({
  call:'',boy:'',leaf:0,page:'',left:3,rota:'',trip:'',trips:[],rooms:[],
  n:2,p:2,pair:1,b:0,jar:3,nh:0,nv:0,nr:1,ph:1,pv:0,pr:0,
  picks:Object.fromEntries(['table',...folk].map(id=>[id,Array(9).fill(-1)])),
  careers:{},scraps:[],quilt:[],custom:''
})
const stat=(f,id)=>({n:'Nel’s trust',p:f.boy+'’s trust',b:'Bena’s drawings',pair:'Kinship',jar:'Savings'})[id]||name(f,id[0])+' · '+skills[id[1]]
const nextStat=(f,id,x)=>Math.max(0,Math.min(['n','p','pair'].includes(id)?8:99,f[id]+x))
export const forecast=(f,e)=>Object.entries(e).map(([k,x])=>{
  // Unaffordable choices still need to show the full price.
  const delta=k==='jar'&&x<0?x:nextStat(f,k,x)-f[k]
  return stat(f,k)+(delta?' '+(delta>0?'+':'')+delta:' stays at '+f[k])
}).join(', ')
export function change(f,e){
  for(const [id,x] of Object.entries(e))f[id]=nextStat(f,id,x)
}
export const combined=(...changes)=>{
  const e={}
  for(const patch of changes)for(const [id,x] of Object.entries(patch))e[id]=(e[id]||0)+x
  return e
}
export function scrap(f,h,t){
  f.scraps.push({h,t:prose(f,t)})
}
export function answer(label,h,t,e,result){
  return {label,h,t,e,result}
}
export function tale(text,...answers){return {text,answers}}
export function record(c,id,i,a){
  const f=c.f
  f.picks[id][f.leaf]=i
  change(f,a.e)
  scrap(f,a.h,a.t)
  c.log(prose(f,a.result))
  if(id!=='table')f.left--
  f.page=''
}
export function budget(f,e){
  if(e.jar<0&&f.jar< -e.jar)return 'Need '+(-e.jar)+' in savings.'
  return ''
}
// The two highest aptitudes, in order, choose a profession at eighteen.
// Tie order is individual. Later study leaves the original choice intact.
export const trades={
  hv:{job:'sign painter',at:'free',gift:'hot'},
  hr:{job:'bridgewright',at:'pass',gift:'rack'},
  vh:{job:'puppeteer',at:'vine',gift:'screen'},
  vr:{job:'court interpreter',at:'court',gift:'time'},
  rh:{job:'lock keeper',at:'quay',gift:'cold'},
  rv:{job:'bird guide',at:'woods',gift:'call'}
}
export function ranking(f,k){
  return [...(k==='n'?'rvh':'hvr')].sort((a,b)=>f[k+b]-f[k+a]).join('').slice(0,2)
}
export function child(f,k){
  const career=f.careers[k]
  return name(f,k)+' · '+(age(f,k)||'newborn')+' · Trust '+f[k]+'/8 · '+hues.map(h=>skills[h]+' '+f[k+h]).join(' · ')+(career?' · '+trades[career].job:'')
}
export const patterns=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
export function lines(q){
  let warm=0,bright=0
  for(const list of patterns){
    if(!list.every(i=>q[i]))continue
    const n=new Set(list.map(i=>q[i].h)).size
    if(n===1)warm++
    if(n===3)bright++
  }
  return {warm,bright}
}
export const squares=q=>[0,3,6].map(start=>[0,1,2].map(i=>cloth[q[start+i]?.h]||'—').join('  /  ')).join('\n')
