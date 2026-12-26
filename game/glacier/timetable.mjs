import {at,side,address,names,loop} from './river.mjs'
export const docks={0:'Oven',4:'Whistle',8:'Shoal'}
const allowed=p=>names[p]!=='Boulder'
const nick=['Kite','Ring','Cog','Swan','Tail','Root','Jaw','Pool','Twig','Snail','Rook','Pail','Dog','Egg','Fin','Elm','Arm','Nail']
export const boat=p=>names[p]||nick[loop(p)]
// House slides off north shore at beat a, changes to Horse at b, Birch
// at d, disembarks at e. Each groove cut in the ice fits just one keel.
export const routes=[]
for(let a=0;a<18;a++){
  const cloud=address(3,13,a)
  if(!allowed(cloud))continue
  for(let b=a+1;b<=a+6;b++){
    const horse=address(2,at(cloud,b),b)
    if(!allowed(horse))continue
    for(let d=b+1;d<=b+9;d++){
      const birch=address(1,at(horse,d),d)
      if(!allowed(birch))continue
      for(let e=d+1;e<=18;e++){
        let dock=at(birch,e)
        if(!(dock in docks))continue
        let sun=0, flips=0, last='cave'
        for(let t=a+1;t<=e;t++){
          let face=side(at(t<=b?cloud:t<=d?horse:birch,t))
          if(face==='sky')sun++
          if(face!==last)flips++
          last=face
        }
        const hulls=[cloud,horse,birch]
        routes.push({id:routes.length,dock,a,b,d,e,sun,flips,night:e-a-sun,hulls})
      }
    }
  }
}
export const string=r=>r.hulls.map((p,i)=>boat(p)+' @'+[r.a,r.b,r.d][i]).join(' → ')+' → '+docks[r.dock]+' @'+r.e
export function conflicts(r,other){
  return r.hulls.some((p,i)=>other.hulls[i]===p)||r.e===other.e&&r.dock===other.dock
}
