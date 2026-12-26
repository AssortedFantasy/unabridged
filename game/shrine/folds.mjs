// Addresses 0..24 in reading order. A negative address means the building
// went down a particular drain (-1 Bay, -2 Hill). Pull one step at a time
// so the leading building can vacate a square for its neighbour.
export const directions={u:'North',l:'West',r:'East',d:'South'}
export const coords=p=>p===-1?'Bay':p===-2?'Hill':'ABCDE'[p%5]+(Math.floor(p/5)+1)
export function slide(layout,old,dir,turn,pin=-1,short=false){
  const p=old.slice(),d={u:-5,l:-1,r:1,d:5}[dir]
  const order=[0,1,2].sort((a,b)=>Math.sign(d)*(p[b]-p[a]))
  const stopped=new Set([pin])
  for(let step=0;step<(short?1:4);step++){
    for(const i of order){
      const k=p[i]
      if(k<0||stopped.has(i))continue
      const n=k+d
      if(n<0||n>=25||(d===1&&k%5===4)||(d===-1&&k%5===0)||layout.wall.includes(n)||p.includes(n))continue
      if(layout.shut?.[turn%2]?.includes(n))continue
      p[i]=n===layout.bay?-1:n===layout.hill?-2:n
      if(layout.heavy===i||layout.glue?.includes(n))stopped.add(i)
    }
  }
  return p
}
