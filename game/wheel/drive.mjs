// Shared by rivals, the player's race preview and every rally crossing.
// Sector code = road, wind, slope, posted turn speed (0 = open straight).
export const roads={
 // name, rolling resistance, extra grip, wear on heavy landings, cooling
  d:['Hardpan',1,1,0,1], s:['Loose sand',3,0,1,1],
  t:['Salt crust',0,0,1,0], p:['Stone sets',1,0,1,1],
  a:['Gravel',2,0,1,1], m:['Soft mud',3,0,0,2],
  h:['Heath',2,1,0,1], i:['Blue ice',0,-2,0,2],
  g:['Looking glass',0,-1,1,0], b:['Bone',1,0,2,1],
  y:['Wet planks',1,-1,0,2], f:['Hot clinker',2,0,2,0],
  r:['Wet turf',2,0,0,2], n:['Dry snow',3,-1,0,2]
}
export const winds=['dead calm','headwind','beam wind','tailwind','gale']
export const parts={
  hull:{
    punt:['Ferry punt','Mass 2 · 9 timber · speed 12 · grip +1',{mass:2,wood:9,limit:12,grip:1}],
    dart:['Skein','Mass 1 · 6 timber · speed 15 · tight turns cost an extra timber',{mass:1,wood:6,limit:15}],
    lug:['Land tug','Mass 3 · 13 timber · speed 11 · grip +2 · strong on descents',{mass:3,wood:13,limit:11,grip:2}],
    cross:['Redjaw No. 5','Mass 3 · 14 timber · speed 14 · grip +1 · hammer through rough landings',{mass:3,wood:14,limit:14,grip:1,shock:2}],
    leaf:['Morrow leaf','Mass 1 · 8 timber · speed 16 · grip +1 · double cooling on ice',{mass:1,wood:8,limit:16,grip:1}],
    boat:['Uphill schooner','Mass 2 · 11 timber · speed 14 · grip +1 · water crossings add 2 lengths',{mass:2,wood:11,limit:14,grip:1}]
  },
  rig:{
    lugger:['Lug sail','All round, best in a tailwind',[0,1,3,5,5]],
    fan:['Ribbed fan','Likes a breeze on the cheek',[0,3,4,3,3]],
    tent:['Tent fly','Fast downwind, pulls hard on the stays',[0,0,2,6,7]],
    mill:['Cold Iron mill','A weathercock drives the front axle straight into the wind',[0,5,4,2,3]],
    blue:['Salt blue','Fast on both reaches. Shakes at high speed in a gale',[0,2,5,5,6]],
    church:['Belfry','Deep cups catch the sound of your wheels. Gives thrust even in calm air',[2,2,3,4,4]]
  },
  shoes:{
    ash:['Ash hoops','Grip +1 everywhere',{grip:1}],
    basket:['Baskets','−2 drag in sand, snow or mud · +1 drag on stone or salt · grip +2 in soft going',{}],
    spur:['Ice spurs','Grip +4 on ice, glass or planks · +1 drag in soft going',{}],
    ivory:['Bone slicks','+2 lengths on hardpan, stone and salt · grip −1 · rough landings hurt more',{grip:-1}],
    twin:['Double truck','Grip +2 · −1 drag on soft ground · soften rough landings · speed −1',{grip:2,shock:1,limit:-1}],
    spring:['Bowed spokes','Grip +1 · turn every rough landing into 1 stored spring',{grip:1,shock:1}]
  },
  tool:{
    drum:['Clock drum','Hold 5 spring · start with 3',{capacity:5,charge:3}],
    pump:['Sweat box','Cool an extra 2 heat per sector · start with 1 spring',{cool:2}],
    foot:['Kick brake','Brake harder · grip +1 · speed −1',{grip:1,limit:-1}],
    jack:['Running jack','Refit for two extra timber and keep four speed',{}],
    kite:['Towing kite','+3 lengths in clean air on the lead · extra timber loss in gales',{}],
    horn:['School horn','Draft from up to 8 lengths back. Drafting banks one spring',{}],
    hose:['White hose','Each heat spill fills your spring. Cooling +1',{cool:1}]
  }
}
export const slots={hull:'Hull',rig:'Sail',shoes:'Wheels',tool:'Fitting'}
export const standard=()=>({hull:'punt',rig:'lugger',shoes:'ash',tool:'drum',trim:'level'})
export const trim={
  bow:'Move ballast forward. Grip +2, top speed −2.',
  level:'Keep her on an even keel.',
  tail:'Move ballast aft. Speed +1, steeper descents, grip −1.'
}
export const crewNames={ma:'Aunt Hester',kid:'Finn',wind:'Velvet',clerk:'Little Jud'}
export function stats(build,crew=[],vets=[],load=0){
  const t={mass:0,limit:0,wood:0,grip:0,cool:0,shock:0,capacity:3,charge:1,...build,load}
  for(const k of ['hull','shoes','tool']){
    for(const [a,b] of Object.entries(parts[k][build[k]][2])) t[a]=a==='capacity'||a==='charge'?b:t[a]+b
  }
  if(build.trim==='bow'){ t.grip+=2;t.limit-=2 }
  if(build.trim==='tail'){ t.grip--;t.limit++ }
  if(crew.includes('ma')){t.wood+=2;t.repair=vets.includes('ma')?3:1}
  if(crew.includes('kid')){t.grip++;t.runner=vets.includes('kid')?2:1}
  if(crew.includes('wind')){t.charge++;t.reader=vets.includes('wind')?2:1}
  if(crew.includes('clerk')){t.cool++;t.map=vets.includes('clerk')?2:1}
  if(load>0){t.limit-=load;t.wood+=load}
  t.sail=parts.rig[t.rig][2]
  return t
}
export const ship=t=>({v:Math.min(t.limit,2+(t.rush||0)),heat:t.rush?2:0,wood:t.wood,spring:t.charge,x:0})
export const moves={
  run:'Let her run',press:'Haul hard',tack:'Cross the wind',save:'Wind the spring',brake:'Take the corner',
  shoot:'Release spring',tow:'Ride the wake',stop:'Running repair'
}
export function choices(b){
  return Object.keys(moves).filter(m=>(m!=='shoot'||b.spring>0)&&(m!=='stop'||b.heat||b.wood<b.t.wood)&&(m!=='tow'||b.tow))
}
export function terrain(code){
  return roads[code[0]][0]+', '+winds[+code[1]]+({'-':' downhill','+':' uphill','=':''}[code[2]])+(+code[3]?', turn '+code[3]:', straight')
}
export function situation(s,t,code,field=[]){
  const [kind,w,slope,curve]=code, [label,resist,g,rough,cool]=roads[kind]
  const wind=+w,soft='smn'.includes(kind),hard='dpt'.includes(kind),wet='ymr'.includes(kind)
  const tow=field.find(b=>b.x>s.x&&b.x<=s.x+(t.tool==='horn'?8:4))
  const leader=field.length&&!field.some(b=>b.x>=s.x)
  const slopeLoss=slope==='+'?t.mass+t.load:slope==='-'?-t.mass-(t.trim==='tail'?1:0):0
  let drag=resist,grip=t.grip+g
  if(t.shoes==='basket'){
    if(soft){drag-=2;grip+=2}
    if('pt'.includes(kind))drag++
  }
  if(t.shoes==='spur'){
    if(soft)drag++
    if('igy'.includes(kind))grip+=4
  }
  if(t.shoes==='twin'&&soft)drag--
  if(t.shoes==='ivory'&&rough)grip--
  const threshold=+curve?Math.max(2,+curve+grip):99
  return {...s,t,tow,leader,wind,threshold,kind,rough,wet,hard,
    fall:Math.max(0,-slopeLoss),drag:drag+slopeLoss,cooling:cool+t.cool+(kind==='i'&&t.hull==='leaf'?2:0)}
}
// The displayed outcome and the applied outcome use the same pure calculation.
export function resolve(b,m){
  const {v,heat,wood,spring,t,wind,threshold,kind,drag}=b
  let thrust=t.sail[wind],burn=0,store=0,bonus=0,loss=0,braking=0
  if(m==='stop'){
    const remain=t.tool==='jack'?4:1
    return {v:remain,heat:0,wood:Math.min(t.wood,wood+4+(t.repair||0)+(t.tool==='jack'?2:0)),spring,x:b.x+remain,gain:remain,wear:0}
  }
  if(m==='press'){thrust+=3;burn+=4}
  if(m==='tack'){thrust=[0,4,3,2,2][wind]+(t.reader||0);bonus=-1;burn++}
  if(m==='save'){thrust-=2;store+=2;burn--}
  if(m==='shoot'){thrust+=spring+1;burn+=2;store-=spring}
  if(m==='tow'){thrust+=2;burn-=2;if(t.tool==='horn')store++}
  if(m==='brake'){thrust=Math.floor(thrust/2);braking=t.tool==='foot'?12:5}
  const free=Math.max(1,v+thrust-drag)
  const slow=Math.min(braking,Math.max(0,free-(threshold===99?Math.max(2,v-3):threshold)))
  if(braking&&slow){burn+=Math.ceil(slow/3);store+=Math.ceil(slow/3)}
  let speed=Math.min(t.limit,free-slow)
  const spill=Math.max(0,speed-threshold)
  if(spill){
    loss+=Math.ceil(spill/2)+(t.hull==='dart'?1:0)
    speed=Math.max(1,threshold-Math.floor(spill/3))
    bonus-=spill
    burn+=2
  }else if(threshold<99&&m==='brake'){
    bonus+=(t.runner||0)
  }
  const land=b.rough&&(b.fall>0||speed>=10)
  if(land){
    loss+=Math.max(0,b.rough-t.shock+(t.shoes==='ivory'?1:0))
    if(t.shoes==='spring')store++
  }
  if(wind===4&&speed>=9){
    if(t.rig==='blue'||t.rig==='tent')loss++
    if(t.tool==='kite')loss++
  }
  if(t.shoes==='ivory'&&b.hard)bonus+=2
  if(t.hull==='boat'&&b.wet)bonus+=2
  if(t.tool==='kite'&&b.leader)bonus+=3
  if(t.map&&threshold<99&&!spill)bonus+=t.map
  let newHeat=Math.max(0,heat+burn-b.cooling)
  const boil=newHeat>6
  if(boil){
    loss+=newHeat-6
    newHeat=4
    if(t.tool==='hose')store=t.capacity
  }
  if(loss>=wood) return {v:0,wood:Math.min(5,t.wood),heat:0,spring:0,x:b.x,gain:0,wreck:true,wear:loss,spill,boil}
  const gain=Math.max(1,speed+bonus)
  return {v:speed,wood:wood-loss,heat:newHeat,spring:Math.min(t.capacity,spring+store),x:b.x+gain,gain,wear:loss,spill,boil}
}
export function report(s){
  if(s.wreck)return 'Breakdown! No distance. Restart next sector with 5 timber.'
  return '+'+s.gain+' lengths · speed '+s.v+' · heat '+s.heat+' · timber '+s.wood+' · spring '+s.spring+
    (s.spill?' · skid':'')+(s.boil?' · steam':'')
}
export function state(s,t){
  return 'Speed '+s.v+'/'+t.limit+' · heat '+s.heat+'/6 · timber '+s.wood+'/'+t.wood+' · spring '+s.spring+'/'+t.capacity
}
export function brief(b){
  return 'Pull '+b.t.sail[b.wind]+(b.drag<0?' + descent '+(-b.drag):' − drag '+b.drag)+
    (b.threshold<99?' · safe to '+b.threshold:' · open road')+' · cool '+b.cooling
}
export function controls(add,b,run,extra=()=>'',adjust=s=>s){
  for(const m of choices(b)){
    const s=adjust(resolve(b,m))
    add(m,moves[m],{group:'Helm',hint:report(s)+extra(s)},()=>run(m,s))
  }
}
export const handbook=[
  ['Basic steering','Each sector scores the lengths you cover. The ship keeps its exit speed. Let her run adds sail pull, subtracts drag and coasts at least one length. Haul hard for three more speed and four heat. Cross the wind to make headway against a headwind. Follow another ship within four lengths for extra pull and cooling.'],
  ['Springs and turns','Wind trades two pull for two spring. Release spends the whole spring for that much pull plus one. A turn’s posted speed rises with grip. Take the corner halves pull, then brakes toward your safe speed, banking spring and heat. On the straight it slows you for the next bend. Overrun a turn and lose speed, distance and timber.'],
  ['Heat and breakage','After cooling, heat above six burns one timber per excess and drops to four. Fast or downhill on rough ground takes timber even with a cold axle. At zero timber the crew rebuild for five, losing the sector and your spring. Running repairs cool the axle and recover four timber at walking pace.'],
  ['Reading the weather','Sail ratings always read calm, headwind, beam wind, tailwind, gale. Gravity adds mass going down and subtracts it climbing. Speed ten is a hard landing. Smooth going means hardpan, heath, mud, ice, wet grass, planks or snow. Gale strains big sails from nine up.']
]
