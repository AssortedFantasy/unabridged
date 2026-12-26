// The pilot cuts the orders on a shore drum. Replaying the cut strip
// means undo has no inventory or world-clock side effects. Route format
// [launch, rudder offset in quarter turns clockwise, ...stops].
export const compass='NESW'
export const reefs=['B2','D4','A4','B5','C1']
export const charts={
  E3:{name:'The two pennies',routes:[['E3',0,'D2'],['C4',1,'E5']]},
  D2:{name:'Class photograph',routes:[['D2',0,'A3'],['A3',2,'D2'],['B1',3,'C4']]},
  E5:{name:'No shoes on deck',routes:[['E5',3,'E3','C4'],['C4',0,'C3','B1']],swells:'-N-'},
  B1:{name:'Keeper’s round',routes:[['B1',0,'D2','B1'],['D2',1,'E5'],['E3',3,'A3']],swells:'-W-E'},
  C4:{name:'Running the roofs',routes:[['C4',2,'E5'],['A3',1,'D2','E3'],['B1',0,'A5']],flood:true},
  A3:{name:'The belly of the island',routes:[['A3',0,'A1','D2'],['C4',1,'A3'],['E5',2,'B1']],swells:'-E-W',flood:true},
  A5:{name:'The blind bag',routes:[['A5',0,'B1'],['B1',1,'A3','A5'],['D2',3,'C4'],['E5',2,'E3']],flood:true},
  play:{name:'The floating playhouse',routes:[['E3',0,'B1','C4'],['C4',2,'E5','B1'],['B1',3,'C3','E3']],swells:'--N-'},
  dark:{name:'Black water mail',routes:[['A5',1,'D2','E5'],['A3',3,'E5','C4'],['C4',0,'A5','B1'],['B1',2,'E3','A3']],swells:'N-S-',flood:true}
}
export function cast(chart){return chart.routes.map(([square])=>({at:square,leg:2}))}
export const open=(chart,t)=>!!chart.flood&&t%2===1
export const swell=(chart,t)=>chart.swells?.[t%chart.swells.length]||'-'
function next(at,n,clear){
  if(!at||n<0)return at
  const x='ABCDE'.indexOf(at[0])+[0,1,0,-1][n],y=+at[1]+[-1,0,1,0][n]
  if(x<0||x>4||y<1||y>5)return at
  const b='ABCDE'[x]+y
  return clear||!reefs.includes(b)?b:at
}
// A stationary boat can block the whole queue. Recheck until no boat
// changes its mind. Passing across the same edge in opposite directions
// is fine, provided the boats end in different squares.
function shift(chart,boats,fn,clear){
  const dest=boats.map(({at},i)=>next(at,fn(i),clear))
  for(let j=0;j<boats.length;j++){
    const blocked=dest.map((a,i)=>a&&a!==boats[i].at&&dest.some((b,k)=>b===a&&i!==k))
    if(!blocked.some(Boolean))break
    for(let i=0;i<dest.length;i++)if(blocked[i])dest[i]=boats[i].at
  }
  return boats.map(({leg},i)=>{
    const at=dest[i],r=chart.routes[i]
    if(at&&at===r[leg])leg++
    return {at:leg===r.length?'':at,leg}
  })
}
export function pulse(chart,boats,t,strip){
  const n=compass.indexOf(strip[0]),a=+strip[1]-1
  const clear=open(chart,t)
  const moved=shift(chart,boats,i=>i===a?-1:(n+chart.routes[i][1])%4,clear)
  const wind=compass.indexOf(swell(chart,t))
  return wind<0?moved:shift(chart,moved,()=>wind,clear)
}
export function launch(chart,path){
  return path.reduce((boats,m,t)=>pulse(chart,boats,t,m),cast(chart))
}
export const home=boats=>boats.every(b=>!b.at)
export const scoreLine=boats=>boats.map((b,i)=>(i+1)+' '+(b.at||'home')).join(' · ')
