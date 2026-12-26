// A walking timetable. A lesson stores only ring/spoke, never player state.
// Trace one waypoint per piloted move. Time away moves the whale analytically.
const where=(r,n)=>['Rim','Belt','Eye'][r]+' '+n
const pin=(r,n)=>12*r+n-1
const pair=p=>[Math.floor(p/12),p%12+1]
const deck='kiteDeck'
function seatNote(c,r){
  const t=fares[r.id],time=t.limit-(c.hour-r.hour)
  return t.who+' to '+c.place(t.to).name+' · '+(time<0?'late by '+(-time)+' h':time===0?'due now':time+' h remaining')
}
const at=(w,h)=>w.path[((h-w.start)%w.path.length+w.path.length)%w.path.length]
const stops={5:'kitePier',20:'kiteSay',35:'kiteBlush',2:'kiteApron',15:'kiteSupper'}
const berths={kitePier:5,kiteSay:20,kiteBlush:35,kiteApron:2,kiteSupper:15}
const describe=(c,p)=>stops[p]?c.place(stops[p]).name:where(...pair(p))
const names=(c,list)=>list.map(([id,dt])=>c.place(id).name+' +'+dt).join(' · ')
function calls(w,h){
  const out=[]
  for(let t=1;t<=w.path.length;t++){
    const id=stops[at(w,h+t)]
    if(id&&!out.some(([other])=>id===other))out.push([id,t])
  }
  return out
}
const itinerary=(c,path)=>path.flatMap((p,i)=>stops[p]?[c.place(stops[p]).name+' ('+i+')']:[]).join(' → ')
const trainingLimit=f=>f.belly.wood==='tree'?20:16
const blocked=f=>f.parcel||f.rider||f.laying||f.race
const unavailable=f=>blocked(f)?'Finish the race, rescue or delivery first.':''
export function wake(c){
  const f=c.f
  // Start with a working shuttle between the Apron and Six Pier.
  f.whale={path:[5,4,3,2,3,4],start:c.hour+1,berths:[],done:{},tips:0}
  c.mark('harbour','Launched the living harbour')
  c.xp('wild',3)
  c.log('The town of Under, windows blazing, rises in a cloud of wet sand. All along Kettle’s spine a line of umbrellas opens against the sun. Pip has drawn a little map on one of her fingers. “From here to the Apron and back. Teach her where else to go.”')
  c.move(deck)
}
export function trace(c){
  const f=c.f,l=f.lesson
  if(!l)return
  const p=pin(f.r,f.n)
  if(p!==l.at(-1))l.push(p)
  if(l.length>trainingLimit(f)+1){
    f.lesson=null;c.log('Kettle has lost the tune. Try a shorter route. The old service continues.')
  }
}
export function timetables(c){
  const f=c.f,w=f.whale
  if(!w)return ''
  const h=c.hour
  const herald='Kettle · '+describe(c,at(w,h))+' → '+describe(c,at(w,h+1))+' · height 5'
  if(c.at===deck)return [
    herald+' · '+w.path.length+' h circuit',
    'Calls · '+names(c,calls(w,h)),
    'Seats '+weight(w)+'/'+capacity(c)+' · '+Object.keys(w.done).length+' fares · '+w.tips+' coin earned',
    ...w.berths.map(r=>seatNote(c,r)),
    w.guide?'At any ordinary dock, start a lesson, then fly the route yourself. Land and teach a shuttle, or fly back to the start and teach a loop. The whale calls at every dock you pass over. Each waypoint takes her an hour.':''
  ].filter(Boolean).join('\n')
  const own=berths[c.at],next=calls(w,h).find(([k])=>k===c.at)
  return [
    c.at==='kiteAir'?herald:own!=null?at(w,h)===own?'Kettle alongside.':next?'Kettle due in '+next[1]+' h.':'':'',
    f.lesson?'Route lesson · '+(f.lesson.length-1)+'/'+trainingLimit(f)+' moves · '+itinerary(c,f.lesson):''
  ].filter(Boolean).join('\n')
}
function board(c,add){
  const f=c.f
  add('boardWhale','Board Kettle',{hours:0,group:'Living harbour',hint:'Take passengers or ride to another dock. Stow your net.',disabled:unavailable(f)|| (f.lesson?'Finish or cancel the route lesson.':'')},()=>{
    c.move(deck);c.log('An umbrella hooks under your arm and deposits you on the promenade.')
  })
}
export function whaleAir(c,add){
  const f=c.f,w=f.whale
  if(!w)return
  if(pin(f.r,f.n)===at(w,c.hour)&&Math.abs(f.z-5)<=2)board(c,add)
}
// Bend on the original ring before changing rings. The net sweeps that
// horizontal edge too. Each flight lesson records the landing as one move.
export function crooked(c,steer){
  const f=c.f
  if(!f.knight)return
  for(const dr of [-2,-1,1,2])for(const dir of [-1,1]){
    const r=f.r+dr,n=(f.n+11+(3-Math.abs(dr))*dir)%12+1
    if(r<0||r>2)continue
    steer('spur'+r+(dir>0?'cw':'cc'),'Turn to '+where(r,n)+' · −3',{r,n,z:f.z-3,last:dir},
      'The wing throws you sideways, checks for a heartbeat and twists through the wind.','Crooked flight')
  }
}
function finishLesson(c,add){
  const f=c.f,l=f.lesson,w=f.whale
  const loop=l[0]===l.at(-1)
  const path=loop?l.slice(0,-1):[...l,...l.slice(1,-1).reverse()]
  const towns=new Set(path.filter(p=>stops[p]))
  add('teachRoute',loop?'Teach the loop':'Teach a return shuttle',{hours:0,group:'Living harbour',hint:itinerary(c,path)+' · '+path.length+' h circuit. Replaces the route.',disabled:towns.size<2?'Visit at least two different docks.':unavailable(f)},()=>{
    w.path=path;w.start=c.hour-(loop?0:l.length-1);f.lesson=null
    c.mark('route','Taught a whale a postal route')
    c.log('She repeats your journey in a voice that sets all the wineglasses ringing. The umbrella crew repaint their timetables.')
  })
  add('quitRoute','Cancel the route lesson',{group:'Living harbour',hours:0},()=>{
    f.lesson=null;c.log('The lesson ends. Kettle keeps to her old timetable.')
  })
}
export function whaleDock(c,add){
  const f=c.f,w=f.whale
  if((c.done('gryphon:pair')||c.done('kite:master'))&&c.at==='kitePier'){
    add('knight',f.knight?'Unhook the crooked spar':'Rig a crooked spar',{group:'Workshop',hours:0,hint:'Add L-shaped leaps. Move three edges per hour at a cost of 3 height. The net follows the ring first.'},()=>{
      f.knight=!f.knight
      c.log(!f.knight?'The wing relaxes.':c.done('gryphon:pair')?'Crumb watches you bend the spar against your knee. She puts one paw against it to give you purchase.':'The umbrella men show you a way to turn a corner fast enough to catch up with the rain.')
    })
  }
  if(!w)return
  const group='Living harbour'
  if(f.lesson){finishLesson(c,add);return}
  const next=calls(w,c.hour).find(([id])=>id===c.at)
  if(at(w,c.hour)===berths[c.at])board(c,add)
  else if(next)add('awaitWhale','Wait for Kettle',{group,scheduled:true,hours:next[1],hint:'Wait until she docks here.'},()=>{
    c.log('On the horizon a neat row of umbrellas. Even before you see her you hear the little feet on the gangway.')
  })
  if(!w.berths.length)add('route','Start a route lesson',{group,hours:0,hint:'Fly to a different port. '+trainingLimit(f)+' moving turns. Land to teach the shuttle or continue flying.',disabled:unavailable(f)},()=>{
    f.lesson=[berths[c.at]];c.log('The doctor puts two fingers in her mouth and whistles. Far off, a vast eye opens. Only actual movement counts, one hour per move, even on a run.')
  })
}
// Each fare has a first-arrival story. Later departures still pay by time.
const fares={
  flier:{who:'A retiring acrobat',from:'kitePier',to:'kiteApron',load:1,limit:3,pay:5,
    ask:'She wants to make the curtain call. She has brought her own trapeze.',
    end:'The old woman jumps before the gangway is down and does two plain, slow turns above the boards. The audience get up quietly as if in church.'},
  seed:{who:'The cherry twins',from:'kiteApron',to:'kitePier',load:2,limit:4,pay:6,
    ask:'The nursery is sending two passengers to meet Pip. There is only one hat.',
    end:'The twins take Pip by the hand, one on each side. Both have been studying to become doctors of small things.'},
  bishop:{who:'A bishop with a cage',from:'kitePier',to:'kiteSay',load:2,limit:4,pay:8,
    ask:'His evidence will fly away unless he sits on the door.',
    end:'Halfway across the court the cage door opens. What comes out is the word “guilty”. It sits on the judge’s head.'},
  jar:{who:'The last glassblower',from:'kiteSay',to:'kiteBlush',load:2,limit:3,pay:9,
    ask:'An apprentice must arrive before the pot cools. Her hair smells of burning sugar.',
    end:'With a single breath she blows a glasshouse. Old as she is, they ask her to serve seven years before they will call her a master.'},
  soup:{who:'Linn’s empty tureen',from:'kiteBlush',to:'kiteSupper',load:3,limit:4,pay:10,
    ask:'A seam runs through the middle of the bowl. It has been mended in pure gold.',
    end:'Linn counts the places, considers the weight of the bowl and has it smashed. Now every guest has a little bit of gold.'},
  law:{who:'An extradition party',from:'kiteSupper',to:'kiteSay',load:3,limit:5,pay:12,
    ask:'The prisoner carries the keys. The two officers are chained together.',
    end:'On the bench at Sayfair the prisoner takes off a false beard. A very small grandmother is pleased to have caught both her boys together.'},
  play:{who:'The scenery of a death',from:'kiteBlush',to:'kiteApron',load:4,limit:5,pay:14,
    ask:'A landscape for the last act, with a working avalanche and a real funeral.',
    end:'The avalanche falls. Three actors come out from underneath and bow. Two more write a note asking for their wages in advance.'},
  whale:{who:'An unborn whale',from:'kiteApron',to:'kiteSupper',load:4,limit:2,pay:15,
    ask:'A little blue egg floats above the seat. There is a crack in the sky above it.',
    end:'At Supper the egg hatches. For once all the old pirates sit with their mouths closed. Its first word is “Please”.'}
}
const capacity=c=>4+Number(c.f.settled==='public'||c.f.verdict==='pay')+Number(!!c.state.bag.gryphonWings)+(c.f.reunion?.end==='rain'?2:0)+(c.done('gryphon:umbrella')?2:0)
const weight=w=>w.berths.reduce((sum,r)=>sum+fares[r.id].load,0)
const price=(c,r)=>c.hour-r.hour<=fares[r.id].limit?fares[r.id].pay:2
function passengers(c,add,dock){
  const w=c.f.whale,group='Passengers',h=c.hour
  for(const r of w.berths){
    const t=fares[r.id],pay=price(c,r)
    if(t.to===dock)add('off'+r.id,'Land '+t.who.toLowerCase(),{group,hours:0,hint:pay+' coin.'},()=>{
      w.berths=w.berths.filter(a=>a!==r)
      w.tips+=pay;c.give('coin',pay)
      const first=!w.done[r.id]&&pay>2
      if(first){
        w.done[r.id]=true;c.xp('heart',1)
        if(Object.keys(w.done).length===4){
          c.mark('master','Carried four timely fares on a living harbour')
          c.give('kiteWhistle')
        }
        if(Object.keys(w.done).length===8){
          c.mark('line','Delivered every harbour fare on time')
          c.give('kiteChair')
        }
      }
      c.log(first?t.end:pay===2?'Too late. A pair of pennies for your trouble.':'They crowd down the plank into the waiting arms of friends and relatives.')
    })
    else add('cancel'+r.id,'Refund '+t.who.toLowerCase(),{group:'Passage office',hours:0,hint:'Release these seats without payment.'},()=>{
      w.berths=w.berths.filter(a=>a!==r);c.log('A deckhand escorts them to the free berths behind the funnel.')
    })
  }
  if(!dock)return
  const arrivals=calls(w,h)
  for(const [id,t] of Object.entries(fares))if(t.from===dock&&!w.berths.some(b=>b.id===id)){
    const due=arrivals.find(([k])=>k===t.to)
    const hint=t.ask+' '+t.load+' seats. '+t.pay+' coin within '+t.limit+' h, then 2. '+(due?'Arrival in '+due[1]+' h.':'')
    add('on'+id,'Take '+t.who.toLowerCase()+' to '+c.place(t.to).name+(w.done[id]?' ✓':''),{group,hint,hours:0,
      disabled:!due?'Teach a route calling there.':weight(w)+t.load>capacity(c)?'Need '+t.load+' free seats.':''},()=>{
      w.berths.push({id,hour:h});c.log(t.ask)
    })
  }
}
export function deckActions(c,add){
  const f=c.f,w=f.whale,h=c.hour,p=at(w,h),dock=stops[p]
  passengers(c,add,dock)
  if(f.reunion?.end==='inside'||c.done('gryphon:realm')||c.has('kiteChair')){
    add('deckJump','Launch from the promenade',{group:'Passage',hours:0,hint:'Fresh fabric. Height 8 at '+where(...pair(p))+'.'},()=>{
      const [r,n]=pair(p)
      Object.assign(f,{r,n,z:8,hp:f.rig==='horn'?6:4,last:0,duel:null,rime:0})
      c.move('kiteAir');c.log('You run along the open umbrellas and jump off the last one.')
    })
  }
  if(dock)add('ashore','Go ashore at '+c.place(dock).name,{group:'Travel',hours:0},()=>{
    c.move(dock);c.log('A porter carries your wing ashore with the tenderness due a sleeping child.')
  })
  for(const [id,dt] of calls(w,h))add('ride'+id,'Ride to '+c.place(id).name,{group:'Passage',hours:dt,hint:'Stay aboard until arrival. Land passengers yourself.'},()=>{
    c.log('The umbrellas open one after another. In the little windows under your feet the supper lights come on.')
  })
  add('cab','Ride the hospital chair',{group:'Travel',hours:1,hint:'Back to Pip at Six Pier. Your passengers stay aboard.'},()=>{
    c.move('kiteWard');c.log('The chair descends in a shower of brass buttons.')
  })
  add('guideShip',w.guide?'Put the timetable away':'Ask how to teach a route',{hours:0,group:'Passage office'},()=>{
    w.guide=!w.guide;c.log(w.guide?'“Four different fares on time earn a whale whistle. All eight earn a captain’s chair. Land or refund everybody before you change the route.”':'The steward taps his cap.')
  })
}
export function platform(c,add){
  if(!c.f.whale)return
  add('chair','Ride the chair up to Kettle',{group:'Travel',hint:'Board anywhere along her route.',disabled:unavailable(c.f)||(c.f.lesson?'Finish the lesson first.':'')},()=>{
    c.move(deck);c.log('The doctor steadies the chair until your feet clear the rail.')
  })
}
