import {name,ids,pair,floor,choose,addTin} from './house.mjs'
const calls=[
  ['Doorstep turn','102345','Exchange the two at Shop.'],
  ['Front up','410325','Move the front line up one. Loft comes down to Shop.'],
  ['Yard up','052143','Move the yard line up one. Loft comes down to Shop.'],
  ['Round the rail','130524','Front up, yard down, cross at both ends.'],
  ['Scissors','034125','Exchange Bridge front with Loft front and Bridge yard with Shop yard.'],
  ['Right about','543210','Everyone goes to the opposite corner or opposite place at Bridge.']
]
const tunes=[
  ['Out by the heel','All the dancers must change floor and change partners.','Rook shows you the door high up under the ceiling where the musicians used to play. “The old call was out by the head. Every working man came down those boards head first. The people at the tables thought it was very funny.”'],
  ['Three bad debts','Face Eska with Una, Dar with Len, Tess with Rook, in any order.','The woman collecting the pennies at the rail has brought a notebook with the names of six spenders and the size of each tab. Rook has a plan to get all six names struck out before the last round.'],
  ['Morning shift','Finish with Dar and Eska at Shop, Una and Tess at Bridge, Len and Rook at Loft, in that order.','“Make room for the early risers.” The night players go home one by one, taking a little of the music with them. By the end there will be just a man beating the sole of a shoe against a chair.']
]
export const danceInit=()=>({set:[],shows:0,dances:[],ball:[],tune:'',tour:0})
export const danceItems={tenementSpurs:{name:'Rook’s dancing irons',desc:'A spoonful of shot slides from heel to toe. You can make a fine quick stop.',slot:'feet',tags:'metal garment',traits:{speed:2,guile:1},value:18}}
const follow=(row,k)=>Array.from(calls[k][1],x=>row[Number(x)])
const run=(f,set=f.set)=>set.reduce(follow,f.order)
const couples=r=>[0,2,4].map(i=>pair(r[i],r[i+1]))
const show=r=>[0,2,4].map((i,j)=>['Shop','Bridge','Loft'][j]+' · '+name(r[i])+' ↔ '+name(r[i+1])).join('   /   ')
function valid(f,r){
  if(f.shows===0)return r.every((p,i)=>floor(i)!==floor(f.order.indexOf(p)))&&couples(r).every(k=>!couples(f.order).includes(k))
  if(f.shows===1)return couples(r).every(k=>['02','15','34'].includes(k))
  if(f.shows===2)return r.join('')==='102354'
  return true
}
const title=f=>tunes[f.shows]?.[0]||f.tune||'The house dance'
const beats=f=>f.shows===0?4:8
const ok=f=>f.set.length>0&&valid(f,run(f))
export function danceView(c){
  const f=c.f,t=tunes[f.shows]
  return (t?t[0]+' · '+t[1]+'\n'+t[2]:'Name your own dance. Teach it before supper to match a second set of partners at the washing up. Only the last positions matter.')+
    '\n\nFrom the flats · '+show(f.order)+'\nNow · '+show(run(f))+
    '\n'+f.set.length+'/'+beats(f)+' · '+(f.set.map(i=>calls[i][0]).join(' → ')||'Make a call.')+(ok(f)?' · ready':'')+(f.ball.length?'\nNext supper · '+show(f.ball):'')
}
export function dance(c,add){
  const f=c.f
  if(f.set.length<beats(f))calls.forEach(([label,,desc],i)=>{
    const next=follow(run(f),i)
    add('call'+i,label,{hours:0,group:'The calls',hint:desc+' '+show(next)+(valid(f,next)&&f.shows<3?' · ready':'')},()=>{
      f.set.push(i);c.log(show(next))
    })
  })
  if(f.set.length){
    add('uncall','Take back one call',{hours:0},()=>{f.set.pop();c.log(show(run(f)))})
    add('resetdance','Start from the flats',{hours:0},()=>{f.set=[];c.log(show(f.order))})
  }
  if(f.shows<3){
    const n=3+f.shows*2
    add('recital','Play '+title(f),{hours:2,hint:n+' coin. Rehearse for free.',disabled:ok(f)?'':'Meet the dance conditions after at least one call.'},()=>{
      c.give('coin',n);c.xp('guile',2);f.set=[];f.shows++
      c.log([
        'Polly demands that the owner of the tables dance, too. They send him out on his heels to a great burst of clapping.',
        'Every time a hand passes over a shoulder a coin changes hands. At the end of the figure each dancer is able to pay precisely one sixth of the whole bill. “Saves a lot of counting,” says the woman at the rail.',
        'One by one the couples go upstairs, in exactly the right order. The man with the shoe keeps playing until long after the last of them has gone. Rook sits beside him, ghosting the steps with both feet. “I sold those irons when I left the company. Buy them for me, will you? You can wear them.”'
      ][f.shows-1])
      if(f.shows===3){
        c.give('tenementSpurs');f.acts[4]=9;f.boon[4]='lift';c.mark('rail','Taught Basket End to dance')
      }
    })
    return
  }
  if(f.set.length){
    add('nameball','Teach the dance tonight',{hours:1,input:{label:'Name the dance',initial:f.tune||'House at the Turning',limit:40},hint:'Choose extra supper partners as shown. They stay paired even if you move flats.'},answer=>{
      f.tune=answer||'House at the Turning';f.ball=run(f)
      c.log('Rook writes down “'+f.tune+'” in the space under the last tune. The dancers will help each other wash up.')
    })
    add('saveball','Keep these calls for the road',{hours:0,hint:'The travelling dancers apply each call to their own order. Replaces the previous set.'},()=>{
      f.dances=f.set.slice();c.log('The band at Lorn will take your calls. Find them in the Free City at the foot of the stairs.')
    })
  }
  if(f.dances.length)choose(c,add,'recall','Rehearse the travelling set','business','Replace the current calls.',()=>{f.set=f.dances.slice()})
}
export function danceAway(c,add){
  const f=c.f
  if(c.at!=='free'||!f.dances.length||f.tour===f.week+1)return
  const pos=[...f.order.slice(2),...f.order.slice(0,2)]
  const pairs=couples(f.dances.reduce(follow,pos))
  const n=pairs.filter(k=>f.friends[k]).length
  add('tour','Take the bandstand at Lorn',{hours:3,hint:'One show per supper. '+pairs.map(k=>name(+k[0])+' / '+name(+k[1])).join(', ')+'. '+n+' friend pairs earn '+(3+3*n)+' coin and '+n+' tin.'},()=>{
    c.give('coin',3+3*n);addTin(f,n);f.tour=f.week+1;c.xp('heart',1)
    c.log(n===3?'Every time a couple comes together they know precisely where to put their hands. People come running up from the ferry to see what all the shouting is about.':'The band plays with the windows open. It is some time before you hear your own feet again.')
  })
}
export function danceEnd(c,results){
  const f=c.f
  if(!f.ball.length)return
  for(const key of couples(f.ball)){
    if(f.friends[key]||f.notes.includes(key)||![...key].every(x=>results[x].rest&&results[x].miss.length<2))continue
    f.notes.push(key);c.log('After '+f.tune+', stay for the washing up with '+name(+key[0])+' and '+name(+key[1])+'.')
  }
  f.ball=[]
}
