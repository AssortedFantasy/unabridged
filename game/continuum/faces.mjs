// Signed integers are citizens. Positive means their first mouth is on our left.
// A fold turns over both the people and their order. Same hinge for wind and home.
export const names=['','Bit','Hum','Gill','Rye','Toll','Pip']
const mouths=['','RB','BG','GR','RB','BG','GR']
export const face=x=>mouths[Math.abs(x)][x>0?0:1]
export const name=x=>names[Math.abs(x)]
export const colour={R:'red',B:'blue',G:'gold'}
export const show=L=>L.map(x=>face(x)+'·'+name(x)+'·'+face(-x)).join('   /   ')
export const flip=L=>L.slice().reverse().map(x=>-x)
export function fold(L,n){
  if(!n)return L.slice()
  return n>0?flip(L.slice(0,n)).concat(L.slice(n)):L.slice(0,n).concat(flip(L.slice(n)))
}
export const oldStreet=[5,3,1,-2,6,4]
export function contacts(L){
  const pairs=[]
  L.forEach((x,i)=>{
    const y=L[(i+1)%L.length]
    if(face(-x)===face(y))pairs.push(face(y)+[Math.abs(x),Math.abs(y)].sort().join(''))
  })
  return pairs
}
export const pairName=k=>names[k[1]]+' & '+names[k[2]]
export const curls=(side=1)=>[1,2,3,4,5,6].map(n=>side*n)
export const label=(L,n)=>!n?'Hold still':'Curl '+Math.abs(n)+' through '+name(L.at(n>0?n-1:n))
export const left=n=>n>0?'left':'right'
export const mates=(L,k)=>contacts(L).includes(k)
