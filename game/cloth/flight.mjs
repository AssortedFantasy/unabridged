// The wing has one speed (columns per move) and a height. Change speed
// once, then ride every column. Strips include the destination column.
export const moves=[
  ['coast','Glide',0,0,0],
  ['dive','Dive',1,-1,0],
  ['climb','Climb',-1,1,0],
  ['slip','Slip',0,-1,0],
  ['brake','Spill wind',-1,0,0],
  ['lift','Pull up',0,1,1],
  ['race','Haul ahead',1,0,1],
  ['step','Hop one post',0,0,1,'step'],
  ['loft','Thermal turn',0,2,1,'loft'],
  ['tack','Turn a gust',0,0,1,'tack'],
  ['loop','Loop down',0,-2,0,'loop'],
  ['flash','Fly flat',0,0,1,'flash'],
  ['clutch','Drop anchor',0,0,1,'clutch']
]
export const plus=n=>n>0?'+'+n:String(n)
const lift=(wind,y)=>wind==='+'?1:wind==='-'?-1:wind==='~'?(y<5?1:y>5?-1:0):0
const posts=c=>c.sky.length
const cross=(p,c)=>p.x===posts(c)
export const takeoff=(course,lines)=>({x:0,y:course.start??4,v:2,lines,rings:[],turns:0})
export const symbol=wind=>({'+':'↑','-':'↓','.':'·','~':'≈'})[wind]
export function viewPost(course,x) {
  const gap=course.gaps[x],ring=course.rings[x]
  return x+symbol(course.sky[x-1])+(gap?'['+gap.join('–')+']':'')+(ring?'★'+ring+(course.margin?.[x]?'±'+course.margin[x]:''):'')
}
export function advance(p,c,move) {
  const [id,,dv,dy,cost]=move
  const v=id==='clutch'?1:p.v+dv
  if(v<1||v>3)return {block:'Keep speed between 1 and 3.'}
  if(p.lines<cost)return {block:'Out of line.'}
  let x=p.x,y=p.y+dy
  const trace=[],rings=[...p.rings]
  const length=id==='step'?1:v
  for(let j=0;j<length&&x<posts(c);j++){
    const wind=c.sky[x++],gap=c.gaps[x]
    y+=id==='flash'?0:lift(wind,y)*(id==='tack'?-1:1)
    if(y<1||y>8)return {block:'Height '+y+' at post '+x+' is outside 1–8.'}
    if(gap&&(y<gap[0]||y>gap[1]))return {block:'Post '+x+' needs '+gap.join('–')+', you reach '+y+'.'}
    const caught=Math.abs(c.rings[x]-y)<=(c.margin?.[x]||0)
    if(caught)rings.push(x)
    trace.push(x+' at '+y+(caught?'★':''))
  }
  if(x===posts(c)&&v>c.speed)return {block:'Landing speed at most '+c.speed+'.'}
  const next={x,y,v,rings,lines:p.lines-cost,turns:p.turns+1}
  return {next,trace:trace.join(', '),end:cross(next,c)}
}
export const clean=(p,c)=>p.rings.length===Object.keys(c.rings).length

// Decorative print and fibre do different jobs. A cut wing is a permanent
// design in the loft. The loan wing can complete the whole school.
export function design(r){
  const plain={plain:'step',twill:'tack',basket:'clutch',satin:'flash',fancy:'loft',felt:'loop'}
  const fibre={wool:'loop',linen:'clutch',cotton:'step',silk:'flash',hemp:'tack',nettle:'loft',hair:'loft'}
  const extra=[plain[r.weave],fibre[r.weft]].filter(Boolean)
  let lines=2+Number(r.quality>=2)+Number(r.fast)+Number(r.warp==='silk'||r.warp==='hemp')
  return {lines,extra:[...new Set(extra)],skin:r.ground,weave:r.weave,weft:r.weft,warp:r.warp}
}
export const tricks={
  step:'Fly just one post. Keep speed.',
  loft:'Gain two height before the wind.',
  tack:'Reverse all winds this move.',
  loop:'Lose two height. No line spent.',
  flash:'Ignore wind this move.',
  clutch:'Set speed to one.'
}
export const manoeuvres=extra=>moves.filter(m=>!m[5]||extra.includes(m[5]))
export const describeWing=w=>w.lines+' line'+(w.extra.length?' · '+moves.filter(k=>w.extra.includes(k[0])).map(k=>k[1]).join(', '):'')
