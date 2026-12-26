// Shared prison rules. Time boundaries use absolute engine hours. No travel links
// inside: each short crossing can earn notice. Only local goods can be impounded.
export const names={T:'Tern',B:'Bennet',S:'Sister Dorn',M:'Mab'}
export const people=Object.keys(names)
export const raw=['wire','linen','tallow','reed','paper','poppy']
export const goods={wire:'wire',linen:'linen',tallow:'tallow',reed:'cane',paper:'paper',poppy:'poppy',
  saw:'wire saw',line:'line',float:'bladder',key:'soft key',wax:'impression',coat:'grey coat',pass:'pass',
  drug:'sleep oil',lamp:'lamp',skin:'double',shroud:'winding sheet',kite:'sail',hook:'grapple',blank:'blank',mould:'tithe mould'}
export const rooms={
  Cell:['The yellow gallery','In the morning the sun hits the piss pots. Gold splashes right up the limewashed wall. Four iron beds and, hung from a ring like any other piece of equipment, a crooked fiddle.'],
  Yard:['Weighing yard','A cobbled square broken up into little squares, one for each pair of boots. The whole thing slung, by four chains like city walls, from the top of the valley. The black marks dance on the beam overhead.'],
  Mess:['The six kettles','Pulleys lower six vast copper pots into the coals. Oil spits on the iron lip of the last. All day they rock and talk together.'],
  Wash:['The bleaching shed','A flag of white drawers, stiff with frost, cracks like a volley. Above the door a barber pole turns in the draught from the laundry chute.'],
  Mill:['Wire school','Draw benches for the long lengths, treadles for the twists. A board of prize specimens. One fine as a hair is signed in letters as wide as a hand.'],
  Sick:['The swallows’ ward','In the potting shed at the end of the valley they sell a red clay sparrow that sings when you blow into its tail. There must be six hundred of them on the sills here.'],
  Book:['The little court','Rows of heads nod like pond lilies at the blackboard. Sworn to tell the truth, they have to go a long way back.'],
  Gate:['The dog gate','A chase of savage iron hounds, all teeth to the outside and hollow pink mouths on the inside. Here the bridge is made fast to a brass drum.'],
  Flue:['The disused flue','A single fireplace with a chimney the size of a church. Beneath your feet, when you dangle them from the first rung, the sound of an oar turning in a lock.'],
  Loft:['Balance house','Sooty brass, hot steel, the reek of vulture. The black iron tongue that declares the two sides even has worn a groove as deep as a doorway in the ceiling.'],
  Tank:['Cold cistern','A barrel as broad as the yard. Against one side a crooked mast lifts and falls with the level. Someone has painted the points of the compass on the wall in luminous mould.'],
  Belly:['The King’s other prison','In one pan of the balance the Hundredweight. In the other, here, another place rather like it. Windows no bigger than nail holes, iron shutters, six thousand pigeonholes. Each holds a human shape in lead.'],
  Shelf:['The sky pastures','Blackberry bushes bend down over the edge of the world. You smell goat droppings, baking brick, and where the path goes over, the cold thin smell of great height.']
}
export const places=Object.fromEntries(Object.entries(rooms).map(([id,[name,desc]])=>['gaol'+id,{name,desc}]))
places.gaolSteps={name:'The Hundredweight',links:['court'],desc:'From this end of the bridge the prison looks like an enormous iron cradle. A blue ribbon of smoke streams through the bars. Far below, between the toes of the mountain, the little fires of the potters are coming on.'}
places.gaolHouse={name:'The House of Broken Cups',links:['gaolSteps'],desc:'A room under the bridge. Everyone here has someone up there. They will feed you if you wash up and if you break a cup you must cement the pieces into the long table. There’s a picture coming.'}
export const inside=at=>Object.hasOwn(rooms,at.slice(4))&&at.startsWith('gaol')
export const at=c=>c.at.slice(4)
export const count=(f,k)=>f.goods[k]||0
export const give=(f,k,n=1)=>{f.goods[k]=count(f,k)+n}
export const list=cost=>Object.entries(cost).map(([k,n])=>n+' '+(goods[k]||k)).join(', ')
export const misses=(f,cost)=>{
  const missing=Object.entries(cost).filter(([k,n])=>count(f,k)<n).map(([k,n])=>(n-count(f,k))+' '+goods[k])
  return missing.length?'Need '+missing.join(', '):''
}
export function spend(f,cost){
  for(const [k,n] of Object.entries(cost)){
    if(n>count(f,k))throw Error('Missing prison stock '+k)
    give(f,k,-n)
  }
}
export const members=ids=>ids.map(k=>names[k]).join(', ')
export const within=(f,k)=>!f.out[k]
export const friend=(f,k)=>f.bond[k]>=2
export const loyal=f=>people.filter(k=>friend(f,k))
export const day=c=>c.time>=6&&c.time<18
export const until=(c,h)=>(h+23-c.time)%24+1
export const next=c=>Math.min(until(c,6),until(c,18))
export const shield=c=>c.hour<c.f.safe

