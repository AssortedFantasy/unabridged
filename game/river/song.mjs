import {voices,books} from './libretto.mjs'
import {trace,family,houses,note} from './echo.mjs'

export const name=i=>voices[i][0]
export const titles=['Bridle','Spade','Palm']
export const signed=n=>n>0?'+'+n:''+n
const clamp=n=>Math.max(1,Math.min(5,n))
const shore=n=>Math.sign(n-3)
const key=['Double pull (±2 instead of ±1)','Cancel a current for free','Reverse a current for free','Swim to stops one channel away']
const returning=['an all-weather berth','cheaper turns at the crown','easier recall underwater','protection at the belly']
const traits=['craft','guile','heart','wild']
const old=(g,i)=>i<4*g||i>=24
const kin=(a,b)=>a<24&&b<24&&a%4===b%4
const relatives=[
  'The old Boll trick. Put the handle of a tool to your ear, set the blade on the gunwale and hear the hands of everyone who ever worked the wood.',
  'The Otts count to twelve on the joints of one hand. Those two have come out at thirteen. Someone in the boat is getting a better deal than they bargained for.',
  'For a moment the two Little voices cross at exactly the same pitch. A glass breaks on a high shelf in a house on the bank.',
  'The living hand takes the dead wrist. The old Ashes have always said there is the faintest beat there, a great way below the skin.'
]
const borrowed=[
  'A voice out of the wood. The blade of a little plane, as it pushes out a curl of pale shaving, makes precisely this sound.',
  'A voice out of the salt. The living singer wets a fingertip and touches it to the plank. There is a little white crust on it.',
  'A voice out of the crowd. Someone on the near bank turns abruptly. The back of a head, a yard away, almost the right colour.',
  'A voice out of a body gone to earth. For the length of a single pull at the oar you have a second pair of arms.'
]
const pairs=['01','02','03','12','13','23']
const chorus=(a,b)=>voices[a][2]+' / '+voices[b][3]
const line=(a,b)=>name(a)+' & '+name(b)+' · '+chorus(a,b)
const tale=(g,a,b)=>{
  if(old(g,a)&&old(g,b))return books[g].buried
  if(kin(a,b))return relatives[a%4]
  if(old(g,a)||old(g,b)){
    const k=old(g,a)?a:b
    return k===24?'What comes out of a tree at the last stroke of the axe. The musician on the bench is shaking.':k===25?'The teeth in the little wheel inside you begin to bite the wood. A fine yellow dust drifts down.':borrowed[k%4]
  }
  return books[g].meetings[pairs.indexOf([a%4,b%4].sort().join(''))]
}
// A buried verse leaves room for a living answer to echo in place of the
// newest pilot. It never changes the previous helm or the older echo.
const crew=(f,g)=>[4*g,4*g+1,4*g+2,4*g+3,f.history[g-2]?.heir??24,f.song.answer??f.history[g-1]?.heir??25]
const pilot=(f,g)=>f.history[g-1]?.heir??-1
const start=(f,g)=>3+(f.history[g-1]?.port??0)
const limit=f=>1+Number(f.tow)
function leg(g,i,from,a,b,p,t){
  const book=books[g],d=book.tide[i]
  const drift=t==='still'?0:t==='back'?-d:d
  const raw=from+drift+voices[a][1]-voices[b][1]+(typeof t==='number'?t:0)
  const to=clamp(raw),hit=raw!==to,port=shore(to)
  const found=book.stops.findIndex(([lane],j)=>Math.floor(j/2)===i && Math.abs(lane-to)<=Number(p%4===3))
  const stop=hit?-1:found
  const label=i===2?(hit?'mud → ':'')+titles[port+1]:hit?'mud · no stop':stop<0?'open water':book.stops[stop][1]
  const desc=i===2?book.ends[port+1]:stop<0?'':book.stops[stop][2]
  return {to,port,hit,stop,label,desc}
}
function plan(f,g,s){
  let at=start(f,g),knots=0,grave=false
  const log=[],legs=[]
  for(let i=0;i<Math.floor(s.order.length/2);i++){
    const a=s.order[2*i],b=s.order[2*i+1],r=leg(g,i,at,a,b,pilot(f,g),s.trim[i])
    knots+=Number(kin(a,b))+Number(r.stop>=0)
    if(old(g,a)&&old(g,b))grave=true
    legs.push(r)
    const remembered=kin(a,b)&&[a,b].includes(s.answer)?'\n'+voices[s.answer][6]:''
    log.push(line(a,b)+'\n'+tale(g,a,b)+remembered+(r.hit?' You take the mud with a jar that knocks a wooden tooth out of the song. Back to the nearest channel.':'')+(r.desc?'\n'+r.desc:''))
    at=r.to
  }
  return {at,knots,grave,legs,log}
}
const names=(g,a,b)=>old(g,a)&&old(g,b)?'Buried verse':kin(a,b)?'Kin · +1 knot':old(g,a)||old(g,b)?'Echo':'Duet · '+name(a)+' & '+name(b)
const target=(g,i)=>i===2?'1–2 Bridle · 3 Spade · 4–5 Palm':books[g].stops.slice(i*2,i*2+2).map(([x,s])=>x+' '+s).join(' · ')
const adjustment=t=>t==='back'?'current reversed':t==='still'?'still water':t?'pull '+signed(t):''
const sequence=(f,g)=>books[g].tide.map((d,i)=>(i+1)+'. Current '+signed(d)+' → '+target(g,i)).join('\n')
const launches=f=>f.history.reduce((n,h)=>n+h.knots,0)
export function reading(f,g){
  const h=f.history[g]
  return 'Year '+(28*g)+' · '+books[g].title+'\n\n'+books[g].head+'\n\n'+plan(f,g,h).log.join('\n\n')+'\n\n'+voices[h.heir][4]+' '+voices[h.heir][5]+note(h)+'\n\n'+books[g].after
}
export function poem(f){
  return f.boat+' · A work song of the Min\n\n'+f.history.map((h,g)=>'Year '+(g*28)+' · '+name(h.heir)+' at '+titles[h.port+1]+'\n'+[0,2,4].map(i=>chorus(h.order[i],h.order[i+1])).join('\n')).join('\n\n')
}
export function deck(f){
  const g=f.history.length,book=books[g],s=f.song,n=s.order.length,i=Math.floor(n/2),p=pilot(f,g)
  const r=plan(f,g,s)
  const intro='Year '+g*28+' · '+book.title+' · '+f.boat+'\n'
  if(f.read)return intro+book.head+'\n\n'+crew(f,g).slice(0,4).map(x=>name(x)+' · '+voices[x][4]).join('\n\n')+
    (r.log.length?'\n\n'+r.log.join('\n\n'):'')
  if(n===6)return intro+r.log.join('\n\n')+note(s)+'\n\n'+r.knots+' new knots for the return. '+(r.grave?'The buried verse is audible. ':'')+'Choose a living caller to keep the boat. This fixes the crossing.'+(g<5?' Their voice will stay in the wood for two generations.':'')+'\nPilots so far · '+(f.history.map(h=>family(h.heir)).join(', ')||'none')+'. All four houses together can turn the town on the return.'
  const notes=r.legs.map((l,j)=>line(s.order[j*2],s.order[j*2+1])+' → '+l.to+' '+l.label)
  const t=adjustment(s.trim[i])
  const remains=!n&&g?trace(f.history[g-1],g-1):''
  return intro+(!n?book.head+'\n\n'+(remains?remains+'\n\n':''):notes.join('\n')+'\n\n')+sequence(f,g)+'\n\n'+
    'Leg '+(i+1)+' of 3 · Channel '+r.at+(t?' · '+t:'')+' · Pulls left '+(limit(f)-s.trim.filter(x=>typeof x==='number'&&x).length)+
    (p<0?'':' · '+name(p)+' — '+key[p%4])+'.\n'+
    (n%2?'Answer '+name(s.order[n-1])+' · “'+voices[s.order[n-1]][2]+'…” Preview shows where you land.':
      'Choose a call, then an answer. Add both strokes as shown and the current. Stops and kin pairs tie knots for the return. Only living callers can inherit.')+
    (g===0&&!n?'\nSix singers, once each. The tree and the saw are echoes. Sing two echoes together for a buried verse. You can change any line before you sail.':'')
}
export const freshSong=()=>({order:[],trim:[0,0,0]})
export function sing(c,add){
  const f=c.f,g=f.history.length,p=pilot(f,g),s=f.song,n=s.order.length,i=Math.floor(n/2)
  const r=plan(f,g,s)
  if(f.read){
    add('close','Go back to the song',{hours:0},()=>{f.read=false;c.log('You fold the paper away.')})
    return
  }
  if(n<6){
    const call=n%2===0,a=s.order.at(-1)
    for(const j of crew(f,g))if(!s.order.includes(j)){
      const v=voices[j],label=name(j)+(old(g,j)?' (echo)':'')+' '+signed((call?1:-1)*v[1])
      const k=call?null:leg(g,i,r.at,a,j,p,s.trim[i])
      const hint=call?v[2]+'…'+(old(g,j)?'':' · If chosen as pilot: '+key[j%4]):'…'+v[3]+' '+names(g,a,j)+(kin(a,j)&&[a,j].includes(s.answer)?' · Hear the life of '+name(s.answer):'')
      add('v'+j,label+(k?' → '+k.to+' '+k.label:''),{group:call?'Call':'Answer',hint,hours:0},()=>{
        s.order.push(j)
        c.log(call?name(j)+' · '+v[2]+'…':line(a,j)+'\nChannel '+k.to+' · '+k.label+'. '+(k.desc||''))
      })
    }
    const last=f.history[g-1]
    if(!n&&last?.grave){
      const echo=s.answer??p
      for(const j of [p,...last.order.filter((x,t)=>t%2&&!old(g-1,x))])if(j!==echo){
        const back=j===p
        add('recall'+j,(back?'Restore ':'Call back ')+name(j)+' '+family(j)+' '+signed(voices[j][1]),{
          hours:0,group:'Buried verse',
          hint:'Replace the echo of '+name(echo)+' for this crossing. '+(back?'':('Pair with '+name(4*g+j%4)+' for a family story. '))+name(p)+' keeps the helm.'
        },()=>{
          if(back)delete s.answer
          else s.answer=j
          c.log(back?'The familiar weight on the thwart.':('A little movement in the wood. Once, twenty-eight years ago, a voice sang “'+voices[j][3]+'” Now it comes in first.\n\n'+voices[j][4]))
        })
      }
    }
    const pull=(v,label,hint='One pull. Replaces any adjustment to this leg.')=>{
      if(v===s.trim[i])return
      add('trim'+v,label,{hours:0,group:'Helm',hint},()=>{
        s.trim[i]=v;c.log(v?'Leg '+(i+1)+' · '+adjustment(v)+'.':'The oar lies still.')
      })
    }
    if(s.trim.slice(0,i).filter(x=>typeof x==='number'&&x).length<limit(f)){
      pull(-1,'Pull left −1');pull(1,'Pull right +1')
      if(p%4===0){pull(-2,'Heave left −2');pull(2,'Heave right +2')}
    }
    if(books[g].tide[i]){
      if(p%4===1)pull('still','Still the current','Ott pilot. No pull spent.')
      if(p%4===2)pull('back','Reverse the current','Little pilot. No pull spent.')
    }
    if(s.trim[i])pull(0,'Clear the helm','Undo this leg’s adjustment.')
  }else{
    const port=r.legs[2].port
    for(const j of s.order.filter((a,t)=>t%2===0&&!old(g,a))){
      add('keep'+j,'Sail with '+name(j)+' '+family(j),{group:'Choose a pilot',hint:(g<5?key[j%4]+'. ':'')+'Settle at '+titles[port+1]+'. On the return, '+returning[j%4]+'.'},()=>{
        f.history.push({...s,port,knots:r.knots,stops:r.legs.filter(x=>x.stop>=0).map(x=>x.stop),grave:r.grave,heir:j})
        f.song=freshSong()
        c.log(r.log.join('\n\n'))
        c.log(name(j)+' · '+voices[j][5]+'\n\n'+books[g].after)
        if(r.grave&&g<5)c.log('The buried verse leaves a hollow in the wood. Before the next call you can give the pilot’s echo to somebody who only got to answer.')
        if(g>=f.high){c.xp(traits[j%4],2);f.high=g+1}
        if(!g&&!c.done('river:boat')){c.give('riverShaving');c.mark('boat','Sang a town on to the back of a fish')}
        if(g===5){
          if(!c.done('river:song'))c.give('riverBarrel')
          if(houses(f)===4)c.log('All four houses in the same boat. One at each corner of the raft. If you give the word they can bring the whole town round one plate at a time.')
          c.mark('song','Carried the song of the Min through six generations')
          c.move('riverYard')
          c.log('The barrel comes away whole in your hands. In the stillness after the last note you hear a faint splash. You have tied '+launches(f)+' knots in the line. Wake the old woman.')
        }
      })
    }
    add('carve',s.words?'Change the inscription':'Leave a line for the next generation',{hours:0,group:'Song',input:{label:'Under the bench',initial:s.words||'We were here',limit:80}},words=>{
      s.words=words;c.log(note(s)||'A few strokes with a plane and the past is smooth again.')
    })
  }
  if(n)add('undo','Take back a voice',{hours:0,group:'Song',hint:'Keep the helm setting of the line you reopen.'},()=>{
    if(!(n%2)&&i<3)s.trim[i]=0
    c.log(name(s.order.pop())+' draws a breath.')
  })
  if(n>1)add('clear','Begin this crossing again',{hours:0,group:'Song'},()=>{f.song=freshSong();c.log('Back to the first note.')})
  add('roll','Read the passenger roll',{hours:0,group:'Song',hint:'Four lives and the story so far this year.'},()=>{f.read=true;c.log('A sheet of cheap paper, spotted with pitch.')})
}
