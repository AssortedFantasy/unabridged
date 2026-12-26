import {wards,works} from './wall.mjs'
import {make,move,at,dist,names,target,status,shield,resolveCar,cells,weapons,course,faces} from './crawler.mjs'
const titles=['The upside-down prison','The girl on the gunwale','The glass king']
const aims=[
  'Take both forts to free the people caught under the castle.',
  'Carry the king’s daughter away. Bring the centre of the car to C2 and back to C5. Fire at each stop. No need to take the forts.',
  'Take the outer towers before firing on the Crown. For a royal exchange, accept the surrender of the Crown itself.'
]
const intros=[
  'The first morning the lakes are full of reflections. At noon, though the sky above is empty, they are still full of Glory. Men in the water point long guns up at the bottoms of the boats. Your queen has a plan.\n\nDown from the rafters comes the coronation car. Three miniature wards on a hundred bronze feet. The old king used to ride in it at festivals and fire nuts and sugar into the crowd.',
  'The prison opens from the inside. The gaoler, under a white flag, makes a request. “The little girl on the gunboat. Is there any chance you could fetch her before you go? Her father is our king. He has worked out where children go when the lake dries up.”',
  'The child and the old king of Glory take one long look at one another. “Mira,” he says. She has been dead in the upper world for fifty years. Down below, the glass king opens fire on his own face.'
]
const changes=[
  'The sheep keep the car dry. No heat at C3.',
  'The herons can lift the whole car one extra move each battle.',
  'The mountain blocks the first volley from the Crown.',
  'Avar’s hound carries the first surrender message at any distance.'
]
function reset(f){
  f.car=null
  f.rack=0
}
function call(c){
  const f=c.f
  if(f.chapter===0){
    f.rig=f.lines.map(l=>l.work)
    f.lakes=f.path.slice(0,-1).filter(p=>p!==12||f.end!==0)
  }
  c.log(intros[f.chapter])
  f.phase='garage'
  reset(f)
}
function prepare(f){
  const b=f.car=make(f)
  target(b)
  if(f.chapter===2&&f.end===2)b.forts[2].aim=[]
  return b
}
const label=(f,i)=>wards[i]+' • '+works[f.rig[i]][0]
export function printScene(c){
  const f=c.f
  if(f.phase==='car')return status(f)
  if(f.phase==='garage')return titles[f.chapter]+' • '+aims[f.chapter]+'\n\n'+f.rig.map((k,i)=>(i===f.rack?'› ':'')+label(f,i)+' • '+weapons[k]).join('\n')+
    '\n\n'+changes[f.end]+' Lake squares • '+f.lakes.map(at).join(', ')+'. You may withdraw and rebuild freely between attempts.'
  if(f.phase==='accord')return f.exchange?'Each king sits on his side of the water with his elbows on the table. Between the two of them a girl is growing quite tired of questions.':'A broken chair floats to the surface. The child waits for somebody to say where she is to go.'
  return f.settlement?[
    'Twice a year the foundries down tools for the change of court. Whoever is underneath gets the summer.',
    'Queen Mira comes ashore in a smock of waterweed. She spends her first morning on the throne counting out pennies for the ferrymen.',
    'A thousand tiny kings and soldiers look up out of the paving stones of Glory. In rain they march.'
  ][f.settlement-1]+' '+f.sworn+' forts surrendered to you.':''
}
function garage(c,add){
  const f=c.f,i=f.rack
  for(const j of [0,1,2])if(i!==j)add('rack'+j,'Work on '+wards[j],{hours:0,group:'Car'},()=>{f.rack=j;c.log(label(f,j))})
  for(const [k,v] of Object.entries(weapons)){
    if(f.rig[i]===k)continue
    const other=f.rig.indexOf(k)
    add('mount'+k,'Fit '+works[k][0],{hours:0,group:'Arm '+wards[i],hint:v+(other>=0?' Swap with '+wards[other]+'.':'')},()=>{
      if(other>=0)f.rig[other]=f.rig[i]
      f.rig[i]=k;c.log(label(f,i)+' • '+v)
    })
  }
  add('roll','Roll down into the lake',{hint:'Two moves before each volley. Enemy aim is fixed until you shoot. Your car fires first.'},()=>{
    f.phase='car'
    prepare(f)
    c.log('A farmer puts a hand up to you, and you go down through the surface of the lake without a splash. It takes a moment for your ears to catch up.')
  })
}
function close(c,b){
  const f=c.f
  const won=f.chapter===1?b.passenger&&b.pos===22:b.forts.every(t=>!t.h)
  if(!b.life.some(Boolean)){
    f.phase='garage';reset(f)
    c.log('The last wheel sticks. The car founders, rights itself and floats back up. You come home with your hair full of pennies. Refit and try this battle again.')
    return
  }
  if(!won)return
  f.sworn+=b.sworn
  if(f.chapter===0){
    const trapped=f.lines.flatMap((l,i)=>l.trapped?[wards[i]]:[])
    if(trapped.length)c.log('From the cellar doors, your own people of '+trapped.join(' and ')+'. They give you all their gold buttons for the way home.')
    else c.log('The prisoners are all heron riders. Little Odo knows every one by name. He has a bird waiting for each on the bank.')
    c.give('coin',4+trapped.length)
    c.mark('prison','Opened the doors of the drowned prison')
  }
  if(f.chapter<2){
    f.chapter++
    call(c)
  }else{
    f.exchange=!!b.exchange
    f.phase='accord';reset(f)
    c.log('When the cannon stop you can hear two little spoons ringing against the same cup. Both kings have always taken honey in their milk.')
  }
}
function manoeuvre(c,add){
  const f=c.f,b=f.car
  if(b.left){
    for(const [d,label] of [...faces.map(x=>'Go '+x),'Turn left','Turn right'].entries()){
      const m=move(b,d)
      if(!m)continue
      add('car'+d,label,{group:'Car',hours:0,hint:course(b,m)},()=>{
        Object.assign(b,m);b.left--
        c.log('Facing '+course(b,m)+'.')
      })
    }
    for(const t of b.forts){
      if(!t.h||t.h>2||shield(b,t))continue
      const near=cells(b).some((p,i)=>b.life[i]&&dist(p,t.p)===1)
      if(!near&&(f.end!==3||b.used.includes('hound')))continue
      add('yield'+t.id,'Accept '+names[t.id]+'’s surrender',{hours:0,hint:'One move. Silence it for good.'+(near?'':' Uses the hound.')},()=>{
        if(!near)b.used.push('hound')
        b.sworn++;b.left--;t.h=0
        if(t.id===8)b.exchange=true
        c.log('One gun at a time, muzzles pointing at the sky. They let the powder run out onto the water.')
        close(c,b)
      })
    }
    for(const [i,h] of b.life.entries())if(h&&b.braced<0)add('brace'+i,'Brace '+wards[i],{hours:0,group:'Car',hint:'One move. Absorb up to 3 total damage this round.'},()=>{
      b.left--;b.braced=i;c.log('The men lock shields under the wicker canopy.')
    })
  }
  b.hold.forEach((v,i)=>{
    if(!b.life[i])return
    add('toggle'+i,(v?'Arm ':'Hold ')+label(f,i),{hours:0,group:'Batteries',hint:weapons[f.rig[i]]+' Free. Persists until changed.'},()=>{
      b.hold[i]=!v;c.log(label(f,i)+(v?' ready.':' silent.'))
    })
  })
  const use=(k,label,hint,fn)=>{
    if(!b.used.includes(k))add('crew'+k,label,{group:'Once per battle',hours:0,hint},()=>{
      b.used.push(k);fn();c.log(label+' • '+hint)
    })
  }
  const available=i=>f.chapter>0||!f.lines[i].trapped
  if(c.done('siege:whelps')&&b.life.some(v=>!v))use('litter','Unfold the kennels litter','Rebuild the first wreck to 4 hull.',()=>{b.life[b.life.indexOf(0)]=4})
  if(available(0)&&b.life.some(v=>v<6))use('bread','Bron’s relief shift','Restore 2 to every ward, even wrecks.',()=>{b.life=b.life.map(v=>Math.min(6,v+2))})
  if(available(1))use('organ','Fen’s organ','Drown out all enemy signals this round. Only lakes still hurt.',()=>{for(const t of b.forts)t.aim=[]})
  if(available(2)||f.end===1)use('odo','Odo’s sky team','Gain '+(Number(available(2))+Number(f.end===1))+' extra move(s).',()=>{b.left+=Number(available(2))+Number(f.end===1)})
  if(!f.warn.includes('buried')&&cells(b).some(x=>f.lakes.includes(x)))use('ford','Borrow the foundry ferry','Drain the first occupied lake for this battle. No bonus and no heat.',()=>{
    const p=cells(b).find(x=>f.lakes.includes(x))
    b.drain=p
  })
  add('shoot','Fire the car',{hint:'Resolve the arrows. Wrecked wards cannot fire. Lose all three to return to the shed.'},()=>{
    const next=f.car=resolveCar(f)
    if(!b.passenger&&next.passenger)c.log('A little head pops up through the hatch. “Which of you is the captain?”')
    c.log('The car shivers like a struck harp. Hull • '+next.life.join(' / ')+'.')
    next.turn++;next.left=2;next.braced=-1;target(next)
    close(c,next)
  })
  add('manual','Read the gunners’ orders',{hours:0,group:'Batteries'},()=>{
    c.log('The car slides as one piece. A turn pivots around the centre. Only the landing matters. Cannot cross the edge or land on a standing fort. Brace costs a move.\n\nYour volley is simultaneous. A fort at 1 or 2 hull surrenders for a move if beside a living ward. Hold individual guns to spare targets. Surviving forts fire on the marked squares. Each lake then takes one hull from any ward on it. A living ward can still fire from one hull.\n\n'+f.rig.map((k,i)=>label(f,i)+' • '+weapons[k]).join('\n'))
  })
  add('withdraw','Withdraw to the shed',{group:'Batteries',hint:'Reset this battle only, including surrenders.'},()=>{
    reset(f);f.phase='garage';c.log('The bronze feet go scuttling up through the silver ceiling.')
  })
}
export function prints(c,add){
  const f=c.f
  if(f.phase==='after'&&!f.settlement)add('prints','Look down into the footprint lakes',{hint:'The guns are pointing up at you. Enter a second campaign beneath the water.'},()=>call(c))
  if(f.phase==='garage')garage(c,add)
  if(f.phase==='car')manoeuvre(c,add)
  if(f.phase==='accord'){
    for(const [i,label] of ['Exchange the kings each winter','Pass both crowns to Mira','Pave the lakes with looking glass'].entries()){
      const gift=['bastionMirror','bastionBell','bastionBoots'][i]
      add('treaty'+i,label,{hint:'Permanent. Keep the '+c.item(gift).name+'.',disabled:!i&&!f.exchange?'The Crown did not surrender.':''},()=>{
        f.settlement=i+1;f.phase='after'
        c.give(gift)
        c.mark(['winter','mira','pave'][i],['Made two kings share a year','Saw Mira crowned above and below','Put the reflection of Glory under glass'][i])
        c.give('coin',5+2*f.sworn);c.xp('craft',3)
        c.log(printScene(c)+' '+(5+2*f.sworn)+' coins and the '+c.item(gift).name+' for your service.')
      })
    }
  }
}