export const eyes=(n)=>n+' eye'+(n===1?'':'s')
export const money=(f,n)=>f.cash<n?'Need '+eyes(n-f.cash)+' more':''
export const second=c=>c.f.bellFree||c.f.law.count
export const danger=c=>c.f.hot?5:6
export const post=c=>['Yard','Cell'].includes(at(c))
export const quiet=c=>shield(c)||!!c.f.bellFree
export const alert=(c,n)=>{
  if(!quiet(c))c.f.heat=Math.max(0,c.f.heat+n)
}
export const risk=(c,n)=>quiet(c)||!n?'':'+'+n+' notice'+(c.f.heat+n>=danger(c)?' (caught!)':'')
export function move(c,to){c.f.menu='';c.move('gaol'+to)}
export function proof(c,k){
  if(!c.f.proofs.includes(k)){
    c.f.proofs.push(k)
    c.log('For the commission you keep a record of '+k+'.')
    c.xp('lore')
  }
}
export const guard=c=>c.f.hot?'Keeper Voss has distributed your old likeness.':''
export function catchUp(c){
  const f=c.f
  f.heat=1;f.cash=Math.max(0,f.cash-2);f.cover=0
  f.crew=[];f.safe=0;f.menu=''
  move(c,'Cell')
  if(f.mode==='raid'){
    f.mode='bond'; f.term=8
    c.log('The keeper recognises you. By a very old rule a visitor found under the roof after hours may be set to labour for eight hours. You wake in yellow again, two eyes lighter at most. Your friends have scattered.')
  }else{
    c.log('The chain jerks sideways. They have you in a net before you see a single face. A cold bath, loss of up to two eyes, back to the gallery. Any accomplices slip away and the tools stay hidden.')
  }
}
export function initial(){
  return {mode:'',menu:'',cash:0,term:0,goods:{},bond:{T:0,B:0,S:0,M:0},crew:[],out:{},claims:{},pledge:{},after:{},
    stock:{},water:2,valve:0,friction:0,debt:0,due:0,heat:0,safe:0,cover:0,open:{},proofs:[],law:{},seen:{},route:{},friends:{},events:{},camp:[],bridge:0,dials:[0,0,0]}
}
// Keep clocks idle in the wider world. Trade credit never compounds.
export function tick(c,from,to){
  const f=c.f
  if(f.valve)f.water=Math.min(4,Math.max(0,f.water+f.valve*(to-from)))
  if(f.due&&from<f.due&&to>=f.due){
    f.debt+=2
    if(inside(c.at)) c.log('Two eyes for standing over. The club freezes your credit until you settle.')
  }
  if(!inside(c.at)||!f.mode||f.wave)return
  if(f.heat>=danger(c))return catchUp(c)
  if(second(c))return
  const first=from+((5-from%12+12)%12)+1
  for(let t=first;t<=to;t+=12){
    if(post(c)){
      if(f.heat)c.log('You step on your square. The little brass weight rings true. −2 notice.')
      f.heat=Math.max(0,f.heat-2);continue
    }
    if(t<=f.safe){c.log('Through the din of the chains you hear one sweet false note. The weighers have covered you.');continue}
    if(f.cover>0){f.cover--;c.log('At the bell they take the bundle in your bunk for you. It goes into the stove at once.');continue}
    c.log('A terrible jolt. You missed the weighing.')
    return catchUp(c)
  }
}
export function start(c,mode,to='Cell'){
  const f=c.f
  f.mode=mode;f.started=true;f.writ=0
  f.heat=0;f.safe=0;f.cover=0;f.crew=[]
  if(f.judgment==='farm')f.safe=c.hour+6
  f.term=mode==='bond'?12:0
  move(c,to)
  if(!f.intro&&mode!=='raid'&&!f.bellFree){
    f.intro=true;f.cash+=3
    c.log('“You’ll want to eat on Sundays.” A small woman with a cork foot tips three little rings of bone into your hand. “Eyes. No strings. I’m Tern.”')
    c.log('“Roll at six and eighteen, here or in the yard. When they’re watching you too hard do a shift. In a pinch tell Voss you’re ill. He’ll let you out on bond. Then come back and get me.”')
  }
}
export const exits={
  bond:['Steps','Recognisance'],release:['Steps','Receipt in full'],recall:['Steps','The King’s visitor'],back:['Steps','Home by the bridge'],
  tooth:['House','A hollow tooth'],cart:['free','Clean linen'],rope:['fell','The long abseil'],kite:['sky','Wings over the wall'],dive:['under','Below the falls'],
  mine:['mine','Into the copper'],paper:['Steps','A fine hand'],death:['still','Among the dead'],turn:['House','The light side'],
  army:['court','Marching order'],snow:['gaolHouse','The last weighing']
}
export function exit(c,id,text){
  const f=c.f,[to,title]=exits[id]
  c.log(text)
  const legal=['bond','release','recall','back','snow'].includes(id)
  if(!legal){
    if(f.mode!=='raid'&&!f.bellFree){
      // The common roll distinguishes a fresh breach from a settled one,
      // including escapes made with the roll closed. Older saves only have marks.
      f.breaks=(f.breaks??Number(c.done('gaol:escape')))+1
      f.hot=true;c.mark('escape','Escaped the Hundredweight')
    }
    c.mark('way'+id,title)
    f.route[id]=true
  }else if(id==='release'){f.hot=false;c.mark('served','Worked off a debt to the King')}
  for(const k of f.crew){f.out[k]=id;f.claims[k]=!legal}
  if(f.crew.length){
    if(!legal)f.aided=(f.aided??Number(c.done('gaol:rescue')))+1
    c.mark('rescue','Brought a friend out of the Hundredweight')
    c.log(members(f.crew)+' will meet you under the bridge at the House of Broken Cups.'+(legal?' Their writs are clean.':' The warrants go to every gate by morning.'))
  }
  f.mode='';f.writ=0;f.crew=[];f.safe=0;f.cover=0;f.heat=0;f.menu=''
  if(['Steps','House'].includes(to))move(c,to)
  else c.move(to)
}
// Local materials are distinct from shared items. opts.need, price, heat are
// checked when actions are offered and collected here in the callback.
export function offer(c,add,group){
  return (key,label,opts,fn)=>{
    const {need={},price=0,heat=0,hint='',disabled='',...rest}=opts,f=c.f
    add(key,label,{group,...rest,disabled:disabled||money(f,price)||misses(f,need),
      hint:[hint,price?eyes(price):'',list(need),risk(c,heat)].filter(Boolean).join(' · ')},()=>{
      spend(f,need);f.cash-=price;alert(c,heat);fn()
    })
  }
}
export function panel(c,add,key,label,group='Under the table',hint=''){
  add(key,label,{hours:0,group,hint},()=>{c.f.menu=key;c.log(label+'.')})
}




