// All units refer to a single bell. Heads are measured from the foot of the
// town, pressures from each doorstep. This model is intentionally discrete.
// One parent per pipe makes the water's provenance unambiguous. Service
// order affects volume but never pressure, even on a dry branch.
export const ward=[
  {name:'Cradle',h:9,want:2,q:0,street:'The hospice keeps a plum stone in each cup. It rattles when the cup is empty.'},
  {name:'Folds',h:6,want:3,q:0,street:'Thin partitions of sailcloth divide the old wool hall into eighty-six family rooms. The taps are in the old auction boxes.'},
  {name:'Kilns',h:3,want:2,q:2,street:'The potters turn their plates upside down. It keeps off the ash. The children make a whole second town with the trimmings.'},
  {name:'Steps',h:0,want:2,q:1,street:'A low landing where the drovers wash down their animals and get their boots off. Anything gritty enough to take dung off a hoof.'},
  {name:'Jacks',h:7,want:2,q:1,street:'Seven cranes lean over a flue full of wind. Their water engines need two marks of pressure to start.'},
  {name:'Broth',h:2,want:3,q:0,street:'The kitchen runs the length of a street. They light a fresh fire every day under a pot last taken off the hook in the reign of King Lo.'}
]
export const grades=['clear','grit','salt']
export const pipe={
  elm:{name:'Elm',b:1,loss:1,cap:3,proof:4},
  clay:{name:'Tile',b:2,loss:2,cap:6,proof:6},
  hoop:{name:'Hooped iron',b:4,loss:1,cap:8,proof:14},
  cloth:{name:'Wax sleeve',b:0,loss:2,cap:2,proof:2},
  shell:{name:'Shell vault',b:3,loss:0,cap:7,proof:9}
}
export const kit={
  bare:{name:'Bare',b:0,text:'Pass on head and quality.'},
  bed:{name:'Sand bed',b:1,text:'Improve one grade for 1 head. Salt becomes grit.'},
  lift:{name:'Ram',b:2,text:'Raise head by 5. Limit this line to 3.'},
  vent:{name:'Break tank',b:1,text:'Clamp pressure to 1 before checking strength. The drop is lost to all branches.'},
  wheel:{name:'Mill wheel',b:2,text:'Spend 3 head before testing strength. Each measure driven through turns the public shaft once.'},
  still:{name:'Sun still',b:2,text:'Any water runs clear. Lose 2 head and limit the line to 4.'},
  iris:{name:'Iris',b:1,text:'Clamp pressure to the pipe’s proof, preserving more head for branches.'}
}
export const climate=[
  {name:'Market',text:'Usual draw. The snow line is high.'},
  {name:'Homecoming',text:'One more at Folds. The carts bring uncles and their instruments.',extra:{1:1}},
  {name:'Dust',text:'Snow down to 4. One more at Steps.',snow:4,extra:{3:1}},
  {name:'Freshet',text:'Beck up 2 head. Grit in Snow. Clean the intake or filter downstream.',beck:8,cloud:1},
  {name:'Long fire',text:'Kilns need 4, Jacks need 3. Pickle up 2 head.',extra:{2:2,4:1},pickle:13},
  {name:'Christening',text:'One more at Cradle and Broth. Snow gives 8.',extra:{0:1,5:1},snow:8}
]
export const blank=()=>({src:null,type:'elm',kit:'bare',shut:false})
export const number=f=>f.open?6:4
export const weather=f=>climate[f.open?f.bell%6:[0,2,3][f.bell%3]]
export const headName=s=>typeof s==='number'?ward[s].name:s||'None'
export const qty=(f,i)=>ward[i].want+(weather(f).extra?.[i]||0)+(f.dry[i]===2?1:0)
export const minPressure=(f,i)=>i===4&&f.project[4]!=='tread'?2:0
export const lineCost=l=>l.src===null?0:(typeof l.src==='string'?3:0)+pipe[l.type].b+kit[l.kit].b
export const total=p=>p.lines.reduce((v,l)=>v+lineCost(l),0)
export const budget=f=>(f.open?22:16)+(f.project[2]==='bank'?3:0)+(f.underwrite?2:0)
export const teams=f=>1+Number(!!f.school)+Number(f.end==='home')
export function initial(){
  return {lines:['Snow',null,'Beck',2,null,null].map((src,i)=>({...blank(),src,type:i===2?'clay':'elm'})),
    order:[0,1,2,3,4,5],crew:[-1,-1,-1],barrel:-1,gate:0}
}
export const deep=p=>JSON.parse(JSON.stringify(p))
// True for every proposed feed which would eventually return to its own inlet.
export function loop(p,i,k){
  while(typeof k==='number'){
    if(i===k)return true
    k=p.lines[k].src
  }
  return false
}
// A cutting is copied on grafting. Replanting the nursery later leaves this
// main intact. This is the only cross-module interpretation of a rib word.
export function reedSource(code){
  const n=x=>code.split(x).length-1
  return {h:5+2*n('O')+n('K'),left:2+2*n('G')+n('B')+n('W'),q:Math.max(0,2-n('L')-n('W'))}
}
export function feeds(f){
  const w=weather(f), clear=f.plan.crew.slice(0,teams(f)).includes(-2)
  const src={
    Snow:{h:13,left:w.snow||6,q:w.cloud||0},
    Beck:{h:w.beck||6,left:8,q:1},
    Pickle:{h:w.pickle||11,left:7,q:2}
  }
  if(f.reed)src.Reed=reedSource(f.reed.code)
  if(f.end==='sky')src.Roof={h:10,left:4,q:0}
  if(!f.open)delete src.Pickle
  if(f.project[1]==='catch')src.Snow.left+=2
  if(f.project[5]==='skim')src.Beck.q=0
  for(const s of Object.values(src)){
    s.max=s.left
    if(clear)s.q=Math.max(0,s.q-1)
  }
  return src
}
export function project(f){
  const p=f.plan,n=number(f),s=feeds(f),w=[]
  function trace(i){
    if(w[i])return w[i]
    const l=p.lines[i],t=pipe[l.type],a=l.src,need=qty(f,i)
    const row=w[i]={need,got:0,port:0,raw:0,passing:0,leak:0,root:null,path:[],fault:'',cap:t.cap+(l.type==='elm'&&f.project[2]==='joint'?1:0),shut:l.shut}
    if(a===null){row.fault='unlaid';return row}
    const up=typeof a==='number'?trace(a):s[a]
    if(up.fault){row.fault='cut at '+headName(a);return row}
    row.root=up.root||a
    row.path=[...up.path||[],i]
    row.h=up.h-t.loss
    row.q=up.q
    const proof=t.proof+(l.type==='elm'&&f.project[2]==='joint'?2:0)
    switch(l.kit){
      case 'bed':row.h--;row.q=Math.max(0,row.q-1);break
      case 'still':row.h-=2;row.q=0;row.cap=Math.min(row.cap,f.project[5]==='steam'?6:4);break
      case 'lift':row.h+=5;row.cap=Math.min(row.cap,3);break
      case 'wheel':row.h-=3;break
      case 'vent':row.h=Math.min(row.h,ward[i].h+1);break
      case 'iris':row.h=Math.min(row.h,ward[i].h+proof);break
    }
    row.p=row.h-ward[i].h
    if(row.p<0)row.fault='low by '+(-row.p)
    else if(row.p>proof){row.fault='burst '+row.p+' > '+proof;row.burst=true}
    return row
  }
  for(let i=0;i<n;i++)trace(i)
  // Draw whole orders in priority order, stopping at the narrowest pipe.
  function draw(row,amt){
    const supply=s[row.root]
    const moved=Math.min(amt,supply.left,...row.path.map(j=>w[j].cap-w[j].passing))
    supply.left-=moved
    for(const j of row.path)w[j].passing+=moved
    return moved
  }
  let spill=0,turns=0,served=0
  for(const row of w)if(row.burst){row.leak=draw(row,2);spill+=row.leak}
  for(const i of p.order){
    if(i>=n)continue
    const r=w[i],crew=p.crew.slice(0,teams(f)).filter(j=>i===j).length
    r.port=Math.min(r.need,crew*(f.project[1]==='yoke'?3:2)+(p.barrel===i?f.reserve:0)+(i===3&&p.gate<0&&f.lake>0?2:0)+(i===3&&f.project[3]==='gutter'?spill:0))
    r.got=r.port
    if(!r.fault&&!r.shut){
      r.raw=draw(r,r.need-r.port)
      if(r.q<=ward[i].q)r.got+=r.raw
      if(r.got<r.need){
        const j=r.path.find(j=>w[j].cap===w[j].passing)
        r.hold=r.raw>0&&r.q>ward[i].q?grades[r.q]+' refused':!s[r.root].left?r.root+' empty':j!=null?ward[j].name+' full':'short'
      }
    }
    r.motor=minPressure(f,i)===0||(!r.fault&&r.p>=minPressure(f,i)&&r.raw>0)
    r.good=r.got===r.need&&r.motor
    if(r.good)served++
  }
  for(let i=0;i<n;i++)if(p.lines[i].kit==='wheel'&&!w[i].fault)turns+=w[i].passing
  const surplus=Object.values(s).reduce((t,src)=>t+(src.q===0?src.left:0),0)
  const gate=p.gate===1&&surplus>0?1:p.gate<0&&f.lake>0?-1:0
  const lake=Math.max(0,Math.min(3,f.lake+gate+Number(spill>0)))
  const reserve=Math.min(f.project[0]==='shelf'?4:2,(p.barrel>=0?0:f.reserve)+surplus-Math.max(gate,0)+(f.end==='run'?2:0))
  if(f.project[4]==='drum'&&w[4]?.good)turns+=w[4].raw
  return {w,s,spill,turns,served,surplus,gate,lake,reserve}
}
export function status(r){
  if(r.good)return r.fault?'served by hand, '+r.fault:'served'
  return r.fault||(r.shut?'tap shut':r.hold||(!r.motor?'engine stalled':'short'))
}
