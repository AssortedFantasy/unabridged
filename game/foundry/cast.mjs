// A pour is a pure preview. Keep the snapshot in an unattended order so
// changing the runner, staff or purchased tools never changes a paid job.
export const parts={S:'shoe',R:'spring',H:'hook',P:'plate',F:'float',B:'bell'}
export const kit='SRHPFB'
export const bill=s=>[...new Set(s)].map(k=>parts[k]+' ×'+(s.split(k).length-1)).join(', ')
export const bins=f=>Object.keys(parts).map(k=>parts[k]+' '+f.stock[k]).join(' · ')
export const need=(f,s)=>bill([...new Set(s)].map(k=>k.repeat(Math.max(0,s.split(k).length-1-f.stock[k]))).join(''))
export function stock(f,s,n=1){for(const k of s)f.stock[k]+=n}
const dies={W:'SF',C:'RB',T:'HP'}
export const start='CWTTWC'
export function pour(line,heat,metal){
  let out='',boost=false,trace=[],last=''
  for(const d of line){
    if(d==='Y'){boost=true;last='';trace.push('fork');continue}
    if(d==='V'){heat+=2;last='';trace.push('+2 heat');continue}
    const price=(last===d?1:2)+Number(boost)
    if(price>metal){trace.push('dry');last='';continue}
    const k=dies[d][+(heat<=0)]
    out+=k.repeat(boost?3:1);metal-=price
    trace.push((boost?'3 ':'')+parts[k]);boost=false;heat--;last=d
  }
  return {out,metal,trace:trace.join(' → ')}
}
const trials=[
  ['Three brass bands','SSSBBB',4,'The bandmaster tries a shoe for a mute. It makes a good one. He walks out of the door with three instruments on his back, each quietly doing half the work of the other two.'],
  ['Crossing frogs','RRRRRPPP',3,'Old Nim fits the frogs, one at each switch. No more sprinting ahead of the train with a hot poker and two spare fingers.'],
  ['The goose','HHHFFFBBB',0,'Three voices, three paddles and three terrible feet. The street geese fall into line behind the new copper mother. They start for the salt marshes.']
]
export const setup=()=>({stock:{S:0,R:0,H:0,P:0,F:0,B:0},line:start,heat:3,feed:3,job:null,trials:[],saved:'',bonus:0,pours:0})
const metal=f=>11+Number(f.bonus>0)
const assay=f=>pour(f.line,f.heat,metal(f))
const work=({f,hour})=>f.job?'Crew · '+f.job.n+' pours due. Next in '+(f.job.at-hour)+'h.':'Crew available.'
export function floor(c){
  const f=c.f,a=assay(f)
  return 'Charges '+f.feed+' · '+metal(f)+' metal per charge · '+f.heat+' hot casts · '+f.line+'. '+work(c)+(f.bonus?' Thin runners left · '+f.bonus+'.':'')+'\n\n'+a.trace+' · '+a.metal+' spare metal.\n'+bins(f)+'\n\nW wheel gives shoe hot, float cold. C coil gives spring hot, bell cold. T tine gives hook hot, plate cold. Each cast cools one step. A mould costs 2 metal, just 1 after the same letter. Y forks the next cast into three copies for 1 extra metal. V restores 2 heat.'+
    (!f.pours?'\n\nPour this line once to make a whole pony. Assemble it in the stable.':'')
}
function receive(c,a,n){
  const f=c.f
  stock(f,a.out,n)
  f.pours+=n
  if(!c.done('foundry:cast')){c.mark('cast','Poured the first pony irons');c.xp('craft',2)}
  for(const [i,[title,want,left,text]] of trials.entries()){
    if(f.trials.includes(i)||a.metal<left||[...want].sort().join('')!==[...a.out].sort().join(''))continue
    f.trials.push(i);c.give('coin',7);c.xp('craft',2)
    c.log(title+' · '+text+' The guild takes a sand print for the pattern book. Keep your castings and seven coin.')
    if(f.trials.length===3){c.mark('master','Won the three masters’ proofs');c.give('foundryRule')}
  }
}
export function tick(c,from,to){
  const j=c.f.job
  if(!j||j.at>to)return
  const n=Math.min(j.n,1+Math.floor((to-j.at)/4))
  j.at+=4*n;j.n-=n
  receive(c,j,n)
  if(!j.n){c.f.job=null;c.log('Crown & Thistle · The last mould breaks clean. The crew have stacked '+bill(j.out.repeat(j.total))+' in your bins.')}
}
export function casting(c,add){
  const f=c.f,a=assay(f)
  const set=(id,label,hint,fn,opts={})=>add(id,label,{hours:0,group:'Runner',hint,...opts},fn)
  set('line','Cut six moulds','Write six letters, e.g. CWTTWC. Spaces ignored.',answer=>{
    const line=answer.toUpperCase().replace(/\s/g,'')
    if(!/^[WCTYV]{6}$/.test(line))return c.log('Six letters from W C T Y V. Your old line stands.')
    f.line=line;c.log('New line · '+assay(f).trace+'.')
  },{input:{label:'Six moulds · W C T Y V',initial:f.line,limit:16}})
  for(const h of [1,3,5])if(h!==f.heat)set('heat'+h,h+' hot cast'+(h>1?'s':''),pour(f.line,h,metal(f)).trace,()=>{f.heat=h;c.log('The pourer chalks '+h+' on the ladle.')})
  if(f.line!==start||f.heat!==3)set('reset','Set pony line','One of every part.',()=>{f.line=start;f.heat=3;c.log('Nim presses the six old patterns into the sand.')})
  if(f.saved!==f.line+f.heat)set('save','Keep this pattern',f.saved?'Replaces '+f.saved.slice(0,6)+'.':'Keep line and heat.',()=>{f.saved=f.line+f.heat;c.log('You hang the patterns on a split ring.')})
  if(f.saved&&f.saved!==f.line+f.heat)set('use','Set '+f.saved.slice(0,6),'Restore saved pattern and heat.',()=>{f.line=f.saved.slice(0,6);f.heat=+f.saved[6];c.log('You restore the line.')})
  const reason=!a.out?'Set a working mould.':!f.feed?'Bring in a charge.':''
  add('pour','Pour one charge',{hours:c.rank('craft')>=4?1:2,disabled:reason,hint:bill(a.out)},()=>{
    f.feed--;if(f.bonus)f.bonus--
    receive(c,a,1);c.log('Nim sings a bar to time the pour. It takes you a while to recognise a dirty song from Brackenford. Into the bins · '+bill(a.out)+'.')
  })
  if(!f.job){
    const n=Math.min(f.feed,4,f.bonus||4)
    add('crew','Commission the night shift',{hours:0,disabled:reason||(!f.pours?'Pour once yourself.':''),hint:n+' charges reserved now. A pour every 4 hours while away. '+(f.bonus?'Uses one lining per charge.':'')},()=>{
      f.feed-=n
      f.bonus-=Math.min(n,f.bonus)
      f.job={n,total:n,at:c.hour+4,out:a.out,metal:a.metal}
      c.log('The crew take '+n+' charges and a copy of your pattern. The day floor is yours.')
    })
  }
  add('glean','Strip a condemned boiler',{group:'Charges',hours:3,hint:'One free charge.'},()=>{f.feed++;c.log('An enamel bluebird on the side of the tank. You saw around it. Nim keeps it for the next pony.')})
  for(const [id,n,lining] of [['ore',2],['iron',5],['stoneCassiterite',3,6],['stoneCalamine',3,6],['stoneBronze',8,12],['fenWax',0,6],['coreWax',0,6]]){
    if(!c.state.bag[id])continue
    add('fuel'+id,'Use '+c.item(id).name,{group:'Charges',cost:{[id]:1},hint:(n?n+' charges. ':'')+(lining?'Thin runners · 1 extra metal on '+lining+' pours.':'')},()=>{
      f.feed+=n;f.bonus+=lining||0;c.log('Charges '+f.feed+' · thin runners for '+f.bonus+' pours.')
    })
  }
  if(f.pours&&f.trials.length<3)add('proofs','Read the masters’ proofs',{hours:0,hint:'Match a proof in one pour. Keep the parts. Each pays 7 coin.'},()=>c.log(trials.map(([title,want,left],i)=>title+' · '+(f.trials.includes(i)?'passed':bill(want)+' exactly, at least '+left+' metal left')).join('\n')))
}
