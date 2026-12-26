// All movement uses the existing drive simulator. Preview and commit share
// cast(). Boat positions are absolute, including the pilot's length bonuses.
import {stats,ship,situation,resolve,choices,moves,terrain,brief,state,report} from './drive.mjs'
import {outfit} from './relief.mjs'
import {crews,nets,shoals,flying} from './flying.mjs'

export const total=a=>a.reduce((s,k)=>s+flying[k][3],0)
export const full=a=>a.map(k=>flying[k][0]).join(', ')||'empty'
const list=k=>flying[k][0]
const species=n=>n.road[n.i][3]
const mark=n=>n.road[n.i][2]+n.shift
const partner=n=>n.moniker||crews[n.driver][0]
export function ready(c,k,custom=null){
  const f=c.f
  const [hull,rig,shoes,tool,trim]=crews[f.mate][1]||[]
  const t=[outfit(c),stats(f.mate==='private'?f.sister:{hull,rig,shoes,tool,trim})]
  const ground=custom||shoals[k]
  const n=f.net={
    id:k,driver:f.mate,moniker:f.mate==='private'?f.moniker:'',kind:f.mesh,road:ground.road,name:ground.name,i:0,goal:ground.goal,
    t,boats:t.map(ship),order:'',strength:nets[f.mesh][2],hold:[],points:0,choice:false,bait:1+Number(f.tagged.length>=3),shift:0,
    gale:false,wind:!!f.weather,patch:true,reel:!!(c.state.bag.wheelhouseLead||c.state.bag.wheelHouseKey),changes:0,lead:0,hits:0,baits:0,clean:true
  }
  c.move('wheelFlying')
  c.log(ground.start)
  if(k==='dairy'){
    if(f.justice)c.log('With Pike off the line, the scorers have had to learn the rules. You start level.')
    else if(f.arrangement)c.log('Pike has a finger on the results. He’s given you an easier mark.')
    else c.log('A yellow flag. The stewards have raised your qualifying score by one.')
    n.goal+=f.justice?0:f.arrangement?-1:1
  }
}
function track(n,i){
  const s=n.road[n.i][i]
  return n.gale?s[0]+'3'+s.slice(2):s
}
function view(n,i){
  return situation(n.boats[i],n.t[i],track(n,i),[n.boats[1-i]])
}
function condition(k,a,b,g){
  if(k==='flute')return !(a.spill||b.spill||a.boil||b.boil)
  if(k==='bale')return g>=4
  if(k==='glass')return g<=3
  if(k==='fire')return a.v>=6&&b.v>=6
  if(k==='leash')return a.x>b.x
  if(k==='purse')return g%2===0
  if(k==='house')return g>=3&&g<=5
  return true
}
export function cast(n,p,q){
  const a=resolve(view(n,0),p),b=resolve(view(n,1),q)
  const max=nets[n.kind][1],gap=Math.abs(a.x-b.x)
  const snag=gap>max||a.wreck||b.wreck
  const k=species(n)
  const over=Math.min(a.x,b.x)<=mark(n)&&Math.max(a.x,b.x)>=mark(n)
  const issue=snag?'strain −1':!gap?'slack':!over?'outside':n.kind!=='lace'&&!condition(k,a,b,gap)?'wrong approach':''
  return {a,b,gap,snag,issue,catch:!issue}
}
function berth(n,i){
  const b=view(n,i)
  return (i?partner(n):'You')+' at '+b.x+' · '+terrain(track(n,i))+'\n'+state(b,b.t)+'\n'+brief(b)
}
export function fishingView(c){
  const n=c.f.net,k=species(n),[name,pts,,size,rule,desc]=flying[k],g=nets[n.kind]
  const h=n.name+' · '+(n.i+1)+'/'+n.road.length+' · '+n.points+'/'+n.goal+' points · net '+n.strength+' · tank '+total(n.hold)+'/'+g[3]+'.\n'
  if(n.choice)return h+name+' · '+desc+'\n\n'+(k==='house'?'You can climb out on the ridge once the boats come home.':'A box takes '+size+' space. Tagging returns it to the school. Already tagged fish give one more bait. Tank · '+full(n.hold)+'.')
  const next=n.road[n.i+1]
  const goal=name+' at '+mark(n)+' · '+pts+(pts===1?' point. ':' points. ')+(n.kind==='lace'?'Species rule waived.':rule)+'\nFinish either side of the mark, inclusive. Gap 1–'+g[1]+'. An overreach or breakdown costs 1 net. At zero the run and tank are lost.'
  const horizon=next?'\n\nNext · '+list(next[3])+' at '+next[2]+' · '+terrain(next[0])+' / '+terrain(next[1]):''
  const pos=n.order?'Your order · '+moves[n.order]+' → '+resolve(view(n,0),n.order).x+'. Choose for '+partner(n)+'.\n'+berth(n,1):berth(n,0)+'\n'+partner(n)+' at '+n.boats[1].x+' · '+terrain(track(n,1))
  return h+goal+'\n\n'+pos+horizon
}
function finish(c,broke=false){
  const f=c.f,n=f.net
  f.net=null;c.move('wheelNets')
  if(broke){
    c.log('The mastheads spring apart. The tank upends and the whole catch goes by in a glitter. Earlier tags still count.')
    return
  }
  if(n.hold.length){
    for(const k of n.hold)f.bins[k]=(f.bins[k]||0)+1
    c.log('Into the icehouse · '+full(n.hold)+'. Sell them there or fill an order.')
  }
  // Published only on a completed run. Existing saves may have an earlier net.
  f.hauls++
  f.lastCatch={name:n.name,score:n.points,goal:n.goal,count:n.hits||0,sectors:n.road.length,
    changes:n.changes||0,crossed:n.crossed,stock:total(n.hold),clean:n.clean,gap:Math.abs(n.boats[0].x-n.boats[1].x),bait:n.baits||0}
  if(n.points>0)c.xp('wild')
  if(n.id==='roam')f.highWater=Math.max(f.highWater,n.points)
  if(n.points<n.goal){
    c.log(n.points+' of '+n.goal+' points. The weighers roll their board up. The fish and tags are still yours.')
    return
  }
  const g=shoals[n.id]
  if(!f.floats.includes(n.id)){
    f.floats.push(n.id)
    c.mark('float'+n.id,'Qualified on '+n.name)
    if(n.id==='dairy'){
      c.give('wheelJug');c.xp('heart',2)
      c.mark('milk','Brought the Milk Cup back to Rimhaven')
    }
    if(n.id==='wake'){
      c.give('wheelEnvelope')
      c.log('One living envelope stays in the bottom of your tank. Look after it for the Loose Axle.')
    }
    if(n.id==='mirror'){
      c.give('wheelThimble')
      c.log('Leda hands you the comb maker’s thimble. “Did you see him up there?”')
    }
  }
  const pay=(n.id==='dairy'?7:3)+Number(n.clean)*2
  c.give('coin',pay)
  c.log((g?.finish||'Your two tracks make a new sign on the beach. The children trace it in the air.')+' '+n.points+' points. '+pay+' coin'+(n.clean?' including 2 for an unstrained net.':'.'))
}
function advance(c,n){
  n.choice=false;n.i++
  n.order='';n.shift=0;n.gale=false
  if(n.i===n.road.length)finish(c)
}
function sail(c,n,k,r){
  n.boats=[r.a,r.b]
  const side=Math.sign(r.a.x-r.b.x)
  n.crossed=!!(side&&n.lead&&side!==n.lead)
  if(n.crossed)n.changes=(n.changes||0)+1
  if(side)n.lead=side
  const reportLine='You '+r.a.x+' · '+partner(n)+' '+r.b.x+' · gap '+r.gap+'. '
  if(r.snag){
    n.strength--;n.clean=false
    c.log(reportLine+'A knot goes. '+n.strength+' net left.')
    if(!n.strength)return finish(c,true)
  }else if(r.catch){
    n.hits=(n.hits||0)+1;n.points+=flying[k][1]
    n.choice=true
    c.log(reportLine+list(k)+' in the net for '+flying[k][1]+(flying[k][1]===1?' point.':' points.'))
    return
  }else c.log(reportLine+list(k)+' escaped · '+r.issue+'.')
  advance(c,n)
}
function release(c,n,k){
  const f=c.f
  if(!f.tagged.includes(k)){
    f.tagged.push(k)
    c.log('Leda closes a ring round a fin. '+list(k)+' added to the register.')
    if(f.tagged.length===3)c.log('The returning shoals give you a second bait each run. Bette has asked to drive.')
    if(f.tagged.length===5)c.log('Five tags. The net loft can now weave hair lace.')
    if(f.tagged.length===8){
      c.mark('school','Tagged every kind of flying fish')
      c.give('gem')
      c.log('The queen of the fishwives issues you a diamond cutter. “Mind those bands don’t pinch.”')
    }
  }else{
    n.bait++
    c.log('A familiar ring. Leda pockets a scale for bait.')
  }
  if(k==='house'){
    f.ridge=true
    c.log('The sturgeon tugs twice on the line. A row of brass steps drops down. Look for the moving house at the net loft.')
  }
  advance(c,n)
}
function helm(c,n,add){
  const k=species(n)
  const x=view(n,0),y=view(n,1)
  if(n.order){
    for(const m of choices(y)){
      const r=cast(n,n.order,m)
      add('mate'+m,moves[m]+' → '+r.b.x+' · '+(r.issue||'catch'),{group:partner(n)+'’s helm',hint:'Gap '+r.gap+' · '+report(r.b)},()=>sail(c,n,k,r))
    }
    add('recall','Change your order',{hours:0},()=>{n.order='';c.log('The flags come down. Neither boat has moved.')})
    return
  }
  for(const m of choices(x)){
    const a=resolve(x,m),options=choices(y).map(q=>cast(n,m,q)),wins=options.filter(r=>r.catch).length
    const note=wins?wins+' winning '+(wins===1?'reply':'replies'):options.every(r=>r.snag)?'strain certain':'no catch'
    add('net'+m,moves[m]+' → '+a.x+' · '+note,{hours:0,group:'Your helm',hint:report(a)+' · Then choose for '+partner(n)+'.'},()=>{
      n.order=m;c.log('You signal '+moves[m].toLowerCase()+'. '+partner(n)+' raises the answering flag.')
    })
  }
  const rig=(id,t,h,fn)=>add(id,t,{hours:0,hint:h,group:'Rigging'},fn)
  if(n.bait&&!n.shift)for(const d of [-2,2])rig('bait'+(d+2),'Bait to '+(mark(n)+d)+' ('+n.bait+')','Move the fish two lengths. Once per sector.',()=>{
    n.shift=d;n.baits=(n.baits||0)+1;n.bait--;c.log('A silver trail draws the fish to '+mark(n)+'.')
  })
  if(n.wind)rig('netwind','Call the tailwind','Set both winds to tailwind this sector. Once per run.',()=>{
    n.gale=true;n.wind=false;c.log('Pike’s stolen wind comes flying over the wall.')
  })
  if(n.reel&&n.boats[0].x!==n.boats[1].x)rig('reel','Pull the towline','Bring the rear boat level before this sector. Once per run.',()=>{
    n.reel=false;n.boats[0].x=n.boats[1].x=Math.max(n.boats[0].x,n.boats[1].x)
    c.log('The line snaps tight and for a moment both skippers are looking straight at each other.')
  })
  if(n.patch&&n.strength<nets[n.kind][2])rig('splice','Splice a knot','Restore 1 net once per run.',()=>{
    n.patch=false;n.strength++;c.log('Leda ties a flat knot with her teeth.')
  })
}
export function fishing(c,add){
  const n=c.f.net,k=species(n)
  if(n.choice){
    add('tagFish',k==='house'?'Take the brass steps and release':c.f.tagged.includes(k)?'Release for bait':'Tag and release',{hours:0,hint:'Keep your points. Three species add bait. Five unlock hair lace.'},()=>release(c,n,k))
    if(k!=='house')add('boxFish','Box for the icehouse',{hours:0,hint:'Worth '+flying[k][2]+' coin alone. Orders pay more.',disabled:total(n.hold)+flying[k][3]>nets[n.kind][3]?'Tank too full.':''},()=>{
      n.hold.push(k)
      c.log(list(k)+' in the tank.')
      advance(c,n)
    })
    return
  }
  helm(c,n,add)
  if(!n.order)add('cutNet','Abandon the run',{hours:0,hint:'Lose tank and points. Keep released tags.'},()=>finish(c,true))
}
