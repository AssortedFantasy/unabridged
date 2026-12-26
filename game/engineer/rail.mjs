import {works} from '../wright/local.mjs'
// Permanent timetable certificates engineer:service0..4. Current track,
// and only current track, supplies fast travel. Credits are recoverable.
// A scheduled train reserves the earliest free interval on each block in
// priority order. Dijkstra ignores reservations, tie breaks by station code.
// dispatch[board][train] pins a particular station string for that contract.
// These orders don't affect ordinary passenger travel.
export const stops={
  B:['Borough','brass'],F:['Fetlock','oxRift'],K:['Knee','oxStep'],
  R:['Rice','oxFens'],M:['Mill','oxMill'],C:['Comb','oxCouncil'],
  J:['Junction','oxLine'],H:['Horn','oxHorn'],T:['Towers','spire'],
  S:['Sorrel','steppe'],Y:['Yearwood','orchard'],U:['Undersea','under']
}
// name, cost, ticks, optional cut (0–3) or steep incline (-1)
export const lines=[
 ['BF',4,2],['BM',4,3],['BT',3,2],['FK',2,1,0],['FM',3,2],['FR',5,3,-1],
 ['MJ',3,1],['MK',5,3],['KR',3,2],['KJ',2,1,1],['RJ',4,2],['RC',2,1,2],
 ['JC',4,2],['CH',2,1,3],['JH',6,3,-1],['RS',4,2],['HS',4,2,-1],
 ['SY',4,2],['YT',5,3],['FU',4,2,-1],['UK',4,3],['TH',6,3,-1]
]
const stations=Object.keys(stops)
const timetable=[
  {name:'The early shift',notes:'Get the furnace shift home and the brass workers to the mill. The shift changes on bell four.',
   runs:[['BM',4,'Blackbirds'],['MB',4,'Sparrows'],['MJ',2,'Empties']],
   debut:'The shift change takes place halfway up the beast, high over a valley of boiling sweat. Men just off the furnace and women fresh from their baths press their palms to the windows as the two trains pass. In the cutting below, a little boy takes down both numbers.'},
  {name:'Day market',notes:'Rice for the mill, ironmongery to the stair, new boots in the Borough.',
   runs:[['RM',4,'Grain'],['MK',3,'Tools'],['KB',5,'Shoes'],['BR',7,'Cloth']],
   debut:'The old market comes down from its shelf. They unpack it joist by joist with the pitch numbers still legible. In Number 37 an elderly plasterer who lost his father on the road here opens a stall selling shoes in single pairs, the way they used to.'},
  {name:'Fire on the yoke',notes:'Run the hospital and two fire specials against the returning evacuees. The commission pays a rescue bonus for this one.',
   runs:[['CH',2,'Pumps'],['JH',3,'Hose'],['HC',3,'Ward'],['HR',5,'Families'],['CJ',3,'Home Guard']],
   debut:'Four hours into the fire there is no colour left in the air. Men step down from your train with their legs gone from the knees, then out of the smoke in snow-white boots. Every passenger in the return train holds a small bundle tied up in a pillowcase.'},
  {name:'Drovers’ circuit',notes:'Three climates in a single afternoon. Roll stock cars between the outer stations before the snow gets in.',
   runs:[['US',8,'Foals'],['ST',6,'Drovers'],['TY',4,'Tea'],['YU',9,'Saplings'],['SU',9,'Wool']],
   debut:'The first foal to make the crossing runs straight out of the van into the arms of a grassland prince. He pats it gently, lets go, follows it back to the train. He has never seen a machine that could bring home everything he loved.'},
  {name:'The long morning',notes:'The six alarm trains. No stop may lose its connection to the Borough. Stage the departures or double the busiest lines.',
   runs:[['BH',7,'Surgeons'],['HR',4,'Lowlanders'],['RK',3,'Midwives'],['KF',3,'Masons'],['FB',3,'Pensioners'],['JB',5,'Post']],
   all:true,debut:'A whistle in the dark, then another further up the line, until the whole vast creature is alive with the sound of little birds. Last of all the line goes quiet and the head cook puts her face to the kitchen window. “Do we get to live now?”'}
]
export const railInit=()=>({
  tracks:{},station:'B',railPage:'office',board:0,offsets:timetable.map(t=>t.runs.map(()=>0)),order:timetable.map(t=>t.runs.map((_,i)=>i)),
  services:timetable.map(()=>false),patterns:timetable.map(()=>null),tickets:false,dispatch:{}
})
const cuts=['Milk Gap','Dyer’s Leap','Comb Viaduct','Unbuckling']
const price=(f,[,cost,,cut])=>cost+(cut===-1&&!f.motors[2]?3:0)
const grant=f=>15+Number(!!f.quarry)*2+Number(!!f.chart)*2+f.services.filter(Boolean).length*4+f.cheap.filter(Boolean).length+f.ships.filter(Boolean).length+(f.food?3:0)+(f.fund?4:0)+(f.parishes?.[3]===1?4:0)+(f.tube?.supper&&f.tube.charter==='roots'?2:0)
const spent=f=>lines.reduce((n,l)=>n+(f.tracks[l[0]]?price(f,l)+(f.tracks[l[0]]===2?2:0):0),0)
const codes=route=>route.split('').map(s=>stops[s][0]).join('–')
const from=s=>lines.filter(([edge])=>edge.includes(s))
const other=(edge,start)=>edge.replace(start,'')
export function route(f,start,end){
  let best={[start]:{time:0,via:start,path:[]}},seen=new Set()
  while(true){
    const here=stations.filter(k=>!seen.has(k)&&best[k]).sort((a,b)=>best[a].time-best[b].time||(a<b?-1:1))[0]
    if(!here||here===end)return best[end]
    seen.add(here)
    const {time,via,path}=best[here]
    for(const link of from(here)){
      const [edge,,duration]=link
      if(!f.tracks[edge])continue
      const dest=other(edge,here)
      if(!best[dest]||best[dest].time>time+duration)best[dest]={time:time+duration,via:via+dest,path:[...path,link]}
    }
  }
}
// Only enumerate loop-free alternatives that can make the bell on an empty
// line. Even the longest contract allows just nine bells.
function alternatives(f,[start,end],deadline){
  const paths=[]
  function visit(here,time,via,path){
    if(here===end){paths.push({time,via,path});return}
    for(const link of from(here)){
      const [edge,,duration]=link,dest=other(edge,here)
      if(!f.tracks[edge]||via.includes(dest)||time+duration>deadline)continue
      visit(dest,time+duration,via+dest,[...path,link])
    }
  }
  visit(start,0,start,[])
  return paths.sort((a,b)=>a.time-b.time||a.via.localeCompare(b.via))
}
export function diagram(f){
  const k=f.board,table=timetable[k],usage={}
  const reports=f.order[k].map(i=>{
    const [[start,end],deadline,name]=table.runs[i],direct=route(f,start,end)
    const order=f.dispatch?.[k]?.[i]
    const plan=order?alternatives(f,start+end,deadline).find(p=>p.via===order):direct
    const depart=f.offsets[k][i]
    let time=depart,log=[]
    for(const [edge,,duration] of plan?.path||[]){
      const use=usage[edge]??=[]
      const approach=time
      while(use.some(([a,b])=>a<time+duration&&b>time))time++
      if(time>approach)log.push('wait '+(time-approach)+' on '+edge)
      if(f.tracks[edge]<2)use.push([time,time+duration])
      time+=duration
    }
    if(order&&!plan)log.push('missing track on '+order)
    return {i,name,deadline,depart,time,ok:!!plan&&time<=deadline,via:plan?.via||start+'…'+end,log,order,direct}
  })
  const missing=table.all?stations.filter(k=>!route(f,'B',k)):[]
  return {missing,reports,ok:!missing.length&&reports.every(r=>r.ok)}
}
const report=r=>r.name+' '+r.via+(r.order?' (fixed)':'')+' '+r.depart+'→'+(r.via.includes('…')?'?':r.time)+'/'+r.deadline+(r.ok?' ✓':'')+(r.log.length?' · '+r.log.join(', '):'')
const summary=f=>'Track '+spent(f)+'/'+grant(f)+' bonds. '+(lines.filter(([e])=>f.tracks[e]).map(([e])=>e+(f.tracks[e]===2?'×2':'')).join(' ')||'No rails.')
const key=stations.map(k=>k+' '+stops[k][0]).join(' · ')+'.'
export function railScene(c){
  const f=c.f,k=f.board,t=timetable[k],{reports,missing,ok}=diagram(f)
  return summary(f)+'\n\n'+t.name+' · '+t.notes+' '+(ok?'Ready for service.':'')+(missing.length?' Still isolated: '+missing.join(' ')+'.':'')+'\n'+
    reports.map(report).join('\n')+'\n\n'+(f.railPage==='times'?'Top train books first. Each line is occupied in both directions for the whole crossing. Double track clears all conflicts. Numbers show departure → arrival / deadline.':key)
}
const pages={office:'Service contracts',select:'Find a station',track:'Lay track',times:'Departure board'}
function restore(c,k){
  const f=c.f,p=f.patterns[k]
  f.tracks={...p.tracks};f.offsets[k]=[...p.offsets];f.order[k]=[...p.order]
  f.dispatch??={}
  f.dispatch[k]={...p.dispatch}
  c.log('The chalk lines follow the faded grooves under the board.')
}
export function railActions(c,add){
  const f=c.f,k=f.board,t=timetable[k],at=f.station
  function button(id,label,hint,effect,group='Permanent way',extra={}){
    add(id,label,{hours:0,group,hint,...extra},effect)
  }
  for(const [page,label] of Object.entries(pages))if(page!==f.railPage){
    button('page'+page,label+(page==='track'?' at '+stops[at][0]:''),'',()=>{f.railPage=page;c.log('A porter turns the book to '+label.toLowerCase()+'.')})
  }
  const d=diagram(f)
  button('run','Run '+t.name,t.notes,()=>{
    if(!f.services[k]){
      f.services[k]=true;c.mark('service'+k,'A working timetable · '+t.name)
      c.xp('craft',2);c.give('coin',k===2?14:7);c.log(t.debut)
      if(!f.tickets){f.tickets=true;c.give('oxPass');c.log('Your pass is good between any connected stations. Lay or lift rails here to change the service.')}
      if(f.services.every(Boolean)){c.mark('marshal','Marshal of the ox railways');c.give('gem',2)}
    }
    f.patterns[k]={tracks:{...f.tracks},offsets:[...f.offsets[k]],order:[...f.order[k]],dispatch:{...f.dispatch?.[k]}}
    if(!f.relay&&d.reports.some(r=>r.order&&r.via!==r.direct?.via)){
      f.relay=true
      c.mark('relay','Brought a train in on time by the long way round')
      c.log('The pointsman gives you a key to the little white box at the end of every platform. Inside each box is a tiny copy of the ox built of wire. Touch a line on its back and somewhere far away a whistle blows. You can now recall filed layouts from any station they serve.')
    }
    c.log('All trains on time. The clerk files a fresh drawing of this scheme. Track allowance '+grant(f)+'.')
  },'Permanent way',{hours:4-works(c,'signal'),disabled:d.ok?'':'Resolve the late, missing or isolated trains.'})
  if(f.railPage==='office'){
    timetable.forEach((s,i)=>button('table'+i,s.name+(f.services[i]?' · awarded':''),s.runs.map(([e,t])=>e+' by '+t).join(', '),()=>{
      f.board=i;c.log(s.notes+' Current routes stay in place.')
    },'Board of trade'))
    if(f.patterns[k])button('pattern','Relay the last certified layout','Replaces current lines and this timetable.',()=>restore(c,k))
    if(spent(f))button('liftAll','Lift all track · recover '+spent(f)+' bonds','Start a fresh network. Filed layouts and dispatch orders stay in the book.',()=>{
      f.tracks={}
      c.log('The clerk takes an india rubber to the ox. All twelve stations stand alone.')
    },'Recover track')
    if(!f.fund)button('fund','Put in four bonds','Buy four more track bonds. Free with a surveyor’s chain or local carriage stop.',()=>{
      f.fund=true;c.log('The company secretary cuts his unlit cigar in two and gives you half.')
    },'Finance',{cost:c.has('atPass')||works(c,'road')?{}:{coin:6}})
    button('schedule','Consult the company secretary','Pricing, travel, timetables and grants.',()=>{
      if(!f.relay)c.log('“Two trains fighting over one line? Build a way round. Look on the departure board for diversions. Get one through on a different route and they’ll let you work the points from the platform.”')
      c.log('“Start at Lay track. Try the Borough–Mill direct line, then Mill–Junction. The shift trains will meet head on. Double the direct line.”\n\nBuild on either end. Lift for a full refund. Each new service earns four bonds, each bridge medal and each completed barge order earns one, feeding the towns earns three. A rail certificate opens the corresponding cut. Steep lines cost three extra until Heeltap runs.\n\nA train takes the quickest path ignoring traffic. Higher names on the board book their whole trip before the next name starts. A train will wait at a station for a free line. You can move any train to the top, change its departure or alter the network. Contracts remember the last successful layout.')
    },'Finance')
    return
  }
  if(f.railPage==='select'){
    stations.forEach((s,i)=>button('choose'+s,s+' · '+stops[s][0],'Lines to '+from(s).map(([e])=>stops[other(e,s)][0]).join(', '),()=>{
      f.station=s;f.railPage='track';c.log('The section gang meets you at '+stops[s][0]+'.')
    },i<6?'Lower district':'Uplands and beyond'))
    return
  }
  if(f.railPage==='times'){
    for(const {i,name,depart,via,order,direct,deadline} of d.reports){
      const next=(depart+1)%4
      button('retime'+i,name+' · depart at '+next,'Cycle bells 0–3. '+(via.includes('…')?'Line incomplete.':codes(via)),()=>{
        f.offsets[k][i]=next;c.log('The clerk resets the minute hand on the '+name+' clock.')
      },'Set departure')
      if(i!==f.order[k][0])button('first'+i,'Give priority to '+name,'Book this train before all others.',()=>{
        f.order[k]=[i,...f.order[k].filter(n=>n!==i)];c.log('The clerk slips the '+name+' card into the first slot.')
      },'Dispatch order')
      const choices=alternatives(f,t.runs[i][0],deadline).filter(p=>p.via!==direct?.via)
      const index=choices.findIndex(p=>p.via===order)
      const pin=order&&index<0?null:choices[index+1]
      if(order||pin)button('divert'+i,name+' · '+(pin?'fix route '+pin.via:'take fastest route'),
        pin?codes(pin.via)+' · '+pin.time+' bells before waits. Cycle through detours to return to automatic routing.':'Forget the fixed route and follow the fastest line again.',()=>{
          const orders=(f.dispatch??={})[k]??={}
          if(pin)orders[i]=pin.via
          else delete orders[i]
          c.log(pin?'The pointsman repeats your order. “'+name+' by way of '+codes(pin.via)+'.”':'The pointsman takes down the flag for '+name+'.')
        },'Diversions')
    }
    return
  }
  for(const link of from(at)){
    const [e,,duration,cut]=link,dest=other(e,at),n=f.tracks[e]||0
    const cost=!n?price(f,link):n===1?2:0
    const hint=duration+' bells.'+(cut===-1&&!f.motors[2]?' Includes 3 for rack rail.':'')
    if(n<2)button('line'+e,(n?'Double ':'Build ')+e+' · '+codes(e)+' ('+cost+')',hint,()=>{
      f.tracks[e]=n+1;c.log('The gang swings sledgehammers in pairs. '+codes(e)+(n?' open both ways.':' ready for traffic.'))
    },'Gang at '+stops[at][0],{disabled:cut>=0&&f.bridges[cut]!==2?'Prove '+cuts[cut]+' for rail.':spent(f)+cost>grant(f)?'Lift a line or earn more bonds.':''})
    if(n)button('lift'+e,'Lift '+e+' · recover '+(n===2?2:price(f,link)),n===2?'Return to single track.':'Close this line.',()=>{
      f.tracks[e]--;c.log('The spikes come up with a shower of rust.')
    },'Recover track')
    button('follow'+e,'Move gang to '+dest+' · '+stops[dest][0],hint,()=>{f.station=dest;c.log('The gang collars a passing dray.')},'Adjacent stations')
  }
}
export function ride(c,add){
  const f=c.f
  if(!f.tickets)return
  const s=stations.find(k=>stops[k][1]===c.at)
  if(!s)return
  const layouts=f.relay?f.patterns.map((p,i)=>p&&from(s).some(([e])=>p.tracks[e])?i:-1).filter(i=>i>=0):[]
  if(!layouts.length&&!from(s).some(([e])=>f.tracks[e]))return
  if(f.riding!==s){
    add('tickets','Consult the ox railway map',{group:'Ox railway',hours:0},()=>{
      f.riding=s;c.log('You fold the map to the '+stops[s][0]+' district. '+(from(s).some(([e])=>f.tracks[e])?'Fast trains serve every connected station.':'The lines are up. Open the white box to call them back.'))
    })
    return
  }
  add('close','Fold the railway map',{group:'Ox railway',hours:0},()=>{f.riding='';c.log('You slip the map into your coat.')})
  for(const i of layouts){
    const p=f.patterns[i]
    if(lines.every(([e])=>(p.tracks[e]||0)===(f.tracks[e]||0)))continue
    const serves=stations.filter(k=>k!==s&&route(p,s,k)).map(k=>stops[k][0])
    add('relay'+i,'Recall '+timetable[i].name,{group:'Platform signal box',hours:0,
      hint:'Replace current lines and this timetable. Serves '+serves.join(', ')+'.'},()=>restore(c,i))
  }
  stations.forEach((k,i)=>{
    if(k===s)return
    const r=route(f,s,k)
    if(!r)return
    add('train'+k,'Train to '+c.place(stops[k][1]).name,{group:i<6?'Lower line':'Upper line',hours:Math.ceil(r.time/5),hint:codes(r.via)},()=>{
      c.move(stops[k][1]);f.riding='';c.log('Your ticket comes back bitten clean through by the guard’s little brass jaws. '+codes(r.via)+'.')
    })
  })
}
