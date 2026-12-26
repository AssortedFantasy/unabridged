import {oldStreet,flip,show,face,fold,curls,label,left} from './faces.mjs'

// A weather strip pairs its struck end with one to three outward colours.
// A separate rehearsal copy protects the neighbourhood during return trips.
const first=[[1,'R'],[-1,'G'],[1,'RB'],[-1,'BB'],[1,'BBG'],[-1,'RB'],[1,'RBG']]
const pattern=(L,s,n)=>(s>0?L:flip(L)).slice(0,n).map(face).join('')
const report=([s,t])=>left(s)+' '+t
const safe=(L,[s,t])=>pattern(L,s,t.length)===t
const options=s=>[0,...curls(s)]
const chapter=[
  'A blue pulse talks to your forearm. “Do you have any idea how big you are?”',
  'The six contract in perfect synchrony. It looks like laughter until you see the little burst of soot.',
  '“I’m Bit,” says the small one with the burnt edge. “Is it very crowded up there?”',
  'A train of hot red beads. Bit is trying to count to you. After six she goes back and counts again.',
  '“We go on forever,” says another. “Both ways.” You choose a bad time to show him the two ends.',
  'For the first time the whole trembling length of them calls out in unison. One vowel. O.'
]
export const windInit=()=>({wind:null,eye:false,broken:0,wins:0,perfect:0,best:0,streak:0,brace:false})
export function start(c,hard=false){
  const f=c.f,again=f.saved,strip=[],origin=again?f.line.slice():oldStreet.slice()
  if(again){
    let demo=origin
    for(let i=0;i<(hard?10:7);i++){
      const side=c.rand(2)?1:-1,len=hard?3:i<2?1:2
      const moves=curls(side).filter(n=>pattern(fold(demo,n),side,len)!==pattern(demo,side,len))
      demo=fold(demo,c.pick(moves.length?moves:curls(side)))
      strip.push([side,pattern(demo,side,len)])
    }
  }
  f.wind={origin,line:origin,strip:again?strip:first.map(t=>t.slice()),history:[],miss:0,hard}
  c.move('continuumWind')
  c.log(again?'On the other side of the needle an entire country wakes at once. You lend it the shape of the six.':'It takes both hands to open the eye. The light falls in through the cut ends of their universe. It has teeth.')
}
export const isReader=c=>c.f.eye||c.f.broken>=2||c.state.bag.silkRule||c.rank('lore')+c.trait('sight')>=5
function spacing(c,w){
  return w.hard?0:(c.f.brace?3:2)
}
export function windScene(c){
  const f=c.f,w=f.wind
  if(!w)return 'The iron hooks are bare. Start a crossing in the Weftless Room.'
  const i=w.history.length,[s,t]=w.strip[i]
  const spare=spacing(c,w)-w.miss
  return 'Light '+(i+1)+'/'+w.strip.length+' from the '+left(s)+' needs '+t+'. '+(w.hard?'No tears allowed.':spare+' spare '+(spare===1?'patch.':'patches.'))+' Then '+(w.strip.slice(i+1).map(report).join(' → ')||'dark')+'.\n\n'+show(w.line)+'\n\n'+
    'R red · B blue · G gold. Curl from the '+left(s)+' to reverse that stretch and swap each person’s mouths. Read one '+left(s)+' mouth per person, starting at the '+left(s)+' edge. '+(i===0&&!f.saved?'Curl two and Gill comes first, red mouth out. The arrow shows the result. ':'')+
    (isReader(c)&&w.strip[i+1]?'A star promises a safe reply next turn. Check this turn’s cost separately. ':'')+'Only a curl or holding still advances the light.'
}
function reset(w){w.line=w.origin;w.miss=0;w.history=[]}
function land(c,w){
  const f=c.f,again=f.saved,clean=!w.miss
  f.wind=null
  f.streak=clean?f.streak+1:0;f.best=Math.max(f.best,f.streak)
  if(clean){
    f.perfect++
    if(!c.done('continuum:clear')){
      c.mark('clear','Turned aside every colour of daylight')
      c.give('continuumVisor')
      c.log('From the very last of the glare you shell out a pair of narrow red lenses.')
    }
  }
  if(!again){
    f.line=w.line;f.saved=true
    c.xp('heart',2);c.mark('thread','Saved the last six people in a universe')
    c.log('You catch the ends in the dark and lay one against the other. Two people meet for the first time. Both think the other is God. You wait for the fuss to pass before asking about the seventh.\n\n“Her name is O,” Bit says. “We were using her to hold the world together.”')
    c.move('continuumStreet')
  }else{
    f.wins++
    c.give('coin',w.hard?9:clean?5:3);c.xp('craft',w.hard?3:1)
    if(w.hard)c.mark('noon','Led a city through high noon without a tear')
    c.log('Six more tiny lives tick against your palm. '+postcards[(f.wins-1)%postcards.length]+' The optician pays you '+(w.hard?9:clean?5:3)+' coin.')
    c.move('continuumEye')
  }
  const n=w.hard?3:clean?2:1
  c.give('continuumFloss',n)
  c.log('The thread sheds '+n+' tuft'+(n===1?'':'s')+' of sky silk. The reelers at Lorn take it.')
}
const postcards=[
  'They knew the night sky once. They drew it on the inside of a drum. You put your head in and there is one star.',
  'In their language “pirate” and “person whose name has been mispronounced” are the same word. There has been a dreadful business with the opera.',
  'They have a coroner who works at both edges at once. It would be indelicate to ask how.',
  'You see an entire herd of livestock, each animal eating from the one in front, the last one impossibly plump.',
  'They remember a country where one great man was forty miles long. To his right he was quite well liked.',
  'They send back a description of the other god. You recognise the optician from his beard.'
]
export function wind(c,add){
  const f=c.f,w=f.wind
  if(!w)return
  const index=w.history.length,[s,t]=w.strip[index],next=w.strip[index+1],reader=isReader(c)
  for(const n of options(s)){
    const p=fold(w.line,n),answer=pattern(p,s,t.length),hit=t===answer
    const tear=!hit&&w.miss>=spacing(c,w)
    const star=!tear&&next&&reader&&options(next[0]).some(m=>safe(fold(p,m),next))
    const hint=(hit?'Safe':tear?'Tear. Start this crossing over':'Use a patch')+'.'
    add('turn'+n,label(w.line,n)+' → '+answer+(star?' ★':''),{group:'Light from the '+left(s),hint},()=>{
      if(tear){
        if(!f.saved)f.broken++
        f.streak=0;reset(w)
        c.log('The line comes apart in your fingers. In the lens below, its reflection is still whole. You take that one instead. Same lights, all the way back at the first.')
        if(!f.saved&&f.broken===2&&!f.eye){
          f.eye=true
          c.log('The apprentice props a sliver of your first sky against the second. “You can keep that. We were going to throw it away.” A star now marks turns with a safe reply to the following light.')
        }
        return
      }
      w.history.push([n,hit]);w.line=p
      if(!hit)w.miss++
      if(index+1===w.strip.length)return land(c,w)
      c.log((hit?'The '+answer+' mouths drink the light.':'The sky burns a hole in the street. You squeeze the edges together.')+(!f.saved?' '+chapter[index]:''))
    })
  }
  if(index&&(!w.hard||f.extras.rail))add('undo','Take back one turn',{hours:0,hint:'Return the patch too. Time stays spent.'},()=>{
    const [n,hit]=w.history.pop()
    w.line=fold(w.line,n);if(!hit)w.miss--
    c.log('You turn back the reflection to the previous flash.')
  })
  if(f.saved)add('leaveWind','Let this reflection go',{hours:0,hint:'Abandon this crossing and break your clean streak. The street stays safe.'},()=>{
    f.wind=null;f.streak=0;c.move('continuumEye');c.log('When you let go of the glass the other street recedes to the size of a pin.')
  })
}
