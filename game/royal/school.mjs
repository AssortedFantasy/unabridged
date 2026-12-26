// The two hands start at 1 and 5 on a ring of eight stakes. Teach one
// direction per hand, then catches below an opponent's measured distance.
const drills=[
 ['Pearls on a thread',[3,6,5,1,2,8],4,'Dara props an egg on top of each of eight stakes. Rin is going to knock them off. “Cut the thread first and it falls into the bag under it. You can eat any you save.”'],
 ['The grey line',[7,2,4,6,1,7,5],2,'They bring out a marine with his hands sewn deep inside the sleeves of his coat. “Born like this,” he says. “The sleeves, I mean.” Two blades hiss out. They have made a whole school of fighting for people still covered in silver.'],
 ['Half a turn',[8,4,7,1,5,2,8,3],0,'Rin stands up on a stool. “Whenever I call a number, change hands. Anybody who gets in a tangle has to go round and kiss everybody in the yard.” Dara is already kissing everybody in the yard.']
]
const sign=k=>k===1?'clockwise':'counterclockwise'
function sweep(a,b,d){return (8+(b-a)*d)%8}
const spin=(drill,beat,i)=>(i?-1:1)*(drill>=2&&beat%2?-1:1)
function move(b,i){
 const at=b.pos.slice(),n=b.order[b.hands.length],d=spin(b.drill,b.hands.length,i)
 const steps=sweep(at[i],n,d)
 at[i]=n
 return {...b,pos:at,hands:b.hands+i,total:b.total+steps}
}
function start(order,drill){
 return {order,drill,hands:'',pos:[1,5],total:0}
}
// Eight possible idle stakes for each hand at every beat. Keep only
// the shortest arrival at each pair of posts.
function answer(b){
 let rows=[b]
 for(let n=b.hands.length;n<b.order.length;n++){
   const best=new Map()
   for(const row of rows)for(let i of [0,1]){
     const a=move(row,i),key=a.pos.join('')
     if(!best.has(key)||best.get(key).total>a.total)best.set(key,a)
   }
   rows=[...best.values()]
 }
 return rows.reduce((a,b)=>a.total<b.total?a:b)
}
function setup(f,drill,order){
 const b=start(order,drill)
 b.goal=answer(b).total+(drills[drill]?.[2]||0)
 f.lessonBoard=b
}
const title=i=>drills[i]?.[0]||'Opening the yard'
export function schoolText(c){
 const b=c.f.lessonBoard,n=b.hands.length
 return title(b.drill)+' · '+b.total+' travelled, limit '+b.goal+'\nStakes 1–8 in a circle. Catch each blow with one hand. Only that hand moves, in its own direction. Each gap costs one.'+(b.drill>=2?' Both directions reverse after every blow.':'')+'\n\nRed at '+b.pos[0]+' · '+sign(spin(b.drill,n,0))+'\nWhite at '+b.pos[1]+' · '+sign(spin(b.drill,n,1))+'\nOrder · '+b.order.map((v,i)=>v+(i<n?'✓':'')).join('  ')+(n===b.order.length?'\n'+(b.total>b.goal?'Over the limit. Undo or start over.':'All blows caught within the limit.'):'')
}
export function school(c,add){
 const f=c.f,b=f.lessonBoard,group='Fencing at White Steps'
 if(!b){
   if(!f.schooled){
     const drill=f.drills||0
     add('teach','Learn '+title(drill),{group,hint:'Use both hands to catch blows around a ring of eight stakes.'},()=>{
       setup(f,drill,drills[drill][1].slice());c.log(drills[drill][3])
     })
   }else add('teach','Take the yard for a lesson',{group,hint:'A new ten-blow demonstration. Earn 6 coin for a shortest solution.'},()=>{
     const order=[]
     while(order.length<10){
       const n=c.rand(7)+1
       order.push(n>=order.at(-1)?n+1:n)
     }
     setup(f,3,order);c.log('Some of the pupils are making bets. You let the smaller of the two hounds call the blows by touching a foot to each peg.')
   })
   return
 }
 if(b.hands.length<b.order.length)for(const i of [0,1]){
   const t=move(b,i),cost=t.total-b.total
   add('hand'+i,(i?'White':'Red')+' to '+t.pos[i]+' · '+cost,{group,hours:0,hint:'Total travel '+t.total+' of '+t.goal+'.'},()=>{
     f.lessonBoard=t
     c.log(cost===0?'The stick strikes the inside of your guard. You hardly feel it.':cost>4?'A great sweep that takes a little paint off the fence.':'The tip of the switch whistles over the heads of the watchers.')
   })
 }else if(b.total<=b.goal)add('bow','Bow to the other fencer',{group},()=>{
   f.lessonBoard=null
   if(f.schooled){c.give('coin',6);c.log('Six coins on the flagstones. The hound licks one to see how it tastes.');return}
   f.drills=b.drill+1;c.xp('blade',2)
   if(f.drills===3){
     f.schooled=true;c.give('royalGlove');c.mark('school','Matched both hands at White Steps')
     c.log('Dara takes off the long gauntlet that covers her bad hand. “Put it on. I’m retiring.” She gets as far as the gate before a young woman with a missing arm asks if there’s a way of playing with just one stick. When you come back at closing time the two are still at it.')
   }else c.log('Rin shakes your hand twice, once for each colour. A child runs out to mark the distance in red chalk on the gate.')
 })
 if(b.hands.length)add('rewindSchool','Undo the last catch',{group,hours:0},()=>{
   const x=b.hands.slice(0,-1).split('').reduce((row,k)=>move(row,+k),start(b.order,b.drill))
   f.lessonBoard={...x,goal:b.goal};c.log('The fencers go back a step.')
 })
 if(!f.schooled)add('askSchool','Ask Rin for a short route',{group,hours:0,hint:'See a full solution from the start.'},()=>{
   const x=answer(start(b.order,b.drill))
   c.log('“Distance '+x.total+'. Try this from the start.” '+[...x.hands].map(n=>n==='1'?'white':'red').join(', ')+'.')
 })
 add('quitSchool','Leave the yard',{group,hours:0,hint:'Abandon this drill.'},()=>{f.lessonBoard=null;c.log('The one-handed marine sweeps the yard for splinters.')})
}
