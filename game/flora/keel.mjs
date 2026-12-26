// The ferry follows actual native ranges. Every multi-margin living find
// joins its homes. A grown stand joins its homes to the current bank too.
// No ticks: a deck gets exactly one growing beat per crossing.
import {records,land,ids,living,clip,turn,pages,range,found} from './book.mjs'
import {light,moisture,niche,save,note} from './land.mjs'
const native={}
for(const k of Object.keys(land)){
  const out=native[k]={}
  for(const id of land[k].all)if(living(records[id])){
    for(const end of records[id].keys)if(end!==k)(out[end]??=[]).push(id)
  }
}
export const exists=(c,k)=>k!=='plotYard'||!!c.state.flags.plot
export const name=(c,k)=>c.place(k).name
export const deck=c=>c.f.barge.deck
export const ripe=p=>p.grown>=p.wait
export const berths=b=>3+Number(!!b.canopy)+Number(!!b.town)

// Copy only the edges touched by a new colony. Never write to the static
// atlas: a transplanted willow belongs to this world alone.
function wildLinks(c,k){
  const extra=c.f.sites[k]?.wild||[], out={...native[k]}
  for(const [next,site] of Object.entries(c.f.sites)){
    if(next===k||!site.wild)continue
    for(const id of site.wild)if(records[id].keys.includes(k))out[next]=[...out[next]||[],id]
  }
  for(const id of extra)for(const end of range(c,records[id]))if(end!==k)out[end]=[...out[end]||[],id]
  return out
}
export function unsuitable(c,k,s,d,storm=false){
  if(found(c,k,d))return 'Already grows wild.'
  if(s.wild?.length>=3)return 'Three new species already here.'
  if(s.soil<3)return 'Restore soil to at least 3.'
  if(niche(d,s).distance>(storm?4:2))return 'Water and shade too far from its native ground.'
  return ''
}
export function seedBank(c,k,s,d){
  s.wild=[...(s.wild||[]),d.id]
  c.f.sites[k]=s
  c.mark('escaped','Let a new species take root in the field margins')
}

// Several wild species can follow the same road. Pick one deterministically,
// preferring to spare reserves, avoid repeated roots on a trial, then to
// draw on the fullest group. A pinned root overrides the tie breaker.
export function roads(c,s){
  const b=c.f.barge,here=c.at,out={}
  const plants=[...deck(c),...s.plots.filter(p=>niche(records[p.id],s).good)]
  const grown=new Set(plants.filter(ripe).map(p=>p.id))
  const rank=id=>{
    const d=records[id]
    return 1000*Number(!grown.has(id)&&!s.bank[d.group])+100*Number(id!==b.pin)+
      20*Number(b.lap?.roots.includes(id)||false)+10*Number(!grown.has(id))-s.bank[d.group]
  }
  const wild=wildLinks(c,here)
  for(const k in wild)if(exists(c,k))out[k]=wild[k].slice()
  for(const id of grown)for(const k of range(c,records[id]))if(k!==here&&exists(c,k)){
    out[k]??=[]
    if(!out[k].includes(id))out[k].push(id)
  }
  return Object.entries(out).map(([k,roots])=>{
    roots.sort((a,b)=>rank(a)-rank(b))
    const id=roots[0],d=records[id],free=grown.has(id)
    const cost=free?0:1
    return {k,roots,id,d,free,cost,blocked:s.bank[d.group]<cost,hours:free||c.f.parish?.verdict==='carriers'?1:2}
  })
}
// The planner considers the player's existing express exits only at the
// first stop. Downstream it reports a *native* route, ignoring depletion.
export function plan(c,options,target){
  const queue=options.map(({k})=>[k]),seen=new Set([c.at,...options.map(({k})=>k)])
  for(let i=0;i<queue.length;i++){
    const path=queue[i],last=path.at(-1)
    if(last===target)return path
    for(const k in wildLinks(c,last))if(!seen.has(k)&&exists(c,k)){
      seen.add(k)
      queue.push([...path,k])
    }
  }
  return []
}

