// Cells are strips between spokes, numbered by their clockwise entrance.
// Sweeping a horizontal edge flips all strips below. Once the path closes,
// the odd cells are its catch, including loops across the 12/1 seam.
const outer='OBFCNDBSCFXN',inner='FLJSDLNBGXOF'
const fish={
  D:['doctor fish','kiteDoctor','A tiny red mouth cleans every scratch on your hands.'],
  G:['glass leech','kiteLeech','A pale thing with gold teeth. You can see yesterday’s lunch, a very small ship.'],
  C:['bubble crab','kiteCrab','A brown fist punches a hole in the cloud. Two hundred little legs scramble into your lap.'],
  F:['rain trout','fish','The trout break in a wave of bright silver.'],
  B:['basket ray','cloth','A basket ray leaves its skin in the folds of the seine.'],
  O:['oilfin','oil','Two drops of oil fall from each long whisker.'],
  N:['night squid','ink','You hold a bottle up to the gathering darkness.'],
  S:['brine bream','salt','The bream wriggle free. A crust of salt remains.'],
  L:['lantern fry','kiteGlass','The small fry swim around a root of lightning. You coax them off with your little finger.'],
  J:['jelly palace','gem','A city of jellyfish illuminates for you. A diamond falls out of an upstairs window.'],
  X:['sawfish',null,'A toothed blade runs down the seam.']
}
export const catchItems={
  kiteDoctor:{name:'Doctor fish',tags:'animal fish medicine',value:5,desc:'Cleans wounds down to the bone. The whale hospital has work for it.'},
  kiteLeech:{name:'Glass leech',tags:'animal glass medicine',value:7,desc:'Eats metal. Use it inside a sky whale.'},
  kiteCrab:{name:'Bubble crab',tags:'animal shell',value:5,desc:'Walks on a single bubble of air. Useful inside a sky whale.'}
}
const rings=['Rim','Belt','Eye']
const dial=i=>(i+11)%12+1
const index=(r,n)=>12*r+n-1
const name=i=>(i>=12?'Inner ':'Outer ')+(i%12+1)
const code=i=>(outer+inner)[i]
const identify=i=>name(i)+' '+fish[code(i)][0]
const address=(r,n)=>rings[r]+' '+n
export const countSpecies=f=>Object.keys(f.folio||{}).length
const open=(c,i)=>!c.f.fished?.[i]||c.f.fished[i]<=c.hour
const dist=(n,m)=>(m-n+18)%12-6
const back=(p,q)=>Math.abs(p.r-q.r)+Math.abs(dist(p.n,q.n))
const fresh=(c,line)=>line.cells.filter(i=>open(c,i)&&code(i)!=='X')
const netCap=c=>c.f.double?6:4
function sweep(line,from,to) {
  const d=dist(from.n,to.n),cells=new Set(line.cells)
  for(let k=0;k<Math.abs(d);k++){
    const n=dial(from.n+(d>0?k:-1-k))
    for(let layer=from.r;layer<2;layer++){
      const i=index(layer,n)
      if(cells.has(i))cells.delete(i)
      else cells.add(i)
    }
  }
  return {...line,used:line.used+back(from,to),cells:[...cells].sort((a,b)=>a-b)}
}
const safe=(line,p)=>line.limit-line.used>=back(line,p)
const snag=(c,line)=>line.cells.length>netCap(c)?'Too wide · maximum '+netCap(c)+' cells':
  !c.f.wire&&line.cells.some(i=>code(i)==='X')?'Sawfish in the net':
  !fresh(c,line).length?'Nothing fresh':''
