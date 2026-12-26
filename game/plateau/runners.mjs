// Optional Mount Tod crossover. A live crystal from the Ash Road unlocks
// a long skating problem. No changes to crag flags or base fire propagation.
import {letters,site,ground,directions,neighbor,around,unique,wingAt} from './table.mjs'
import {ash} from './burn.mjs'
const path=x=>x.map(i=>letters[i]).join(' → ')
const ice=(f,i)=>f.black.includes(i)||f.breaks.includes(i)||f.road?.includes(i)
export function lineHint(f){
  return f.frostRun?'\nIce '+f.ice+'/6 · '+path(f.frostRun)+'. Touch a north square, then reach L with at least seven different squares.':f.road?'\nWinter road · '+path(f.road)+'.':''
}
function gain(f,j){
  if(f.fire[j])return -2
  if(f.black.includes(j))return 2
  if(f.land[j]===1)return 1
  if(f.breaks.includes(j)||wingAt(f,j)>=0||f.land[j]===4)return 0
  return -1
}
export function skate(c,add,i,step){
  const f=c.f,group='White road runners'
  if(!c.state.bag.cragRunner&&!f.iceRoot)return
  if(c.state.bag.cragRime&&f.fire.some(Boolean)&&!f.freeze)add('holdFlame','Hold the fire in live frost',{group,hours:0,cost:{cragRime:1},hint:'For three watches fires neither spread nor die. Wind, herd and Wood still move. Flames still hurt.'},()=>{
    f.freeze=3;c.log('One crystal on the tongue of each flame. The fire stays where it is, held in a thin cage of frost.')
  })
  if(f.frostRun&&f.frostRun.at(-1)===i){
    const x=f.frostRun
    for(const j of around(i))if(!x.includes(j)){
      const delta=gain(f,j),n=Math.min(6,f.ice+delta),end=j===11
      add('ice'+letters[j],'Draw the ice to '+site(j),{group,disabled:end&&(x.length<6||!x.some(k=>k<4))?'Touch north and cover six squares before L.':n<0?'The ice will melt.':'',hint:'One watch. '+f.ice+' → '+n+' ice. Quench any fire and leave a break.'},()=>{
        f.ice=n;x.push(j)
        if(f.fire[j])ash(f,j)
        unique(f.breaks,j)
        step(c,j)
        if(end){
          if(!f.road){
            c.mark('winterroad','Cut a winter road for the slate does')
            c.log('The cold front reaches the carved animals. One by one shadows stand up from the rock. The girls born at the Horse step through the ice, their mothers coming down the old road to meet them. Silver bells sound from the other side.\n\nThe patrol house is within reach from Reeve’s Ladder. On the Table skate between any road stops, even after rain. In the air, skim a road for a burst of lift.')
            c.give('gem',2)
          }else if(x.length>f.longest){
            c.log('You have extended the road. The patrol leave you ten coin under the stone.');c.give('coin',10)
          }else c.log('The winter road takes its new course.')
          f.longest=Math.max(f.longest||0,x.length);f.road=x;f.frostRun=null
        }else c.log('A slim blade of white draws itself out in front of you. The ice reaches '+letters[j]+'.')
      })
    }
    add('melt','Let the moving ice go',{hours:0,group,hint:'Keep all existing breaks. Start again at I.'},()=>{f.frostRun=null;c.log('The sharp white line sinks back into the ground.')})
    return true
  }
  if(i===8&&(f.iceRoot||c.state.bag.cragRime)){
    add('frostLine',f.iceRoot?'Draw another road':'Plant live frost at the spring',{group,cost:f.iceRoot?{}:{cragRime:1},hint:'Keep the root and retry freely. Skate through the north to L without crossing yourself. Each step leaves a firebreak until rain.'},()=>{
      f.iceRoot=true;f.frostRun=[8];f.ice=4
      c.log('The ice from the Horse runs over the surface of the spring. Touch the north edge, then L in seven squares or more including I. Each watch feeds the ice on ash (+2) or cup firs (+1). Dry trees cost 1, fire costs 2. Reach L to open a permanent route to the old patrol house.')
    })
  }
  if(f.road?.includes(i)){
    for(const j of f.road)if(j!==i&&[8,11,...f.road.filter(x=>x<4)].includes(j))add('skate'+letters[j],'Skate to '+site(j),{group,hint:'One watch. Safe through fire. Stops at I, L and the northern rim.'},()=>{
      f.wetStep=true;step(c,j)
    })
  }
  for(let d=0;d<4;d++){
    let j=neighbor(i,d),n=0
    while(j>=0&&ice(f,j)&&!f.fire[j]){
      n++
      const k=neighbor(j,d)
      if(k<0||!ice(f,k)||f.fire[k])break
      j=k
    }
    if(n>=2)add('slide'+d,'Run '+directions[d]+' to '+letters[j],{group,hint:'Cross '+n+' breaks or ashes in one watch.'},()=>step(c,j))
  }
}
export function cross(c,add){
  if(!c.f.road||!c.state.flags.crag?.dogs?.started)return
  add('tocrag','Skate through to the old patrol house',{hours:2,hint:'Follow the slate does to Mount Tod.'},()=>{
    c.move('cragKennel');c.log('The long white trail doubles back like a dog circling its bed. Buttons is waiting at the far end.')
  })
}
