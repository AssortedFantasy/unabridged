export const place=(name,desc,...links)=>({name,desc,links})
export const t=s=>s.split(/\s+/).map(id=>id.includes(':')||['rest','wait'].includes(id)?id:'tide:'+id)
export const slip=t('go:green go:market go:quay go:coast go:rim go:tideSlip')
export const start=[slip,t('sign embark')]
export const market=(c,add,id,label,effect,opts={})=>add(id,label,{hours:0,...opts},effect)
export function walk(c,add,id,label,to,detail,hours=0,disabled=''){
  add(id,label,{group:'Passage',hours,disabled},()=>{c.move(to);c.log(detail)})
}
export function has(c,id){return !!c.state.bag[id]}
export function pay(f,n){f.chest=Math.max(0,f.chest+n)}
export function cheer(f,n){f.spirit=Math.max(0,Math.min(6,f.spirit+n))}
export function wanted(f,n){f.heat=Math.max(0,Math.min(6,f.heat+n))}
export const vessels={
  fox:['Cutpurse','brig',5,'A shallow keel and twice the canvas. Close or open two ranges at once.'],
  ram:['Little Aunt','oared ram',7,'Iron beak. Closing to contact deals 3 hull damage.'],
  nurse:['Sister Vine','hospital ship',6,'After a victory recover 3 hull and one crew spirit.'],
  pot:['Sun Dog','mortar boat',9,'Reach with shot at all ranges. Add 2 damage beyond close range.'],
  whip:['Widow Seven','whaler',8,'Throw the irons from close range. Add 2 boarding strength.'],
  wall:['Stair of Heaven','armoured hulk',11,'An oak curtain between you and the guns. Reduce each hit by one.'],
  ringer:['Little Sunday','bell boat',0,'Ring the diving bell to spoil one hostile order per battle.'],
  horse:['The Horse Fair','pleasure barge',0,'Send over two wooden horses to take two hands off duty and close one range once per battle.'],
  lemon:['Lemon Prison','quarantine cutter',0,'Evacuate a sinking ship without giving up its salvage share.'],
  ransom:['Ransom of Kings','stone palace',0,'Once per battle drag both ships alongside for 2 hull or out to the horizon for 1 spirit.'],
  glass:['Angry Mirror','reflection',0,'She fires before your hand falls. Begin with both batteries primed for a double discharge.']
}
export const afloat=(f,id)=>f.line.includes(id)
export const escortName=id=>vessels[id][0]
export const slots=f=>f.flag?3:2
export const maxHull=f=>12+(f.copper?5:0)+(f.arsenal?2:0)
export const fleet=f=>'Hull '+f.hull+'/'+maxHull(f)+' · Spirit '+f.spirit+'/6 · Fleet chest '+f.chest+' marks · Pursuit '+f.heat+'/6.\nLine · Little Knife'+(f.line.length?' / '+f.line.map(escortName).join(' / '):' alone')+'.'
export const ready=f=>f.hull<=0?'Repair at the slip':!f.spirit?'Settle with the crew at the slip':''
export const ports=[
 ['Pale','Chalk harbour',2,'ram','The inlet narrows until the yards can touch both walls. A man with a white bucket is painting over the names cut into the cliff.'],
 ['Roan','The red anchorage',3,'fox','The sea is stained rust by a river that washes down through a hundred miles of old battlefields. The children fish here with magnets.'],
 ['Scald','The salt boilers',4,'pot','Above fifty long roofs, fifty white pillars of steam. The air in the harbour tastes like the corner of your mouth when you wake with a fever.'],
 ['Vesper','The Admiralty',5,'wall','The bells are ringing below the waterline. A line of ships, each a little larger than the last, stretches out to a fortress on a rock.']
]
export const portName=i=>ports[i][0]
export function ship(f,id) {
  if(!f.keels.includes(id))f.keels.push(id)
  if(!afloat(f,id)&&f.line.length<slots(f))f.line.push(id)
}
export function repair(f,n){f.hull=Math.min(maxHull(f),f.hull+n)}
export function divides(f,gross){
  const crew=f.shares==='equal'?Math.ceil(gross/2):f.shares==='wound'?Math.ceil(gross/3):1
  return {crew,net:gross-crew}
}
export function collect(c,gross){
  const f=c.f,{crew,net}=divides(f,gross)
  pay(f,net)
  if(f.shares==='equal')cheer(f,2)
  if(f.shares==='wound')repair(f,3)
  if(f.shares==='captain')cheer(f,-1)
  f.payroll+=crew
  c.log('The purser counts out '+crew+' marks in shares and puts '+net+' in the chest.'+(f.shares==='wound'?' The wounded fund covers three hull repairs.':f.shares==='captain'?' Nobody cheers.':' The ship’s company drink to equality.'))
}
export function grantPort(c,i,kind){
  const f=c.f
  f.gates[i]=false
  f.govSeen=true
  f.gov[i]={kind,mood:kind==='elected'?4:2,rule:'open',bank:0,garrison:0,works:'',turns:0}
  c.mark('govern','Took office in a harbour of the Knife Tide')
  c.log('The old signal book goes over the side. The first new order at '+portName(i)+' is to open the gates. The fleet can govern from the chartroom or call in personally.')
}
export function territory(f){return f.gov.filter(Boolean).length}
export const defence=g=>g.garrison+(g.mood>=4?1:0)+(g.works==='wall'?2:0)
// The squadron commits to its course when sighted. Later transfers can
// save that harbour, but leave the donor exposed on the next sortie.
function vulnerable(f){
  let target
  for(const [i,g] of f.gov.entries())if(g){
    const old=f.gov[target]
    if(!old||defence(g)<defence(old)||defence(g)===defence(old)&&g.bank>old.bank)target=i
  }
  return target
}
export function dayAtSea(c){
  const f=c.f;f.watch++
  for(const [i,g] of f.gov.entries())if(g){
    g.turns++
    const due=g.rule==='levy'?4:g.rule==='open'?2:0
    g.bank=Math.min(18,g.bank+due+(g.works==='quay'?1:0))
    if(g.rule==='levy')g.mood--
    if(g.rule==='feast')g.mood=Math.min(5,g.mood+1)
    if(g.works==='hall'&&g.turns%2===0)g.mood=Math.min(5,g.mood+1)
    if(g.mood<=0){
      c.log(portName(i)+' has struck your flag and divided the treasury. You can return to win it back.')
      f.gov[i]=null
    }
  }
  if(f.threat!=null&&!f.gov[f.threat])f.threat=null
  if(f.threat==null && f.heat>=4 && territory(f)){
    f.rescueDelay=false
    f.threat=vulnerable(f)
    f.due=f.watch+2
    c.log('An express boat brings news of a Crown squadron bound for '+portName(f.threat)+'. Respond from the chartroom within two sea turns.')
  } else if(f.threat!=null&&f.watch>=f.due){
    const i=f.threat,g=f.gov[i]
    if(g) {
      if(defence(g)>=3){
        c.log('Red sails retire from '+portName(i)+'. Your garrison held.'+(g.garrison?' One company has to disband.':''))
        g.garrison=Math.max(0,g.garrison-1)
      }else {
        f.gov[i]=null;c.log('The levies at '+portName(i)+' could not hold the roadstead. The Crown has taken the port.')
      }
    }
    f.threat=null;wanted(f,-3)
  }
}
export const seaWarning=f=>f.threat==null?'':'Crown attack on '+portName(f.threat)+' in '+(f.due-f.watch)+' sea turns. Respond in the chartroom.'
export const fleetInit=()=>({
  spirit:4,hull:12,chest:6,heat:0,watch:0,payroll:0,shares:'wound',mercy:true,
  keels:[],line:[],gov:[null,null,null,null],threat:null,orders:[],wins:0,captures:0,
  book:[],favors:[],law:[],sortie:null
})