const effect={
  woody:['casts shade',0,1],hedge:['drips water',1,0],
  field:['lets in sun',0,-1],herbs:['drains water',-1,0],blooms:['attracts bees',0,0]
}
const describe=p=>records[p.id].name+' '+(ripe(p)?'ripe':p.grown+'/'+p.wait)
export const deckText=b=>b.deck.length?b.deck.map((p,i)=>(i+1)+'. '+describe(p)+' · '+effect[p.group][0]).join('\n'):'Bare deck. Take a plant sample aboard or lift a stand.'
export function gains(b,soil,k){
  return b.deck.map((p,i)=>{
    const d=records[p.id]
    const left=b.deck[(i+b.deck.length-1)%b.deck.length]
    const pre=left===p?null:left.group
    const [,water,cover]=effect[pre]||['',0,0]
    const env={water:clip(soil.water+water),cover:clip(soil.cover+cover),work:{}}
    const gap=niche(d,env).distance
    const boost=(pre==='blooms'||b.hive?.type==='bee'||b.hive?.type==='mason')&&['hedge','field','blooms'].includes(p.group)
    const base=d.keys.includes(k)?3:gap<=1?2:gap<=2||b.canopy?1:0
    const gain=base?base+Number(boost):0
    return Math.min(p.wait-p.grown,gain)
  })
}
export function growing(b,soil,k){
  const g=gains(b,soil,k)
  return b.deck.map((p,i)=>records[p.id].name+' '+(ripe(p)?'ripe':'+'+g[i])).join(', ')
}

