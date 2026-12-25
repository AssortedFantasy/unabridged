import {has,top,outcome,once,prompt,award,reveal} from './thread.mjs'

export const intro='There are two blue kites on the roof of the old infirmary. A girl of nineteen has one and an old woman of seventy-one has the other. Each of them says she is Sash. Each is wearing the same little ribbon of red wool to keep her hair out of her eye.'
const gates=[
  ['Washing',1,3,5,'A run of clean sheets snaps at your heels. From one of the billowing pockets a woman with an armful of pegs looks out in amazement.'],
  ['Iron bride',0,2,3,'You duck through the round of the great wedding ring. The bride turns on her plinth so as to keep you in sight.'],
  ['Smoke',-1,3,4,'The air goes black with soot. For the space of seven breaths you can see all the broken crockery of your childhood picked out in sparks.'],
  ['Blue lantern',2,4,6,'You can see right down the chimney of Chance House. There is someone up on the lantern waving a blue handkerchief.'],
  ['Low bridge',0,2,4,'The canal comes hurrying up. The two girls in the lock keeper’s boat belt out the tune you used to dance to on the towpath.'],
  ['Bird cage',1,3,4,'Through the bars like a needle. Inside the big cage a man sitting on a swing folds up his newspaper and screams.'],
  ['Salt pans',-1,1,2,'You bank so low you can see the little four-sided pyramids of salt forming on the surface of the water.']
]
const sail=[['steep','Climb steeply',2,3],['rise','Climb',1,3],['hold','Hold level',0,2],['skim','Skim',-1,1],['plunge','Plunge',-2,1]]
const shown=x=>(x>0?'+':'')+x
function run(c,custom) {
  const f=c.f,n=top(f)
  if(custom&&f.openCourse?.day===c.day) {
    const {par,track}=f.openCourse
    n.kite={z:3,t:0,i:0,par,track,custom,splits:[],day:c.day}
    c.log('They’re still flying the same flags. Sash lets you take the first roof at a run.')
    return
  }
  // Make the open course around a legal flight with a known par.
  const track=[]
  let z=3,par=0
  if(custom) for(let i=0;i<7;i++) {
    const wind=c.rand(3)-1
    const usable=sail.filter(([,,d])=>z+wind+d>=1&&z+wind+d<=6)
    const [,,d,t]=c.pick(usable)
    z+=wind+d; par+=t
    const room=c.rand(2)
    track.push([wind,Math.max(1,z-room),Math.min(6,z+1-room)])
  }
  if(custom)f.openCourse={day:c.day,track,par}
  n.kite={z:3,t:0,i:0,par:custom?par:14,track,custom,splits:[],day:c.day}
  c.log(custom?'New flags go up on the old poles. Sash is binding a fresh spar with her teeth.':'You pull the knot with your teeth. Your shadow drops off the roof like a dinner plate. Then the silk takes.')
}
const data=(a,i)=>a.custom?a.track[i]:gates[i].slice(1,4)
// Old saves may have a flight in progress without splits. Finish it as usual.
const best=(f,a)=>a.custom?f.openCourse?.day===a.day&&f.openCourse?.best:f.oldBest
// A night may span days. Each purse belongs to the course that was flown,
// even if the player rests between gates or before touching the post.
const raceDay=(c,a)=>a.day??c.f.openCourse?.day??c.day
const course=a=>gates.slice(a.i).map(([name],j)=>{
  const [w,l,h]=data(a,a.i+j)
  return name+' '+l+'–'+h+' (wind '+shown(w)+')'
}).join(' · ')
export function scene(c) {
  const f=c.f,a=top(f).kite
  if(!a) return outcome(f,'G')?'Two bits of red wool lie side by side on the tiles. The flags are being reset for the open race.':'The blue flags above the course show the opening at each gate. Before you push off, check the course with Sash.'
  const ghost=best(f,a)
  const date=a.custom?'Open race · Day '+raceDay(c,a)+(f.lastRace===raceDay(c,a)?' · Purse collected.':' · Purse unclaimed.')+'\n':''
  if(a.i===7)return date+'Finish · '+a.t+' beats. The other kite needs '+a.par+'.'+(ghost?' Your best here is '+ghost[6]+'.':'')+(a.t>a.par?' Too late. Try again.':!a.custom&&outcome(f,'G')?' Practice flight complete.':' You can call the result.')
  const split=ghost?' Your best flight reached the next gate in '+ghost[a.i]+' beats.':''
  return date+'Gate '+(a.i+1)+'/7 · Height '+a.z+' · '+a.t+' beats · Rival finishes in '+a.par+'.'+split+'\n'+course(a)+'\nAdd wind and your move to your height. Fit the opening, including either end. Fewer beats wins. A tie counts. All flight actions show the landing height.'
}
export function actions(c,add) {
  const f=c.f,n=top(f),a=n.kite
  const ask=once(c,add,'Two Sashes'), choose=prompt(add,'Blue kite')
  ask('girl','Ask who the girl is','“She’s just been offered a place on the high lines,” says the old one. “Good pay. All the flying she could want. Except she’s had word there’s a baby in one of the beds at home. Someone’s going to have to stick around to look after it.”\n\nThe girl laughs. “If I win, you can have her. I’m leaving on the next wind.”')
  ask('talkSash','Ask Sash why she’s racing','“I want to see if I could still catch her.” Sash slips a finger under the harness. “You get a little space under your arm there. Every year I have to make another hole in it. The other night I came out of the thing altogether. She circled for ages looking for me.”')
  if(!a){
    ask('pilot','Walk the course with Sash','Start at height 3 and fly through all seven openings. A plunge or skim takes one beat, holding takes two, climbing takes three. Wind adds to your move. If you’re short of lift, make the law of the gull. Break it to give yourself weight. With a door you can pass through a gate from the wrong height once a race.\n\nOn the regular course hold for the washing, skim through the ring, climb one in the smoke. From there let the two big updraughts do the work and spend your height on plunges. You’ll hardly need a law.')
    if(!outcome(f,'G')) choose('launch','Fly the blue kite','Race the younger Sash. You can always start again.',()=>run(c,false))
    else {
      choose('open','Fly the open race','New winds and openings each day. Retry today’s course to improve your time. '+(f.lastRace===c.day?'Purse already collected.':'Tie or beat the posted time for a purse.'),()=>run(c,true))
      choose('launch','Fly the old route again','Revisit the lantern of Chance House. No purse.',()=>run(c,false))
    }
    return
  }
  choose('land','Set down on the roof',a.i<7?'Abandon this flight.':a.t<=a.par&&(a.custom||!outcome(f,'G'))?'Leave without calling the result.':'Return to the start.',()=>{
    delete n.kite;c.log('You pull the red cord. The city rolls underneath you like cloth on a bolt until the infirmary is in the right place.')
  })
  if(a.i&&(!a.custom||raceDay(c,a)===c.day))choose('retry','Race again from the roof','Discard this attempt and start at height 3. Keep your best splits.',()=>run(c,a.custom))
  if(a.i===7) {
    if(a.t>a.par) return
    if(a.custom) {
      const day=raceDay(c,a)
      choose('purse','Touch the post',f.lastRace===day?'Record your margin. This course’s purse is gone.':'Collect '+(4+Math.min(4,a.par-a.t))+' coin for day '+day+'. One purse per course.',()=>{
        const by=a.par-a.t
        let text='Sash puts your time up in grease on the slates.'
        if(f.lastRace!==day){
          f.lastRace=day
          c.give('coin',4+Math.min(4,by))
          text+=' In your sleeping hand you find '+(4+Math.min(4,by))+' winding pennies.'
        }
        if(f.record==null||by>f.record) {
          f.record=by
          text+=' Your best margin is now '+by+'.'
          if(by>=3) c.mark('pilot','Three beats ahead of the wind')
        }
        c.log(text);delete n.kite
      })
    } else if(!outcome(f,'G')) {
      choose('pass','Give the girl the finish','Let the young Sash take the high lines. Sash will seek out her old crew.',()=>{
        delete n.kite
        award(c,'G','pass','You ease out a hand’s breadth of line. The girl has room to come through on your blind side. For an instant you are so close her hair blows in your face and you smell the soap they gave out on a Sunday at Chance House. Then she’s up and away. The harness bites like a mouth. “Well,” says the older Sash. “Good to have that cleared up.”')
      })
      choose('touch','Bring both kites down together','Make a dead heat. Sash will open the roof to students.',()=>{
        delete n.kite
        award(c,'G','touch','You hook ankles at the line and come down in a hopeless tangle in a heap of sawdust. You can hear Sash laughing. There’s a higher note in it you’ve never heard before. When the stewards get the two of you out of the silk they find the two blue kites have become one kite with a very long tail and two seats side by side.')
      })
    }
    return
  }
  if(a.i===4&&!f.gifts.G) {
    if(has(f,'g')||has(f,'D'))choose('kerchief','Catch the blue handkerchief','Drop an anchor or join the two edges of the air. No race time.',()=>{
      reveal(c,'G','You get the handkerchief in passing. It’s a little square of writing in a child’s hand. “Dear Sash. There is no need to stay on my account. In the day I am invisible and don’t cost anything. At night when I can be seen I can do the cooking and the mending as well as anybody. Please let me.” A little mark underneath where she has tried to write her name and found that nobody had thought of one yet.')
    })
    else add('kerchief','Catch the blue handkerchief',{group:'Blue kite',hours:0,disabled:'After the lantern, break the gull law to drop an anchor, or make the law of the door.'},()=>{})
  }
  const [w,l,h]=data(a,a.i)
  function go(z,t,slip=false){
    a.z=z;a.t+=t
    a.splits?.push(a.t)
    if(slip)a.short=true
    c.log(gates[a.i++][4]+(a.i===7?(a.t<=a.par?' The tip of the other kite is level with your boot.':' The other kite is already on the grass.'):''))
    if(a.i===7&&a.splits?.length===7){
      const prev=best(f,a)
      if(!prev||a.t<prev[6]){
        if(a.custom)f.openCourse.best=a.splits
        else f.oldBest=a.splits
        c.log(prev?'A cheer goes up from the rooftops. You beat your old time by '+(prev[6]-a.t)+'.':'Sash knots a red thread at each gate time. Next flight, you can race your own shadow.')
      }
    }
  }
  const maneuvers=[...sail]
  if(has(f,'G'))maneuvers.push(['lift','Ride the gull',1,1])
  if(has(f,'g'))maneuvers.push(['lead','Drop like lead',-3,1])
  if(has(f,'R'))maneuvers.push(['spray','Skate on the rain',0,1])
  if(c.trait('sail')||c.rank('wild')>=3) {
    const desired=Math.max(l,Math.min(h,a.z))
    if(!a.bank)choose('bank','Bank into the crosswind at '+desired,'One beat. Once per race, cancel wind and fly into the opening.',()=>{
      a.bank=true;go(desired,1)
    })
  }
  for(const [id,label,d,t] of maneuvers) {
    const z=a.z+w+d,off=z<l||z>h
    const help='Move '+shown(d)+' and wind '+shown(w)+'. '+t+(t===1?' beat.':' beats.')
    add(id,label+' to '+z,{group:'Fly',hours:0,hint:help,disabled:off?'Outside the opening.':''},()=>go(z,t))
  }
  if(has(f,'D')&&!a.short)choose('slip','Slip through to height '+l,'Use the door once per flight. One beat.',()=>go(l,1,true))
}
