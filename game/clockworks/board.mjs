import {gardens,flowers,arrows,at,pos,blank,flight} from './flight.mjs'
const keys={N:'North',E:'East',S:'South',W:'West',T:'Turn right',L:'Turn left',F:'Fork',R:'Red poppy',B:'Blue flax',Y:'Yellow pear','.':'Clear','#':'Wall'}
export const glyph={N:'↑',S:'↓',W:'←',E:'→',T:'↻',L:'↺',F:'±','.':'·','#':'■',R:'R',Y:'Y',B:'B'}
export const garden=f=>f.id<gardens.length?gardens[f.id]:{name:'Your seed beds',map:'',gates:f.gates,n:24}
export function sketch(f){
  const g=garden(f)
  return f.maps[f.id]||blank(g)
}
export function board(f){
  const g=garden(f),m=sketch(f),r=flight(g,m),lines=[]
  if(f.mode==='trace'){
    return g.name+' · bee number, cell, heading, pollen left on arrival before the eye, then any dye made.\n'+r.route.join('\n')
  }
  const work=g.dyes?Object.entries(g.dyes).map(([k,v])=>k+' '+(r.yielded[k]||0)+'/'+v):[]
  if(g.cover)work.push('ground '+r.touched+'/'+g.cover)
  if(g.out)work.push('out '+r.returns+'/'+g.out)
  if(g.safe)work.push('wrecks '+r.wreck.length+'/0')
  if(g.eyes)work.push('reflect '+g.eyes+' in a row')
  if(g.eye)lines.push('Eye scans rows '+g.eye.join(' → ')+' then repeats. Facing east with pollen reflects it. A wall hides you.')
  lines.push('A–E across, 1–5 down. From west · '+g.gates.map((v,i)=>'bee '+(i+1)+' on row '+Math.floor(v)+' at beat '+(Math.round(v*10)%10+1)).join(' · ')+'. Stop after '+(g.n||24)+'.')
  // The browser collapses runs of spaces and uses proportional type. Print
  // coordinates on objects themselves so the chart survives a narrow screen.
  lines.push(Array.from({length:5},(_,i)=>{
    const cells=[...m.slice(i*5,i*5+5)].flatMap((a,j)=>a==='.'?[]:[pos(i*5+j)+' '+(a==='#'?'wall':glyph[a])])
    return cells.length?cells.join('  ·  '):'Row '+(i+1)+' clear'
  }).join('\n'))
  lines.push('Forecast · dyes '+(r.seq||'none')+(g.eye?' · reflected '+(r.eyes||'none'):'')+' · '+(r.wreck.length?'wrecked at '+r.wreck.join(', '):r.returns+' out'))
  if(work.length)lines.push((r.pass?'Ready':'Need')+' · '+work.join(' · '))
  if(f.mode==='edit')lines.push('Choose a row then a cell, or enter changes together. N E S W set the heading, T turns right, L left, F alternates right then left. A dot clears.'+(f.id===7?' Plant R B Y.':''))
  else if(f.mode==='write')lines.push('N E S W set a heading. T right, L left, F fork, . clear.'+(f.id===7?' Plant R B Y. Up to '+f.roots+' flowers.':''))
  else if(f.mode==='cell')lines.push(pos(f.cell)+' · '+keys[m[f.cell]])
  else if(f.mode==='help')lines.push('Each bee carries its last pollen to the next flower. Red + blue makes violet (P), red + yellow orange (O), blue + yellow green (G). Identical pairs keep their colour. A flower needs four beats between visits.\n\nBees move one cell per beat. Leaving the square returns them safely. Hitting a wall or sharing a landing wrecks them. Repairs are free. A fork alternates even between bees. The forecast always starts afresh.')
  else if(f.id===0)lines.push('Red + blue gives violet P. Blue + yellow gives green G. D3 south finishes the run.')
  else if(f.mode==='hint')lines.push(g.tip)
  return g.name+'\n'+lines.join('\n')
}
function replace(c,m,msg){
  const f=c.f
  f.undo=sketch(f);f.maps[f.id]=m;f.mode='edit'
  c.log(msg)
}
export function edit(c,add){
  const f=c.f,g=garden(f),m=sketch(f),fixed=blank(g)
  const act=(id,label,fn,hint,disabled)=>add(id,label,{group:'Drawing board',hours:0,hint,disabled},fn)
  if(f.mode!=='play')act('done','Return to flights',()=>{f.mode='play';c.log('You put down the chalk.')})
  if(f.mode==='play'||f.mode==='edit'){
    act('write','Enter a list of changes',()=>{f.mode='write';c.log('Use a letter, a row number and a sign. D3S puts a south vane at D3. Separate changes with spaces.')},'For example D3S E4T. See all signs before entering.')
    if(f.mode==='play'){
      act('edit','Set a vane'+(f.id===7?' or plant':'')+' by hand',()=>{f.mode='edit';c.log('You open the box of vanes.')})
      act('trace','Read all '+flight(g,m).steps+' beats',()=>{f.mode='trace';c.log('The paper strip unrolls.')})
      act('help','Check the mixing and flight rules',()=>{f.mode='help';c.log('A diagram of a bee shows where to wind it.')})
      if(g.tip)act('tip','Ask Suse for a hint',()=>{f.mode='hint';c.log(g.tip)})
    }else{
      for(let i=0;i<5;i++)act('row'+(i+1),'Row '+(i+1)+' · '+[...m.slice(i*5,i*5+5)].map(a=>glyph[a]).join(' '),()=>{f.mode='row';f.row=i;c.log('You count five beds across.')})
      act('clear','Lift all loose pieces',()=>replace(c,fixed,'The board is bare again.'),'Keep the fixed beds. You can undo this.')
    }
    if(f.undo)act('undo','Swap with previous draft',()=>replace(c,f.undo,'The sheets change places.'))
  }
  if(f.mode==='write'){
    add('ink','Mark the board',{hours:0,input:{label:'Changes · N E S W, T right, L left, F fork, . clear'+(f.id===7?', R B Y flowers':''),initial:'',limit:110}},answer=>{
      const list=answer.trim().toUpperCase().split(/[ ,;]+/),plan=[...m]
      for(const code of list){
        if(!/^[A-E][1-5][NESWTLF.RBY]$/.test(code)||fixed[at(code)]!=='.'||(f.id!==7&&flowers.includes(code[2]))){
          c.log('Cannot set “'+code+'”. Use empty ground. No changes made.');return
        }
        plan[at(code)]=code[2]
      }
      if(plan.filter(a=>flowers.includes(a)).length>f.roots&&f.id===7){c.log('Only '+f.roots+' roots fit the glasshouse. No changes made.');return}
      replace(c,plan.join(''),'Set '+list.join(' · '));f.mode='play'
    })
  }
  if(f.mode==='row')for(let p=f.row*5;p<(f.row+1)*5;p++){
    act('cell'+pos(p),pos(p)+' · '+keys[m[p]],()=>{f.mode='cell';f.cell=p;c.log('You kneel at '+pos(p)+'.')},'',fixed[p]!=='.'?'Fixed in the ground':'')
  }
  if(f.mode==='cell'){
    for(const a of arrows+'TLF.'+(f.id===7?flowers:'')){
      add('set'+(a==='.'?'clear':a),glyph[a]+' '+keys[a],{group:flowers.includes(a)?'Plant':'Direction',hours:0,
        disabled:flowers.includes(a)&&!flowers.includes(m[f.cell])&&[...m].filter(x=>flowers.includes(x)).length>=f.roots?'All roots planted':''},
      ()=>replace(c,m.slice(0,f.cell)+a+m.slice(f.cell+1),pos(f.cell)+' · '+keys[a]))
    }
  }
}


