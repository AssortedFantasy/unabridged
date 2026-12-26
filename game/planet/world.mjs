// A ring, indexed east from Apron. One independent population per people per
// strip, 0–3. Never use clock ticks. Project the entire age before committing.
export const sites=['Apron','Bell','Comb','Dimple','Elbow','Fin']
export const peoples=['Flames','Loam','Nets','Long Ice']
export const ring=i=>(i+6)%6
export const terrain=i=>['basin','plain','ridge'][i+1]
export const heat=(f,i)=>f.tile?.i===i?f.tile.h:(f.mill?f.mill[ring(i-f.sun)]:3-Math.min(ring(i-f.sun),ring(f.sun-i)))+f.air-f.land[i]
export const suits=(h,w)=>h>=3?0:h<=0?3:w?2:1
export const world=()=>({
  name:'',age:0,sun:0,air:0,land:[0,0,0,0,0,0],sea:[0,1,0,1,1,0],
  life:sites.map(()=>[0,0,0,0]),bone:sites.map(()=>0),heard:[],friends:[],
  work:null,sky:null,menu:'',pin:-1,told:false,staff:false
})
export function plan(f){
  const p={sun:f.sun,air:f.air,sea:[...f.sea],land:[...f.land],mill:f.mill||null,tile:f.tile||null}
  if(f.sky){
    if(f.sky.spin)p.sun=ring(f.sun+f.sky.spin)
    else p.air+=f.sky.air
  }
  if(f.work){
    const {from,to,type}=f.work
    p[type][from]--;p[type][to]++
  }
  // Each scorched sea loses one measure to the nearest cooler vacant coast.
  const clouds=[],rain=[]
  sites.forEach((_,i)=>{
    if(heat(p,i)<3||!p.sea[i])return
    for(let n=1;n<6;n++){
      const j=ring(i+(f.westerly?-n:n))
      if(heat(p,j)>2||p.sea[j]>=2)continue
      p.sea[i]--;p.sea[j]++;clouds.push(sites[i]+' → '+sites[j]);rain.push([i,j]);break
    }
  })
  const kinds=sites.map((_,i)=>suits(heat(p,i),p.sea[i]))
  const births=[],burials=[]
  p.bone=[...f.bone]
  p.life=f.life.map((row,i)=>row.map((v,k)=>{
    const fits=k===kinds[i]
    const shared=[ring(i+1),ring(i-1)].some(j=>f.life[j][k]>=2)
    const sheltered=i===f.pin||row.every(strength=>strength===3)
    const next=fits?Math.min(3,v+(shared?2:1)):Math.max(0,v-(sheltered?0:1))
    if(v<3&&next===3)births.push([i,k])
    if(v===1&&next===0){
      p.bone[i]|=1<<k
      burials.push([i,k])
    }
    return next
  }))
  return {p,clouds,births,burials,kinds,rain}
}
const life=row=>row.map((v,k)=>v?peoples[k]+' '+v:'').filter(Boolean).join(', ')||'bare'
export const standing=(f,k)=>f.life.findIndex(row=>row[k]===3)
export const active=f=>peoples.map((_,k)=>standing(f,k)>=0)
export function ringScene(f){
  const {p,kinds,clouds}=plan(f)
  const cells=sites.map((s,i)=>{
    const now=life(f.life[i]),after=life(p.life[i])
    return s+' · '+terrain(p.land[i])+' '+heat(p,i)+'° · water '+p.sea[i]+' · '+now+(now===after?'':' → '+after)+(f.life[i].every(v=>v===3)?' · mutual shelter':'')
  })
  const sky=f.sky?f.sky.label:'hold',stone=f.work?f.work.label:'hold'
  return [
    f.name+' · age '+f.age+' · next noon '+sites[p.sun]+', air '+p.air+'. Sky — '+sky+'. Crust — '+stone+'.',
    'Next landscape, west to east in a ring. Life now → next age. '+(f.tile?'Tile holds '+sites[f.tile.i]+' at '+f.tile.h+'°. ':'')+(f.mill?'Mill light · '+f.mill.join(' ')+', starting at noon. ':'')+(clouds.length?'Vapour falls '+(f.westerly?'west':'east')+' at '+clouds.join(', ')+'.':f.westerly?'Wind blows west.':''),
    cells.join('\n'),
    'At 3° or more, Flames. At 0° or less, Long Ice. Between, Nets in water and Loam on dry ground. '+(!f.heard.length?'Let three ages pass to hear voices.':kinds.every((k,i)=>f.life[i][k]===3)?'Every habitat speaks.':'At strength 3 a people can speak.')
  ].join('\n\n')
}
const appear=[
  'A crown of orange walks up the flanks of the volcano. It has learnt to throw sparks deliberately, door to door. You are full of voices.',
  'You grow a pelt of little running things. They catch your dust in the fur on their legs and make it into tiny stoves. They have given the earthquake a surname.',
  'In the shallow seas something sets up a rhythm of pulls. The same big net that catches all the food does all the thinking. It wants to know what you think about.',
  'Your glacier cracks along a mile of blue. Under the panic of the birds a slower sound begins, running back through a hundred winters to the start of a sentence.'
]
// Born under a friendly sky or raised from an early extinction by the
// Long Ice or Hess, every first speaker opens their visit and counts once.
function firstVoice(c,i,k){
  if(c.f.heard.includes(k))return ''
  c.f.heard.push(k)
  c.xp('lore',1)
  return sites[i]+'. '+appear[k]
}
export function restore(c,i,k){
  c.f.life[i][k]=3
  const line=firstVoice(c,i,k)
  if(line)c.log(line)
  if(c.f.heard.length===4)c.mark('chorus','Raised four peoples on one world')
}
export function advance(c){
  const f=c.f,{p,births,burials}=plan(f)
  Object.assign(f,p,{age:f.age+1,sky:null,work:null,menu:'',pin:-1})
  const news=[]
  for(const [i,k] of births)news.push(firstVoice(c,i,k)||peoples[k]+' speak again in '+sites[i]+'.')
  for(const [i,k] of burials)news.push('The last of the '+peoples[k]+' in '+sites[i]+' settles into stone.')
  c.log('Age '+f.age+'. '+(news.join('\n\n')||c.pick([
    'The mountains wear thin at the elbows. You swallow a comet so small you feel only a little pressure in your ear.',
    'On the far side of your sun the little red companion has gone through half an orbit.',
    'Halfway through the age you discover that the lacework of rivers on your cheek has changed entirely.',
    'The ice has gone further into you. Cold brine trickles through cracks in the earth. A vein of pearls grows in the dark.'
  ])))
  if(f.heard.length===4)c.mark('chorus','Raised four peoples on one world')
}
export function plans(c,add){
  const f=c.f,group='Next age'
  const opt=(id,label,fn,hint='',disabled='')=>add(id,label,{hours:0,group,hint,disabled},fn)
  const close=()=>{f.menu=''}
  if(!f.menu){
    opt('sky','Shift the sky',()=>{f.menu='sky'},'Move noon or alter the air. Preview before advancing time.')
    opt('sea','Turn a river',()=>{f.menu='sea'},'Move one measure of water to any strip before evaporation.')
    opt('land','Fold the crust',()=>{f.menu='land'},'Lower one strip by 1 and raise another. Basins get +1° and ridges −1°.')
    if(c.has('planetShard')||c.state.bag.voidSpore||f.pin>=0)opt('pin',f.pin>=0?'Shelter · '+sites[f.pin]:'Shelter a population',()=>{f.menu='pin'},'Protect one strip against decline for this age. Free with a walking seed or a piece of Long Ice.')
    if(f.sky||f.work||f.pin>=0)opt('clear','Clear the forecast changes',()=>{f.sky=f.work=null;f.pin=-1;c.log('You let the rocks relax.')})
    return
  }
  opt('back','Keep the present plan',close)
  if(f.menu==='pin'){
    sites.forEach((s,i)=>opt('preserve'+i,'Shelter '+s,()=>{f.pin=i;close()}))
    if(f.pin>=0)opt('unpin','Withdraw shelter',()=>{f.pin=-1;close()})
    return
  }
  if(f.menu==='sky'){
    for(const [id,label,spin,air] of [['east','Turn noon east',1,0],['west','Turn noon west',-1,0],['gas','Thicken air (+1°)',0,1],['vent','Shed air (−1°)',0,-1]]){
      if(Math.abs(f.air+air)>1)continue
      opt(id,label,()=>{f.sky={spin,air,label};close()},spin?'Noon at '+sites[ring(f.sun+spin)]+'.':'Changes every strip. Air stays between −1 and +1.')
    }
    if(f.cover==='tap')for(const d of [-2,2])opt('jump'+d,'Leap to '+sites[ring(f.sun+d)],()=>{f.sky={spin:d,air:0,label:'Leap two strips'};close()})
    if(f.sky)opt('still','Leave sky alone',()=>{f.sky=null;close()})
    return
  }
  const [type,n]=f.menu.split('/'),from=Number(n),sea=type==='sea'
  sites.forEach((s,i)=>{
    if(!n){
      if(f[type][i]>(sea?0:-1))opt('from'+i,(sea?'Drain ':'Lower ')+s,()=>{f.menu=type+'/'+i},sea?f.sea[i]+' water here.':terrain(f.land[i])+' → '+terrain(f.land[i]-1))
    }else if(i!==from&&f[type][i]<(sea?2:1)){
      const label=(sea?'Water ':'Rock ')+sites[from]+' → '+s
      opt('to'+i,label,()=>{f.work={type,from,to:i,label};close()},sea?'New depth before evaporation '+(f.sea[i]+1):terrain(f.land[i])+' → '+terrain(f.land[i]+1))
    }
  })
  if(f.work&&!n)opt('solid','Leave the crust alone',()=>{f.work=null;close()})
}