function contents(c,line) {
  const cells=line.cells
  if(cells.length>6)return cells.length+' cells'
  return cells.map(i=>identify(i)+(open(c,i)?'':' (empty)')).join(', ')||'empty'
}
const result=(c,line)=>[contents(c,line),snag(c,line)].filter(Boolean).join(' · ')
export function castHint(c,d){
  const f=c.f
  if(!f.net)return ''
  const p={r:d.r??f.r,n:d.n??f.n}
  if(!back(f,p))return ''
  const line=sweep(f.net,f,p)
  return ' Net · '+(!safe(line,p)?'release line':!back(line,p)?'closed · '+result(c,line):line.limit-line.used+' left, '+back(line,p)+' to return')+'.'
}
export function tow(c,d){
  const f=c.f
  if(!f.net)return
  const p={r:d.r??f.r,n:d.n??f.n}
  const line=sweep(f.net,f,p)
  if(safe(line,p))f.net=line
  else{
    f.net=null
    c.log('The line won’t reach back. You pull the slipknot. The net streams home empty.')
  }
}
const help=c=>c.done('gryphon:pair')?'Crumb':c.f.fowl?'Cormorant':c.done('kite:loft')?'Loft crew':''
function send(line,p,radial){
  const bend=radial?{r:line.r,n:p.n}:{r:p.r,n:line.n}
  return sweep(sweep(line,p,bend),bend,line)
}
function chartText(c) {
  const f=c.f
  const format=(layer,chars)=>[...chars].map((ch,i)=>open(c,index(layer,i+1))?ch:'–').join(' ')
  return [
    'Between spokes 1–2 through 12–1. Empty cells refill after 24 hours.',
    'Outer (Rim–Belt) · '+format(0,outer),
    'Inner (Belt–Eye) · '+format(1,inner),
    Object.entries(fish).map(([k,d])=>k+' '+d[0]+(f.folio?.[k]?' ✓':'')).join(' · ')
  ].join('\n')
}
const instructions='Cast in the air. Fly a loop back to the starting ring and number. Any height works. Each station and bank costs one line. Circling in place costs none. Cross a strip twice to let it go. Landing, falling or going too far reels in the line empty.\n\nTry Rim 6 to 7, bank in, glide back to 6 and bank out. That encloses Outer 6, home to the doctor fish. Haul before landing. The doctor wants a specimen at the whale hospital.'
export function netScene(c) {
  const f=c.f,l=f.net
  if(!f.seine)return ''
  const lines=[]
  if(l&&c.at==='kiteAir'){
    lines.push('Net to '+address(l.r,l.n)+' · '+(l.limit-l.used)+' line left · '+(!back(l,f)?'closed · '+result(c,l):back(l,f)+' to close'))
    if(back(l,f)){
      const n=f.n,before=dial(n-1)
      const near=[0,1].filter(i=>i===f.r||i===f.r-1).flatMap(i=>[index(i,before),index(i,n)])
      lines.push('Adjacent · '+near.map(i=>identify(i)+(open(c,i)?'':' (empty)')).join(', '))
    }
  }
  if(f.fishMap||c.at==='kiteWard'&&!f.patient)lines.push(chartText(c))
  return lines.join('\n')
}
function haul(c,line){
  const f=c.f
  f.net=null
  f.folio??={}
  f.fished??={}
  const take=fresh(c,line)
  for(const i of take){
    const k=code(i),[,item,text]=fish[k]
    c.give(item);f.fished[i]=c.hour+24
    if(!f.folio[k]){
      c.xp('wild')
      c.log(text)
    }
    f.folio[k]=true
  }
  c.log('The net comes aboard. '+take.map(identify).join(', ')+'.')
  if(countSpecies(f)===10&&c.mark('naturalist','Named ten species of cloud fish')){
    c.give('kitePearl');c.log('A little pearl that shines in the presence of high cloud sticks in the net.')
  }
}
export function seine(c,add){
  const f=c.f,line=f.net,group='Cloud fishing'
  if(!f.seine)return
  add('fishMap',f.fishMap?'Fold the fish chart':'Read the fish chart',{group,hours:0},()=>{
    f.fishMap=!f.fishMap;c.log(f.fishMap?'Read from the gap after spoke one.':'You put the folded chart away.')
  })
  if(c.at!=='kiteAir'||f.laying)return
  if(!line){
    const limit=f.longNet?12:8
    add('cast','Cast a cloud net',{group,hours:0,hint:limit+' line, '+netCap(c)+' cells. Return to '+address(f.r,f.n)+' to haul.'},()=>{
      f.net={r:f.r,n:f.n,limit,used:0,cells:[]}
      c.log('A white cork stays behind in the sky at '+address(f.r,f.n)+'.')
    })
    return
  }
  const offer=(id,title,l)=>add(id,title,{group,hours:0,hint:contents(c,l),disabled:snag(c,l)},()=>haul(c,l))
  if(!back(line,f))offer('haulNet','Haul the net',line)
  else if(help(c)&&back(line,f)<=(c.done('gryphon:realm')?4:2)){
    offer('birdTurn',help(c)+' · finish around the ring first',send(line,f,false))
    if(line.r!==f.r&&line.n!==f.n)offer('birdBank',help(c)+' · finish across rings first',send(line,f,true))
  }
  add('stow','Reel in empty',{group,hours:0},()=>{f.net=null;c.log('The wet silk slides up through the guide rings.')})
}
export function workshop(c,add){
  const f=c.f,group='Net loft'
  if(!f.seine){
    add('net','Borrow a cloud net',{group,hours:0,hint:'Fly loops in the Wheel to catch fish for the whale hospital.'},()=>{
      f.seine=true;c.log(instructions)
    })
    return
  }
  add('netLesson','Study the sample cast',{group,hours:0},()=>c.log(instructions))
  if(!f.longNet)add('long','Splice a longer warp',{group,hint:'12 line in place of 8. Free for a loft rescuer.',cost:c.done('kite:loft')?{}:{rope:1}},()=>{
    f.longNet=true;c.log('A long eye splice runs through the guide rings without a hitch.')
  })
  if(!f.wire)add('wire','Wire the footrope',{group,hint:'Haul through sawfish. Craft 3 saves the iron.',cost:c.rank('craft')>=3?{}:{iron:1}},()=>{
    f.wire=true;c.log('The doctor tries the wire with her teeth and nods.')
  })
  if(!f.double)add('double','Sew a second pocket',{group,hint:'Enclose up to six cells. Free with a bolt of royal cloth of gold in your pack.',cost:c.state.bag.gryphonBolt?{}:{cloth:2}},()=>{
    f.double=true;c.log('Two wide slings. There’s room in the second for a boy to sit and play his flute.')
  })
  if(!help(c))add('fowl','Train a cormorant',{group,hint:'Have the bird close your last two edges from the air.',disabled:countSpecies(f)<3?'Catch three different species, rescue Loft Seven or earn your spur in Burel.':''},()=>{
    f.fowl=true;c.log('She seizes the end of a cord and goes directly home. All you have to do is convince her that home is somewhere else.')
  })
}
