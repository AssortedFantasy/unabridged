// Radio echoes move every sweeping head on each beat. The archive is
// non-destructive. Recovered material and personal bests survive retakes.
const vectors={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0],P:[0,0]}
const arrows={'<':'W','>':'E','^':'N',v:'S'}
const abc='ABCDEFGH'
const addr=(x,y)=>abc[x]+(y+1)
const position=([x,y])=>addr(x,y)
const display={A:'head A',B:'head B','*':'voice',o:'outtake',H:'home','+':'switch','!':'gate'}

export function board(limit,laps,pattern,second='copy'){
  const grid=pattern.split('/')
  const starts=[],legend={},w=grid[0].length
  let count=0
  grid.forEach((row,y)=>[...row].forEach((cell,x)=>{
    if(cell==='*')count++
    if(cell==='A'||cell==='B')starts[cell==='A'?0:1]=[x,y]
    if(display[cell])(legend[cell]??=[]).push(addr(x,y))
  }))
  const full=s=>[...s].map(ch=>String.fromCharCode(ch.charCodeAt(0)+65248)).join('')
  const map=[full('_'+abc.slice(0,w)),...grid.map((r,i)=>full((i+1)+r))].join('\n')
  const key=Object.entries(display).filter(([k])=>legend[k]).map(([k,v])=>k+' '+v+' '+legend[k].join(', ')).join(' · ')
  const rule=[
    second==='mirror'?'B swaps E and W.':second==='late'?'B hears each command one beat late.':second==='turn'?'B turns every command clockwise.':starts.length>1?'Heads move together.':'',
    legend['+']?'Gate admits a head if either started this beat on +.': '',
    /[<>^v]/.test(pattern)?'Arrows push one extra cell after movement.':''
  ].filter(Boolean).join(' ')
  return {limit,laps,grid,starts,count,second,map,key,rule}
}

export function run(b,tape,laps=b.laps){
  let heads=b.starts, previous='P',open=false,extra=false,won=false,n=0
  const found=new Set(),path=[]
  function move(pos,name){
    const [x,y]=pos,[dx,dy]=vectors[name],sq=b.grid[y+dy]?.[x+dx]
    if(!sq||sq==='#'||(sq==='!'&&!open))return pos
    if(sq==='*')found.add(addr(x+dx,y+dy))
    if(sq==='o')extra=true
    return [x+dx,y+dy]
  }
  const on=sq=>heads.some(([x,y])=>b.grid[y][x]===sq)
  outer:for(let l=0;l<laps;l++){
    for(const ch of tape){
      open=on('+')
      heads=heads.map((pos,i)=>{
        const soloB='1234'.indexOf(ch)
        let cmd=ch
        if(soloB>=0)cmd=i?'NESW'[soloB]:'P'
        else if(ch===ch.toLowerCase())cmd=i?'P':ch.toUpperCase()
        else if(i){
          if(b.second==='mirror')cmd=({E:'W',W:'E'})[ch]||ch
          if(b.second==='late')cmd=previous
          if(b.second==='turn')cmd=({N:'E',E:'S',S:'W',W:'N'})[ch]||ch
        }
        const next=move(pos,cmd),push=arrows[b.grid[next[1]][next[0]]]
        return push?move(next,push):next
      })
      previous=vectors[ch]?ch:'P'
      n++
      path.push(heads.map(position).join('/'))
      if(found.size===b.count&&on('H')){
        won=true
        break outer
      }
    }
  }
  return {won,n,extra,voices:[...found],path}
}

export function forecast(b,tape,laps){
  const p=run(b,tape,laps)
  return (p.won?'HOME on beat '+p.n:'Ends '+(p.path.at(-1)||b.starts.map(position).join('/')))+' · '+p.voices.length+'/'+b.count+' voices'+(p.extra?' + outtake':'')
}

