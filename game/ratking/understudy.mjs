// Optional visitor from rat/duets.mjs. Copy the selected reel at the start
// of each audience, so editing it in Lorn mid-run cannot change previews.
export const friends=[
  ['Lint','Sew a tin hat onto the current target. Replaces their trick.'],
  ['Velvet','Mark the current target and their neighbour to the right.'],
  ['Tin Ear','Move the current target to the back and silence their trick.'],
  ['Drip','Give the current target’s nerve to the front visitor. Exchange their scores.'],
  ['Joss','Send the current target straight to supper, safe until the wish.'],
  ['Peso','Empty the current purse into your takings and scare its owner by that amount, ignoring tricks. Minimum one nerve left.'],
]
export const openTo=c=>friends.flatMap((_,i)=>c.done('rat:duet'+i)?[i]:[])
export function reel(c){
  const rat=c.state.flags.rat
  return rat?.tapes?.[rat.reel]||'M'
}
export function bench(c,add){
  const f=c.f
  if(f.page!=='puppet')return
  for(const id of openTo(c))if(id!==f.puppet)add('puppet'+id,'Invite '+friends[id][0],{hours:0,hint:friends[id][1]},()=>{
    f.puppet=id;f.page=''
    c.log(friends[id][0]+' will use the selected reel from Lorn. One pull per trick, once per audience.')
  })
  if(f.puppet>=0)add('dismiss','Let the understudy go home',{hours:0},()=>{f.page='';f.puppet=-1;c.log('No more pitter-patter.')})
}
export const desk=c=>'Invite one wax person rescued in Lorn. One trick per audience, for one pull. The rat starts on the first visitor and plays one step per room around the line left after the scare. Its target appears above the actions.\n\nReel · '+reel(c)+' · change it at the winding bench in Washerwoman’s Yard. R, W and L step forward or back. F and B leap two. P leaps three. D and M go forward or back one plus the number who fled this room. A dot stays. The line wraps.'
export function wind(c,r){
  if(c.f.puppet>=0&&openTo(c).includes(c.f.puppet))r.shadow={id:c.f.puppet,p:0,t:reel(c)}
}
export function stepShadow(r,fled){
  if(!r.shadow||!r.q.length)return
  const {p,t,id}=r.shadow
  const v=({R:1,L:-1,F:2,B:-2,P:3,W:1,D:1+fled,M:-1-fled})[t[(r.acts.length-1)%t.length]]||0
  r.shadow={id,t,p:(p+v+12)%r.q.length}
}
export function caption(r){
  if(!r.shadow)return ''
  const {p,t,id}=r.shadow
  return friends[id][0]+' on '+r.q[p].n+' · next step '+t[r.acts.length%t.length]
}
export function trick(c,add){
  const r=c.f.run
  if(!r.shadow)return
  const {p,id}=r.shadow, v=r.q[p]
  add('trick',friends[id][0]+' helps at '+v.n+' · 1 pull',{hours:0,hint:friends[id][1],
    disabled:!r.pulls?'Need a pull.':id===4&&(r.guest||r.q.length<2)?'Need two visitors and a free seat at supper.':''},()=>{
    if(id===0)v.k='tin'
    if(id===1)v.m=r.q[(p+1)%r.q.length].m=true
    if(id===2){r.q.splice(p,1);r.q.push(v);v.k=''}
    if(id===3)[r.q[0].h,v.h]=[v.h,r.q[0].h]
    if(id===4){r.guest=v.n;r.q.splice(p,1)}
    if(id===5){r.cash+=v.p;v.h=Math.max(1,v.h-v.p);v.p=0}
    r.shadow=null;r.pulls--
    c.log(friends[id][0]+' drops through a crack in the boards. '+v.n+' never sees a thing.')
  })
}
