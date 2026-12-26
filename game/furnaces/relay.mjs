// A relay has one sensor and two outgoing wires. A leading * holds the
// current instruction for another stroke. Relays are acyclic in a single
// stroke, so an arbitrarily long run still costs at most six tests per bath.
import {tile,offset,well,income,sites,dirs,gap} from './burn.mjs'

import {target} from './express.mjs'
const letters='ACDGTW'
const simple='FBJLRPHVISXY'
const names='WALL WELL HOT LOW FULL DRY VENT GARDEN NEW BELL PAIR CLEAR BUSY NORTH EAST SOUTH WEST READY REQUEST LOADED'.split(' ')
export const standard='A D4 P *F, C A4 P *B, D WALL R F, G PAIR P *I, T HOT V F, W WELL P I'
export const relay=k=>letters.includes(k)
export function test(f,v,q){
  const t=tile(f,v.pos),other=f.crew.find(w=>w!==v)
  const p=offset(v.pos,v.d)
  if(q==='WALL')return !p||tile(f,p)==='#'||p===other?.pos
  if(q==='WELL')return well(t)||t==='='&&f.roots
  if(q==='HOT')return v.p>=6
  if(q==='LOW')return v.p<=2
  if(q==='FULL')return v.w===(v.shoe==='tank'?5:3)
  if(q==='DRY')return v.w===0
  if(q==='VENT')return t==='+'
  if(q==='GARDEN')return t==='='
  if(q==='NEW')return sites.includes(t)&&!f.round.includes(t)
  if(q==='BELL')return t==='n'||t==='t'
  if(q==='PAIR')return other&&('nt'.includes(tile(f,other.pos)))&&('nt'.includes(t))
  if(q==='BUSY')return other&&!other.broken&&other.play&&other.pc<other.tape.length
  if(q==='CLEAR')return !other||gap(v.pos,other.pos)>1
  if(q==='READY')return other&&other.p+income(f,other.pos)>=3&&other.w>0&&!other.broken
  if(q==='REQUEST')return !!f.express&&v.pos===target(f)
  if(q==='LOADED')return f.express?.carrier===v.name
  return q===v.pos||q===dirs[v.d].toUpperCase()
}
export function compile(text){
  const code={}
  for(const line of text.toUpperCase().trim().split(/[,;\n]+/)){
    const [k,q,yes,no,extra]=line.trim().split(/\s+/)
    if(k?.length!==1||!relay(k)||extra||!no)return 'Write four fields, for example A D4 P *F.'
    if(code[k])return 'Two settings for '+k+'.'
    if(!names.includes(q)&&!(/^[A-G][1-7]$/).test(q))return 'Unknown sensor '+q+'.'
    if(![yes,no].every(t=>t&&/^\*?[A-Z]$/.test(t)&&(letters+simple).includes(t.at(-1))))return 'Bad wire on '+k+'.'
    code[k]=[q,yes,no]
  }
  function check(k,path){
    if(!relay(k))return ''
    if(path.includes(k))return 'A wire leads back to '+k+'. Hold with * instead.'
    if(!code[k])return 'Set relay '+k+' too.'
    return check(code[k][1].at(-1),path+k)||check(code[k][2].at(-1),path+k)
  }
  for(const k of Object.keys(code)){const err=check(k,'');if(err)return err}
  return code
}
export function wire(f,v,k){
  let repeat=false
  for(let i=0;i<6&&relay(k);i++){
    const rule=v.wires?.[k]
    if(!rule)return {error:'Set relay '+k+' under Signal box.'}
    const op=rule[test(f,v,rule[0])?1:2]
    if(op.startsWith('*'))repeat=true
    k=op.at(-1)
  }
  return {k,repeat}
}
export function relayScene(f,v){
  const current=names.filter(s=>test(f,v,s))
  const set=v.wires||{}
  return v.name+' at '+v.pos+' · active sensors '+(current.join(', ')||'none')+
    '\n'+(Object.entries(set).map(([k,[q,a,b]])=>k+' · if '+q+' then '+a+' else '+b+' → '+(test(f,v,q)?a:b)).join('\n')||'No wires fitted.')+
    '\n\nWrite one rule per relay, separated by commas. A D4 P *F means “at D4 pump, otherwise step forward and try A again”. Put A on your roll. A wire may call another relay. * holds the read head for the next stroke.\nSensors · '+names.join(' ')+' or any square like C7.'
}
export function relayActions(c,add,v){
  const group='Signal box'
  add('wire','Set the relay board',{group,hours:0,input:{label:'Relay, sensor, yes, no · use spaces. Separate rules with commas.',initial:v.source||standard,limit:180},hint:'A C D G T W can replace levers in your roll. Setting the board replaces all rules for this bath.'},s=>{
    const result=compile(s)
    if(typeof result==='string'){c.log(result+' The old settings remain.');return}
    v.wires=result;v.source=s
    c.log('The needle tests each wire. Each relay reads the ground and both gauges afresh before a stroke.')
  })
  add('legend','Read the sensor plate',{group,hours:0},()=>{
    c.log('WALL · rift, edge or consort ahead. WELL · full refill here. VENT · hot flue. GARDEN · planted. NEW · address still needed this round. EAST and so on · facing.\nHOT · at least 6 pressure. LOW · at most 2. FULL and DRY read your water. BELL · standing on one. PAIR · both on bells. CLEAR · apart by more than one. BUSY · other roll running. READY · consort has water and can afford a pump. REQUEST · express destination. LOADED · carrying the express.')
  })
  add('shuttle','Fit the Bread Street shuttle',{group,hours:0,hint:'Replace rules and roll with a return service. Start at A4 facing east. Loop A C until parked.'},()=>{
    v.source=standard;v.wires=compile(standard);v.tape='AC';v.play=true;v.pc=0;v.loop=true;v.auto=true
    c.log('A carries water to D4. C backs up to A4 for a refill and flour for the bakery. Each sack delivered earns bread. Try on paper before setting out. The baths wait for a run command or the clock weight.')
  })
}
