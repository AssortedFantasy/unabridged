import {lots,positions} from './cargo.mjs'

export const compass=['N','E','S','W']
const by=[-3,1,3,-1]
const row=i=>Math.floor((i-1)/3), col=i=>(i-1)%3
export const commands=[{id:'stay',name:'Keep the house still',group:'Walk'}]
for(const colwise of [false,true])for(let i=0;i<3;i++)for(const dir of [-1,1]){
  commands.push({id:(colwise?'c':'r')+(i+1)+(dir===1?'p':'m'),
    name:(colwise?['Left column','Middle column','Right column']:['Top row','Middle row','Bottom row'])[i]+' '+(colwise?dir===1?'down':'up':dir===1?'right':'left'),
    group:colwise?'Roll a column':'Roll a row',colwise,i,dir})
}
const shift=(i,a)=>{
  if(!i||!a.dir)return i
  const x=col(i),y=row(i)
  if(a.colwise)return x===a.i?1+x+3*((y+a.dir+3)%3):i
  return y===a.i?1+(x+a.dir+3)%3+3*y:i
}
export const tile=n=>['F','R','U','L'][((lots[n]?.turn||0)+4)%4]
export function board(s,bonus=false){
  return {grid:[0,...positions],ticks:s.time+(bonus?1:0),together:false,
    people:s.walk.map(([name,p,d,goal,marks=[]])=>({name,p,d:compass.indexOf(d),goal,marks})),power:'',spent:false}
}
function step(person,grid,a,index,power){
  if(!person.p)return person
  const p=shift(person.p,a)
  if(power==='bell'&&index===1||power==='cart'||power==='feet')return {...person,p}
  const turn=power==='veil'?0:lots[grid[p]]?.turn||0
  const d=(person.d+turn+(power==='horse'&&!index?2:0)+4)%4
  const q=p+by[d],out=q<1||q>9||((d%2)&&row(q)!==row(p))
  const marks=person.marks
  return {...person,p:out?0:q,d,marks:!out&&q===marks[0]?marks.slice(1):marks}
}
export function advance(s,b,a){
  const grid=[0]
  for(const i of positions)grid[shift(i,a)]=b.grid[i]
  const people=b.people.map((person,i)=>step(person,grid,a,i,b.power))
  const pause=b.power==='cart'||b.power==='feet'
  const ticks=b.ticks-(pause?0:1)
  const meet=!!people[0].p&&people[0].p===people[1]?.p&&!pause
  const together=meet||b.together
  let loss=''
  for(const x of people){
    if(!x.p&&!x.goal.includes(compass[x.d]))loss=x.name+' took a wrong door'
    else if(!x.p&&x.marks.length)loss=x.name+' missed a stop'
    else if(!x.p&&s.meet&&!together)loss='Left before meeting'
    else if(s.avoid&&meet)loss='They met'
    else if(s.water?.includes(x.p)&&!pause)loss=x.name+' fell in'
    if(loss)break
  }
  const won=!loss&&people.every(x=>!x.p)
  if(!ticks&&!won&&!loss)loss='Dawn'
  return {people,grid,ticks,together,power:'',spent:b.spent||!!b.power&&b.power!=='feet',feet:!!b.feet||b.power==='feet',won,loss}
}
