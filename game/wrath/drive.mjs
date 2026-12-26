// Pure preview shared by all drives. The window holds one beast out of five.
// Only a living herd can clear a leg, but a finishing stroke beats the attack.
import {dangers,journeys,laws} from './skies.mjs'
import {cardOf,call,teamName} from './herd.mjs'

export const current=s=>journeys[s.route].legs[s.leg]
export const road=s=>dangers[current(s)]
export const count=s=>journeys[s.route].legs.length
export const threat=(s,t=0)=>{
  const p=road(s).pattern
  return p[(s.beat+t)%p.length]+Math.floor((s.beat+t)/6)*2+(s.hard?2:0)
}
const stages=(s,k)=>s.hard?Math.ceil(road(s)[k]*1.25):road(s)[k]
export const aim=s=>[stages(s,'road'),stages(s,'horn')]
export function begin(f,route,hard=false){
  const h=f.herd
  return {
    route,leg:0,beat:0,queue:[...h.team],hard,youth:h.youth,
    hp:32,pace:0,horn:0,last:[],history:[],rest:1,guide:h.guide,
    used:false,vow:false,spark:false,frozen:false,burn:false,pin:false,wing:false,
    double:false,guard:0,wild:false,aid:0,chorus:0,silent:false
  }
}
export function profile(s){
  const d=road(s),[distance,body]=aim(s)
  const lock=d.rule==='dream'&&s.beat%2===1
  const q=s.queue.map((k,i)=>teamName(k,s)+(i===2&&lock?' (asleep)':''))
  const buffs=[s.frozen?'frozen':'',s.double?'double':'',s.pin?'safe':'',s.wild?'stampede ready':'',
    s.guard?'+'+s.guard+' Hide':'',s.wing?'+6 Pace':'',s.burn?'+5 Horn':'',s.aid?'+6 both':'',s.silent?'wards up':''].filter(Boolean)
  return [
    journeys[s.route].name+' · '+(s.leg+1)+'/'+count(s)+' · '+d.name+' · Attack '+threat(s)+', then '+threat(s,1),
    'Life '+s.hp+'/32 · Pace '+s.pace+'/'+distance+' · Horn '+s.horn+'/'+body+' · '+(s.last.map(i=>call[i]).join(' → ')||'No calls yet')+(buffs.length?' · '+buffs.join(', '):''),
    'Front · '+q.slice(0,3).join(', ')+'   /   Waiting · '+q.slice(3).join(', ')+(s.pane?'\nBehind glass · '+teamName(s.pane,s)+' · Clear in '+s.ticks+' or take double the stored loss ('+s.debt+' so far).':''),
    (laws[d.rule]||'')+' Reach either target to move on. Three different calls in a row give +3 Pace, Horn and Hide. Repeat the last to heal 2.'
  ].join('\n\n')
}
function stroke(previous,index,side){
  const s={...previous,queue:[...previous.queue]},k=s.queue.splice(index,1)[0]
  const card=cardOf(k,side,s),rule=road(s).rule
  const star=k==='dawn'?s.youth.star:''
  const last=previous.last.at(-1),same=last===card.t
  const surge=star==='sky'||previous.wild||(rule!=='silence'&&new Set([...previous.last,card.t]).size===3)
  s.queue.push(k)
  s.last=[...s.last,card.t].slice(-2)
  let p=card.p,h=card.h,d=card.d,m=card.m
  if(star==='mine')h+=5
  if(star==='coast'){p+=5;s.queue.unshift(s.queue.splice(-2,1)[0])}
  if(star==='inn'){d+=4;m+=4}
  if(star==='still'){h+=2;p+=2;if(same){h+=4;p+=4}}
  switch(card.rule){
    case 'twin':if(same)p+=4;break
    case 'echo':if(same)h+=5;break
    case 'call':s.queue.push(s.queue.shift());break
    case 'milk':if(surge)m+=3;break
    case 'return':h+=threat(s);break
    case 'spin':s.queue.unshift(s.queue.splice(-2,1)[0]);break
    case 'wish':p+=new Set(previous.last).size*2;h+=new Set(previous.last).size*2;break
  }
  if(rule==='drag')s.queue.unshift(s.queue.pop())
  if(surge){p+=3;h+=3;d+=3;s.chorus++}
  if(same)m+=2
  if(s.aid){p+=6;h+=6}
  if(s.wing)p+=6
  if(s.burn)h+=5
  if(s.double){p*=2;h*=2}
  d+=s.guard
  if(s.frozen)p=Math.min(2,p)
  if(rule==='husk'&&!surge)h=Math.max(0,h-3)
  if(rule==='thirst')m=0
  const [distance,body]=aim(s)
  s.pace+=p;s.horn+=h
  const fast=s.pace>=distance,strong=s.horn>=body
  const clear=fast||strong?(fast&&strong?'both':fast?'pace':'horn'):''
  const blow=clear||s.pin||s.silent?0:Math.max(0,threat(s)-d)
  const toll=clear||s.silent?0:rule==='toll'&&!same?2:rule==='mirror'&&same?4:0
  if(blow&&rule==='pursuit')s.pace=Math.max(0,s.pace-3)
  if(blow&&rule==='wolf'&&!surge)s.horn=Math.max(0,s.horn-3)
  s.frozen=rule==='frost'&&blow>0
  let loss=blow+toll,glass=''
  // The window catches life loss, not the effects of being struck, e.g. frost.
  if(s.pane){
    s.debt+=loss
    loss=0
    if(clear||--s.ticks===0){
      loss=clear?0:2*s.debt
      glass=(clear?'window clears':'glass breaks, lose '+loss)+' · '+teamName(s.pane,s)+' returns'
      s.queue.unshift(s.pane)
      s.pane=''
    }else glass='stored '+s.debt+' · '+s.ticks+' to clear'
  }
  s.hp=Math.max(0,Math.min(32,s.hp+m)-loss)
  s.double=s.wild=s.wing=s.burn=s.pin=s.silent=false
  s.guard=s.aid=0
  s.beat++
  const hint=[
    call[card.t]+(surge?' stampede':same?' repeat':''),
    'Pace → '+s.pace,'Horn → '+s.horn,'Life → '+s.hp+(glass?' · '+glass:''),
    clear==='both'?'both targets':clear==='pace'?'pass by':clear==='horn'?'break through':s.hp?'Next · '+s.queue.slice(0,3).map(k=>teamName(k,s)).join(', '):'herd scatters'
  ].join(' · ')
  return {s,k,card,clear,surge,same,hint,id:'drive'+index+side,label:teamName(k,s)+' · '+card.name}
}
export function moves(s){
  const max=road(s).rule==='dream'&&s.beat%2?2:3
  const out=[]
  for(let i=0;i<max;i++)for(let j=0;j<2;j++)out.push(stroke(s,i,j))
  return out
}
export function advance(s,outcome){
  const fast=outcome==='pace',both=outcome==='both'
  // A fast passage restores life. A breach leaves the calls in the air
  // and a wall of dust against the opening attack. A true crossing does both.
  return {
    ...s,history:s.history.concat(outcome),leg:s.leg+1,pace:0,horn:0,beat:0,
    hp:Math.min(32,s.hp+(fast||both?7:2)),last:fast?[]:s.last,guard:fast?0:6,frozen:false
  }
}
export function support(s,key){
  const next={...s,queue:[...s.queue]}
  switch(key){
    case 'pane':next.pane=next.queue.pop();next.ticks=3;next.debt=0;break
    case 'house':{
      const best=Math.max(s.pace,s.horn),[p,h]=aim(s)
      next.pace=Math.min(p-1,best);next.horn=Math.min(h-1,best)
      break
    }
    case 'M':next.pin=true;break
    case 'Z':next.queue.unshift(...next.queue.splice(-2));next.wing=true;break
    case 'O':next.wild=true;break
    case 'B':next.queue.unshift(next.queue.pop());next.hp=Math.min(32,s.hp+6);break
    case 'F':next.aid=6;break
    case 'lone':next.hp=Math.min(32,s.hp+8);break
    case 'ash':next.burn=true;next.pin=true;break
    case 'wheel':next.double=true;break
    case 'mace':next.horn=Math.min(aim(s)[1]-1,s.horn+10);break
    case 'flood':next.hp=Math.min(32,s.hp+12);next.guard+=6;break
    case 'spark':next.silent=true;next.queue.reverse();break
    case 'camp':next.hp=Math.min(32,s.hp+10);next.last=[];next.rest=0;break
  }
  return next
}
