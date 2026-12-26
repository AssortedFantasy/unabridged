// Big Monday. Reconstruct a timetable from its short order string. The active
// print of a Sunday tape never follows edits to its source after dispatch.
export const stops=['Yard','Loaves','Pit','Cut','Sunday','Ferry','Roof','Vats','Sea']
export const orders={
 B:[1,1,'Both one'],R:[1,0,'Only red'],W:[0,1,'Only white'],S:[0,0,'Hold both'],
 F:[2,1,'Fast red, white one'],G:[1,2,'Red one, fast white'],X:[2,2,'Double express']
}
export const stamp=k=>k==='R'?'Red':k==='W'?'White':'Both'
export const call=([t,k,p])=>t+' '+stamp(k)+' at '+p
export const bay=(a,t)=>a.moving?[a.moving[(t-1)%a.moving.length]]:a.bays
const limit=x=>Math.min(8,Math.max(0,x))
const at=(q,k,p)=>k==='R'?q.r===p:k==='W'?q.w===p:q.r===p&&q.w===p
export const origin=(job,tape,kit)=>({r:0,w:8,coal:job.coal+kit.fuel,t:0,star:false,pass:false,wire:kit.wire,tape})
export function step(a,q,key){
  const [red,white]=orders[key],n={...q},t=++n.t,hand=q.tape[t-1]
  if(t>a.max)return {bad:'Out of time.'}
  const redFast=red===2&&n.r<7,whiteFast=white===2&&n.w>1
  const cost=Math.max(0,+redFast + +whiteFast-(hand==='F'?1:0))
  if(n.coal<cost)return {bad:'Short of coal.'}
  n.coal-=cost
  let r=red,w=white
  const beat=(mr,mw)=>{
    const old=n.r-n.w
    if(mr)n.r=limit(n.r+1)
    if(mw)n.w=limit(n.w-1)
    if(n.r===n.w&&(hand==='P'||bay(a,t).includes(n.r))){n.pass=true;return ''}
    if(n.r===n.w||old*(n.r-n.w)<0){
      if(n.wire){n.wire=false;return ''}
      return n.r===n.w?'No siding at '+n.r+'.':'Head on between '+n.w+' and '+n.r+'.'
    }
    return ''
  }
  let bad=beat(r,w)
  if(bad)return {bad}
  if(r>1||w>1){
    bad=beat(r>1,w>1)
    if(bad)return {bad}
  }
  const drift=Array.isArray(a.ice)&&a.ice.includes(t)
  if(drift&&(r||w)){
    bad=beat(r,w)
    if(bad)return {bad}
  }
  if(hand!=='H')for(const [b,p] of a.bars||[])if(b===t&&(n.r===p||n.w===p))return {bad:'Platform '+p+' closed.'}
  for(const [b,k,p] of a.calls){
    if(b===t&&!at(n,k,p))return {bad:'Miss '+call([b,k,p])+'.'}
  }
  if(a.bonus?.[0]===t&&at(n,...a.bonus.slice(1)))n.star=true
  if(t===a.max&&!done(a,n))return {bad:'Out of time before both termini.'}
  return n
}
export const done=(a,q)=>q.r===8&&q.w===0&&a.calls.every(([t])=>t<=q.t)
export function replay(run,word=run.word){
  let q=origin(run.job,run.tape,run.kit)
  for(const d of word)q=step(run.job,q,d)
  return q
}
export const codeFor=moves=>moves.map(m=>m.id==='stay'?'H':m.id.startsWith('walk')?'F':'P').join('')
export const range=q=>'red '+q.r+' → · white '+q.w+' ←'
const powers={H:'open closed platforms',F:'one free fast step',P:'siding at any stop'}
const legend=t=>t?'Sunday strip '+t+' · F free fast step, P siding anywhere, H open closed platforms.':''
export function running(run){
  const q=replay(run),a=run.job,t=q.t+1
  if(done(a,q))return a.name+' · '+q.t+' beats · '+run.word+' · '+(!a.bonus?'both trains home':q.star?'extra passenger aboard':'missed the extra passenger')+'. File the dispatch to keep it.'
  return a.name+' · beat '+t+' of '+a.max+' · '+q.coal+' coal'+(q.wire?' · spare line':'')+'\n'+
    '0 Yard → 1 Loaves → 2 Pit → 3 Cut → 4 Sunday → 5 Ferry → 6 Roof → 7 Vats → 8 Sea\n'+
    range(q)+' · passing at '+bay(a,t).join(' or ')+(powers[q.tape[t-1]]?' · '+powers[q.tape[t-1]]:'')+'.\n\n'+
    'Calls — '+(a.calls.filter(([b])=>b>=t).map(call).join(', ')||'complete')+'. Finish red at 8 and white at 0.'+
    (a.bonus?' Extra — '+(q.star?'aboard':a.bonus[0]<t?'missed':call(a.bonus))+'.':'')+
    (a.moving?' Siding cycles through '+a.moving.join(' → ')+' from beat 1.':'')+
    (a.bars?.some(([b])=>b>=t)?' No stopping — '+a.bars.filter(([b])=>b>=t).map(([b,p])=>p+' on beat '+b).join(', ')+'.':'')+
    (a.ice?' Ice on '+a.ice.join(', ')+'. Every moving train slides one extra step.':'')+'\n\n'+
    (run.word?'Orders played — '+run.word+'. ':'')+legend(q.tape)+(q.t===0?'\n'+a.lead:'')
}
export function dispatch(c,add,run,accept){
  const q=replay(run),a=run.job
  if(done(a,q))add('fileMonday','File the dispatch',{hours:3,hint:q.star?'Both the run and its extra passenger count.':'Keep the run. You can try for the extra passenger later.'},()=>accept(c,run,q))
  else {
    for(const [id,[,,label]] of Object.entries(orders)){
      if(id==='X'&&!run.kit.double)continue
      const n=step(a,q,id)
      add('rail'+id,label+' ('+id+')',{hours:0,group:'Beat '+(q.t+1),disabled:n.bad||'',hint:n.bad?'':range(n)+(n.coal<q.coal?' · spend '+(q.coal-n.coal)+' coal':'')+(q.wire&&!n.wire?' · use spare line':'')+(!q.star&&n.star?' · extra aboard':'')},()=>{
        run.word+=id
        c.log('Beat '+n.t+' — '+range(n)+'. '+(!q.star&&n.star?a.rider:n.r===n.w?'Two drivers lean out. One of them is smiling.':n.r===8||n.w===0?'They throw the hooks out to catch the buffers.':'The speaking tube knocks twice.'))
      })
    }
    add('railPrint','Write out the orders',{hours:0,input:{label:'Whole timetable, one letter per beat',initial:run.word,limit:40},hint:'Replace from beat one. Stop before an illegal order. B both, R red, W white, S hold, F fast red, G fast white.'+(run.kit.double?' X both fast.':'')},answer=>{
      const seq=answer.toUpperCase().replace(/\s/g,'')
      if(!seq||/[^BRWSFGX]/.test(seq)||(!run.kit.double&&seq.includes('X')))return c.log('Use the letters on the available orders. No change.')
      let v=origin(a,run.tape,run.kit)
      run.word=''
      for(const k of seq){
        if(done(a,v))break
        const n=step(a,v,k)
        if(n.bad)return c.log('Stopped before beat '+(v.t+1)+'. '+n.bad)
        if(!v.star&&n.star)c.log(a.rider)
        run.word+=k;v=n
      }
      c.log('Orders punched — '+run.word+'. '+range(v)+'.')
    })
  }
  if(q.t>0){
    add('railUndo','Unpick last order',{hours:0},()=>{
      run.word=run.word.slice(0,-1);c.log('You bring the last two lengths of track together under your thumb.')
    })
    add('railReset','Wind back to beat one',{hours:0},()=>{run.word='';c.log('Back to the Yard and the Sea.')})
  }
  add('railFold','Discard this timetable',{hours:0,hint:'Return to the board. Keep all filed services.'},()=>{
    c.f.rail=null;c.log('The little trains rise up on their hind wheels and drop into two holes in the board.')
  })
}
