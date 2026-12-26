// Three circular watersheds. Rain varies with bearing. Each root affects
// both neighbours, even if that root fails in the same season. Seed shadows
// fill downwind gaps from surviving plants; new shoots feed nothing yet.
export const roots={
  b:['Bell root',1,3,0,'Little bells for the babies and food for the table.'],
  t:['Ink thorn',0,1,-1,'Dries both neighbours. A good place for fireflies.'],
  r:['Oar reed',3,5,-1,'Dries both neighbours. A blind for waterfowl.'],
  c:['Cloud pine',1,2,1,'Wets both neighbours. A perch for finches.'],
  m:['Milk moss',2,4,1,'Wets both neighbours. A bed for beetles.'],
  a:['Glass apple',2,3,0,'Orchard fruit for the long dry passage.'],
  o:['Ice orange',1,4,0,'The Tongue stock tolerates almost any soil.'],
  h:['Honey grass',0,3,0,'A pasture for the black bees.'],
  x:['Bare',0,5,0,'No planting here.']
}
export const islands=[
  ['Float',[0,1,2,3,3,2],'At least four kinds on six green plots. Keep a pine beside a bell root for the finches.',(n,u,s)=>n===6&&u>=4&&/cb|bc/.test(s),
   'Sidra thinks she can get a settlement to take on the broad middle of Float. The flags of three towns are already on the map. She would like some actual finches before she gives their name to the capital.'],
  ['Knifebill',[3,2,4,1,1,0],'At least five green plots. Reeds beside moss for the ducks and thorn beside a dry gap or a bell root for the fireflies.',(n,u,s)=>n>=5&&/rm|mr/.test(s)&&/t[xb]|[xb]t/.test(s),
   'A hungry bird can swallow up most of the lakes on his back in a bad season. There must be room for fresh water and a dry bank to hold a light at night.'],
  ['Sunday Rag',[1,3,2,2,0,4],'At least five kinds alive. Keep a glass apple and at least one bell root.',(n,u,s)=>u>=5&&s.includes('a')&&s.includes('b'),
   'Rag has been seen off the western coast begging for bread. Here in the lee of his shoulders you can grow almost anything at least once. The hard part is keeping it alive.']
]
export const plots=['Nape','Right wing','Right heel','Tail','Left heel','Left wing']
export const winds=['Mist','Rain','Drought','Thaw']
export const root=k=>roots[k][0]
const turn=i=>(6+i)%6
export const garden=(i,seed,phase)=>{
  const wet=[...seed].map((_,k)=>{
    const rain=[0,Number(k%2===i%2),-Number(k%2!==i%2),0][phase]
    return Math.min(5,Math.max(0,islands[i][1][k]+rain+roots[seed[turn(k-1)]][3]+roots[seed[turn(k+1)]][3]))
  })
  const kept=[...seed].map((k,j)=>wet[j]>=roots[k][1]&&wet[j]<=roots[k][2]?k:'x')
  const drift=phase>=2?1:-1
  const next=kept.map((k,j)=>k==='x'?kept[turn(j+drift)]:k).join('')
  return {wet,next,kept:kept.join('')}
}
export const score=(i,s)=>{
  const green=s.replaceAll('x',''),u=new Set(green).size
  return {n:green.length,u,pass:islands[i][3](green.length,u,s+s[0])}
}
export function trial(i,s){
  const log=[]
  for(let t=0;t<4;t++){
    const result=garden(i,s,t)
    log.push(result);s=result.next
  }
  return {log,s,...score(i,s)}
}
