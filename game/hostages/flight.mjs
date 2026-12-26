/*
 * A stroke changes one height after wind. The named pilot has priority and
 * can tow the other through a target. Every hint runs the same pure resolver.
 * Each crossing owns its rules, not a callback in the save.
 */
const cap=n=>Math.min(6,Math.max(0,n))
const wind=n=>n===0?'still':n<0?'↓'+(-n):'↑'+n
const people={E:'Eren',B:'Bay',T:'cord',D:'both',X:'wire'}
export const gate=(w,e,text,marks)=>({w,e,text,marks})
export const mark=(where,id,name,log)=>({where,id,name,log})
const point=m=>m.where[0]==='S'?'Cross':people[m.where[0]]+' '+m.where[1]
const chart=g=>'Wind '+wind(g.w)+' / '+wind(g.e)+' · '+g.marks.map(m=>point(m)+' '+m.name).join(' · ')
const matches=({where},a,b)=>{
  const n=+where[1]
  switch(where[0]){
    case 'E':return a===n
    case 'B':return b===n
    case 'T':return Math.min(a,b)<n&&Math.max(a,b)>n
    case 'D':return a===n&&b===n
    case 'X':return a===n||b===n
  }
}
export function stroke(run,g,who,n){
  let {a,b}=run
  if(who==='swap')[a,b]=[b,a]
  a=cap(a+g.w+(who==='E'||who==='both'?n:0))
  b=cap(b+g.e+(who==='B'||who==='both'?n:0))
  if(who==='clasp'){if(n==='E')a=b;else b=a}
  const tow=Math.abs(a-b)>2
  if(tow){
    if(who==='B')a=b+Math.sign(a-b)*2
    else b=a+Math.sign(b-a)*2
  }
  const hits=g.marks.filter(m=>m.where[0]==='S'?(run.a-run.b)*(a-b)<0:matches(m,a,b))
  const snag=hits.some(m=>m.where[0]==='X')
  const take=hits.filter(m=>m.where[0]!=='X')
  return {a,b,tow,snag,take}
}
export function launch(c,k){
  c.f.run={k,a:3,b:3,hits:[],step:0,scars:0,turned:false,brace:false,plea:false}
}
export const landed=(r,d)=>r.step>=d.gates.length
export const caught=(r,id)=>r.hits.includes(id)
export const count=(r,ids)=>ids.filter(i=>caught(r,i)).length
const cargo=(r,d)=>d.gates.flatMap(g=>g.marks).filter(m=>caught(r,m.id)).map(m=>m.name).join(', ')||'empty'
export function flightScene(c,d){
  const r=c.f.run
  const h=d.title+' · '+d.job+'\n\n'
  const bag='Recovered — '+cargo(r,d)+'.'+(r.scars?' Wire strikes '+r.scars+'.':'')
  if(landed(r,d))return h+bag+'\n\n'+d.report(r)
  const g=d.gates[r.step]
  return h+'Pass '+(r.step+1)+' of '+d.gates.length+' · Eren '+r.a+' / Bay '+r.b+'. '+g.text+
    '\n'+chart(g)+'\n'+d.gates.slice(r.step+1).map((x,i)=>'Then '+(i+r.step+2)+' · '+chart(x)).join('\n')+
    '\n\n'+bag+' Wind and your call add together. Heights stop at 0 and 6. The pilot you call tows the other within two levels. To net something on the cord, put one pilot just above and one just below.'
}
export function flightActions(c,add,d){
  const f=c.f,r=f.run,g=d.gates[r.step]
  if(!g){
    add('land','Accept this flight',{group:'Landing',hint:d.hint(r),disabled:d.block?.(r)},()=>{
      d.resolve(r);f.run=null
    })
  }else{
    function option(id,label,who,n,group,once){
      const s=stroke(r,g,who,n)
      const line='Eren '+s.a+' / Bay '+s.b+(s.tow?' (tow)':'')+' · '+(s.take.map(m=>m.name).join(', ')||'miss')+(s.snag?' · WIRE':'')
      add('fly'+id,label+' → '+s.a+' / '+s.b,{hours:0,group,hint:line},()=>{
        if(f.winter?.root&&!r.rewound){
          const {last,...snapshot}=r
          r.last={...snapshot,hits:[...r.hits]}
        }
        r.a=s.a;r.b=s.b;r.step++
        if(once)r[once]=true
        if(s.snag)r.scars++
        r.hits.push(...s.take.map(m=>m.id))
        c.log(line+'. '+s.take.map(m=>m.log).join(' ')+(s.snag?' A wire opens a seam in the wing.':''))
      })
    }
    for(const id of ['E','B']){
      for(const n of [2,1,-1,-2])option(id+n,(n>0?'Lift ':'Dive ')+people[id]+' '+Math.abs(n),id,n,'Call to '+people[id])
      if(f[id]>=2&&!r.plea)for(const n of [3,-3])option(id+n,'Ask '+people[id]+' for '+wind(n)+' (once)',id,n,'Call to '+people[id],'plea')
    }
    if(!r.clasp&&c.state.bag.gaolClasp)for(const k of ['E','B'])
      option('C'+k,'Reel in '+people[k]+' to the other wing (once)','clasp',k,'Borrowed cuff','clasp')
    option('G','Glide','E',0,'Both wings')
    if(!r.turned&&(f.ties>=2||c.wears('dmKite')||c.trait('sail')>=2))
      option('S','Trade heights before wind (once)','swap',0,'Both wings','turned')
    if(!r.brace&&(f.brace||c.rank('wild')>=4||c.trait('focus')>=2))
      for(const n of [1,-1])option('D'+n,'Together '+wind(n)+' (once)','both',n,'Both wings','brace')
    add('chart','Read the drill card',{hours:0,group:'Both wings'},()=>c.log('Eren first, Bay second. Glide, Together and Trade heights let Eren tow. Each has its own lane. A wire snags either pilot at that height, never the cord. “Both” needs both at the same height. Trust 2 gives that pilot one call of three per flight, shared. Friendship 2, a kite cloak or Sail 2 lets you trade heights once. A double bridle, Wild 4 or Focus 2 enables Together once.'))
  }
  if(r.last)add('rewind','Wind back one pass',{hours:0,hint:'Once per attempt. Return to the previous pass with all its calls.',group:'Landing'},()=>{
    f.run={...r.last,rewound:true};c.log('A tick of the little clock and you are back where you began the stroke.')
  })
  add('again',g?'Fly again from the start':'Go round again',{hint:'Discard this run. The route and all its choices stay open.',group:'Landing'},()=>{
    launch(c,r.k);c.log('The two rope teams haul in. A pair of shadows climbs back up the cliff.')
  })
  add('down','Stand the fliers down',{hours:0,group:'Landing',hint:'Discard this run and return to the ledge.'},()=>{
    f.run=null;c.log('The buckles come undone. The wings crawl back to their respective perches.')
  })
}


