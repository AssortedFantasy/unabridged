import {list,merge,has,faces,kinds,gridAt,heading,facing,flip,plot,evaluate,address,marks,drawing} from './face.mjs'
import {trainText,trainBoard,freight,itinerary} from './trains.mjs'

export const initialWorks={
  menu:'face',bins:{},total:0,clean:0,small:0,fine:0,matched:0,
  last:null,gears:[],saw:3,queue:[],active:false,pace:0,
  stop:'',foreman:'',till:0,loads:0,shipped:{},notice:'',train:null,trains:[],trainNews:'',brief:'',drums:[null,null,null]
}
export const trades={
  canal:{name:'Waterworks',need:{B6:1,R6:1,C6:2},fee:8},
  cage:{name:'The bull ring',need:{B4:2,R4:2,C4:2},fee:9},
  steps:{name:'Steps for the old baths',need:{B2:3,R2:6,C2:3},fee:10},
  dairy:{name:'The cold dairy',need:{B6:2,C6:1},fee:6},
  mosaic:{name:'Pavement club',need:{R1:4,B1:4,C1:4},fee:9},
  sill:{name:'School windows',need:{C2:5,R4:1},fee:6},
  wheel:{name:'Counterweights',need:{B6:1,B4:1,B2:1,B1:2},fee:8},
  house:{name:'Gable yard',need:{R6:1,C4:1,R2:3,C1:2},fee:10},
}
export function dispatch(f,id){
  const d=trades[id]
  merge(f.bins,d.need,-1)
  f.till+=d.fee;f.loads++;f.shipped[id]=(f.shipped[id]||0)+1
}
const ready=(f,id)=>f.gears.includes(id)
const capacity=f=>ready(f,'drum')?18:6
const forecastStop=(f,t)=>t.stop&&has(f.bins,trades[t.stop].need)
export function specs(c){
  const f=c.f
  const hands=6+(ready(f,'club')?2:0)
  return {
    bed:f.bed,plan:f.plan,follow:f.follow,origin:facing(f.bed,f.turn[f.bed]),stop:f.stop,tint:f.tint,survey:f.bed===7?f.survey:null,saw:f.saw,
    limit:ready(f,'chain')?24:6,
    blade:f.saw+1+(ready(f,'wire')?2:0)+(c.rank('craft')>=3||c.trait('dig')>=2?1:0),
    lift:hands-f.saw+1+(ready(f,'capstan')?2:0)+(c.trait('haul')>=2||c.trait('might')>=3?1:0)
  }
}
function runAt(t,turn){
  const wind=facing(t.bed,turn)
  const plan=t.follow?flip(flip(t.plan,t.origin),wind):t.plan
  const grid=t.bed===6?Array(4).fill(t.tint.repeat(6)):gridAt(t.bed,turn,t.survey?.paper)
  return {...evaluate(grid,plan,t.limit,t.blade,t.lift),plan,grid,wind}
}
function finish(f,t,r){
  const reserved=!!f.train
  if(reserved)freight(f,r.goods)
  else merge(f.bins,r.goods)
  f.total++;f.turn[t.bed]++
  if(!r.goods.fill)f.clean++
  if(r.plan.length===12&&!r.goods.fill&&r.plan.every(b=>b[2]*b[3]===2))f.small++
  if(!r.goods.fill&&t.bed===4&&r.plan.length<=6)f.fine++
  if(!r.goods.fill&&t.follow&&r.wind!==t.origin)f.matched++
  f.last={plan:r.plan,grid:r.grid,bed:t.bed,limit:t.limit,site:t.survey?.site||''}
  if(!reserved&&f.foreman){
    const buyer=f.foreman==='best'?Object.keys(trades).filter(k=>has(f.bins,trades[k].need)).sort((a,b)=>trades[b].fee-trades[a].fee)[0]:f.foreman
    if(buyer&&has(f.bins,trades[buyer].need))dispatch(f,buyer)
  }
}
function advance(f,span){
  let n=0,skip=0
  const added={}
  // Orders are snapshots of drafts, rigging and crew at signing, at most 18.
  // A started cut always finishes, even if someone delivers its quota by hand.
  while(f.queue.length){
    const t=f.queue[0]
    if(!f.pace&&forecastStop(f,t)){skip++;f.queue.shift();continue}
    const r=runAt(t,f.turn[t.bed])
    if(span+f.pace<r.time){f.pace+=span;break}
    span-=r.time-f.pace
    f.pace=0
    finish(f,t,r)
    merge(added,r.goods)
    n++
    f.queue.shift()
  }
  if(!f.queue.length)f.active=false
  return {n,skip,added}
}
export function tick(c,from,to){
  const f=c.f
  if(!f.active)return
  const train=f.train,report=advance(f,to-from)
  if(report.n||report.skip){
    f.notice='Last watch · '+report.n+' cut, '+report.skip+' passed. Gross yield · '+list(report.added)+'.'
    if(c.at==='quarryYard')c.log(f.notice+(f.active?'':' The bell falls quiet.'))
    if(train&&!f.train&&c.at==='quarryYard')c.log(f.trainNews)
  }
}
function simulate(f,queue){
  if(f.train)return trainText(f)
  const copy={...f,bins:{...f.bins},turn:f.turn.slice(),queue:queue.slice(),shipped:{...f.shipped}}
  const report=advance(copy,10000)
  return report.n+' cut, '+report.skip+' passed. Till +'+(copy.till-f.till)+' coin. Final stock · '+list(copy.bins)+'.'
}
const bedName=(c,t)=>t.survey?c.place(t.survey.site).name:faces[t.bed].name+(t.bed===6?' · '+kinds[t.tint]:'')
function docket(c,add,t){
  const f=c.f,space=capacity(f)-f.queue.length
  f.drums.forEach((d,i)=>{
    if(d){
      // Refit on loading. A club contract or a borrowed tool cannot be
      // preserved on paper, but a ratio of sawyers to slingers can.
      const repeat=d.rows.map(x=>({...t,...x,blade:t.blade+x.saw-f.saw,lift:t.lift-x.saw+f.saw}))
      const times=Math.floor(space/repeat.length)
      for(const n of new Set([1,Math.max(1,times)])){
        const queue=f.queue.concat(...Array(n).fill(repeat))
        add('play'+i+'x'+n,'Append '+d.name+' × '+n,{hours:0,group:'Run a drum',hint:d.rows.map(x=>bedName(c,x)).join(' → ')+'. '+(times?simulate(f,queue):''),disabled:times?'':'Not enough slots left.'},()=>{
          f.queue=queue;f.menu='queue';c.log('Ivy puts the new order behind the old ones. '+(f.active?'The line is running.':'Release the brake to begin.'))
        })
      }
    }
    add('copy'+i,d?'Replace '+d.name:'Keep drum '+(i+1),{hours:0,group:'Store the queue',hint:'Keep up to six unstarted orders, preserving the saw patterns, turns, stock limits and crew split.',disabled:f.pace||f.active?'Stop before the first cut.':!f.queue.length||f.queue.length>6?'Queue one to six cuts.':'',input:{label:'Drum name',initial:d?.name||'Round '+(i+1),limit:22}},name=>{
      const rows=f.queue.map(({bed,plan,tint,survey,origin,follow,stop,saw})=>({bed,plan,tint,survey,origin,follow,stop,saw}))
      f.drums[i]={name:name||'Round '+(i+1),rows}
      c.log('You take a rubbing of the full drum. Each hole is a tiny dark star.')
    })
  })
}
export function status(f){
  const t=f.queue[0]
  if(!t)return 'Brake on.'
  const r=runAt(t,f.turn[t.bed])
  return (f.active?'Running':'Brake on')+' · '+f.queue.length+' left · '+faces[t.bed].name+' '+f.pace+'/'+r.time+'h.'
}
export function worksText(c){
  const f=c.f,t=specs(c),r=runAt(t,f.turn[f.bed])
  if(f.menu==='trains')return trainText(f,runAt)
  if(f.menu==='drums')return 'Store a sequence of up to six cuts. Append it once or as many times as fit. The saws, gear and helpers in use when you append it set the pace. The current standing delivery applies.\n\n'+status(f)
  if(f.menu==='queue'){
    const groups=[]
    for(const x of f.queue){
      const msg=bedName(c,x)+' '+plot(x.plan)+(x.follow?' ↔ '+heading(x.origin):'')+(x.stop?' until '+trades[x.stop].name:'')+' · '+x.blade+' lengths, '+x.lift+' lifts/h'
      if(groups.at(-1)?.msg===msg)groups.at(-1).n++
      else groups.push({msg,n:1})
    }
    return status(f)+' '+f.notice+'\n\n'+(f.queue.length?groups.map(x=>x.n+' × '+x.msg).join(' · ')+'\n\n'+simulate(f,f.queue)+'\n\n':'')+
      'Load from '+bedName(c,t)+' · '+plot(f.plan)+'. '+(f.follow?'Follow the seam.':'Hold the drawing still.')+' '+(f.stop?'Pass a cut if the bins already hold '+list(trades[f.stop].need)+'.':'Take every cut.')+
      (f.foreman&&!f.train?' After each cut ship one load to '+(trades[f.foreman]?.name||'the highest bidder')+'.':'')+' Time anywhere runs a released line. Stop it here at no loss.'+itinerary(f,runAt)
  }
  if(f.menu==='surveys')return 'These sections are from the Bell House at the Stone Register. Heavy stone comes up black, middle grades red, soft beds chalk. Set the Air Parish in the matching section to bring two rooms to that district’s drill.'
  if(f.menu==='seams')return 'Columns A to F, rows 1 to 4 from the top. B black trap, R red grit, C chalk. The saw stays put while a returning hill may turn. Changing hills keeps your drawing.'
  if(f.menu==='plates')return 'Each figure here is a separate piece of stone. Save the drawing, not the seam. The foreman punches a fresh copy for each job.\n\nOn the board · '+plot(f.plan)
  if(f.menu==='rig')return 'Six hands split between saws and slings'+(ready(f,'club')?', plus two on the slings.':'.')+' Allow 1h to hitch, then round each task up separately.\n\n'+r.kerf+' lengths at '+t.blade+'/h · '+r.plan.length+' lifts at '+t.lift+'/h · '+r.time+'h total. Capacity '+t.limit+' squares per block. Craft 3 or dig 2 adds one length. Haul 2 or might 3 adds one lift. Set your crew and gear before signing.'
  const i=f.aim,b=r.blocks[i]
  return (t.survey?c.place(t.survey.site).name:faces[t.bed].name)+' · '+heading(r.wind)+' · '+r.grid.join(' / ')+'\n\nCuts · '+plot(r.plan)+' · '+(f.gang?'full width':marks[i]+' at '+address(f.plan[i])+' · '+(b.bad?b.bad+' · ':'')+list(b.goods))+
    '\n\n'+r.kerf+' lengths · '+r.plan.length+' lifts · '+r.time+'h. Output · '+list(r.goods)+'. '+status(f)+
    (!f.total?'\n\nCut as you please on paper. Black B, red R, chalk C. The waterworks will take a black, a red and two chalk drums. Ask Ivy to show you, or cut after row 2 and through both halves after C.':
      '\n\n'+(faces[t.bed].winds.length>1?'Next · '+gridAt(t.bed,f.turn[t.bed]+1,t.survey?.paper).join(' / ')+'. ':'')+'Stock · '+list(f.bins)+'.')+itinerary(f,runAt)
}
export function works(c,add){
  const f=c.f,t=specs(c)
  if(f.menu==='trains')return trainBoard(c,add,runAt)
  if(f.menu==='drums')return docket(c,add,t)
  const draw=(id,label,hint,method,group='Line',disabled='')=>add(id,label,{group,hours:0,hint,disabled},method)
  if(f.menu==='rig'){
    for(let n=1;n<=5;n++){
      const rig={...t,blade:t.blade+n-f.saw,lift:t.lift-n+f.saw}
      draw('crew'+n,n+' saw · '+(6-n)+' sling',rig.blade+' lengths/h · '+rig.lift+' lifts/h · '+runAt(rig,f.turn[f.bed]).time+'h for this drawing.',()=>{
        f.saw=n;c.log('The hand bells change sides.')
      },'Call the roll',n===f.saw?'Current crew':'')
    }
    return
  }
  if(f.menu==='queue'){
    if(!f.train)draw('drums','Copy or repeat a drum','Keep mixed orders together for a later run.',()=>{
      f.menu='drums';c.log('Ivy pulls a roll of tracing paper from the drawer.')
    },'Next order')
    if(f.queue.length){
      draw('brake',f.active?'Stop the line':'Release the brake',f.active?'Keeps the work on the hooks.':simulate(f,f.queue),()=>{
        f.active=!f.active
        c.log(f.active?'Ivy tips the brake lever with the heel of her hand.':'The great leather band tightens.')
        if(f.active){
          const {skip}=advance(f,0)
          if(skip)c.log(skip+' cuts passed. The bins already hold the order.')
        }
      })
      if(f.active){
        const first=f.queue[0],time=runAt(first,f.turn[first.bed]).time-f.pace
        for(const n of new Set([time,12,24]))add('watch'+n,'Watch for '+n+'h',{hours:n,group:'Line',hint:n===time?'Time to next lift.':'The line stops when the docket is empty.'},()=>c.log('Tea bitter with iron. The long turning of the wheel.'))
      }
      if(f.train)return
      if(f.queue.length>1)draw('drop','Remove the last stencil','Keep all earlier orders and any lift in progress.',()=>{
        f.queue.pop();c.log('You pull the last stencil off the drum.')
      })
      draw('cancel','Strike unstarted orders',f.pace?'Retain the lift already in progress.':'Clear the entire queue.',()=>{
        f.queue.length=f.pace?1:0
        if(!f.queue.length)f.active=false
        c.log('Ivy pulls the unused stencils off the drum.')
      })
    }
    if(f.queue.length<capacity(f)){
      draw('track',f.follow?'Hold this pattern still':'Turn the pattern with the seam','Reflect future orders to preserve colour when a bed turns.',()=>{
        f.follow=!f.follow;c.log(f.follow?'The coupling will turn with the hill.':'The coupling will stay still.')
      },'Next order')
      draw('until','Set a stock limit',f.stop?'Now filling '+trades[f.stop].name+'.':'No limit set. Skip unneeded cuts on the next order.',()=>{f.menu='limit';c.log('Ivy shows you the order stubs.')},'Next order')
      const room=capacity(f)-f.queue.length
      for(const n of new Set([1,2,3,6,room]))if(n<=room){
        const next=f.queue.concat(Array(n).fill(t))
        draw('load'+n,'Queue '+n+' × '+bedName(c,t),simulate(f,next),()=>{
          f.queue=next;c.log(n+' stencils on the drum.'+(f.active?'':' Release the brake to start.'))
        },'Next order')
      }
    }
    return
  }
  if(f.menu==='limit'||f.menu==='auto'){
    const auto=f.menu==='auto'
    if(auto&&f.trains.includes('first'))draw('best','Highest paying customer','After each lift, dispatch the single most valuable available load.',()=>{
      f.foreman='best';f.menu='trade';c.log('Ivy slips the carrier’s whistle over her head.')
    })
    for(const [id,d] of Object.entries(trades))draw((auto?'auto':'limit')+id,d.name,list(d.need)+(auto?' → '+d.fee+' coin.':' in stock passes the cut.'),()=>{
      f[auto?'foreman':'stop']=id;f.menu=auto?'trade':'queue';c.log('Ivy underlines '+d.name+'.')
    },auto?'Deliver once after every lift':'Hold stock for')
    draw('clear','Remove '+(auto?'dispatch order':'stock limit'),'Leave current stencils intact.',()=>{
      f[auto?'foreman':'stop']='';f.menu=auto?'trade':'queue';c.log('You put the order stubs back.')
    })
    return
  }
  const preview=plan=>runAt({...t,plan},f.turn[t.bed])
  if(f.menu==='face'){
    const r=preview(f.plan)
    add('cut','Work one face',{hours:r.time,group:'Production',hint:list(r.goods)+'. '+(f.foreman?'Standing deliveries apply.':'Produce now or use the line to work away.'),disabled:f.queue.length?'Finish or clear the line first.':''},()=>{
      finish(f,t,r)
      c.log('The whole hillside slides against the teeth. A few yards farther on, its own weight plucks the last roots loose. '+list(r.goods)+'.'+(f.total===1?' Ivy peers into the hole as the hill goes on walking. The hole stays where it is. “Have a look behind it, when you’ve got your breath.”':''))
      c.mark('saw','Worked a walking quarry')
      c.xp('craft',r.goods.fill?1:2)
    })
    draw('rules','Ask Ivy about sizes','Read the cutting rules.',()=>c.log('“Each square by itself is a sett. Cut a strip one wide and you get a bar for each pair along it. Two by two makes a pier. Anything fatter gives a drum per six squares. All the odd ends go for chips.\n\n“Try two colours together and it breaks up on the hooks. So does anything heavier than '+t.limit+' squares. Look at the forecast. Once you let the brake off, there’s no changing your mind.”'),'Production')
  }
  drawing(c,add,preview)
}
