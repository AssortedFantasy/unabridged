// Six shallow dishes in wheel order. simulate() is the preview and the
// actual turn. Free of context and inventory so the same checks cover both.
import {signs,signsOf,draws,next,families} from './signs.mjs'
export const original=draws.map(k=>signsOf[k][1])
export const districts=[
  // Initial stain, then successive pulses. Repeated digits strike harder.
  ['332211','001 22 34 551 10 223'],
  ['231324','554 43 33 501 442 335 511'],
  ['223322','021 40 335 11 201 45 332'],
  ['211233','115 220 441 53 132 405 145 332'],
  ['222232','441 21 03 255 345 210 54 103'],
  ['121341','01 45 321 53 122 05 24 155'],
  ['322113','520 013 325 441 551 224 540 231'],
  ['222222','033 552 114 005 21 334 415 015 023 124']
].map(([s,m])=>({start:Array.from(s,Number),pulses:m.split(' ').map(t=>Array.from(t,Number))}))
export const rules=[
  'The three groves stay put. Six tides.',
  'After every even tide all stains drift one dish clockwise.',
  'At odd tides an extra point falls at the outlet of your pipe.',
  'The two hottest dishes each cool by one before every third tide. Ties start at Root.',
  'On even tides, all stains at opposite signs exchange places.',
  'The tide repeats your inlet once if you fail to link after the first turn.',
  'Every other tide reverses all six pipes. Check the arrows.',
  'Every second tide the dishes spin one place clockwise. Every third tide an extra point hits the inlet.'
]
export const familyHelp=[
  'Block two points of the incoming tide here.',
  'Clean one extra point.',
  'Lift one more point.',
  'Swap the two dishes after pouring.',
  'Burn one point at the outlet after pouring.',
  'Clean two extra points. Spill a point three signs past the inlet.'
]
export const fresh=(id,ink=2)=>({
  id,q:[...districts[id].start],t:0,last:-1,used:-1,links:0,spill:0,ink,accent:'',pet:-1,helped:false,lastPair:[],history:[]
})
export const pair=(b,kit,k)=>{
  const rev=(b.id===6&&b.t%2===1)!==(b.accent==='reverse')
  return rev?[kit[k],k]:[k,kit[k]]
}
export const path=([i,j])=>signs[i]+' → '+signs[j]
export const nature=([i,j])=>next(j,-i)
export const label=xy=>path(xy)+' · '+families[nature(xy)]
export const levels=q=>q.map((n,i)=>signs[i]+' '+n).join(' · ')
const rank=q=>[0,1,2,3,4,5].sort((a,b)=>q[b]-q[a]||a-b)
export const done=b=>b.t>=districts[b.id].pulses.length
export const failed=b=>b.spill>=4
export function simulate(b,kit,k){
  const {id,accent}=b, t=b.t+1, xy=pair(b,kit,k),[i,j]=xy,h=nature(xy)
  let q=[...b.q],link=b.last===i||b.pet===4
  if(b.pet===1)q[i]=Math.max(0,q[i]-3)
  const take=Math.min(q[i],3+Number(link)+Number(h===2))
  const clean=accent==='strain'?take:Math.min(take,1+Number(link)+(h===1?1:h===5?2:0))
  q[i]-=take;q[j]+=take-clean
  if(h===3)[q[i],q[j]]=[q[j],q[i]]
  if(h===4)q[j]=Math.max(0,q[j]-1)
  if(h===5)q[next(i,3)]++
  if(b.pet===2){
    const top=rank(q)[0]
    q[top]=Math.max(0,q[top]-3)
  }
  if(id===3&&t%3===0)for(const n of rank(q).slice(0,2))q[n]=Math.max(0,q[n]-1)
  const hits=[...districts[id].pulses[t-1]]
  if(id===2&&t%2===1)hits.push(j)
  if((id===5&&t>1&&!link)||(id===7&&t%3===0))hits.push(i)
  if(b.pet===0)for(const n of new Set(hits))hits.splice(hits.indexOf(n),1)
  let salt=h===0?2:0
  for(const n of hits){
    if(accent==='wall'&&n===j)continue
    if(n===i&&salt>0){salt--;continue}
    if(b.pet===3)q[rank(q).at(-1)]++
    else q[n]++
  }
  if(t%2===0){
    if(id===1||id===7)q.unshift(q.pop())
    if(id===4)q=q.slice(3).concat(q.slice(0,3))
  }
  const over=q.reduce((sum,v)=>sum+Math.max(0,v-5),0)
  return {
    id,q:q.map(x=>Math.min(x,5)),t,last:j,used:k,links:b.links+Number(link),spill:Math.max(0,b.spill+over-(b.pet===5?3:0)),
    ink:b.ink-Number(!!accent)+Number(b.pet===4),accent:'',lastPair:xy,pet:-1,helped:b.helped||b.pet>=0
  }
}
