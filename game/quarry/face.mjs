// The same coordinates serve as a stone face, reusable saw template and floor plan.
// A rectangle is [left, top, width, height], zero based. Room numbers read across
// by their top left corners. A saved plan never changes under the player's feet.
export const faces=[
  {name:'The Fold',grid:['BBBRRR','BBBRRR','CCCCCC','CCCCCC'],winds:[''],text:'A blunt end to a very long hill. Four generations of mothers have painted the same danger sign on it.'},
  {name:'Ninepins',grid:['BBCCRR','BBCCRR','RRBBCC','RRBBCC'],winds:['','x','xy','y'],text:'Under the soil, perfectly square sugar teeth. They turn over in their sleep.'},
  {name:'Parson',grid:['BBBBBB','BBBBBB','CCCRRR','CCCRRR'],winds:['','y'],text:'The black bed lies under the other two on the way back from church.'},
  {name:'Garter',grid:['CCCCCC','RRRRRR','BBBBBB','RRRRRR'],winds:['','y'],text:'Four ribbons of stone. The red comes off on your fingers for a week.'},
  {name:'Sailor’s Knot',grid:['BBBRRR','BB*RRR','C**BRR','CCCBBB'],winds:['','x','y','xy'],text:'Star points take the colour of any single stone you cut them with. Alone, they harden white.'},
  {name:'The Bedsheet',grid:['CCCCCC','CCCCCC','CCCCCC','CCCCCC'],winds:[''],text:'Bedding as fine as a goose feather. Underground, visitors complain of snow blindness.'},
  {name:'Parish Common',grid:['******','******','******','******'],winds:[''],text:'An entire hill of star points. Rub a single colour on the master tooth to seed the whole face.'},
  {name:'District rubbing',grid:['......','......','......','......'],winds:['','xy'],text:'The rescue school sends a relief in iron dust. Every other pass comes back end for end.'},
]
export const blank=()=>[[0,0,6,4]]
export const letters='ABCDEF'
const corner=(x,y)=>letters[x]+(y+1)
export function address([x,y,w,h]){
  return corner(x,y)+(w*h>1?'–'+corner(x+w-1,y+h-1):'')
}
export const byCorner=(a,b)=>a[1]-b[1]||a[0]-b[0]
export const area=r=>r[2]*r[3]
export function touches(a,b){
  const span=i=>Math.min(a[i]+a[i+2],b[i]+b[i+2])-Math.max(a[i],b[i])
  return (span(0)===0&&span(1)>0)||(span(1)===0&&span(0)>0)
}
export function cut(plan,i,axis,n,gang=false){
  const result=[]
  for(const [j,r] of plan.entries()){
    if((i!==j&&!gang)||n<=r[axis]||n>=r[axis]+r[axis+2]){result.push(r);continue}
    const a=r.slice(),b=r.slice()
    a[axis+2]=n-r[axis]
    b[axis]=n
    b[axis+2]-=a[axis+2]
    result.push(a,b)
  }
  return result.sort(byCorner)
}
export function flip(plan,wind){
  if(!wind)return plan
  return plan.map(([x,y,w,h])=>[wind.includes('x')?6-x-w:x,wind.includes('y')?4-y-h:y,w,h]).sort(byCorner)
}
export const facing=(bed,count)=>faces[bed].winds[count%faces[bed].winds.length]
export const heading=w=>({'':'upright',x:'left for right',y:'upside down',xy:'half turn'})[w]
export function gridAt(bed,count,paper=null){
  const wind=facing(bed,count)
  const rows=(bed===7&&paper?paper:faces[bed].grid).map(row=>wind.includes('x')?[...row].reverse().join(''):row)
  return wind.includes('y')?rows.reverse():rows
}
export const kinds={B:'black',R:'red',C:'chalk'}
const shapes={1:'sett',2:'bar',4:'pier',6:'drum'}
export const title=k=>k==='fill'?'chip':kinds[k[0]]+' '+shapes[k[1]]
export const unit=(k,n)=>n+' '+title(k)+(n===1?'':'s')
export const list=b=>Object.entries(b).filter(([,n])=>n>0).map(([k,n])=>unit(k,n)).join(', ')||'empty'
export const sum=b=>Object.values(b).reduce((a,n)=>a+n,0)
export const merge=(b,delta,factor=1)=>{
  for(const [k,n] of Object.entries(delta))b[k]=(b[k]||0)+factor*n
  return b
}
export const has=(b,need)=>Object.entries(need).every(([k,n])=>(b[k]||0)>=n)
export const missing=(b,need)=>Object.fromEntries(Object.entries(need).map(([k,n])=>[k,n-(b[k]||0)]).filter(([,n])=>n>0))
export function assay(grid,r,limit){
  const [x,y,w,h]=r, n=w*h
  const stone=[...new Set(grid.slice(y,y+h).map(row=>row.slice(x,x+w)).join('').replaceAll('*',''))]
  const hue=stone.length>1?'':stone[0]||'C'
  const bad=!hue?'mixed':n>limit?'too heavy':''
  if(bad)return {hue,goods:{fill:n},bad}
  const size=n===1?1:Math.min(w,h)===1?2:n===4?4:6
  const goods={[hue+size]:Math.floor(n/size)}
  if(n%size)goods.fill=n%size
  return {hue,goods,bad}
}
export function evaluate(grid,plan,limit=6,speed=4,hands=4){
  const blocks=plan.map(r=>assay(grid,r,limit))
  const goods=blocks.reduce((b,row)=>merge(b,row.goods),{})
  // Internal cuts account for all perimeter beyond the outside half perimeter.
  const kerf=plan.reduce((n,r)=>n+r[2]+r[3],-10)
  const time=1+Math.ceil(kerf/speed)+Math.ceil(plan.length/hands)
  return {goods,kerf,time,blocks}
}
export const marks='123456789ABCDEFGHIJKLMNO'
export function plot(plan){
  const rows=Array.from({length:4},()=>Array(6))
  plan.forEach(([x,y,w,h],i)=>{
    for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)rows[b][a]=marks[i]
  })
  return rows.map(row=>row.join('')).join(' / ')
}
// Each apprentice layout is also achievable with the ordinary saw.
export const patterns={
  fold:[[0,0,3,2],[3,0,3,2],[0,2,3,2],[3,2,3,2]],
  piers:Array.from({length:6},(_,i)=>[(i%3)*2,i<3?0:2,2,2]),
  bars:Array.from({length:4},(_,i)=>[0,i,6,1]),
  open:blank()
}
export const initial={
  bed:0,turn:faces.map(()=>0),plan:blank(),undo:[],aim:0,gang:false,
  plates:[null,null,null,null,null,null],page:0,follow:false,tint:'C',survey:null,folio:0
}
export function change(f,plan){
  f.undo=[...f.undo.slice(-23),f.plan]
  f.plan=plan
  f.aim=0
  f.page=0
}
export function drawing(c,add,preview){
  const f=c.f,plan=f.plan,r=plan[f.aim]
  const draw=(id,label,hint,effect,group='Drawing board')=>add(id,label,{group,hours:0,hint},effect)
  const maps=c.state.flags.stone?.bell?.maps||{}
  const sites=Object.keys(maps)
  if(f.menu==='surveys'){
    if(sites.length>6)draw('folio','Next district rubbings','Six per page.',()=>{f.folio=(f.folio+1)%Math.ceil(sites.length/6);c.log('The iron dust shifts as you turn the page.')})
    for(const id of sites.slice(f.folio*6,f.folio*6+6)){
      draw('survey'+id,c.place(id).name,maps[id].join(' / ')+'. The hill turns end for end on each pass.',()=>{
        f.bed=7;f.survey={site:id,paper:maps[id].slice()};f.menu='face'
        c.log('The shape of '+c.place(id).name+' rises in the dust. Take a hole from here to the Air Parish for a second shelter on its rescue drill.')
      },'District rubbings')
    }
    return
  }
  if(f.menu==='seams'){
    if(sites.length)draw('maps','District rubbings · '+sites.length,'Work the beds from the Bell House at Copper Delve.',()=>{f.menu='surveys';f.folio=0;c.log('Tupp’s iron filings are beginning to stir.')})
    faces.slice(0,7).forEach(({name,text,winds},bed)=>(bed!==6||f.lit.includes('charter'))&&draw('bed'+bed,name,gridAt(bed,f.turn[bed]).join(' / ')+' · '+winds.length+' position'+(winds.length===1?'':'s')+'. '+text,()=>{
      f.bed=bed;f.menu='face';c.log(text)
    },'Moving faces'))
    return
  }
  if(f.bed===6)for(const [key,name] of Object.entries(kinds))if(key!==f.tint){
    draw('tint'+key,'Rub in '+name,'Change the colour of all star points for future orders.',()=>{
      f.tint=key;c.log('A single touch of '+name+' passes through the whole face.')
    },'Master tooth')
  }
  if(f.menu==='plates'){
    f.plates.forEach((p,i)=>{
      if(p)draw('read'+i,'Trace '+p.name,plot(p.plan),()=>{
        change(f,p.plan);f.menu='face';c.log('The charcoal rubs through onto your paper.')
      },'Patterns')
      add('save'+i,(p?'Replace '+p.name:'Save in slot '+(i+1)),{hours:0,group:'Cut a stencil',hint:'Keep these rectangles. Jobs already queued use separate copies.',input:{label:'Stencil name',initial:p?.name||faces[f.bed].name+' '+(i+1),limit:22}},name=>{
        f.plates[i]={name:name||'Stencil '+(i+1),plan:f.plan}
        f.menu='face';c.log('Ivy rolls the new stencil up in a length of drainpipe.')
      })
    })
    for(const [id,label] of [['fold','Four drums'],['piers','Six piers'],['bars','Four strips'],['open','Uncut face']]){
      draw('form'+id,label,plot(patterns[id]),()=>{change(f,patterns[id]);f.menu='face';c.log('You rule off the apprentice’s pattern.')},'Apprentice patterns')
    }
    return
  }
  if(!f.total&&f.bed===0&&plan.length===1)draw('lesson','Let Ivy mark the first four drums','Bisect the face, then both halves. A full order for the waterworks.',()=>{
    change(f,patterns.fold);c.log('“Two strokes through the middle. When the hill comes, let it do the walking.” Ivy wraps your fingers round the brake to show you how much it shakes.')
  })
  draw('gang',f.gang?'Cut one block at a time':'Cut through the whole face',f.gang?'Limit cuts to your selected block.':'Each line will cross every block in its path.',()=>{
    f.gang=!f.gang;c.log(f.gang?'All saws engaged.':'Ivy slips the dogs off the other saws.')
  })
  if(f.undo.length)draw('undo','Undo last drawing',plot(f.undo.at(-1)),()=>{
    f.plan=f.undo.pop();f.aim=f.page=0;c.log('The paper is thin where you rubbed it.')
  })
  for(const axis of [0,1]){
    const lo=f.gang?0:r[axis],hi=f.gang?(axis?4:6):r[axis]+r[axis+2]
    for(let n=lo+1;n<hi;n++){
      const next=cut(plan,f.aim,axis,n,f.gang)
      if(next.length===plan.length)continue
      const after=preview(next)
      draw('cut'+axis+n,'After '+(axis?'row '+n:'column '+letters[n-1]),list(after.goods)+' · '+after.time+'h',()=>{
        const first=next.findIndex(s=>s[0]===r[0]&&s[1]===r[1])
        change(f,next);f.aim=first;f.page=Math.floor(first/6)
        c.log('You draw a line along the square. '+list(after.goods)+'.')
      },f.gang?'Through cuts':'Cut '+marks[f.aim]+' · '+address(r))
    }
  }
  if(plan.length>1&&!f.gang){
    const {blocks}=preview(plan)
    for(let i=f.page*6;i<Math.min(plan.length,f.page*6+6);i++){
      if(i===f.aim)continue
      const b=blocks[i]
      draw('aim'+i,'Select '+marks[i]+' · '+address(plan[i]),(b.bad?b.bad+' · ':'')+list(b.goods),()=>{
        f.aim=i;c.log('Ivy moves the counter to '+address(plan[i])+'.')
      },'Select a block')
    }
    if(plan.length>6)draw('page','Next six blocks','Wraps back to the first six.',()=>{f.page=(f.page+1)%Math.ceil(plan.length/6);c.log('You shift the rule down the page.')},'Select a block')
  }
}
