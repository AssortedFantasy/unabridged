// Marguerite walks two parallel rails. Positions increase towards the head.
// In quarter-pitch units, a rail with load n and feet a,b supports any
// moment in [na,nb]. Lift one foot and the interval shrinks to a point.
export const rails=['Blue','Red']
export const legs=['Blue rear','Blue front','Red rear','Red front']
export const bearings=['even','blue','red']
export const carry=()=>({x:1,lean:0,feet:[0,2,0,2],calls:[],steps:0,jack:0,sail:0})
export const signed=n=>n>0?'+'+n:String(n)
export const pin=(j,n)=>(j<2?'B':'R')+n
const loads=[2,3,1]
export const meets=(road,s)=>s.x===road.end&&road.stops.every(stop=>s.calls.includes(stop))
export const on=(n,p)=>p[0]<=n&&n<=p[1]
export const moment=(road,s)=>4*s.x+(road.wind[s.x]||0)+(road.bias||0)
export const span=(s,leg=-1)=>{
  const [a,b,c,d]=s.feet,n=loads[s.lean]
  return [(leg===0?b:a)*n+(leg===2?d:c)*(4-n),(leg===1?a:b)*n+(leg===3?c:d)*(4-n)]
}
export function reach(road,s,j){
  const [rear,front]=s.feet.slice(j&2,(j&2)+2)
  return j%2?[Math.max(s.x-1,rear+1),Math.min(road.end+2,s.x+3)]:
    [Math.max(0,s.x-3),Math.min(s.x+1,front-1)]
}
export function tip(road,s,j=-1){
  const t=moment(road,s),range=span(s,j)
  return on(t,range)?'':t+' outside '+range.join('–')+'. Tips '+(t<range[0]?'back.':'forward.')
}
const gauge=(road,s)=>'Load '+moment(road,s)+' in '+span(s).join('–')+'.'
export function translate(road,s,d){
  const next={...s,x:s.x+d}
  const far=s.feet.findIndex((n,j)=>!on(n,reach(road,next,j)))
  const blocked=far>=0?legs[far]+' out of reach.':tip(road,next)
  return {next,blocked}
}

export function moves(road,s,gear={}){
  const out=[]
  for(const d of [1,-1]){
    if(s.x+d<1||s.x+d>road.end)continue
    const {next,blocked}=translate(road,s,d)
    out.push({id:d>0?'ahead':'astern',label:'Roll '+(d>0?'ahead':'back')+' to '+next.x,next,blocked})
  }
  for(let lean=0;lean<3;lean++){
    if(lean===s.lean)continue
    const next={...s,lean}
    out.push({id:'lean'+lean,label:['Centre tank','Tank to Blue','Tank to Red'][lean],next,blocked:tip(road,next)})
  }
  for(let j=0;j<4;j++){
    const [low,high]=reach(road,s,j),lift=tip(road,s,j)
    for(let n=low;n<=high;n++){
      const from=s.feet[j]
      if(n===from)continue
      const mark=pin(j,n),gap=road.gaps.includes(mark)
      const visits=!s.calls.includes(mark)&&(road.stops.includes(mark)||road.extra===mark)
      const next={...s,feet:s.feet.slice(),steps:s.steps+1}
      next.feet[j]=n
      if(visits)next.calls=s.calls.concat(mark)
      const landing=tip(road,next),sail=!!lift&&s.sail<(gear.sail||0),jack=gap&&s.jack<(gear.jack||0)
      if(sail)next.sail++
      if(jack)next.jack++
      const blocked=gap&&!jack?'Missing pin.':lift&&!sail?'On lifting: '+lift:landing?'On setting down: '+landing:''
      const tools=(sail?' · sail':'')+(jack?' · jack':'')
      out.push({id:'step'+j+'x'+n,leg:j,n,visits,mark,next,blocked,tools,
        label:legs[j]+' '+from+' → '+n+(visits?' · call':'')+(blocked?'':tools)})
    }
  }
  return out
}

export function preview(road,q){
  if(q.blocked)return q.blocked
  const t=q.next
  const rolling=translate(road,t,1)
  return gauge(road,t)+' '+(t.x===road.end?(meets(road,t)?'At the landing.':'Calls still due.'):
    rolling.blocked?'Ahead: '+rolling.blocked:'Can roll to '+(t.x+1)+'.')
}
