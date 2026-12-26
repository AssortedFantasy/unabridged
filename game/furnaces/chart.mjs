// Route search happens only on request. The terrain never changes during
// this search. No pumps, horns, moving partner or use of mist water.
import {dirs,tile,terrain} from './burn.mjs'
import {plan,active} from './boiler.mjs'
import {compile} from './relay.mjs'
function line(f,v,to){
  const obstacle=f.crew[1-f.helm]?.pos
  const cold=v.trim&&v.auto||v.parcel==='ice'&&!v.lined
  const key=w=>w.pos+':'+w.d+':'+w.p
  const seen=new Set([key(v)]),queue=[{w:v,s:''}]
  for(const {w,s} of queue){
    if(w.pos===to)return {s,w}
    if(s.length>=96)continue
    for(const op of 'FBLRJXYVH'){
      const a=plan(f,w,op)
      if(a.why||a.burst||a.w!==v.w||a.pos===obstacle||cold&&a.p>6||seen.has(key(a)))continue
      seen.add(key(a));queue.push({w:{...w,pos:a.pos,d:a.d,p:a.p},s:s+op})
    }
  }
}
export function planner(c,add,v){
  const f=c.f
  if(!f.paid.r&&!f.crew[1]&&!c.done('atlas:finish'))return
  add('chart','Punch a route to a square',{group:'Chart table',hours:0,input:{label:'Destination square',initial:'A4',limit:3},
    disabled:f.crew.some(b=>b!==v&&active(b))?'Park the other roll before tracing a route.':'',
    hint:'Replace this roll. Find a short route from here without pumps, excess heat, mist water or thawing ice. Check the paper trial if you move before starting.'},answer=>{
    const to=answer.toUpperCase()
    if(!/^[A-G][1-7]$/.test(to)||tile(f,to)==='#'||v.pos===to){
      c.log('Choose another landing on the chart, A1 through G7, clear of rifts. The old roll stays in place.');return
    }
    const r=line(f,v,to)
    if(!r){c.log('No clear course from this position with the present pressure limits. The old roll stays in place.');return}
    v.tape=r.s;v.pc=0;v.loop=false;v.play=true
    f.page='rolls'
    c.log('Abba lays a pencil along the grooves. '+r.s+' · '+r.s.length+' strokes to '+to+', '+terrain(f,to)+', facing '+dirs[r.w.d]+' at '+r.w.p+' pressure. Pump by hand on arrival.')
  })
}
function caption(o){
  return o.label+' · '+o.tape+' · '+(o.loop?'loop':'once')+' · '+(o.auto?'regulated':'raw')
}
export function shelfText(f,v){
  return 'A pigeonhole for each season. Store the active roll and its wiring. Both baths can borrow any roll. A borrowed roll starts at the first hole with the saved loop and regulator settings.\n'+
    v.name+' · '+(v.tape||'blank')+'\n'+f.shelf.map((o,i)=>(i+1)+' · '+(o?caption(o):'empty')).join('\n')
}
export function shelf(c,add,v){
  const f=c.f
  for(const [i,o] of f.shelf.entries()){
    if(o)add('loadcard'+i,'Mount '+(i+1)+' · '+o.label,{group:'Borrow',hours:0,hint:caption(o)+' · replaces your roll and wires.'},()=>{
      v.tape=o.tape;v.auto=o.auto;v.loop=o.loop;v.pc=0;v.play=true;v.source=o.source;v.wires=o.source?compile(o.source):{}
      f.page='rolls';c.log('You thread '+o.label+' through the reader on '+v.name+'.')
    })
    if(v.tape)add('savecard'+i,(o?'Replace ':'Store in ')+(i+1)+(o?' · '+o.label:''),{hours:0,group:'Store',
      input:{label:'Name for this roll',initial:o?.label||v.name+' '+v.pos,limit:32},hint:'Keep a copy of the current roll and its wiring.'},answer=>{
      const label=answer||v.name
      f.shelf[i]={label,tape:v.tape,auto:v.auto,loop:v.loop,source:v.source||''}
      c.log('Sim pencils the name on the box. '+label+'.')
    })
  }
}