export function sweepScene(f,d){
  const b=d.b,t=f.tape,p=run(b,t,b.laps+Number(f.boost))
  let lines=[d.name+' · '+d.job,b.map,b.key+'. # blocks. '+b.rule,
    'Collect every * then end a beat on H with either head. Optional o must come before home. The same tape runs up to '+(b.laps+Number(f.boost))+' times.',
    'Tape '+(t||'empty')+' ('+t.length+'/'+b.limit+') · '+forecast(b,t,b.laps+Number(f.boost))]
  if(b.starts.length>1&&f.split)lines.push('Split beam · '+(f.split===1?'A alone in lowercase.':'B alone with 1 north, 2 east, 3 south, 4 west.')+' Solo beats bypass B’s usual rule and clear any delayed order.')
  if(t){
    const routes=[]
    for(let i=0;i<p.path.length;i+=t.length)routes.push((1+i/t.length)+' · '+p.path.slice(i,i+t.length).join(' '))
    lines.push(routes.join('\n'))
  }
  return lines.filter(Boolean).join('\n\n')
}

export function sweepActions(c,add,d,deliver){
  const f=c.f,t=f.tape,b=d.b,laps=b.laps+Number(f.boost)
  const group='Cut the tape'
  if(t.length<b.limit){
    for(const [key,label] of Object.entries({N:'North',S:'South',W:'West',E:'East',P:'Pause'})){
      const letter=key==='P'||b.starts.length<2||!f.split?key:f.split===1?key.toLowerCase():String('NESW'.indexOf(key)+1)
      add('cmd'+key,label+' · '+(t+letter),{group,hours:0,hint:forecast(b,t+letter,laps)},()=>{
        f.tape+=letter;c.log('The pen marks '+letter+' on the ribbon.')
      })
    }
  }
  if(t){
    add('erase','Rub out the last beat',{group,hours:0},()=>{f.tape=t.slice(0,-1);c.log('A crumb of rubber sails into the lamp.')})
    if(t.length>1)add('clear','Wipe the tape',{group,hours:0},()=>{f.tape='';c.log('A new length runs out.')})
  }
  const group2='Transmission'
  const split=b.starts.length>1&&c.done('orbit:mouths')
  if(split)add('split',['Split · order A alone','Split · order B alone','Rejoin both heads'][f.split||0],{group:group2,hours:0,hint:'Your Spirit level gives one head its own command. The other holds.'},()=>{
    f.split=((f.split||0)+1)%3;c.log('Two tiny waves run past each other in the glass.')
  })
  add('write','Punch a whole tape',{group:group2,hours:0,hint:'Replace with up to '+b.limit+' letters. N S W E move, P pauses.'+(split?' Lowercase for A alone, 1234 for B alone in NESW order.':''),input:{label:'Tape',initial:t,limit:24}},answer=>{
    const s=(split?answer:answer.toUpperCase()).replace(/\s/g,'')
    const alphabet=split?/^[NSWEPnswe1234]+$/:/^[NSWEP]+$/
    if(!alphabet.test(s)||s.length>b.limit)return c.log('The punch balks. Use one to '+b.limit+' beats from N S W E P.'+(split?' Add n s w e for A alone or 1 2 3 4 for B alone.':''))
    f.tape=s;c.log('The head skates to the start of '+s+'.')
  })
  if(f.amp||f.outtakes.includes('pool'))add('boost',f.boost?'Damp the echo':'Add a late echo',{group:group2,hours:0,hint:'Toggle one extra lap.'},()=>{
    f.boost=!f.boost;c.log(f.boost?'A faint fourth dimension to the hiss.':'A hand on the glass stops the aftersound.')
  })
  const p=run(b,t,laps)
  add('air','Broadcast '+(t||'the tape'),{group:group2,disabled:p.won?'':'Rehearse until you get home with every voice.',hint:p.won?forecast(b,t,laps)+'. You can return for a better run.':'The paths above are a silent rehearsal.'},()=>deliver(p))
}
