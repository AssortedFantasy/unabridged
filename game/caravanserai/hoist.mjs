import {cliff,col,row,tier,name,rowName,menu,rating,steps,wired,brakeLimit} from './cliff.mjs'
import {up,down,obstacle,transport,collision} from './freight.mjs'
import {forecast,changeText,irrigate} from './gardens.mjs'

const possible=(f,i)=>f.visited.includes(i)
export function plan(c,line=c.f.line){
  const f=c.f,u=up[f.up],d=down[f.down]
  const xy=[1,...line.map(col),1]
  const extra=line.reduce((v,_,i)=>v+Math.abs(xy[i+1]-xy[i]),Math.abs(xy[4]-xy[3]))
  const spans=4+extra, drag=1+extra/2
  const rope=8+(f.life[2]||f.spliced?2:0)
  const source=(line[0]===1?8:6)+(f.tap?1:0)+(c.done('tower:river')?2:0)+(f.homeHerd===15?2:0)
  const brake=brakeLimit(c,line)
  const water=Math.max(0,u.w+drag-d.w)+f.extra
  const excess=water+d.w-u.w-drag
  const max=Math.min(...line.map(i=>rating(f,i))),weight=water+d.w
  const weak=line.filter(i=>rating(f,i)<weight).map(name)
  const problem=obstacle(c,f.up,u,line)||obstacle(c,f.down,d,line)||
    (spans>rope?'Need '+spans+' lengths. Straighten the line or splice more rope':
    water>source?'Need '+water+' water. Add descending weight or use Raincomb':
    excess>brake?'Excess '+excess+' beats the brake. Add rising weight'+(f.freight?' or route farther sideways':' or use Brake House'):
    weight>max?'Bearing too low at '+weak.join(', ')+'. Brace, reroute or reduce weight':'')
  return {u,d,spans,drag,rope,source,brake,water,excess,max,weight,problem}
}
const results=p=>p.problem||'Ready · '+p.water+' water · '+p.weight+'/'+p.max+' bearing'
export function hoistText(c){
  const f=c.f
  const top=steps(f)+'\nRising · '+up[f.up].label+' ('+up[f.up].w+'). Descending · '+down[f.down].label+' ('+down[f.down].w+').'
  if(!wired(f))return top+'\n\nWalk down to Tin Beach. The crew hangs a guide at the first wheel you visit on each tier. Visit more wheels for alternate routes.'
  const p=plan(c)
  return top+'\n\nCable '+p.spans+'/'+p.rope+' lengths · drag '+p.drag+'. Down must beat up by the drag. The tank takes just enough water, plus any extra you order. The brake catches the surplus.'+
    '\nWater '+p.water+'/'+p.source+' (extra '+f.extra+') · descending weight '+p.weight+' / bearing '+p.max+' · surplus '+p.excess+' / brake '+p.brake+'.'+
    '\n'+(p.problem||changeText(f,forecast(f,p.water)))+(collision(c)?'\n'+collision(c):'')
}
export function routeText(c){
  const f=c.f
  return steps(f)+'\nFour lengths straight down. Every step sideways adds one length. Each pair of sideways steps adds one drag. Both ends hang in the middle.\n\n'+[1,2,3].map(r=>rowName[r]+' tier, west to east\n'+tier(r).map(i=>
    (possible(f,i)?f.line[r-1]===i?'On line · ':'':'Visit · ')+name(i)+' · '+rating(f,i)+' · '+cliff[i][3]).join('\n')).join('\n\n')+(wired(f)?'\n\n'+results(plan(c)):'')
}
export function route(c,add){
  const f=c.f
  for(let i=1;i<=9;i++){
    const r=row(i)-1
    if(!possible(f,i)||f.line[r]===i)continue
    const line=[...f.line];line[r]=i
    add('hang'+i,'Use '+name(i),{group:rowName[r+1]+' tier',hours:0,hint:wired(f)?results(plan(c,line)):cliff[i][3]},()=>{
      f.line=line;c.log('One sharp pull, two short. The crew levers the cable across to '+name(i)+'.')
    })
  }
  if(!f.life[2]&&!f.spliced)add('splice','Splice in two more lengths',{cost:{rope:1},hint:'Permanent, up to ten. Red rushes give the same benefit.'},()=>{
    f.spliced=true;c.log('You undo the ends of both ropes for a yard apiece and marry the strands. No lump for the guide wheels to catch on.')
  })
  if(wired(f)&&plan(c).problem){
    // Search the player's own surveyed network. Suggest a line, never switch silently.
    const legal=[]
    for(const a of tier(1))for(const b of tier(2))for(const d of tier(3)){
      const line=[a,b,d]
      if(line.every(i=>possible(f,i))&&!plan(c,line).problem)legal.push(line)
    }
    if(legal.length){
      const score=l=>l.filter((v,i)=>f.line[i]!==v).length
      legal.sort((a,b)=>score(a)-score(b))
      add('fit','Ask Senna to route both loads',{hours:0,hint:legal[0].map(name).join(' → ')},()=>{
        f.line=legal[0];c.log('“You can make it go this way.” Senna tacks down the corners of a slip of paper. '+steps(f)+'.')
      })
    }
  }
  menu(c,add,'toWinch','Return to the hoist','winch','Check the weights on this line.')
}
export function load(c,add){
  const f=c.f,side=f.page,book=side==='up'?up:down
  for(const [k,x] of Object.entries(book)){
    if(f.moved[k])continue
    if(k==='coach'&&(!f.freight||!f.arrears))continue
    const disabled=x.after&&!f.moved[x.after]?'First send '+up[x.after].label:''
    add('load'+k,(f[side]===k?'Keep ':'Take ')+x.label+' · '+x.w+(x.cost?' · 1 bread on haul':''),{group:side==='up'?'From Tin Beach':'From the rim',hours:0,disabled,
      hint:x.w?x.fee+' coins. '+x.note:'Clear this cage.'},()=>{
      f[side]=k;f.page='winch';c.log((side==='up'?'Rising':'Descending')+' cage · '+x.label+'.')
    })
  }
  menu(c,add,'toWinch','Return to the hoist','winch','Keep both loads as they are.')
}
export function winch(c,add){
  const f=c.f
  if(wired(f)){
    const p=plan(c)
    add('haul','Turn the great brake',{group:'The hoist',disabled:p.problem,hours:3,cost:p.d.cost||{},hint:'Deliver both loads. Earn '+((p.u.fee||0)+(p.d.fee||0))+' coins. Empty runs water the gardens.'},()=>{
      c.log('A stick of incense burns in two. On the beach they take the dogs off the sand. With a deep concussion that you feel in your ribs the drums begin to turn.')
      if(!f.runs){c.xp('craft',3);c.mark('haul','Started the vertical road across the desert')}
      f.runs++;irrigate(c,p.water);transport(c);f.extra=0
    })
    menu(c,add,'up','Choose rising load','up','Freight and passengers waiting on Tin Beach. Weights are in stones of the road.','The hoist')
    menu(c,add,'down','Choose descending load','down','At the rim. Freight can replace water as a counterweight.','The hoist')
    if(f.extra<6)add('extra','Add one extra tank of water',{hours:0,group:'Ballast',hint:'For irrigation. Costs one point of brake and bearing.'},()=>{
      f.extra++;c.log('You chalk another mark on the side of the tank.')
    })
    if(f.extra)add('zero','Clear extra water',{group:'Ballast',hours:0},()=>{f.extra=0;c.log('You wipe the chalk off with your sleeve.')})
  }
  menu(c,add,'route','Swing the cable','route','Change any wheel to one you have visited. The crew handles the ropes.','The hoist')
  menu(c,add,'beds','Inspect the gardens','beds','Follow the water tipped out of the tank at the bottom wheel.','The hoist')
}
