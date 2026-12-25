// A second, directed network crossing roads and borders. Each open spring
// feeds a packet. All packets advance exactly one cut per muster, then land
// use, storage and spill are resolved from the same snapshot.
import { world,wet,local,job,you,name,code,adj,mode,house,tab,spend,speed,ix,exit,loyal,give,plus,record,memory,balance,move } from './basin.mjs'

const names={field:'Irrigation',lock:'Pound lock',mill:'Wheel house',sink:'Infiltration trench',breach:'Battle sluice',pipe:'Drinking cistern'}
const plans={
  field:[{cane:1},'One water grows two grain for local households. Falls idle on flooded land.'],
  lock:[{lime:2,cane:1},'Keep up to eight. Raise or lower the gate manually. Protect the banks from spillage.'],
  mill:[{ore:2,lime:1},'Spend two water to mill a shot and a local ration.'],
  sink:[{cane:1,lime:1},'Absorbs as much as four water. Protects against the lower two lake stages if dug on a bank.'],
  breach:[{lime:2,shot:1},'Store up to six. Release the lot together. Heavy spillage can breach a wall, wash out a mine or start a war.'],
  pipe:[{ore:1,salt:1},'One water restores one trust. On friendly foreign ground improves diplomatic trust at most once per three rolls.']
}
const isHead=(f,i)=>!!exit(i)||f.springs.includes(i)
const hold=r=>r?.house==='lock'?8:r?.house==='breach'?6:2
const newCut=()=>({house:'',out:-1,draw:false,pool:0,shut:false,passed:0,single:false,use:-1,rate:0,from:[],src:[],open:-1,breach:0})
const ensure=(f,i)=>f.cuts[i]??=newCut()
const title=r=>r?.house?names[r.house]:'Bare ditch'
const height=(f,i)=>f.land[i].z
function accepted(f,i) {
  const id=f.land[i].flag
  return !id||id===you||['friend','union'].includes(mode(f,id))||mode(f,id)!=='war'&&f.waterRights.includes(id)
}
export const showCut=(f,i)=>{
  const r=f.cuts[i]
  if(!r)return isHead(f,i)?'spring':''
  return [r.draw?'head':'',r.house?title(r):'ditch',r.pool+'/'+hold(r),
    r.shut?'closed':r.out>=0?'→ '+code(r.out):'',r.breach?'overflow':''].filter(Boolean).join(' ')
}
function springYield(c,i) {
  const w=local(c,i)
  return w.storm?5:w.frost?1:w.heat?2:3
}
function endangered(f,i) {
  const r=f.cuts[i]
  return r?.out>=0&&!accepted(f,r.out)&&!r.shut
}
function station(f,i) {
  const r=f.cuts[i]
  if(!r)return false
  if(!r.draw)return false
  return isHead(f,i)
}
// The route is inspectable before opening a spring, including dead ends,
// foreign borders, splits in elevation and closed locks.
function path(f,i) {
  const seen=[]
  let j=i,stop=''
  while(j>=0) {
    if(seen.includes(j)){stop='loop to '+code(j);break}
    seen.push(j)
    const r=f.cuts[j]
    if(!r||r.out<0){stop='end';break}
    if(r.shut){stop='gate down';break}
    j=r.out
  }
  return seen.map(code).join(' → ')+' · '+stop
}
export function waterText(c) {
  const f=c.f,i=f.i,h=world(c),r=f.cuts[i],w=local(c,i)
  if(f.page==='registers') {
    const works=Object.keys(f.cuts).map(Number)
    return 'Heads · '+[ix('E1'),ix('A5'),ix('I5'),...f.springs].map(code).join(', ')+'. Pass a single source from one border gate to another and win a royal survey commission.\n\n'+
      (works.map(j=>code(j)+' '+showCut(f,j)).join(' / ')||'No cuts yet.')
  }
  if(f.page==='ditch')return 'Choose one local use. Water pays here on arrival, before spillage. Replacing a structure loses its materials.'
  return [name(f,i)+' · ground '+h.z+' · '+(showCut(f,i)||'uncut')+' · '+w.kind+
    (isHead(f,i)?' · spring +'+springYield(c,i)+' now':'')+'.',
    r?path(f,i)+'. Last discharge '+r.passed+'. Sources here · '+(r.src.map(code).join(', ')||'none')+'.':'Source or outlet first. Cut one channel to any neighbour. Water rises on a chain pump when a channel runs uphill.',
    'Water goes one step per roll. Bare ground holds two measures. Excess floods this acre for a roll. Four excess do damage.'+
      (r?.house?' '+plans[r.house][1]:'')+
      (endangered(f,i)?' An unlicensed foreign discharge will cost trust.':''),
    'Stocks · '+listBag(f)+'.'
  ].join('\n\n')
}
const listBag=f=>['orders','cane','ore','lime','salt','shot'].map(k=>f.bag[k]+' '+k).join(' · ')
export function water(c,add) {
  const f=c.f,i=f.i,h=world(c),r=f.cuts[i]
  const eligible=accepted(f,i)
  if(f.page==='registers') {
    tab(add,f,'water','Waterworks')
    for(const [j,rr] of Object.entries(f.cuts))if(rr.out>=0&&f.land[j].flag===you)
      add('gate'+code(+j),(rr.shut?'Raise ':'Lower ')+code(+j)+' gate',{hours:0,group:'Row '+code(+j)[1],hint:path(f,+j)},()=>{
        rr.shut=!rr.shut;c.log('The instruction goes to '+f.land[j].name+' on a split stick.')
      })
    return
  }
  if(f.page==='ditch') {
    for(const [k,[bill,text]] of Object.entries(plans))if(k!==r?.house)
      spend(c,add,'dig'+k,names[k],'Use this flow',bill,text,()=>{
        const run=ensure(f,i)
        run.house=k;f.page='water';run.rate=k==='lock'?2:0
        c.xp('craft');c.log(names[k]+' at '+code(i)+'. '+text)
      },{disabled:!eligible?'Secure water rights from the local court':''})
    tab(add,f,'water','Back to channel')
    return
  }
  tab(add,f,'registers','Flow register','All sources, remote gates and channel levels.','Sluices')
  tab(add,f,'ditch','Fit waterworks','Mills, irrigation, locks, sinks, cisterns and battle sluices.','Sluices')
  const blocked=!eligible?'Secure water rights or annex this acre':''
  if(!eligible) {
    const id=h.flag
    spend(c,add,'licence','Buy a water right · '+house(f,id),'Easement',{silver:3,voice:1},
      'Cut and irrigate across their land. War cancels a licence.',()=>{
        f.waterRights.push(id);c.log('The survey is drawn on the skin of a calf. The calf is still looking up at you from one corner of the map.')
      },{disabled:mode(f,id)==='war'?'At war':''})
  }
  if(isHead(f,i))add('source',r?.draw?'Stop the spring':'Take spring water',{hours:1,group:'Sluices',disabled:blocked,
    hint:'Storm five, frost one, heat two, otherwise three each roll.'},()=>{
      const v=ensure(f,i)
      v.draw=!v.draw;c.log(v.draw?'The first drops fall from the hewn lip. The full draw begins next roll.':'A wedge of wool in the takeoff. The water finds its old way down.')
    })
  if(r?.out>=0) {
    add('shutter',r.shut?'Lift the gate':'Hold water here',{group:'Sluices',hours:0,disabled:blocked,hint:r.shut?'Allow flow again.':'No discharge until you reopen.'},()=>{
      r.shut=!r.shut;c.log('The bar turns in its brass bearings.')
    })
    add('fillin','Fill in the outlet',{group:'Sluices',hours:1,disabled:blocked,hint:'Erase this connection. Waterworks and stored water remain.'},()=>{
      r.out=-1;r.shut=false;c.log('The old channel will show pale through the grass for a good many years.')
    })
    if(r.house==='lock')for(const rate of [1,2,4,8])if(rate!==r.rate)
      add('rate'+rate,'Discharge up to '+rate,{hours:0,group:'Lock',disabled:blocked},()=>{
        r.rate=rate;c.log('The chain goes over the pin at the '+rate+' mark.')
      })
  }
  if(wet(f,i)&&eligible&&r?.open!==f.turn)
    spend(c,add,'scoop','Lift water from the flood','Sluices',{orders:1},'Put three water in the upper pond right now.',()=>{
      const t=ensure(f,i)
      t.pool+=3;t.open=f.turn
      c.log('Three turns round the treadwheel. The cups come up dripping and full.')
    })
  for(const j of adj[i])if(j!==r?.out) {
    const lift=Math.max(0,height(f,j)-height(f,i))
    const bill={cane:job(c)==='join'?0:1,lime:speed(c,'craft','dig')>=4?0:1,ore:lift}
    if(lift===0)delete bill.ore
    spend(c,add,'flow'+code(j),'Cut toward '+name(f,j),'Single outlet',bill,
      ['Height '+height(f,j),lift?'uphill pump':'downhill',accepted(f,j)?'':'unlicensed',r?.out>=0?'replaces old cut':''].filter(Boolean).join(' · '),()=>{
        const run=ensure(f,i);ensure(f,j);run.out=j;run.shut=false
        c.xp('craft');c.log('You drive a row of stakes along the gradient. '+path(f,i)+'.')
        memory(h,'Roll '+f.turn+' · Head of a cut toward '+f.land[j].name+'.')
      },{disabled:blocked,hours:2})
  }
}
function consume(c,i,r) {
  const f=c.f,h=f.land[i],id=h.flag
  if(!r.pool||!accepted(f,i))return
  const home=id===you
  if(r.house==='field'&&!wet(f,i)){r.pool--;h.stock=Math.min(12,h.stock+2)}
  if(r.house==='mill'&&r.pool>=2){r.pool-=2;h.stock=Math.min(12,h.stock+1);if(home)plus(f.bag,'shot')}
  if(r.house==='sink')r.pool=Math.max(0,r.pool-4)
  if(r.house==='pipe') {
    r.pool--;loyal(h,1)
    if(id&&!home&&(f.turn>=r.use+3||r.use<0)){balance(f,id,1);r.use=f.turn}
  }
}
export function flood(c) {
  const f=c.f,result=[],packets=[],damage=[],spill=[]
  f.waterRights=f.waterRights.filter(id=>mode(f,id)!=='war')
  const entries=Object.keys(f.cuts).map(Number)
  for(const i of entries) {
    const r=f.cuts[i];r.passed=0;r.breach=0
    if(station(f,i)&&accepted(f,i)) {
      r.pool+=springYield(c,i)
      if(!r.src.includes(i))r.src.push(i)
    }
    if(r.out>=0&&!r.shut&&r.pool) {
      const cap=r.house==='lock'?r.rate:r.house==='breach'?9:3
      const n=Math.min(r.pool,cap)
      r.passed=n;r.pool-=n
      packets.push({j:r.out,n,src:r.src.slice(),i})
      if(!r.pool)r.src=[]
    }
  }
  for(const {j,n,src,i} of packets) {
    const r=ensure(f,j),h=f.land[j]
    r.pool+=n
    for(const k of src)if(!r.src.includes(k))r.src.push(k)
    if(!accepted(f,j)&&h.flag&&f.land[i].flag===you)balance(f,h.flag,-1)
    if(exit(j)&&src.some(k=>exit(k)&&k!==j)&&c.mark('canal','Brought water between two gates of Plover Basin')) {
      result.push('Survey commission at '+code(j)+'. Thirty coin and a flood chain.')
      c.give('coin',30);c.give('frontChain');c.xp('craft',3)
      record(f,'First through water at '+name(f,j)+'.',j)
    }
  }
  for(const i of entries) {
    const r=f.cuts[i],h=f.land[i]
    consume(c,i,r)
    const excess=r.pool-hold(r)
    if(excess>0) {
      r.breach=excess;r.pool=hold(r);spill.push(code(i))
      if(excess>=4) {
        h.scar++;loyal(h,-2);h.tunnels=[];h.wall=Math.max(0,h.wall-1)
        h.spent=0
        if(h.siege)h.siege.progress=Math.min(h.siege.need,h.siege.progress+1)
        if(h.flag&&h.flag!==you){balance(f,h.flag,-4);f.infamy++}
        memory(h,'Roll '+f.turn+' · The ditch broke its clay back, leaving a strip of sand the width of a house.')
        damage.push(code(i))
      }
    }
    if(!r.pool)r.src=[]
  }
  if(spill.length)result.push('Overflow · '+spill.join(', ')+'.')
  if(damage.length)result.push('Burst banks · '+damage.join(', ')+'.')
  return result
}
export function galleries(c,add) {
  const f=c.f,i=f.i
  if(!f.regimes?.[3]?.supplied)return
  const other=new Set()
  for(const j of adj[i])for(const pair of f.land[j].tunnels||[])if(pair.includes(i)&&!wet(f,j))
    other.add(pair.find(k=>k!==i))
  for(const j of other)add('tunnel'+code(j),'Take drift to '+name(f,j),{hours:1,group:'Miners’ roads',hint:'No exposure or patrol.'},()=>{
    c.log('The men at the weighbridge let you through on sight of the union card.');move(c,j)
  })
}
