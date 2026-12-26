// Stoke Lower is eight beats of the same day. Only explicit actions below
// advance a beat. Clues persist. The cage can take one household out per turn.
import {selected,summary,active} from './forge.mjs'
import {pickPiece} from './rack.mjs'
import {progress} from './guilds.mjs'
const mechanics=[
  ['Hour shaft',[1,1,0],'bite'],
  ['Minute shaft',[0,1,1],'give'],
  ['Bell shaft',[1,0,1],'voice'],
]
const wanted=[1,0,3]
const read=a=>a.join(' · ')
const turn=(a,b,n)=>a.map((x,i)=>(x+n*b[i])%5)
const open=f=>f.city.great||f.doors.length===3||f.heard.length===5||progress(f)===12
const seats={
  school:['The school','A broken stick of chalk. A single line of good copy on twenty slates. Every child in the room is looking at the empty chair by the stove.',['cage','garden']],
  cage:['Lower station','A tiled arch. Two cages, one above the other. A figure in a great helmet lies asleep in the ticket window.',['school','wheel']],
  wheel:['The governor','The pump turns overhead. The shadow of a wheel steadily crosses the figures on the water gauge.',['cage','gate']],
  garden:['The orchard','A winter orchard in flower. A bee takes its first slow steps from one blossom to the next. In the boughs a band in white scarves is tuning up.',['school','gate']],
  gate:['The sea gate','The old river bed narrows here to the span of a hand. You can put a thumb over the sea, but you cannot keep it there long.',['wheel','garden']],
}
const locals={
  children:['The school','A boy with a little chair tattooed on his shoulder leads twenty children by the hand. He is a good head taller than the coat Pers has been keeping for him.'],
  band:['The singers','The basses and the tenors pass their instruments to the people in the street and run straight to the house of Little Aunt. An astonished cobbler is left holding a serpent almost twice his length.'],
  watch:['The watch','The watch come up last of all with the sleeping king’s guard on a stretcher. Their chief takes one look at the new kettles and asks when he can start.'],
}
export const lowerDefaults=()=>({wheels:[0,0,0],awake:false,room:'',beat:0,visits:0,knows:[],saved:[],wick:false,gate:false,company:'',consent:false})
const endings={
  journey:['The upward city','The lower street takes the lift. Each time you turn the shaft a little more of it appears, a baker’s step, a rain barrel, a bed with a half-finished carving at the head. At first light the last room comes up. There is a man asleep at the window. Old Su puts a blanket over him.','Stoke Lower now climbs the north wall. Two streets share a name. Nobody is willing to give it up.'],
  hinge:['The common hour','You take a hammer to the pin. When it goes in you hear twenty children sneeze at once. The lower city starts forward in time with such a lurch that Su has to sit down on the steps. Below, a young woman looks up through the grating, sees her own old face and smiles. Every clock in the country strikes the hour twice.','The sun shines for one hour each day in Stoke Lower. A lift runs every quarter hour. You never have to pay.'],
  garden:['The still garden','You settle the old clock on the eighth beat and open a door in the orchard. On the far side of the door the bees are very slow. It takes a month to walk from one tree to the next but you arrive exactly as old as you set out. The old and the sick have already begun to come.','People come to spend the last week of their lives in the garden. Some will see a hundred summers there.'],
}
// The new shifts are worked in cut.mjs, including trips after the ending.
const shift={
  journey:'The watch keeps the cut drained on every new descent.',
  hinge:'The lower cage lets you skip the first two levels of the cut.',
  garden:'Once per descent spend one air to grow a second crop of the last seam.'
}
export function legacy(f){return f.resolution?endings[f.resolution][2]+' '+shift[f.resolution]:''}
const know=(a,k)=>a.knows.includes(k)
export function belowScene(f){
  const a=f.lower
  if(f.resolution) return legacy(f)
  if(!open(f)) return 'An old lift stands with its doors welded shut. Found a great city to open it, or find another witness to what happened. Try the doors in the fifth seam, the five voices of a bell or the joint power of all three guilds.'
  if(!a.awake) return 'The city below is hanging between two ticks of a great clock. Clockwise only. Each shaft moves two wheels. After 4 comes 0. A selected piece with six in the right quality lets you turn twice.\n\nWheels · '+read(a.wheels)+'\nMarks · '+read(wanted)+'\n'+(selected(f)?summary(selected(f)):'The shafts can be turned by hand.')
  const rescued='Upstairs · '+(a.saved.map(k=>locals[k][0]).join(', ')||'nobody')+'.'
  if(!a.room) return 'The lift buys eight beats of the day the city stopped. On the eighth beat water comes in. The clock runs back. Only what comes up in the cage escapes the turn. Each visit starts again with the lamp falling.\n\n'+rescued+' Bring a company back to Lower station by beat seven. You remember what you learned.\n'+clues(a)
  return seats[a.room][0]+' · beat '+a.beat+'/8. '+seats[a.room][1]+'\n\n'+rescued+' '+(a.company?'Following · '+locals[a.company][0]+'. ':'')+(a.wick?'Lamp caught. ':'')+(a.gate?'Water checked. ':'')+'\n'+clues(a)
}
function clues(a){
  const notes=[]
  if(!a.saved.includes('children')) notes.push(know(a,'chair')?'Show the school the sign of the chair.':'Run straight to school. Watch where the chalk falls.')
  if(!a.saved.includes('band')) notes.push(know(a,'song')?'Sing in the orchard on beat 3, 4 or 5.':'Learn the chorus in the orchard by beat 2.')
  if(!a.saved.includes('watch')) notes.push(know(a,'valve')?'Catch the lamp. Close the gate before beat 5. Collect the watch at the wheel.':'Study the water gauge when the wheel crosses it, beat 3 or later.')
  if(!know(a,'truth')) notes.push('Ask Su at Lower station on beat 6 or 7.')
  return notes.join(' ')
}
function advance(c){
  const a=c.f.lower
  a.beat++
  if(a.beat===6) c.log('Young Su comes running back to the station. Her forearms are wet to the elbow.')
  if(a.beat>=8){
    a.room=''
    a.company=''
    c.log('The eighth stroke. The sea comes through the grating. For one breath you see the whole city lit by blue fire, then you are back at the top with salt on your lips.')
  }
}
function end(c,k){
  c.f.resolution=k
  c.give('fireMinute')
  c.xp('lore',3)
  c.mark('lower','Set the clock of Stoke Lower')
  c.mark(k,endings[k][0])
  c.log(endings[k][1]+' Su cuts the spare minute off the dial and presses it into your hand. At the forge you can now reverse the fire to quench a piece. '+shift[k])
}
function cabin(c,add,a){
  if(a.saved.length===3){
    add('street','Bring up the lower street',{group:'The clock',hint:'Move the lower town upstairs forever. '+shift.journey},()=>end(c,'journey'))
    const p=selected(c.f)
    pickPiece(c,add,'Choose a tool')
    add('pin','Join the two clocks',{group:'The clock',hint:'Permanently link the towns. '+shift.hinge+' Use a piece with bite and give 5 each. Keep it.'+(p?' '+summary(p):''),disabled:!know(a,'truth')?'Ask Su what held the clock.':!p||p.v[0]<5||p.v[1]<5?'Select a piece with bite 5 and give 5.':''},()=>end(c,'hinge'))
    add('still','Keep the garden between ticks',{group:'The clock',hint:'Leave an orchard of slow time. Permanent. '+shift.garden,disabled:!a.consent?'Ask the gardener in the orchard after all three rescues.':''},()=>end(c,'garden'))
  }
  add('descend','Ride down to Stoke Lower',{group:'The clock',hours:1},()=>{
    a.room='cage'
    a.beat=0
    a.visits++
    a.company=''
    a.gate=false
    a.wick=false
    c.log('A lamp tips from the hand of a girl with a little saw tattooed on her wrist. The first drop of oil lands on the step.')
  })
}
function align(c,add,a){
  if(read(a.wheels)===read(wanted)){
    add('start','Start the lift',{group:'Clockworks'},()=>{
      a.awake=true
      c.xp('craft',2)
      c.log('The three pinned wheels fall into line. Far below there is a long terrible scraping and then you hear the sound of a schoolroom breaking up for dinner.')
    })
    return
  }
  pickPiece(c,add,'Leverage')
  for(const [i,[label,effect]] of mechanics.entries()){
    for(const n of [1,2]){
      const p=selected(c.f)
      if(n===2&&(!p||p.v[i]<6)) continue
      const to=turn(a.wheels,effect,n)
      add('wheel'+i+'x'+n,label+' ×'+n,{group:'Clockworks',hours:0,hint:'Turn to '+read(to)+'.'},()=>{
        a.wheels=to
        c.log('The teeth settle. '+read(to)+'.')
      })
    }
  }
  add('zero','Release the pawls',{hours:0,group:'Clockworks',hint:'Return the three wheels to zero.'},()=>{
    a.wheels=[0,0,0]
    c.log('A clatter like a handful of crockery thrown down a well.')
  })
}
export function below(c,add){
  const f=c.f,a=f.lower
  if(!open(f)||f.resolution) return
  if(!a.awake){align(c,add,a);return}
  if(!a.room){cabin(c,add,a);return}
  function act(key,label,text,fn,blocked=''){
    add(key,label,{hours:0,group:'One beat',disabled:blocked},()=>{
      c.log(text)
      fn()
      advance(c)
    })
  }
  const beat=a.beat
  const can=k=>!a.saved.includes(k)&&!a.company
  if(a.room==='cage'){
    add('up','Raise the cage'+(a.company?' with '+locals[a.company][0].toLowerCase():''),{group:'Cage',hours:1,hint:'End this visit and save anyone following.'},()=>{
      a.room=''
      if(!a.company){c.log('The grating shuts. For a moment somebody’s little hands are visible between the bars.');return}
      const k=a.company
      a.saved.push(k)
      a.company=''
      c.log(locals[k][1])
      c.xp('heart',2)
      c.give('fireSun',2)
      if(a.saved.length===3) c.mark('rescue','Brought three companies out of Stoke Lower')
    })
    if(beat===0) act('lamp','Catch the lamp','You put your hand under the falling lamp. Su gives you a look of irritation. “I meant to do that.”',()=>{a.wick=true})
    if(beat>=6&&!know(a,'truth')) act('truth','Ask why Su lit the oil','“The sea was coming through. The first king wouldn’t slow the clock. He said one body would have to sit in that chair forever and he couldn’t pick one. I could. When I threw in the fire my old self came up out of the wheel. We took turns.” She shows you the notch for a second pin. “Fit both and it runs without us.”',()=>a.knows.push('truth'))
  }
  if(a.room==='school'&&can('children')){
    if(!know(a,'chair')) act('chalk','Catch the chalk','The chalk hits the slate and snaps in half. A little chair, drawn twice. The schoolmaster in the next room has been shouting the wrong password all day.',()=>a.knows.push('chair'),beat>2?'It fell on beat 2.':'')
    else act('chair','Draw two chairs','The boy beside the stove stands up. “Dad said it’d be somebody with black hands.” He is through the door before the first desk creaks.',()=>{a.company='children'})
  }
  if(a.room==='garden'){
    if(can('band')){
      if(!know(a,'song')) act('chorus','Listen to the tuning note','You hear two notes occupying the same place in the air. You try it with the tip of your tongue against the roof of your mouth. The bee comes out.',()=>a.knows.push('song'),beat>2?'The note ended on beat 2.':'')
      else act('sing','Sing the answer','The woman in the white scarf turns round. “I knew she’d send you.” She lifts a little silver wand. The band marches out in perfect time.',()=>{a.company='band'},beat<3||beat>5?'Sing on beats 3 to 5.':'')
    }
    if(a.saved.length===3&&!a.consent) act('ask','Ask the gardener about the trees','“I used to think they were waiting for summer,” says the gardener. “But the bees are quite content. If you can spare a little while between two days I’d like to stay.”',()=>{a.consent=true})
  }
  if(a.room==='wheel'){
    if(!know(a,'valve')) act('gauge','Read the water gauge','The figures are instructions. Raise the red float with a naked flame. Close the little gate beside the big one. If the wheel makes five turns you are too late.',()=>a.knows.push('valve'),beat<3?'Wait for the shadow on beat 3.':'')
    if(can('watch')&&a.gate) act('watch','Relieve the bucket watch','One by one they take their hands off the brake. The wheel stays put. One of the men sinks to his knees, reaches up and tickles it.',()=>{a.company='watch'})
  }
  if(a.room==='gate'&&know(a,'valve')&&!a.gate) act('plug','Light the red float','A second door as small as a dog flap swings closed across the bottom of the old river. Through the other side you can hear the tide beating on it.',()=>{a.gate=true},!a.wick?'Catch the lamp at the station.':beat>=5?'The fifth beat has passed.':'')
  for(const k of seats[a.room][2]) act('walk'+k,'Walk to '+seats[k][0],seats[k][1],()=>{a.room=k})
  act('listen','Listen for a beat','Another tooth moves past the bolt.',()=>{})
}
