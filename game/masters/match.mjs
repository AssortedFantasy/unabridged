import {shoot,name,mark,cost,stroke,rollValues,newTable,boards,windows,bulbs,layout,lights,count,legend,ring} from './ring.mjs'

// The opponent leads all six exchanges. Model one reply only on hard tables.
// Computing each lead once (on the last effect) keeps ordinary views cheap.
export function seat(person,types,board=boards[person.board],thread=5) {
  return {
    t:newTable(board,types.concat(person.rack)),turn:0,bank:[0,0],thread:[thread,5],
    swaps:1,selected:0,record:[],shooters:[],enemy:person.id,chain:0,tolls:0,fairs:0,shut:0,soft:0
  }
}
export const fair=(m,turn=m.turn)=>m.t.board.fair.slice(2*Math.floor(turn/2),2*Math.floor(turn/2)+2)
export const total=(t,bank)=>bank.map((p,i)=>p+count(t.w,i+1))
const award=(t,goals)=>[1,2].map(s=>2*goals.filter(p=>t.w[p]===s).length)
const net=(arr)=>arr[1]-arr[0]
function value(m,t){
  const final=m.turn===5, settling=m.turn%2, wash=t.board.wash&&settling&&!final
  return (wash?0:count(t.w,2)-count(t.w,1))+net(award(t,fair(m)))*(settling?1:.47)
}
export function choose(m,person){
  if(m.ghost){
    const i=3+m.ghost.shooters[m.turn],r=m.ghost.runs[m.turn]
    return {...shoot(m.t,i,r),i,r}
  }
  let best,high=-Infinity
  const i=3+m.turn%3
  for(const r of rollValues){
    if(cost(r)>m.thread[1]||person.short&&Math.abs(r)>person.short)continue
    const run=shoot(m.t,i,r)
    const now=value(m,run.t)
    let v=now
    if(person.look){
      let danger=Infinity
      for(const reply of rollValues)if(cost(reply)<=m.thread[0]){
        const next=shoot(run.t,m.turn%3,reply).t
        danger=Math.min(danger,value(m,next)+cost(reply)*(m.turn===5?0:.5))
      }
      v=now*.2+danger*.8
    }
    const spare=Math.max(0,m.thread[1]-(5-m.turn)*2)
    v-=Math.max(0,cost(r)-spare)*(person.save??.68)
    v+=run.hits.length*(person.knock??0)
    if(person.left&&r<0)v+=person.left
    if(v>high){high=v;best={...run,r,i}}
  }
  return best
}
export function beginTurn(m,person){
  m.forecast=null
  m.selected=m.turn%3
  const play=choose(m,person)
  m.thread[1]-=cost(play.r)
  m.t=play.t
  m.lead=person.name+' '+stroke(play.r)+' · '+play.trail+'.'
  m.record.push(play.r)
}
export function response(m,r){
  const run=shoot(m.t,m.selected,r)
  const points=m.turn%2?award(run.t,fair(m)):[0,0]
  const bank=m.bank.map((p,i)=>p+points[i])
  const rain=m.turn%2===1&&m.turn!==5&&m.t.board.wash
  const before=windows(run.t.w)
  if(rain)run.t.w=Array(13).fill(0)
  return {...run,points,bank,rain,before,total:total(run.t,bank)}
}
export function finishTurn(m,r,reply){
  m.record.push(r)
  m.shooters.push(m.selected)
  m.t=reply.t
  m.thread[0]-=cost(r)
  m.bank=reply.bank
  if(m.selected!==m.turn%3)m.swaps--
  if(m.turn%2){
    if(reply.points[0]>reply.points[1])m.fairs++
    if(reply.points[0]===4)m.shut++
  }
  if(Math.abs(r)<=2)m.soft++
  if(reply.crossed)m.tolls++
  m.chain=Math.max(m.chain,new Set(reply.hits).size)
  if(m.drum&&m.turn<5)m.t.men=m.t.men.map(p=>ring(p+m.drum[m.turn]))
  m.turn++
}
export function matchScene(m,p){
  const now=m.turn%3, {t}=m
  const order=Array.from({length:6-m.turn},(_,i)=>mark((m.turn+i)%3)).join(' ')
  return [
    'You (amber) vs '+p.name+' (blue) · '+t.board.title+' · '+(m.turn+1)+'/6. '+m.lead,
    m.ghost?'Remaining calls · '+(calls(m.ghost,m.turn+1)||'none')+'.':'',
    layout(t)+'. '+lights(t),
    m.drum&&m.turn<5?'After this shot every ball moves '+shift(m.drum[m.turn])+'. Windows stay lit. Steps left · '+m.drum.slice(m.turn).map(shift).join(' ')+'.':'',
    'Windows '+windows(t.w)+' · bank '+m.bank.join('–')+' · thread '+m.thread.join('–')+'. Fairs '+t.board.fair.map((x,i)=>String(x)+(i%2?i===5?'':' / ':', ')).join('')+'.',
    'Flick '+mark(m.selected)+' at '+t.men[m.selected]+' · '+bulbs[t.types[m.selected]][1]+' '+(now!==m.selected?'Swap on release. ':'')+'Order '+order+'. '+t.board.rule,
    'After '+(m.turn%2?'this shot':'your next two shots')+' bank 2 per light at '+fair(m).join(' and ')+'. Each window you hold at the end scores 1. '+(m.turn===0?'Each step lights the moving ball’s colour. Hit a ball to pass it your remaining steps. + goes upwards, 12 to 1.':'')
  ].filter(Boolean).join('\n\n')
}
export const shift=n=>n?stroke(n):'0'
export const calls=(plate,from=0)=>plate.runs.slice(from).map((r,i)=>mark(3+plate.shooters[i+from])+stroke(r)).join(' ')
export function matchChoices(c,add,m,p,finish){
  const f=c.f
  if(f.reading){
    add('close','Back to the ring',{hours:0},()=>{f.reading=false;c.log('You lean on the chalk rail.')})
    return
  }
  for(const r of rollValues){
    const reply=response(m,r), fee=cost(r)
    const line=reply.trail+' · lights '+reply.before+
      (m.turn%2?' · bank +'+reply.points.join('–'):' · fair held '+award(reply.t,fair(m)).map(x=>x/2).join('–'))+(reply.rain?' · rain clears':'')+
      (m.turn===5?' · final '+reply.total.join('–'):'')+(m.forecast?.[r]?' · then '+m.forecast[r]:'')
    add('hit'+r,'Flick '+mark(m.selected)+' '+stroke(r)+(fee?' · '+fee+' thread':''),{
      group:'Roll · previews show amber first',hint:line,hours:0,disabled:fee>m.thread[0]?'Short of thread.':''
    },()=>{
      c.log(line+'.')
      finishTurn(m,r,reply)
      if(m.turn===6)finish(c,m,p,reply.total)
      else beginTurn(m,p)
    })
  }
  if(m.swaps)for(let i=0;i<3;i++)if(i!==m.selected){
    const reset=i===m.turn%3
    add('swap'+i,(reset?'Return to ':'Try ')+mark(i)+' · '+name(m.t.types[i]),{
      group:'Change shooter',hours:0,
      hint:reset?'Keep your swap.':m.swaps+' left. Pay on release. Later turns stay in order.'
    },()=>{m.selected=i;if(m.forecast)listen(m,p);c.log('You set your thumb behind '+mark(i)+'.')})
  }
  const conducting=c.wears('mastersBaton')
  if(!m.forecast&&m.turn<5&&(conducting||!m.heard&&c.has('mastersEar')))add('trumpet',conducting?'Conduct the reply':'Listen for the reply',{hours:0,group:'Table',hint:(conducting?'':'Once this game. ')+'Add the next blue shot to each preview, even after swapping.'},()=>{
    m.heard=true;listen(m,p);c.log('One end against the wood. At the other, the sound the glass will make when you take your thumb away.')
  })
  add('rules','Read the rules and both racks',{hours:0,group:'Table'},()=>{
    f.reading=true;c.log('A small boy moves his ginger beer so you can read the rules.')
  })
  add('retire','Concede to '+p.name,{hours:0,group:'Table',hint:(m.cup?'Lose this cup fixture.':'End this game without a record.')+' You can leave and resume instead.'},()=>{
    finish(c,m,p,null)
  })
}
function listen(m,p){
  m.forecast={}
  for(const r of rollValues)if(cost(r)<=m.thread[0]){
    const twin={...m,thread:m.thread.slice(),record:[],shooters:[]}
    finishTurn(twin,r,response(m,r))
    const next=choose(twin,p)
    m.forecast[r]=stroke(next.r)+' '+next.trail
  }
}
export function rules(m,p){
  return [
    legend+' A ball stays behind at its last free window. If no step can be spent because the same two balls keep meeting, they stop.',
    'Your amber balls (A, B, C) each play twice, in order. '+p.name+' leads each time with blue (a, b, c). A swap replaces one turn only. You can try either substitute without committing. Thread powers long shots. You have '+m.thread[0]+' left for this match.',
    'After shots 2, 4 and 6, both sides bank two points per fair window in their colour. Changing a window later cannot take those points away. A dark window pays nobody. After six shots add one for every light you hold. Higher total wins.',
    m.t.board.title+'. '+m.t.board.rule+' Fairs in order: '+m.t.board.fair.join(', ')+'.',
    m.t.types.map((k,i)=>mark(i)+' · '+name(k)+' — '+bulbs[k][1]).join('\n'),
    p.name+' · '+p.style
  ].join('\n\n')
}
