import {course,choices,current,initial,coords,side,cells} from './steps.mjs'

const sites=[
  {...course(['B3 C3']),name:'The root of the anchor',air:7,
    opening:'Marna tells you what it will cost to get her brother out from under the sea. “Four jobs. I did the first six hundred myself. Then I walked off.”\n\nYou take her place on Val’s left foot. Feel the weight on Rill. Swing yourself to any square touching him. You have to finish together in the two old footprints.',
    end:'The anchor pulls loose. For a moment the ship above you seems to drop straight down out of the sky. Then Rill puts his toe through a loop of chain and turns the whole thing aside. “One.”'},
  {...course(['D2 C2'],'>','B3 D4','C3'),name:'The child on the end of the line',air:8,
    opening:'A little shoe keeps bobbing up from the bottom. Inside, a note in pencil. “My father and I have gone fishing.” The line runs down to something much larger.\n\nA current sets in every third step. Touch a grate with either boot to hold steady.',
    end:'You bring up an old fishing boat. There is a sketch on the transom of the boy and his father, with their ages under their names. The boy is the man in the diving suit. Val signs his name in the mud below the drawing and puts his new age, fifty-seven.'},
  {...course(['B2 A2','E4 D4'],'<>','C2 B4 D3','A2 C4 E4'),name:'The church in irons',air:16,
    opening:'The church under the harbour has been seized twice. Two bailiffs, two anchors. The first chain runs across the door. The second goes right through the bell. Free them in order.',
    end:'From the boat, Io hears one faint note. She writes it down for the official record with a little mark above it meaning “with feeling”.\n\nYou have the run of the sea church. You may alter a nail at the end of each fitting.'},
  {...course(['A3 B3','C1 D1','C4 B4'],'><','A4 E2 D4','B3 C3 C1'),name:'The long way home',air:15,
    opening:'The thing under the sea is a road. In places you can see the little iron nails where the divers have worn through to the foundations. Marna’s footprints go west, north, then turn round and run back. Rill tries to take the first one at a gallop.',
    end:'Marna was already halfway home when she turned back for him. You see that now. And here is the spot where the company hauled her up on a hook.\n\nRill takes a little knife out of his heel and scores a line through the last mark. The sea pours down into the empty road.\n\nOn the beach that night the two boots sit a careful inch apart, looking at the stars. Out of the eyelets sprout clumps of yellow flowers.'}
]
const feet=w=>'L '+coords(w.feet[0])+' · R '+coords(w.feet[1])
const post=p=>p.map(coords).join('/')
function salvage(c){
  // Lay four studs and both jobs on a known walk. Avoid repeating a stance,
  // which could force the diver to finish before reaching the fourth stud.
  for(let trial=0;trial<5;trial++){
    const s=course(['A1 A2'],c.pick(['<>','><','<','>']),'C3','B2 D2 B4 D4')
    let w=initial()
    const marks=[],stances=new Set([post(w.feet)]),trail=new Set()
    for(let t=0;t<10;t++){
      const next=choices(s,{...w,k:0}).filter(a=>!stances.has(post(a.state.feet)))
      if(!next.length)break
      const fresh=next.filter(a=>a.state.feet.some(i=>!trail.has(i)))
      w=c.pick(fresh.length?fresh:next).state
      stances.add(post(w.feet))
      w.feet.forEach(i=>trail.add(i))
      if(t===4||t===9)marks.push(w.feet)
    }
    if(marks.length!==2||trail.size<4)continue
    const path=[...trail],studs=[]
    while(studs.length<4)studs.push(path.splice(c.rand(path.length),1)[0])
    const rest=Array.from({length:25},(_,i)=>i).filter(i=>!studs.includes(i)&&!s.holes.includes(i))
    while(studs.length<7)studs.push(rest.splice(c.rand(rest.length),1)[0])
    return {...s,studs,marks,name:'The brass field',air:13,opening:'After the tide goes out the brass studs sit in the mud like oysters. Step on them with either foot after the drift. Only a finished pair of jobs will pay.',extra:true,end:'You feel the first tug from above. Then the straps slide under you and the sky opens.'}
  }
  return {...sites[2],studs:cells('A2 B2 C4 C3 E4 E1 D1'),name:'The bailiffs’ wreck',opening:'The anchors are free. The chain they left behind still reaches across the doors.',end:'A hundredweight of chain on deck and another to come tomorrow.',extra:true}
}
function begin(c){
  const f=c.f,s=sites[f.walked||0]||salvage(c)
  const [step,halt]=f.deed
  const studs=s.studs||[]
  f.dive={s,history:[{...initial(),bits:[]}],studs,
    air:s.air+(step===2?2:0)+(halt===2?1:0),
    shift:step===3||c.state.bag.mimicSpurs>0,
    pin:halt===1||c.has('rope')||c.state.bag.mimicChain>0,
    fee:f.deed[2]}
  c.move('mimicBottom');c.log(s.opening)
}
export function bottomDoor(c,add){
  const f=c.f
  if(!f.deed)return
  if(f.dive)add('down','Return to the sea bed',{hours:0},()=>{c.move('mimicBottom');c.log('You count the heaps of chain as you go down.')})
  else add('dive','Walk as a diving boot · '+(sites[f.walked||0]?.name||'Salvage'),{hint:'Steer two feet to the matching prints. Undo any step before surfacing. Rope or the Sisters’ chain grants one anchor.'},()=>begin(c))
}
function finish(c,d,w){
  const f=c.f,s=d.s
  c.log(s.end)
  if(s.extra){
    const n=w.bits.length
    c.give('coin',3+n*2)
    c.give('ore')
    if(n>=4)c.give('gem')
    f.studs=Math.max(f.studs||0,n)
    c.log('Salvaged an ore and '+n+' studs. '+(3+2*n)+' coin'+(n>=4?' and a gem.':'.')+' Best haul · '+f.studs+'.')
  }else{
    f.walked=(f.walked||0)+1
    if(f.walked===3)c.mark('church','Raised the chains at the divers’ church')
    if(f.walked===4){
      c.give('mimicFlowers')
      c.mark('road','Walked off the last of Marna’s debt')
      c.log('Marna gives you a piece of the flower that opened in her shoe. “This is what a boot does when it’s been everywhere.”')
    }
  }
  c.give(['fish','ink','coin','cloth'][d.fee],d.fee===2?3:1)
  c.xp('wild',2);f.dive=null;c.move('mimicBeach')
}
export function underScene(c){
  const d=c.f.dive,s=d.s,w=d.history.at(-1)
  const parts=[s.name+' · '+(d.air-w.t)+' steps left · '+feet(w)+' · swing '+side(w.lead),
    'Footprints L/R · '+s.marks.slice(w.k).map(post).join(' then ')]
  if(s.tide){
    const next=s.tide[Math.floor(w.t/3)%s.tide.length]
    const count=3-w.t%3
    parts.push('Current '+(w.pin?'held':(next==='>'?'right':'left')+' in '+count+(count===1?' step':' steps'))+' · pattern '+s.tide+' · Grates '+s.grips.map(coords).join(' ')+' · Holes '+s.holes.map(coords).join(' '))
  }
  if(d.studs.length)parts.push('Brass · '+d.studs.filter(i=>!w.bits.includes(i)).map(coords).join(' ')+' · recovered '+w.bits.length)
  parts.push(w.t===d.air?'Out of air. Undo a step or abandon the dive.':'A–E across, 1–5 down. Swing one foot to a neighbour of the other, then switch. A current pushes both one column unless either touches a grate. Match the two prints after drifting.')
  return parts.join('\n')
}
export function bottom(c,add){
  const f=c.f,d=f.dive,s=d.s,h=d.history,w=h.at(-1)
  const edit=(id,name,hint,fn)=>add(id,name,{group:'Diving bell',hours:0,hint},fn)
  if(w.t<d.air){
    for(const a of choices(s,w)){
      const bits=d.studs.filter(i=>a.state.feet.includes(i)&&!w.bits.includes(i))
      const name=w.feet[w.lead]===a.i?'Shift your weight':side(w.lead)+' to '+coords(a.i)
      const hint=(a.drift?'Drift · ':'')+feet(a.state)+(bits.length?' · '+bits.length+' studs':'')+(a.won?' · Surface':a.stamp?' · Release one chain':'')
      add('step'+a.i,name,{hours:a.won?1:0,hint,group:'Walk the bottom'},()=>{
        const n={...a.state,bits:w.bits.concat(bits)}
        c.log(name+'. '+hint)
        if(a.won)finish(c,d,n)
        else h.push(n)
      })
    }
    if(d.shift&&!w.swapped)edit('heel','Start with the other boot','Swap the moving foot once without taking a step.',()=>{
      h.push({...w,swapped:true,lead:1-w.lead});c.log('Val leans to one side.')
    })
    if(d.pin&&!w.used&&(current(s,w)||w.pin))edit('pin',w.pin?'Cast off the rope':'Hold against the current','Cancel drift once. The rope stays with you.',()=>{
      w.pin=!w.pin;c.log(w.pin?'A line goes taut overhead.':'The loop drops around you.')
    })
  }
  if(h.length>1)edit('unstep','Undo the last step','Recover the air.',()=>{h.pop();c.log('The mud closes up behind you.')})
  edit('float','Leave the line marked','Pause and return to this spot.',()=>{c.move('mimicBeach');c.log('Val pulls the line twice. The bell comes down for you.')})
  edit('cut','Abandon this dive','No pay. Try again from the beach.',()=>{f.dive=null;c.move('mimicBeach');c.log('You ride a cloud of bubbles to the beach.')})
}