export function winBarge(c){
  if(c.f.barge.skiff)return
  c.f.barge.skiff=true
  c.mark('skiff','Grew a root barge that knows the way home')
  c.give('floraBarge')
  c.log('The first root planted on deck has wound round itself in a little oval. You take a knife and free it. A perfect little barge, capable of following a length of timber even under water. It folds to the size of a shoe.')
}
function plant(c,id){
  const b=c.f.barge,d=records[id]
  const wait=Math.max(2,(d.group==='woody'?8:d.group==='hedge'?6:4)-Number(c.rank('wild')>=4)-Number(c.rank('lore')>=5))
  b.deck.push({id,group:d.group,grown:0,wait})
  c.f.panel='bargeDeck';c.f.offset=0
  c.log('You sink the little '+d.name.toLowerCase()+' bed into its socket. The deck bobs under your feet.')
}
export function deckActions(c,add,s){
  const f=c.f,b=f.barge,group='Deck garden',go=turn(c,add,group),full=b.deck.length>=berths(b)
  const stock=ids(c).filter(id=>living(records[id])&&!b.deck.some(p=>p.id===id))
  if(f.panel==='bargePlant'){
    pages(c,add,stock,7,id=>{
      const d=records[id]
      add('pot'+id,'Plant '+d.name,{group,cost:{[d.item]:1},disabled:full?'No socket free':'',
        hint:effect[d.group][0]+' on the next bed. When ripe, steers to '+d.keys.filter(k=>exists(c,k)).map(k=>name(c,k)).join(', ')+'.'},()=>plant(c,id))
    })
    return
  }
  if(f.panel==='bargeLift'){
    s.plots.forEach((p,i)=>add('liftRoot'+i,'Lift '+describe(p),{group,
      disabled:full?'Deck full':b.deck.some(d=>d.id===p.id)?'Already aboard':'',hint:'Move the entire living stand. Keep its growth.'},()=>{
      b.deck.push(...s.plots.splice(i,1))
      save(c,s)
      f.panel='bargeDeck'
      c.log('You put a spade in at each corner. A nest of sleeping mice comes aboard with the roots.')
    }))
    return
  }
  if(f.panel==='bargeBed'){
    const i=b.pick,p=b.deck[i]
    if(!p)return
    const d=records[p.id],home=d.keys.includes(c.at)
    const bonus=b.hive&&['bee','mason'].includes(b.hive.type)&&['hedge','field','blooms'].includes(p.group)
    const yieldN=2+Number(home)+Number(!!bonus)
    add('cutDeck','Pick '+d.name+' ×'+yieldN,{group,disabled:ripe(p)?'':'Wait for more crossings.',hint:'Keep the stand. Resets its growth and steering.'},()=>{
      c.give(d.item,yieldN)
      note(c,p.id,false,yieldN)
      p.grown=0; f.panel='bargeDeck'
      c.log('You take in the crop from a square yard of travelling earth. '+d.name+' ×'+yieldN+'.')
      winBarge(c)
    })
    const may=s.plots.length<(s.work.glass?5:3)&&!s.plots.some(q=>q.id===p.id)
    if(!found(c,c.at,d))add('scatter','Let '+d.name+' grow wild here',{group,hours:3,
      disabled:!ripe(p)?'Wait for the bed to ripen.':unsuitable(c,c.at,s,d),
      hint:'Use this crop. Keep the bed. Adds wild forage and root passages to every bank with this plant.'},()=>{
      seedBank(c,c.at,s,d)
      p.grown=0
      f.panel='bargeDeck'
      c.log('You lash a switch to the side of the boat and beat the seed along the bank. When you pull out again a tangle of white threads hangs between the new ground and the old.')
      winBarge(c)
    })
    add('landDeck','Set the bed ashore',{group,disabled:may?'':'Needs an empty stand and a different crop.',hint:'Transfer all growth. '+(niche(d,s).good?'Good conditions.':'Out of range here. Adjust water or shade before harvesting.')},()=>{
      b.deck.splice(i,1)
      s.plots.push(p)
      save(c,s); f.panel='bargeDeck'
      c.log('The men with the spades ask where you want it. The roots work into the bank at once.')
      if(!home)c.mark('move','Established a crop beyond its old range')
      if(ripe(p))winBarge(c)
    })
    if(b.deck.length>1)add('shiftBed','Swap with the next bed',{group,hours:0,hint:'Wraps from the last socket to the first.'},()=>{
      const j=(i+1)%b.deck.length
      b.deck[i]=b.deck[j]
      b.deck[j]=p
      f.panel='bargeDeck'
      c.log('You send the bed along on rollers. A beetle runs beside it, trying to get on.')
    })
    add('compostDeck','Lift the bed for compost',{group,hint:'Permanently remove it. Restore 2 local soil.'},()=>{
      b.deck.splice(i,1)
      s.soil=Math.min(8,s.soil+2)
      save(c,s);f.panel='bargeDeck'
      c.log('The garden comes apart in slabs. You spread it on the bank.')
    })
    return
  }
  if(!full){
    go('pot','Grow a sample on board','bargePlant','You open the nursery box.',{disabled:stock.length?'':'Gather a different plant first.'})
    if(s.plots.length)go('liftBeds','Bring a stand aboard','bargeLift','You unroll a heavy length of sacking.')
  }
  s.wild?.forEach(id=>add('clearWild'+id,'Clear wild '+records[id].name,{group:'New arrivals',hours:3,
    hint:'Remove the new population and its ferry links here. Keep any planted stand.'},()=>{
    s.wild=s.wild.filter(v=>v!==id)
    save(c,s)
    c.log('You lift the last outlying roots with a fork. The old vegetation closes over the gap.')
  }))
  b.deck.forEach((p,i)=>go('bed'+i,describe(p),'bargeBed','You kneel at the edge of the bed.',{group:'Deck beds',hint:'Harvest, swap or send ashore. '+effect[p.group][0]+' on the next bed.'},()=>b.pick=i))
  if(!b.canopy){
    const build=(item,cost)=>add(item?'airRoof':'clothRoof',item?'Inflate a canopy with balloon pith':'Sew a shelter over the deck',{group,cost,hours:2,
      hint:'A fourth bed and at least one growth in any climate.'+(item?' Can rise to Sun.':'')},()=>{
      b.canopy=item?'air':'cloth'
      c.log(item?'The pith drinks air until your little craft is straining at the painter. The deck has grown an extra socket.':'You fix the last guy. Four patches of dry ground under cover. It feels a little like home.')
    })
    if(c.state.bag.forestPith)build(true,{forestPith:1})
    build(false,{cloth:2,rope:1,wood:2})
  }else if(b.canopy==='cloth'&&c.state.bag.forestPith)add('airRoof','Line the shelter with balloon pith',{group,cost:{forestPith:1},hint:'Lift the whole barge to Sun.'},()=>{
    b.canopy='air'
    c.log('Air flows into the seams. Slowly the deck rises clear of the grass.')
  })
}

export function deckScene(c,s){
  const f=c.f,b=f.barge,header='Deck · '+b.deck.length+'/'+berths(b)+' beds'+(b.canopy?' · '+(b.canopy==='air'?'air canopy':'cloth canopy'):'')+'\n'+deckText(b)
  if(f.panel==='bargeBed'&&b.deck[b.pick]){
    const p=b.deck[b.pick],d=records[p.id]
    return header+'\n\n'+d.name+'. '+d.note+' Native at '+d.keys.filter(k=>exists(c,k)).map(k=>name(c,k)).join(', ')+'.'
  }
  return header+'\n\nCross to a native bank for 3 growth, a close match for 2 or a fair match for 1. Each bed changes the next bed’s conditions, even from last to first. Flowers add 1 to suitable fruit, crops or flowers. Mature plants steer from anywhere to their native banks.\nHere · '+moisture[s.water]+', '+light[s.cover]+'.'
}
