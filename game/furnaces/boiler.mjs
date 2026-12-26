import {dirs,income,offset,tile,well,taps,sites,terrain} from './burn.mjs'

import {wire} from './relay.mjs'
export const actions={
  F:['Step forward',3],B:['Back one square',3],L:['Face left',1],R:['Face right',1],
  X:['Crab left',2],Y:['Crab right',2],P:['Pump',3],H:['Heap the grate',-2],V:['Bleed pressure',6],
  J:['Vault two squares',6],I:['Bank the fire',0],S:['Sound the bass horn',4]
}
export function wagon(name,pos,d){
  return {name,pos,d,p:5,w:3,broken:false,shoe:'plain',tape:'',pc:0,play:false,loop:false,auto:true,record:'',copy:false}
}
export const cap=v=>v.shoe==='tank'?5:3
export const limit=v=>v.shoe==='iron'?11:8
export function plate(v){
  return v.name+' at '+v.pos+' facing '+dirs[v.d]+' · '+(v.broken?'BURST':'pressure '+v.p+'/'+limit(v)+' · water '+v.w+'/'+cap(v))+(v.flour?' · flour for D4':'')
}
export function pump(f,v){
  const t=tile(f,v.pos)
  if(well(t))return 'fill to '+cap(v)+(v.pos==='A4'&&f.paid.b&&!v.flour?' · load flour for D4':'')
  if(t==='b'&&v.flour)return 'deliver 1 and flour for bread · two loaves at 5+ final pressure'
  if(sites.includes(t))return 'deliver 1 to '+taps[t][0]
  if(taps[t])return 'ring '+taps[t][0]+' with 1 water'
  if(t==='='&&f.roots)return 'fill from the drinking root to '+cap(v)
  if(t==='=')return 'drain this garden for 1 water'
  return 'spend 1 water · make '+(t==='+'?'a pool (+1)':'a garden (+0)')
}
// Calculate without mutation. Both furnaces see the same terrain and time.
// I closes the air box; it takes no heat. V can always shed surplus safely.
export function plan(f,v,ch){
  const t=tile(f,v.pos),heat=income(f,v.pos)
  const a={ch,pos:v.pos,d:v.d,p:v.p,w:v.w,why:'',detail:'',burst:false}
  if(v.broken&&ch!=='I')a.why='Repair the cracked bath first.'
  if(ch==='I'||a.why)return a
  if(ch==='X'&&!v.jack||ch==='Y'&&!v.harness){a.why='Install the Road Ward gear at the fitting bench.';return a}
  if('FBJXY'.includes(ch)){
    const to=offset(v.pos,ch==='X'?(v.d+3)%4:ch==='Y'?(v.d+1)%4:v.d,ch==='J'?2:ch==='B'?-1:1)
    if(!to||tile(f,to)==='#')a.why='Landing on '+(to?'a rift at '+to:'the edge')+'. Turn or vault.'
    else {a.pos=to;a.detail=to+' '+terrain(f,to)}
  }
  if(ch==='R'||ch==='L'){a.d=(a.d+(ch==='R'?1:3))%4;a.detail='face '+dirs[a.d]}
  if(ch==='P'){
    a.detail=pump(f,v)
    if(well(t)||t==='='&&f.roots)a.w=cap(v)
    else if(t==='='){
      if(v.w>=cap(v))a.why='No room for the drain water.'
      else a.w++
    }else if(v.w>0)a.w--
    else a.why='Dry tank. Pump at the cistern, a pool or a garden.'
  }
  let p=v.p+heat-actions[ch][1]+Number(v.shoe==='slow'&&'FBJ'.includes(ch))
  if(ch==='V')p=Math.max(0,p)
  if(p<0&&!a.why)a.why='Short by '+(-p)+' pressure. Heap the grate.'
  if(p>limit(v)){
    if(v.shoe==='mist'&&a.w>0){
      a.w--;p-=5;a.detail+=(a.detail?' · ':'')+'safety mist (1 water)'
    }
    if(p>limit(v))a.burst=true
  }
  a.p=p
  return a
}
export function describe(v,a){
  if(a.why)return a.why
  if(a.burst)return 'BURST at '+a.p+'! Lose pressure, water and this stroke. Opens the wreck for salvage.'
  return (a.detail?a.detail+' · ':'')+'pressure '+v.p+' → '+a.p+(v.w!==a.w?' · water '+v.w+' → '+a.w:'')
}
export function fromTape(f,v){
  if(!v.play||!v.tape||v.pc>=v.tape.length||v.broken)return plan(f,v,'I')
  const {k,error,repeat}=wire(f,v,v.tape[v.pc])
  if(error)return {...plan(f,v,'I'),why:error}
  const next=plan(f,v,k)
  // An inserted valve or stoke does not advance the read head.
  if(v.auto&&(next.burst||v.trim&&next.p>6&&!next.why&&next.ch!=='I'&&next.ch!=='V'))return {...plan(f,v,'V'),hold:true}
  if(v.auto&&next.p<0&&!next.why.startsWith('Dry')){
    const h=plan(f,v,'H')
    if(!h.burst)return {...h,hold:true}
  }
  return {...next,read:true,repeat}
}
export const active=v=>v.play&&!v.broken&&v.pc<v.tape.length
export function course(f,command){
  const plans=f.crew.map((v,i)=>command&&i===f.helm?plan(f,v,command):fromTape(f,v))
  for(const [i,a] of plans.entries())if(a.why)return {plans,stop:f.crew[i].name+' · '+a.why}
  if(plans.length===2){
    const [a,b]=plans.map((x,i)=>x.burst?f.crew[i].pos:x.pos)
    if(a===b||a===f.crew[1].pos&&b===f.crew[0].pos)
      return {plans,stop:'The two baths would collide. Park a tape or steer clear.'}
  }
  return {plans,stop:''}
}
// Apply only after checking the entire course. A rupture happens before work.
export function fire(v,a){
  if(a.read&&!a.repeat){
    v.pc++
    if(v.loop&&v.pc===v.tape.length)v.pc=0
  }
  if(a.burst){v.broken=true;v.flour=false;v.p=v.w=0;return}
  Object.assign(v,{pos:a.pos,p:a.p,d:a.d,w:a.w})
}
