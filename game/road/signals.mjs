// Telegraph model. The horse at each end of a taut plait trades places with
// its partner. Every horse stays in the permutation, even after its last stop.
export const town=['roadFold','roadKilns','roadPool','roadHair','roadCup']
export const post=['Fold','Kilns','Pans','Longhair','Cup']
export const lead=['Nan','Coal','Soap','Minnow','Thistle']
export const home=[0,1,2,3,4]
export const roadKeys=['01','12','23','03','14','24','34']
export const shortcuts=c=>c.f.belfry.includes('moulting')||c.state.bag.caravanseraiRing||c.done('caravanserai:home3')
export const edges=c=>shortcuts(c)?[...roadKeys,'02']:roadKeys
export const stops=k=>[Number(k[0]),Number(k[1])]
export const edgeName=k=>k.length===3?[...k,k[0]].map(i=>post[i]).join(' → '):stops(k).map(i=>post[i]).join(' ↔ ')
export const edgeKey=(a,b)=>[town.indexOf(a),town.indexOf(b)].sort().join('')
export const fresh=()=>({
  loft:'',belfry:[],pickets:[],patrol:null,duet:false,first:'',windKit:-1,bellBest:{},
  station:home.slice(),pace:[4,3,4,3,3],freight:[null,null,null,null,null],runs:0,remit:0,fares:[],
  dispatching:-1,history:[],knots:[]
})
export function cap(c,k){
  return (k===0||k===2?4:3)+Number(c.f.windKit===k)+Number(k===1&&!!c.f.bride)+Number(k===3&&!!c.f.lover)
}
export function travelPlan(c,position,wind,calls,closed=''){
  const pos=position.slice(),moved=[],used=[]
  for(const key of calls){
    if(key.length===3){
      for(let j=0;j<3;j++){
        const h=position.indexOf(Number(key[j]))
        if(!wind[h])return {error:lead[h]+' needs a beat off'}
        pos[h]=Number(key[(j+1)%3]);moved.push(h)
      }
      continue
    }
    if(key===closed)return {error:'Shut this beat'}
    const [a,b]=stops(key)
    if(used.includes(a)||used.includes(b))return {error:'Already using that station'}
    const h=position.indexOf(a),j=position.indexOf(b)
    if(wind[h]<1||wind[j]<1)return {error:lead[wind[h]<1?h:j]+' needs a beat off'}
    pos[h]=b;pos[j]=a;moved.push(h,j);used.push(a,b)
  }
  const pace=wind.map((v,i)=>moved.includes(i)?v-1:Math.min(cap(c,i),v+1))
  return {pos,pace,moved}
}
export function notation(p){
  return home.map(t=>{
    const k=p.pos.indexOf(t)
    return post[t]+' · '+lead[k]+' '+p.pace[k]
  }).join('\n')
}
export function reset(c){
  c.f.first='';c.f.duet=false
}
export function compose(c,add,preview,execute,canPair=true){
  const f=c.f
  const group=f.first?'Second signal':f.duet?'First signal':'Mane telegraph'
  for(const key of edges(c)){
    if(f.first&&stops(f.first).some(i=>stops(key).includes(i)))continue
    const calls=f.first?[f.first,key]:[key]
    const result=preview(calls)
    const wait=f.duet&&!f.first
    add('wire'+key,edgeName(key),{group,hours:wait?0:2,disabled:result.error||'',hint:wait?'Hold this exchange. Choose a second road or ring this one alone.':result.hint},()=>{
      if(wait){f.first=key;c.log('You catch the '+edgeName(key)+' plait between your knees. You have a hand free for another.')}
      else{reset(c);execute(calls,result)}
    })
  }
  if(f.first){
    const calls=[f.first],result=preview(calls)
    add('single','Ring '+edgeName(f.first)+' alone',{hours:2,group,hint:result.hint,disabled:result.error||''},()=>{reset(c);execute(calls,result)})
  }else if(!f.duet){
    const result=preview([])
    add('silence','Rest the five horses',{hours:2,group:'Calling',hint:result.hint||'One beat. Restore one wind each.'},()=>execute([],result))
  }
  if(canPair)add('duet',f.duet?'Let go of the plaits':'Ring two roads together',{group:'Calling',hours:0,
    hint:f.duet?'Clear held orders. No beat passes.':'Pick two roads with no shared town. Four horses move on one beat.'},()=>{
    if(f.duet){reset(c);c.log('Both hands open. The plaits slip out.')}
    else{f.duet=true;c.log('One plait to each hand. Only the second pull costs time.')}
  })
}
export function tab(c,add,id,label,page,hint,group='Belfry'){
  add(id,label,{group,hours:0,hint},()=>{
    reset(c);c.f.loft=page;c.log(hint||label+'.')
  })
}
