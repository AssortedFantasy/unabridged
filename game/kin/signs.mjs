// A case is one of sixteen combinations. Each observation reveals two
// parities of the four bits, so even a misleadingly familiar story can be
// investigated from first principles. No real-world illness is modelled.
export const seasons=['Spring','Summer','Autumn','Winter']
export const carriers=['word','image','threshold','keepsake']
const names=['the first buds','the noon sun','the falling leaves','the first snow']
const tools=[
  ['Float the year on water',[8,2],
    ['The paper boat puts out green shoots.','The boat folds itself away.'],
    ['A second boat appears in the water.','The prow points firmly to the house.']],
  ['Follow a spool of starlight',[4,1],
    ['The loose end winds round a branch.','The thread lays a line from one solstice to the other.'],
    ['The thread runs out into empty air.','It ties itself to something you can hold.']],
  ['Set out four guest plates',[12,3],
    ['Someone who needs a coat has been here.','There is a ring of warm cider on the table.'],
    ['A small keepsake is asking to be heard.','The door is standing open in the mirror.']],
  ['Read the seams of the day',[10,5],
    ['The two tall stitches lean the same way.','The tall stitches lean apart.'],
    ['The two short ones agree.','The short ones disagree.']],
  ['Fold the doctor’s shadow',[9,6],
    ['The left corner disappears.','The left corner stays dark.'],
    ['The right corner looks freshly cut.','The right corner has begun to fray.']],
]
const parity=x=>(x^(x>>1)^(x>>2)^(x>>3))&1
const cast=(masks,n)=>2*parity(n&masks[0])+parity(n&masks[1])
const all=Array.from({length:16},(_,i)=>i)
export const indexOf=p=>4*Number(p.code[0])+Number(p.code[1])
export const diagnosis=n=>seasons[n>>2]+(n%4===1?' in an ':' in a ')+carriers[n%4]
const filter=(q,r)=>q.pool.filter(n=>cast(r.mask,n)===r.out)
export function readings(q) {
  return q.tools.map(j=>{
    const [label,mask]=tools[j]
    const groups=new Set(q.pool.map(n=>cast(mask,n)))
    return {label,j,mask,groups:groups.size}
  }).filter(r=>r.groups>1)
}
export function openCase(c,p) {
  // Visiting tools change between calls. The first two complementary
  // observations always travel with the doctor on the introductory call.
  const basic=p.code==='00'
  const cards=[0,1,2,3,4]
  if (!basic) cards.splice(c.rand(5),1)
  return {
    pool:all.slice(),tools:basic?[0,1,2]:cards,read:[],heard:false,errors:0,
    found:false,plan:-1,strip:'',assist:'',moves:0,extra:0,history:[],
    borrowed:false,due:0,kind:false,fast:false,hint:'',sitting:0,
  }
}
export function observe(c,q,p,r) {
  const out=cast(r.mask,indexOf(p))
  const [label,,a,b]=tools[r.j]
  const text=a[out>>1]+' '+b[out&1]
  q.read.push({label,text})
  q.pool=filter(q,{...r,out})
  c.log(text+' '+q.pool.length+' possible '+(q.pool.length===1?'reading remains.':'readings remain.'))
}

// The doctor always has the two generators of the permutation group.
// Extra hands give shorter routes. The guide uses the exact same moves.
const tiles=['Bloom','Sun','Leaf','Snow']
export const ribbon=s=>[...s].map(v=>tiles[Number(v)]).join(' → ')
export const turns={
  round:['Send first to last','1230'],
  pinch:['Swap the first two','1023'],
  wind:['Bring last to front','3012'],
  tuck:['Swap the last two','0132'],
  turn:['Reverse the strip','3210'],
  cross:['Swap the middle two','0213'],
}
export const hand=p=>['wind','tuck','turn','cross'][(indexOf(p)+(indexOf(p)>>2))%4]
export const shift=(s,id)=>[...turns[id][1]].map(i=>s[i]).join('')
export const toolsFor=q=>['round','pinch',...(q.assist?[q.assist]:[]),...(q.borrowed?['cross','wind']:[])].filter((k,i,a)=>a.indexOf(k)===i)
export function goal(p,q) {
  if (q.plan===0) return '0123'
  const t=Number(p.code[0])
  // Preserve a sliver of the gift by putting its season in the middle.
  return [1,0,3,2].map(i=>(i+t)%4).join('')
}
export function route(q,p) {
  const end=goal(p,q),moves=toolsFor(q)
  const seen=new Set([q.strip]),queue=[[q.strip,[]]]
  for (const [s,path] of queue) {
    if (s===end) return path
    for (const m of moves) {
      const next=shift(s,m)
      if (!seen.has(next)) {
        seen.add(next)
        queue.push([next,[...path,m]])
      }
    }
  }
  throw Error('Impossible ribbon '+q.strip)
}
export function layOut(c,q,p) {
  // Draw a scramble with at least two moves using the basic tools.
  const season=Number(p.code[0])
  q.strip=goal(p,q)
  q.strip=shift(shift(q.strip,c.rand(2)?'cross':'turn'),'pinch')
  if (c.rand(2)) q.strip=shift(q.strip,'round')
  if (route(q,p).length<2) q.strip=shift(shift(goal(p,q),'tuck'),'cross')
  c.log('The pattern for '+p.name+' keeps '+names[season]+' '+(q.plan?'in a place of its own.':'in their ordinary place.')+' Lay the four tiles in the requested order. You can stop and take another sitting as often as you need.')
}
