import {ward,grades,pipe,kit,number,weather,headName,minPressure,lineCost,total,budget,teams,initial,deep,loop,project,status,blank} from './model.mjs'

const gateNames=['Drain','Hold','Fill']
const station=k=>k===-2?'screens':k<0?'idle':ward[k].name
const statLine=(r,i,l)=>{
  const a=l.src===null?'—':headName(l.src)+' → '+pipe[l.type].name+(l.kit==='bare'?'':' + '+kit[l.kit].name)
  return ward[i].name+' '+r.got+'/'+r.need+' · '+status(r)+' · '+a+(r.p==null?'':' · P'+r.p+' '+grades[r.q]+' · line '+r.passing+'/'+r.cap)+(r.port?' · hand '+r.port:'')+(r.shut?' · tap shut':'')
}
const sourceLine=(s,id)=>id+' H'+s.h+' '+grades[s.q]+' '+(s.max-s.left)+'/'+s.max
const summary=(d,n)=>d.served+'/'+n+' served'+(d.spill?' · '+d.spill+' lost':'')+(d.turns?' · '+d.turns+' turns':'')
const tally=(f,d)=>summary(d,number(f))+' · '+total(f.plan)+'/'+budget(f)+' bonds'
// The charter tests normal operation, with starting arrears already paid.
// No stored water or lake drain may be counted as a renewable supply.
function charter(f){
  const p={...f.plan,barrel:-1,gate:0}
  return Array.from({length:6},(_,bell)=>{
    const g={...f,plan:p,bell,reserve:0,dry:Array(6).fill(0)},d=project(g)
    const faults=d.w.map((r,i)=>r.good&&!r.burst?'':ward[i].name+' '+r.got+'/'+r.need+' '+status(r)).filter(Boolean)
    return {pass:!faults.length,turns:d.turns,text:weather(g).name+' · '+(faults.join(', ')||'all served')+' · '+d.turns+' turns'}
  })
}
export function officeScene(c){
  const f=c.f
  if(!f.signed)return '“It’s a town in its own right,” says Tace the carrier. “Our money’s good up in Towers. Try taking a bucket through the west gate at the price they charge.” She hands you a basket. There’s a patch in the bottom where the beeswax has gone white.'
  const d=project(f),p=f.plan,j=f.sel,l=p.lines[j],r=d.w[j],a=ward[j],m=f.mode
  const intro='Bell '+(f.runs+1)+' · '+weather(f).name+'. '+weather(f).text+' '+tally(f,d)+'.'
  const feeds=Object.keys(d.s).map(id=>sourceLine(d.s[id],id)).join(' · ')+'.'
  const rows=p.order.filter(i=>i<number(f)).map(i=>statLine(d.w[i],i,p.lines[i])).join('.\n')+'.'
  const crews='Porters: '+p.crew.slice(0,teams(f)).map(station).join(', ')+'. Reserve '+f.reserve+'/'+(f.project[0]==='shelf'?4:2)+(p.barrel<0?'':' to '+station(p.barrel))+' → '+d.reserve+'.'+(f.open?' Lake '+f.lake+' → '+d.lake+' ('+gateNames[p.gate+1]+').':'')
  if(m==='charter')return [
    'Test the same lines and crews in all six weathers. No starting arrears, reserve or lake gate. Serve all six wards every time without a burst. The clerk will copy a passing plan into the permanent register. You can keep editing your own.',
    total(p)+'/'+budget(f)+' bonds. '+charter(f).map(x=>x.text).join('.\n')+'.',
    'Extra commissions · '+(f.cheap?'Economy won':'20 bonds or fewer')+' · '+(f.power?'Shaft won':'4 shaft turns or more every bell')+' · '+(f.holiday?'Holiday won':'No porter crews on duty')+'.'
  ].join('\n\n')
  if(m==='help')return [
    'Each bell takes two hours. The slate predicts it exactly. No other action advances service. Rebuild without cost inside the bond limit. You can leave and come back.',
    'H is height above Steps. Each pipe loses head. At the far end pressure P = remaining head minus doorstep height. Zero is fine. Too high for proof and two measures escape before service, cutting off branches. Too low and the pipe stays dry. A fitting acts before the test.',
    'A link to a source costs 3 extra bonds. Relay from any other ward to save those bonds. The new pipe inherits its parent’s remaining head and quality. All draws through a pipe share its capacity. Closing a tap stops only the local draw.',
    'Each ward takes its turn down the list. Hand water goes first. Then the tap draws even if people refuse the water. Clear suits all. Grit suits Kilns, Steps and Jacks. Salt suits only Kilns. Jacks need pressure 2 and at least one measure through the tap unless they use treadles.',
    'A porter crew carries clear water or polishes every source one grade. Spare clear source water fills the two-measure reserve after service. Sending it empties the barrel. The crews stay put.',
    'After two complete bells a new main opens. Visit Basket Row for public works. A burst can be useful too. The joiners replace the damaged section between bells. Two misses in a row add one measure of arrears until the ward is served.'
  ].join('\n\n')
  if(['line','parent','pipe','kit'].includes(m)){
    const path=r.path.length?'Path: '+r.root+' H'+d.s[r.root].h+' → '+r.path.map(k=>ward[k].name+' H'+d.w[k].h).join(' → ')+'.':''
    return [intro,a.street,a.name+' · doorstep '+a.h+' · accepts '+grades[a.q]+' or better'+(minPressure(f,j)?' · needs P2 and a running tap':'')+'. '+statLine(r,j,l)+'. '+lineCost(l)+' bonds.',path,feeds,
      m==='parent'?'Take the full head of a source for 3 extra bonds or reuse another line’s remaining head for free.':
      m==='pipe'?'Subtract the loss from incoming head. Pressure above proof splits the pipe. Line capacity includes every draw below you.':
      m==='kit'?'One fitting per pipe. All branches inherit the effect.':
      'Change the source, pipe or fitting. New readings include every change downstream.'].filter(Boolean).join('\n\n')
  }
  return [intro,feeds,rows,crews,!f.open?'Clear bells '+f.wins+'/2. '+(!f.runs?'Folds needs a main. Try a tile pipe from Snow or a branch off a wider pipe at Cradle.':'Any two bells with all four wards served will do.'):f.taskNote||'Basket Row commissions new works. The wet stair leads to the lake.'].join('\n\n')
}
function tryLine(f,i,patch){
  const p=deep(f.plan)
  Object.assign(p.lines[i],patch)
  const d=project({...f,plan:p}),r=d.w[i]
  return (r.p==null?'':'P'+r.p+' · ')+r.got+'/'+r.need+' '+status(r)+' · town '+tally({...f,plan:p},d)
}
export function office(c,add,ring){
  const f=c.f,p=f.plan,m=f.mode,i=f.sel,l=p.lines[i],n=number(f)
  const act=(id,label,hint,run,group='Water Table',disabled)=>add(id,label,{hours:0,group,hint,disabled},run)
  const page=(id,label,hint,mode=id)=>act(id,label,hint,()=>{f.mode=mode;c.log(label+'.')})
  const back=()=>page('back','Return to the whole plan','Keep this draft.','main')
  if(!f.signed){
    act('sign','Take the keys to the water house','Design a supply for four wards. Two full bells open the high road.',()=>{
      f.signed=true
      c.log('Tace empties out the tools. A piece of chalk, a length of cheap string and a handful of fat brass keys. “Our fathers built one pipe for each street. Then the third fell away and pulled the fourth down on top of it. You’ll find three lines working. We’ll carry where you send us.”\n\nPlan freely. Read the predicted service and ring when ready. Two misses in a row add a measure of arrears until you supply that ward in full.')
    })
    return
  }
  if(m==='main'){
    const d=project(f)
    add('ring','Ring the service bell · '+summary(d,n),{hours:2,disabled:total(p)>budget(f)?'Free '+(total(p)-budget(f))+' bonds before service.':'',
      hint:'Run this forecast. '+(f.open?'Lake '+d.lake+'/3. ':'')+'Next bell: '+weather({...f,bell:!f.open&&f.wins===1&&d.served===4?0:f.bell+1}).name+'.'},()=>ring(c,d))
    page('crew','Post porters and reserve','Carry clear water or screen the sources.'+(f.open?' Raise or drain the lake.':''))
    page('plans','Keep or recall a drawing','Three free slots. Restore the opening layout here.')
    if(f.open)page('charter','Test a standing order','Try the current plan in all six weathers and bid for commissions.')
    page('help','Read the water rules','Head, pressure, sharing lines and crews.')
    for(const j of p.order)if(j<n)act('line'+j,ward[j].name+' · '+d.w[j].got+'/'+d.w[j].need+' · '+status(d.w[j]),'Edit the line to height '+ward[j].h+'. Accepts '+grades[ward[j].q]+' or better.',()=>{
      f.sel=j;f.mode='line';c.log('You follow the chalk mark to '+ward[j].name+'.')
    },'Edit a ward')
    return
  }
  if(m==='charter'){
    back()
    const result=charter(f),ok=result.every(x=>x.pass)&&total(p)<=budget(f)
    const jobs=[
      ['register','File the standing order',true,'The clerk will keep this drawing for you. Earn a folding table and 10 coin.','The clerk sets a little brass counter down on each doorway. Tap by tap the counters turn from red to white. “I think I could go home now,” he says. It is three hours before the usual time.'],
      ['cheap','Bid for the mudflats',total(p)<=20,'Spend no more than 20 bonds.','The bond left over pays for a public fountain on the flats. On the first day they catch a mullet in it.'],
      ['power','Bid for the mill district',result.every(x=>x.turns>=4),'Turn the shaft four times or more in each weather.','Nine little printing presses start up on the public shaft. The first book off the line is a manual for repairing printing presses.'],
      ['holiday','Give the porters a holiday',p.crew.every(x=>x===-1),'Stand all crews down, even at the screens.','Tace goes up all the steps with nothing on her back. Then she comes down and does it again. “I’ll have it easy tomorrow too, I suppose?”']
    ]
    for(const [k,name,can,hint,text] of jobs)if(!f[k])add(k,name,{hint:hint+(k==='register'?'':' Earn 8 coin.'),disabled:!ok?'Pass all six within budget.':!can?hint:''},()=>{
      if(k==='register'){f[k]=deep(p);c.give('aqueductSlate')}else f[k]=true
      c.mark(k,name);c.give('coin',k==='register'?10:8);c.xp('craft',2);c.log(text)
    })
    if(f.register)act('registered','Recall the registered order','Replaces your current draft. Works on Basket Row remain as they are.',()=>{
      f.plan=deep(f.register);f.plan.barrel=-1;f.plan.gate=0;f.mode='main';c.log('The clerk brings out a yellow roll and brushes away a little nest of wool.')
    })
    return
  }
  if(m==='line'){
    back()
    page('parent','Feed from · '+headName(l.src),'Choose a source or branch.')
    page('pipe','Pipe · '+pipe[l.type].name,'Rate, strength and head loss.')
    page('kit','Fitting · '+kit[l.kit].name,kit[l.kit].text)
    act('shut',l.shut?'Open the tap':'Shut the tap','Branches stay open. '+tryLine(f,i,{shut:!l.shut}),()=>{
      l.shut=!l.shut;c.log('The tap at '+ward[i].name+' is '+(l.shut?'shut.':'open.'))
    })
    if(p.order[0]!==i)act('first','Serve first','After bursts, before the other wards.',()=>{
      p.order=[i,...p.order.filter(j=>j!==i)];c.log(ward[i].name+' heads the list.')
    })
    if(p.order[n-1]!==i)act('last','Serve last','Give priority to other wards.',()=>{
      p.order=[...p.order.slice(0,n).filter(j=>j!==i),i,...p.order.slice(n)];c.log(ward[i].name+' will wait.')
    })
    if(l.src!==null)act('lift','Lift this line','Refund '+lineCost(l)+' bonds. Branches go dry.',()=>{
      p.lines[i]=blank();c.log('You roll up the section marked '+ward[i].name+'.')
    })
    return
  }
  if(['parent','pipe','kit'].includes(m)){
    page('ward','Back to '+ward[i].name,'Keep this draft.','line')
    const patch=(id,label,desc,diff,group)=>act(id,label,desc+' '+tryLine(f,i,diff),()=>{
      Object.assign(l,diff);f.mode='line';c.log(ward[i].name+' · '+label+'.')
    },group)
    if(m==='parent'){
      const d=project(f)
      for(const [k,t] of Object.entries(d.s))if(l.src!==k)patch('from'+k,k+' · H'+t.h+' · '+grades[t.q],'Main +3.',{src:k},'Source mains')
      for(let j=0;j<n;j++)if(l.src!==j&&!loop(p,i,j))patch('via'+j,ward[j].name+' · '+(d.w[j].fault||'H'+d.w[j].h+' · '+grades[d.w[j].q]),'Branch +0.',{src:j},'Ward branches')
    }else if(m==='pipe'){
      for(const [k,t] of Object.entries(pipe))if(k!==l.type&&(k!=='shell'||f.shell))patch('use'+k,t.name+' · '+t.b+' bonds','Loss '+t.loss+', capacity '+(t.cap+(k==='elm'&&f.project[2]==='joint'?1:0))+', proof '+(t.proof+(k==='elm'&&f.project[2]==='joint'?2:0))+'.',{type:k})
    }else{
      for(const [k,t] of Object.entries(kit))if(k!==l.kit&&(k!=='still'||f.still)&&(k!=='iris'||f.iris))patch('fit'+k,t.name+' · '+t.b+' bonds',t.text,{kit:k})
    }
    return
  }
  if(m==='crew'){
    back()
    for(let a=0;a<teams(f);a++){
      const leader=a===0?'Tace’s':a===1&&f.school?'Fern’s':'Nell’s'
      for(let j=-2;j<n;j++)if(p.crew[a]!==j&&(j!==-2||!p.crew.includes(-2)))act('post'+a+'to'+j,j===-2?'Screen all intakes':j===-1?'Stand down':station(j),
        j===-2?'Improve all sources one grade.':j===-1?'Release this crew.':'Supply up to '+(f.project[1]==='yoke'?3:2)+' clear before pipes.',()=>{
          p.crew[a]=j;c.log(leader+' crew · '+station(j)+'.')
        },leader+' crew')
    }
    if(f.reserve)for(let j=-1;j<n;j++)if(p.barrel!==j)act('barrel'+j,j===-1?'Keep the reserve':'Roll to '+station(j),'Use once before the taps. Unused water in a sent barrel is lost.',()=>{
      p.barrel=j;c.log('Reserve · '+station(j)+'.')
    },'Reserve · '+f.reserve)
    if(f.open)for(const j of [-1,0,1])if(p.gate!==j)act('gate'+j,gateNames[j+1],['Lower one level and send two to Steps if wet.','Save spare clear water for the barrel.','Spend one spare clear measure before the barrel to raise the lake.'][j+1],()=>{
      p.gate=j;c.log('Lake gate · '+gateNames[j+1]+'.')
    },'Lake gate · '+gateNames[p.gate+1])
    return
  }
  if(m==='plans'){
    back()
    for(let j=0;j<3;j++){
      const b=f.book[j],slot='Drawing '+(j+1)
      if(b)act('read'+j,'Use '+b.name,total(b.p)+' bonds. Replaces your draft. No water or time restored.',()=>{
        f.plan=deep(b.p);f.plan.barrel=-1;f.mode='main';c.log('You unroll '+b.name+'.')
      },slot)
      add('save'+j,b?'Overwrite '+b.name:'File a drawing',{hours:0,group:slot,hint:'Save lines, priority, crews and lake gate.',input:{label:'Drawing name',initial:weather(f).name,limit:30}},name=>{
        f.book[j]={name:name||slot,p:deep(p)};c.log('Filed · '+f.book[j].name+'.')
      })
    }
    act('reset','Restore the three original lines','Replaces this draft. Filed drawings are safe.',()=>{
      f.plan=initial();f.mode='main';c.log('The old plan is still legible under the plaster.')
    })
    return
  }
  back()
}
