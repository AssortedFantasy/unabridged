// Four columns, each string grows from the floor up. One rain settles in
// full before any groups pop. Grid coordinates packed as 4*height+shaft.
export const stack=s=>s.split('/').map(col=>col.replaceAll('.',''))
export const roof=cols=>Math.max(...cols.map(col=>col.length))
export const windows=cols=>cols.join('').match(/[Xabcd]/g)?.length||0
const tile=(cols,p)=>cols[p%4]?.[Math.floor(p/4)]
const isDrop=x=>'1234'.includes(x)
const neighbours=(p,law)=>{
  const x=p%4,adj=[p-4,p+4]
  if(x>0)adj.push(p-1)
  else if(law==='ring')adj.push(p+3)
  if(x<3)adj.push(p+1)
  else if(law==='ring')adj.push(p-3)
  return adj
}
function matching(cols,law) {
  const seen=new Set(),groups=[]
  for(let p=0,n=4*roof(cols);p<n;p++){
    const col=tile(cols,p)
    if(!isDrop(col)||seen.has(p))continue
    const body=[p]
    seen.add(p)
    for(const q of body)for(const r of neighbours(q,law))
      if(!seen.has(r)&&tile(cols,r)===col){seen.add(r);body.push(r)}
    if(body.length>=(law==='fours'?4:3))groups.push({col,body})
  }
  return groups
}
// All touching groups act together. Glass (*) picks the lightest adjacent
// weight. Stone (#) survives. Gaps then fall shut and can chain indefinitely
// in principle, but every pass consumes at least three pieces.
export function rain(cols,rows,law='') {
  let land=cols.map((s,i)=>s+rows.map(r=>r[i]).join('').replaceAll('.',''))
  if(law==='rise')land=land.map(s=>[...s].reverse().join(''))
  const stages=[],loads=[0,0,0,0],before=windows(land),raw=land
  let mass=0
  for(;;){
    const groups=matching(land,law)
    if(!groups.length)break
    const gone=new Set(),paint=new Map()
    for(const {col,body} of groups){
      loads[col-1]+=body.length
      mass+=body.length
      for(const p of body){
        gone.add(p)
        for(const q of neighbours(p,law)){
          const other=tile(land,q)
          if(other==='X'||other==='abcd'[col-1])gone.add(q)
          if(other==='*'&&(!paint.has(q)||paint.get(q)>col))paint.set(q,col)
        }
      }
    }
    land=land.map((s,x)=>[...s].map((t,y)=>{
      const p=x+4*y
      return gone.has(p)?'':(paint.get(p)||t)
    }).join(''))
    stages.push({land,groups:groups.map(g=>g.body.length+'×'+g.col)})
  }
  return {land,loads,mass,depth:stages.length,caught:before-windows(land),raw,stages}
}
export function diagram(a,b) {
  const rows=[]
  const line=(cols,y)=>cols.map(s=>s[y]||'·').join(' ')
  for(let j=Math.max(roof(a),b?roof(b):0,1)-1;j>=0;j--)
    rows.push((j+1)+(j>=6?'!':'│')+' '+line(a,j)+(b?'　→　'+line(b,j):''))
  return rows.join('\n')
}
export function cascade(stages) {
  return stages.map(s=>s.groups.join(' + ')).join(' then ')||'No match'
}
export const merge=(a,b)=>a.map((x,i)=>x+b[i])
