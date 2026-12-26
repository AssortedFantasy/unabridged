// Optional real passengers on Small Mercy crossings. Only changes hints on
// departures. No damage or timers for leaving the ship. The keys on the
// tenants' leases travel with them, even if a line carries the ship home.
import {place,cap,bodies} from './flight.mjs'
import {tenants,climates,berths,claimant,home,goal,short,mark} from './passengers.mjs'
const occupied=f=>f.fares.bunks.some(n=>n>=0)
const homePort='voidCabin'
const zone=(b,i)=>b.boiler+2*Number(b.stove===i)-2*Number(b.ice===i)+Number(b.drip===i)
const temp=(b,i,w)=>climates[w]+zone(b,i)
const done=(b,key)=>b.award.includes(key)
const closePair=(b,k)=>Math.abs(b.bunks.indexOf(2*k)-b.bunks.indexOf(2*k+1))===1
const pair=(b,k)=>b.bunks.includes(2*k)&&b.bunks.includes(2*k+1)
const display=(b,w,h)=>b.bunks.map((n,i)=>{
  if(n<0)return ''
  const dev=Math.abs(temp(b,i,w)-mark(n))
  return short(n)+' '+(dev<=Number(h<=24)?'comfortable':'rough')+(goal(n)===w?' (arrives)':'')
}).filter(Boolean).join(', ')
const route=(a,f)=>{
  const id=a.id
  if(!id.startsWith('void:'))return
  if(/^void:(run|coast|fly|gustFly|trim[0-9]+)$/.test(id))return f.dest
  if(id.startsWith('void:weatherWind')||id.startsWith('void:weatherGuests')){
    const dest=['Cinder','Lilt','Quince','Loom','Black'][Number(id.at(-1))]
    return f.orbit===dest?'Arch':dest
  }
  if(id==='void:yardRide')return f.orbit==='Quince'?'Arch':'Quince'
  if(id==='void:rootpath'||id==='void:mooring')return 'Arch'
  if(id==='void:moorBack')return 'Black'
  if(id.startsWith('void:class'))return id.slice('void:class'.length)
}
export function forecastPassengers(c){
  const f=c.f
  if(!occupied(f)||!['voidShip','voidStalk','voidPort','voidTooth','voidArch'].includes(c.at))return
  return a=>{
    const w=route(a,f)
    if(w)a.hint+=' Berths · '+display(f.fares,w,a.hours)+'.'
    if(a.id==='void:lift')a.hint+=' Return passengers to their starting ports.'
  }
}
function disembark(b,i){
  const n=b.bunks[i]
  b.bunks[i]=-1
  b.rough=b.rough.filter(j=>j!==n)
}
export function carry(c,a,prev){
  if(a.module!=='void'||!occupied(c.f))return
  const f=c.f,b=f.fares,w=f.orbit
  if(a.id==='void:lift'){
    b.bunks.fill(-1);b.rough=[];c.log('The cook sees the passengers safely home. They will try again.');return
  }
  // The cottage can be in tow even when the player is outside it.
  if(w===prev.flags.void.orbit)return
  c.log('Over the intercom · '+display(b,w,a.hours)+'.')
  for(const [i,n] of b.bunks.entries())if(n>=0&&Math.abs(temp(b,i,w)-mark(n))>Number(a.hours<=24)&&!b.rough.includes(n))b.rough.push(n)
  for(let k=0;k<tenants.length;k++){
    if(!pair(b,k)||tenants[k][1]!==w||!closePair(b,k)||b.rough.some(n=>Math.floor(n/2)===k))continue
    if(!b.bonds.includes(k)){
      b.bonds.push(k);c.log(tenants[k][5]+'\n\n'+tenants[k][6]+' Decide their future in the cabin.')
    }
  }
  for(const [i,n] of b.bunks.entries()){
    if(n<0||goal(n)!==w)continue
    if(!b.delivered.includes(n)){
      b.delivered.push(n);c.give('coin',3)
      c.log(short(n)+' steps off at '+w+' and leaves three coins in the box.')
    }
    disembark(b,i)
  }
  if(b.delivered.length===10&&!c.done('void:tenants')){
    c.mark('tenants','Carried every former tenant of number six')
    c.give('voidFare')
    c.log('The last of the ten names comes off the list. Behind it a little watch hangs on a string. It keeps the time on every world at once.')
  }
}
function cabinScene(f){
  const b=f.fares,w=f.dest||f.orbit
  if(b.pending>=0)return tenants[b.pending][6]+'\n\nBoth tenants have signed in the margin. They’ve left a space for your name at the bottom.'
  return [
    'Orbit · '+f.orbit+' · boiler '+b.boiler+'. Showing '+(f.dest?'next stop ':'local climate ')+w+' ('+climates[w]+'°). '+b.delivered.length+'/10 delivered.',
    berths.map((s,i)=>{
      const n=b.bunks[i]
      return s+' · '+temp(b,i,w)+'°'+(i===b.stove?' fire':'')+(i===b.ice?' ice':'')+(i===b.drip?' well':'')+' · '+(n<0?'empty':short(n)+' wants '+mark(n)+'° to '+goal(n)+(b.rough.includes(n)?' (rough)':''))
    }).join('\n'),
    'Match the arrival temperature. Up to 24 hours, one degree either way is fine. Fire adds 2, ice takes 2. Both can occupy one berth. The boiler changes all three. Set a course upstairs for a forecast.',
    'Each first delivery pays 3 coins. Bring a pair together in adjacent berths, comfortable the whole way, to hear their story. Missed pairs can try again from their home port. Put a passenger ashore to send them home.',
    tenants.map(([from,to,title],k)=>title+' · '+from+' → '+to+(b.award[k]?' · settled':b.bonds.includes(k)?' · ready':b.delivered.includes(2*k)&&b.delivered.includes(2*k+1)?' · retry together':'')).join('\n'),
    'Worlds · Cinder 3°, Lilt 2°, Arch 1°, Quince 0°, Loom −1°, Black −2°.'
  ].join('\n\n')
}
function settlement(c,add){
  const b=c.f.fares,k=b.pending
  for(const [id,label,line,hint] of tenants[k][7]){
    add('settle'+id,label,{hint:'Permanent. '+hint},()=>{
      b.award[k]=id;b.pending=-1;c.log(line+' '+hint)
      if(id==='fund')c.give('coin',24)
      if(id==='sundays')c.give('voidPearl',3)
      if(id==='sole')c.give('voidPrint')
      c.xp('heart',2)
      if(b.award.every(Boolean))c.mark('mates','Reunited all five pairs in the Small Mercy')
    })
  }
  add('laterFare','Decide later',{hours:0},()=>{b.pending=-1})
}
function cabin(c,add){
  const f=c.f,b=f.fares
  if(b.pending>=0){settlement(c,add);return}
  for(const k of b.bonds)if(!b.award[k])add('chooseFare'+k,tenants[k][2],{group:'Lease settlements',hours:0,hint:'Hear the pair’s story and choose their future.'},()=>{b.pending=k})
  for(const [k,t] of tenants.entries()){
    if(b.bonds.includes(k)||t[0]!==f.orbit)continue
    for(let n=k*2;n<k*2+2;n++){
      if(b.bunks.includes(n))continue
      const [title,deg,line]=claimant(n)
      add('fare'+n,'Take '+title+' to '+goal(n)+' · '+deg+'°',{group:t[2],hours:0,disabled:b.bunks.includes(-1)?'':'No berth.',hint:line+(b.delivered.includes(n)?' Repeat trip.':'')},()=>{
        b.bunks[b.bunks.indexOf(-1)]=n;c.log(t[4])
      })
    }
  }
  for(const [i,n] of b.bunks.entries()){
    if(n<0)continue
    add('offFare'+i,'Send '+short(n)+' back to '+home(n),{group:'Passengers',hours:0,hint:'Retry from the starting port.'},()=>{
      disembark(b,i);c.log('There is a place on the post boat. They leave their name in the book for another trip.')
    })
  }
  if(occupied(f))for(let i=0;i<2;i++)add('swapFare'+i,'Swap '+berths[i]+' and '+berths[i+1],{group:'Passengers',hours:0},()=>{
    const n=b.bunks[i];b.bunks[i]=b.bunks[i+1];b.bunks[i+1]=n
  })
  const limit=done(b,'roam')?3:2
  for(const d of [-1,1])if(Math.abs(b.boiler+d)<=limit)add(d>0?'heatUp':'heatDown','Boiler to '+(b.boiler+d),{group:'Heating',hours:0},()=>{b.boiler+=d})
  for(const [id,label] of [['stove','Fire (+2)'],['ice','Ice (−2)'],['drip','Well (+1)']]){
    if(id==='drip'&&!done(b,'well'))continue
    const j=(b[id]+1)%3
    add('slide'+id,label+' to '+berths[j],{group:'Heating',hours:0,hint:'Moves one place at a time, then back to the window.'},()=>{b[id]=j})
  }
  if(b.drip>=0)add('dryFare','Close well',{hours:0,group:'Heating'},()=>{b.drip=-1})
  add('upFare','Return to the flight chart',{hours:0,group:'Small Mercy'},()=>{c.move('voidShip');c.log('You close the cabin door. The thermometer on the outside settles.')})
}
function service(c,add){
  const f=c.f,b=f.fares
  if(c.at==='voidCabin'){cabin(c,add);return}
  if(c.at!=='voidShip')return
  if(!b.open){
    if(!f.flown.length&&!c.done('void:weather'))return
    add('fareBook','Read the rent book',{group:'Small Mercy',hours:0,hint:'Carry passengers on real flights. Optional cabins.'},()=>{
      b.open=true;c.move(homePort)
      c.log('“Paid up to the end of the world.” The ink has bled through six pages. When you separate them you find ten names. All the tenants who ever paid to live in number six are entitled to carriage.\n\nOne pair waiting at each of the Arch, Cinder, Lilt, Quince and Loom. Three places in the spare room.')
    })
    return
  }
  add('cabin','Open the passenger cabin',{group:'Small Mercy',hours:0,hint:'Board former tenants, adjust heat or settle a lease.'},()=>{c.move(homePort);c.log('A smell of singeing carpet comes from the spare room.')})
  const group='Old tenants'
  if(done(b,'yard')&&['Quince','Arch'].includes(f.orbit))add('yardRide','Take Lett’s lift to '+(f.orbit==='Arch'?'Quince':'the Arch'),{group,hours:4},()=>{
    f.orbit=f.orbit==='Arch'?'Quince':'Arch';f.dest='';f.windows=''
    c.log('Two knocks. The boards in the floor spring to life. '+bodies[f.orbit][3])
  })
  if(done(b,'key')&&f.orbit==='Arch')add('fareKey','Whistle through to the moon’s kitchen',{group,hours:0,disabled:occupied(f)?'Put passengers ashore first.':''},()=>{
    f.dest='';c.move('voidArch');c.log('The door of the stove swings open. Tot grabs you by the collar.')
  })
  if(done(b,'open')&&f.orbit==='Arch'&&b.meal!==c.day)add('fareMeal','Sit down with Old Nan',{group,hint:'Full healing and bread once a day.'},()=>{
    b.meal=c.day;c.give('bread');c.heal(c.maxHp);c.log('The spare room smells of boiled eggs. Old Nan has kept the morning paper warm for you.')
  })
  if(done(b,'dock')&&f.orbit==='Lilt'&&f.fuel<cap(f))add('fareSun','Ask Kip to fill the jars',{group},()=>{f.fuel=cap(f);c.log('Kip walks out over a sunbeam, leaving a trail of sparkling prints.')})
  if(done(b,'ink')&&f.orbit==='Cinder'&&b.ink!==c.day)add('fareInk','Collect ink from court',{group,hint:'One bottle a day.'},()=>{
    b.ink=c.day;c.give('ink');c.log('The bottle has two little mouths. Both are trying to tell you the latest decision.')
  })
}
export default {
  places:{voidCabin:place('The spare room','Three narrow berths have been made up with the very best linen.')},
  items:{
    voidFare:{name:'The rent collector’s watch',desc:'A hand for every sun, and another little one for the rent.',slot:'tool',traits:{focus:3,lore:1},tags:'metal tool'},
    voidPrint:{name:'Parson’s boots',desc:'One for walking on water and one for the step after that.',slot:'feet',traits:{sail:3,speed:2},tags:'leather waterproof'}
  },
  init:()=>({fares:{open:false,bunks:[-1,-1,-1],stove:0,ice:2,drip:-1,boiler:0,rough:[],delivered:[],bonds:[],pending:-1,award:['','','','',''],meal:-1,ink:-1}}),
  scene(c){
    if(c.at===homePort)return cabinScene(c.f)
    if(c.at==='voidShip'&&occupied(c.f))return 'Passengers · '+c.f.fares.bunks.filter(n=>n>=0).map(n=>short(n)+' to '+goal(n)).join(', ')+'. See departure hints for comfort.'
  },
  actions:service
}
