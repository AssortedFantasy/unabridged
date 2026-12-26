import {crew,jobs,frame,windows,stock} from './jobs.mjs'

const actions = {N:'North',E:'East',S:'South',W:'West','.':'Stay'}
const delta = {N:[0,-1],S:[0,1],W:[-1,0],E:[1,0],'.':[0,0]}
const columns = 'ABCDE'
const point = (p,d) => {
  const [x,y] = delta[d]
  const a=columns.indexOf(p[0])+x, b=Number(p[1])+y
  return a<0 || a>=columns.length || b<1 || b>3 ? '' : columns[a]+b
}
function snapshot(job,tapes,n){
  let pos=job.start.slice(), open=job.gates.map(()=>0), sightings=0, star=false
  const hits=[], blocks=[], history=[]
  for(let beat=1;beat<=n;beat++){
    pos=pos.map((p,i)=>{
      const code=tapes[i][beat-1]||'.'
      const next=code==='F'?job.jump?.[p]:point(p,code)
      const gate=job.gates.findIndex(([,g])=>g===next)
      if(next===p)return p
      if(!next || job.walls.includes(next) || (gate>=0 && !open[gate])){
        blocks.push(crew[i]+' at '+beat+' ('+(next||'edge')+')')
        return p
      }
      return next
    })
    open=job.gates.map(([pad],i)=>pos.includes(pad)?2:Math.max(0,open[i]-1))
    star ||= pos.includes(job.star)
    const scanned=(job.scans||[]).map(path=>path[(beat-1)%path.length])
    const seen=pos.filter((p,i)=>scanned.includes(p)&&pos.indexOf(p)===pos.lastIndexOf(p)).map(p=>crew[pos.indexOf(p)])
    if(seen.length){
      sightings+=seen.length
      hits.push(beat+' '+seen.join('+'))
    }
    history.push(pos.join('/')+(seen.length?'!':''))
  }
  return {pos,open,sightings,star,blocks,hits,history,success:job.ends.every(x=>pos.includes(x))}
}
const length=tapes=>Math.max(...tapes.map(t=>t.length))
export function deck(c) {
  const {cut,tapes}=c.f
  const j=frame(jobs[cut],c.f.links), n=length(tapes)
  const result=snapshot(j,tapes,n)
  const cover = Number(Boolean(c.state.bag.maskHook || c.trait('stealth')>=3)) + Number(c.f.soap)
  const debt=Math.max(0,result.sightings-cover)
  return {j,n,...result,cover,debt}
}
function floor(j,d){
  return [1,2,3].map(r=>'Row '+r+'   '+[...columns].map(col=>{
    const p=col+r, i=d.pos.reduce((s,a,k)=>s+(a===p?crew[k][0]:''),'')
    return j.walls.includes(p)?'×':p+(i?'['+i+']':'')+(j.ends.includes(p)?'•':'')+(p===j.star?'*':'')
  }).join('   ')).join('\n')
}
const scans=j=>(j.scans||[]).map(a=>a.join(' → ')).join(' / ')
export function tapeScene(c) {
  const f=c.f, d=deck(c), {j,n}=d
  const track=f.tapes.map((t,i)=>(i===f.head?'▶ ':'')+crew[i]+' '+j.start[i]+'  '+(t||'—')+' → '+d.pos[i]).join(' · ')
  const doors=j.gates.map(([p,g],i)=>p+' opens '+g+' ('+(d.open[i]?d.open[i]+' beats':'shut')+')').join(' · ')
  const report='Final beat '+n+'/'+j.beats+' · '+(d.success?'Ready to go live':'Finish on '+j.ends.join(', ')+' together')+' · '+(d.star?'Collected '+j.prize:'Detour * '+j.star+' for '+j.prize)+'.'
  const rec=f.tapes[f.head].length
  const cue=rec<n?'Editing '+crew[f.head]+' after beat '+rec+' at '+snapshot(j,f.tapes,rec).pos[f.head]+'. Map shows the end of the film.':''
  const warnings=(d.blocks.length?'Stayed put — '+d.blocks.slice(0,4).join(', ')+'. ':'')+
    (j.scans?'Sightings '+d.sightings+(d.hits.length?' ('+d.hits.join(', ')+')':'')+' · cover '+d.cover+' · new claims '+d.debt+'.':'')
  const bridge=j.jump?'F folds in one beat. Pairs · '+f.links.map(([a,b])=>a+' '+windows[a-1]+' ↔ '+b+' '+windows[b-1]).join(', ')+'.':''
  return [j.title+'. '+j.brief,bridge,report+'\n'+floor(j,d)+'\n'+track,
    doors+'. Plates hold gates open for the next two beats.'+(j.scans?' Sweep from beat 1, repeating — '+scans(j)+'.':''),
    warnings,cue, 'Record one track at a time from beat 1. Tapes play together. Short tracks stand still at the end. Edit a track to type moves.'].filter(Boolean).join('\n\n')
}
function start(c,id){
  const f=c.f, j=jobs[id]
  f.cut=id; f.head=0; f.tapes=j.start.map(()=>'')
  if(id==='shadow')f.links=stock.map(a=>a.slice())
  c.log(j.brief+'\n\nRamona clamps a chrome clothespin to the back of your neck. You can feel the next '+j.beats+' seconds arranged inside it like the teeth of a comb.')
}
function live(c,d){
  const f=c.f, {j,debt,n,star}=d, id=f.cut, old=f.films[id]
  const clean=!debt && (!old||old.debt>0)
  // Only a first live theft leaves a public claim. A later, cleaner take
  // can erase it. Never charge a player again for going back for a prize.
  f.films[id]={tapes:f.tapes.slice(),star:star||!!old?.star,debt:Math.min(old?.debt??debt,debt),best:Math.min(old?.best??n,n)}
  if(id==='shadow')f.films[id].links=f.links.map(a=>a.slice())
  f.cut=''; f.soap=false
  if(!old){
    c.give('coin',id==='nerve'?12:5); c.xp('guile',2)
    c.mark(id,j.title)
    c.log(j.end)
    if(debt)c.log('The ceiling gun claims '+debt+' seconds for the company. Recut with fewer sightings to cut their head start downhill.')
  }else c.log('You send a fresh version to the upstairs projectionist. By tea time every cinema in the city is showing the new cut.'+(old.debt>debt?' The old claim shrinks by '+(old.debt-debt)+'.':''))
  if(star&&!old?.star){
    c.log(j.gloss); c.xp('heart',1)
    if(id==='fare')c.give('chromeTeeth')
  }
  if(clean&&id==='nerve'){ c.give('chromeSoles'); c.log('Three pairs of feet left no trace. Ramona peels off her stunt soles for you.') }
  if(['fare','rain','dentist','nerve'].every(k=>f.films[k]?.star&&!f.films[k].debt)&&!c.done('chrome:cut')){
    c.mark('cut','Took every last frame from the Knee'); c.give('chromeEye')
    c.log('The last gun comes off the ceiling on a shower of green sparks. A thing like a pearl rolls out of its eye.')
  }
}
export function booth(c,add){
  const f=c.f, films=f.films
  if(!f.cut){
    for(const [id,j] of Object.entries(jobs)){
      if(id==='shadow'&&!c.done('spy:crease'))continue
      if(id!=='fare'&&!films.fare)continue
      if(id==='nerve'&&!films.rain&&!films.dentist)continue
      const old=films[id]
      add('cut'+id,(old?'Recut ':'Rehearse ')+j.title,{group:old?'Film library':'Jobs',hours:0,
        hint:old?'Best '+old.best+' beats · claims '+old.debt+(old.star?' · detour taken':' · missed '+j.prize)+'. Replaces the tape for riding. Keep prizes and best results.':j.brief},()=>{
        start(c,id)
        if(old)f.tapes=old.tapes.slice()
        if(old?.links)f.links=old.links.map(a=>a.slice())
      })
    }
    return
  }
  const d=deck(c), {j,n}=d, i=f.head, t=f.tapes[i], k=t.length
  const change=(newTape)=>{
    f.tapes[i]=newTape
    const r=deck(c)
    c.log(crew[i]+' · '+(newTape||'blank')+'\n'+r.history.map((s,index)=>(index+1)+' '+s).join(' · ')+(r.sightings?'   ! spotted':''))
  }
  const group=crew[i]+' · record beat '+(k+1)
  if(j.jump){
    const print=c.state.flags.spy?.sheet?.roof
    const custom=JSON.stringify(f.links)!==JSON.stringify(stock)
    if(custom||print?.length)add('insert','Use '+(custom?'Hob’s stock layout':'the public roof print'),{group:'Splicer',hours:0,hint:'Rehearse these tracks with different folding doors.'},()=>{
      f.links=(custom?stock:print).map(a=>a.slice());c.log('The ends of the strip curl up and meet.')
    })
  }
  if(k<j.beats)for(const [dir,label] of Object.entries(j.jump?{...actions,F:'Fold'}:actions)){
    const parts=f.tapes.slice(); parts[i]+=dir
    const next=snapshot(j,parts,k+1)
    add('step'+(dir==='.'?'wait':dir),label+' · '+next.pos[i],{group,hours:0,
      hint:'After this beat — '+next.history[k]+'. A blocked move records a beat in place.'},()=>change(t+dir))
  }
  for(let a=0;a<f.tapes.length;a++)if(a!==i)add('track'+a,'Record '+crew[a],{group:'Splicer',hours:0,hint:'Continue after beat '+f.tapes[a].length+'.'},()=>{
    f.head=a;c.log('You settle into '+crew[a]+'’s bones. The other tracks still play.')
  })
  const alphabet=j.jump?'N E S W F':'N E S W'
  add('edit','Edit '+crew[i]+'’s tape',{group:'Splicer',hours:0,input:{label:alphabet+' and . to wait, up to '+j.beats+' beats',initial:t,limit:32},hint:'Replace this track from beat 1. Blank clears it.'},answer=>{
    const s=answer.toUpperCase().replace(/\s/g,'')
    if([...s].some(a=>!(alphabet+'.').includes(a))||s.length>j.beats)return c.log('No change. Use '+alphabet+' and . for a pause. At most '+j.beats+' moves.')
    change(s)
  })
  if(k)add('undo','Erase last beat',{group:'Splicer',hours:0},()=>change(t.slice(0,-1)))
  if(j.scans&&d.debt&&c.state.bag.maskSoap&&!f.soap)add('wash','Wash a camera plate',{cost:{maskSoap:1},group:'Splicer',hours:0,hint:'Cover one more sighting on the next live take.'},()=>{f.soap=true;c.log('The factory stamp washes right off the film.')})
  const retained=Math.min(films[f.cut]?.debt??d.debt,d.debt)
  const claims=retained===d.debt?'':retained?' Your earlier cut keeps claims at '+retained+'.':' Your earlier cut keeps the film free of claims.'
  add('live','Go live · '+n+(n===1?' beat':' beats'),{hours:1,disabled:d.success?'':'End on all the marked floors together.',hint:'Keep this tape for the descent.'+(d.debt?' '+d.debt+(d.debt===1?' claim.':' claims.')+(claims||' A cleaner recut can lower that.'):' Clean take.')+(d.star?' Includes '+j.prize+'.':'')},()=>live(c,d))
  add('eject','Eject rehearsal',{hours:0,hint:'Discard these edits. Keep finished work.'},()=>{f.cut=''; c.log('The pin comes away carrying a small red crescent of skin.')})
}
