import {steps,begin,advance,options,open,loc,ready,berth,neighbor} from './burrow.mjs'
import {pilot} from './pilot.mjs'
import {legs} from './legs.mjs'
const wide=s=>[...s].map(ch=>String.fromCharCode(ch.charCodeAt(0)+65248)).join('')
function paint(m,s,i){
  const ix=s.body.indexOf(i)
  if(ix>=0)return String(ix+1)
  if(i===s.foot)return '@'
  if(s.boxes.includes(i))return 'O'
  if(s.door===i)return '.'
  if(s.holes.includes(i))return '#'
  const v=m.tiles[i]
  if('O@123456789'.includes(v)||s.cargo.includes(v))return '.'
  return v
}
const labels={
 '#':'rock','.':'floor','~':'water',':':'grille','%':'crack','!':'steam','|':'gate',
 'P':'plate','O':'cask','X':'upper dock','D':'deep dock','@':'walker'
}
const plain=(m,s,i)=>{
  const ch=paint(m,s,i)
  return m[ch]||labels[ch]||(ch==='1'?'mouth':'body '+ch)
}
function buried(m,s){
  return Object.keys(m.calls).flatMap(k=>{
    if(s.cargo.includes(k))return []
    const i=m.tiles.indexOf(k)
    return [k+' '+m[k]+' '+loc(m,i)]
  })
}
function heading(m,s){
  const dots=[]
  for(let i=0;i<m.size;i+=m.width)dots.push(wide(String(1+i/m.width)+Array.from({length:m.width},(_,j)=>paint(m,s,i+j)).join('')))
  return [wide('+'+'ABCDEFGH'.slice(0,m.width)),...dots].join('\n')
}
const note=(m,s)=>[
  m.hunt?'X ladder':'X upper dock',m.tiles.includes('D')?'D deep dock':'',
  m.tiles.includes('~')?'~ swim':'',m.tiles.includes(':')?': feet only':'',
  m.tiles.includes('O')||s.boxes.length?'O push':'',m.plates.length?'P hold':'',
  m.plates.length?'| '+(open(m,s)?'open':'shut'):'',
  m.tiles.includes('%')?'% fragile':'',m.tiles.includes('!')?'! '+((s.t+1)%3?'safe next':'HOT next'):''
].filter(Boolean).join(' · ')
function rules(m,s){
  return [
    'One command, one beat. Only the controls here advance the puzzle. Undo freely. Pause saves this crossing. Docking ends it. A new attempt starts the same board with all its loads.',
    m.hunt?'Walk @. On every step or wait the jaws 1 pursue you one square by a shortest route. Ties go north, east, south, west. Grilles stop Madder. Her teeth cannot reach through the coils. Look for the head forecast on each step.':
    'Steer the mouth 1. Each numbered segment follows the one ahead. You can enter the departing tail. Reverse swaps the two ends. Pick up letters by passing over them. Each adds a length to Madder if she picks it up. A star weighs nothing.',
    s.split?'Step ashore from 1. Switch between walker and worm freely. A parked walker can hold a plate. Rejoin by walking into either end, even a tail that moved since you left. Loads carried on foot add no length. Both must be aboard to dock.':'',
    m.plates.length?'Hold every P to enter a gate. A walker, any length of Madder or a cask counts. The gate can fall behind the head. Push a cask one step onto bare floor or a plate.':'',
    m.tiles.includes('!')?'Steam blocks a new head or foot on ! every third beat. Standing still is safe. Wait a beat to change the timing. % becomes rock as the last foot or scale leaves.':'',
    s.shed?'A shed scale stays as a cask. The tail must lie on plain floor or P and leave at least two lengths.':''
  ].filter(Boolean).join('\n')
}
const describe=(m,s)=>[s.walk?'Walk @ '+loc(m,s.foot):'Steer 1 '+loc(m,s.body[0]),
  !m.hunt?'reversals '+s.flip:'',s.skin?'linings '+s.skin:'',s.shed?'scales '+s.shed:'',s.chalk?'one chalk door':'',
  s.cargo?'aboard '+s.cargo:'', 'beat '+s.t].filter(Boolean).join(' · ')
export const mapFor=f=>f.run.id==='drift'?f.drift:legs[f.run.id]
export function boardScene(c){
  const {run}=c.f,m=mapFor(c.f),s=run.s
  const under=[...s.body,s.foot,...s.boxes].filter(i=>i>=0&&'XDP|!%abc*'.includes(m.tiles[i])&&!s.cargo.includes(m.tiles[i]))
    .map(i=>loc(m,i)+' '+m.tiles[i])
  const tasks=buried(m,s)
  return [m.name+' · '+m.goal,heading(m,s),describe(m,s)+'\n'+note(m,s),
    tasks.length?'Find '+tasks.join(' · '):'',under.length?'Underfoot '+under.join(', '):'',
    s.out==='swallowed'&&!ready(m,s)?'Edda is still there. Undo or start over.':'',
    rLimit(run),
    run.help?rules(m,s):''].filter(Boolean).join('\n')
}
const rLimit=r=>r.path.length>=118?'Commands left '+(128-r.path.length)+' of 128. Undo or restart to recover them.':''
export function launch(c,m,kit){
  c.f.run={id:m.id,kit,path:[],s:begin(m,kit)}
  c.move('mazeRun')
  c.log(m.story)
}
function replay(m,r){
  r.s=r.path.reduce((s,k)=>advance(m,s,k),begin(m,r.kit))
}
function name(m,s,k,next){
  if(k.startsWith('draw'))return 'Chalk a door at '+loc(m,next.door)
  if(k==='flip')return 'Reverse · '+loc(m,next.body[0])+' leads'
  if(k==='shed')return 'Shed the tail at '+loc(m,s.body.at(-1))
  if(k==='switch')return s.walk?'Take the reins':'Direct the walker'
  if(k==='still')return 'Ring to turn Madder around'
  if(k==='wait')return m.hunt?'Hold still':'Wait out a beat'
  if(k.startsWith('off'))return 'Step ashore '+steps[k.slice(3)][2].toLowerCase()+' · '+loc(m,next.foot)
  const j=neighbor(m,s.walk?s.foot:s.body[0],k)
  let action=plain(m,s,j)
  if(s.walk&&next.foot<0)action='rejoin'
  if(!s.walk&&s.body.includes(j))action='follow tail'
  if(m.hunt&&j===m.exit)action='ladder'
  return steps[k][2]+' '+loc(m,j)+' · '+action
}
const hint=(m,s,k,n)=>[
  m.hunt?(n.out==='swallowed'?'Swallowed'+(ready(m,n)?' with Edda':' too soon'):n.out?'Safe':'Jaws to '+loc(m,n.body[0])):'',
  k==='switch'?'No beat.':'',
  n.skin<s.skin?'Use a lining.':'',
  n.body.length>s.body.length?'Grow one.':'',
  n.holes.length>s.holes.length?'Crack falls.':'',
  m.plates.length&&open(m,n)!==open(m,s)?'Gate '+(open(m,n)?'opens.':'closes.'):'',
  k==='shed'?'Leave a pushable cask.':''
].filter(Boolean).join(' ')
function report(c,m,s,k,next){
  const got=next.cargo.slice(s.cargo.length)
  const detail=got?m.calls[got]:''
  if(next.out==='swallowed'){
    c.log([detail,'A mouth shuts. There is a passage between the teeth, and then a whole street of people, hanging out washing. Somebody has found you a towel.',ready(m,next)?'Edda is beside you.':'“Again,” says the ferryman. “I’m learning where she stands.”'].filter(Boolean).join(' '))
  }else if(next.out)c.log('A hand from above. Endle hauls you both up one step at a time.')
  else if(detail)c.log(detail)
  else if(berth(m,next))c.log('The mooring ropes come down. You can dock here or keep moving.')
  else if(k==='switch')c.log(next.walk?'Madder rests her chin on the stone. Your turn.':'You plant your feet. Madder pricks up her horns.')
  else c.log(name(m,s,k,next)+'.')
}
export function boardActions(c,add,finish){
  const f=c.f,r=f.run,m=mapFor(f),s=r.s,win=berth(m,s)||s.out&&ready(m,s)
  if(win){
    const port=s.out||m.tiles[s.body[0]]
    const label=m.hunt?'Bring Edda home':port==='D'?'Dock in the depths':'Dock above'
    add('dock',label,{hint:m.crisis|| (m.id==='cradle'&&!f.home?'Sets the calves’ permanent home.':'Keep the rescue and end this crossing.')},()=>finish(c,m,s,port))
  }
  if(r.path.length<128){
    for(const [k,n] of options(m,s)){
      const group=k.startsWith('draw')?'Loy’s door chalk':k.startsWith('off')?'Go ashore':steps[k]?(s.walk?'Walk':'Steer Madder'):'Maneuvers'
      add(k,name(m,s,k,n),{group,hours:0,hint:hint(m,s,k,n)},()=>{
        r.path.push(k);r.s=n
        report(c,m,s,k,n)
      })
    }
  }
  const group='Crossing',tools={group,hours:0}
  if(r.path.length){
    add('undo','Undo last command',tools,()=>{
      r.path.pop();replay(m,r)
      c.log('Back to beat '+r.s.t+'.')
    })
    add('restart','Start the board over',tools,()=>{
      r.path=[];replay(m,r)
      c.log(m.story)
    })
  }
  add('help',r.help?'Close field book':'How to cross',tools,()=>{r.help=!r.help;c.log(r.help?'Folt’s field book, with a bite out of one corner.':'You fold the notes away.')})
  if(!win&&!s.out)add('hint','Ask for a bearing',{...tools,hint:'Suggest a short route to any dock. Ignores optional finds.'},()=>{
    const path=pilot(m,s,()=>true,3800)
    c.log(path?.length?'Try “'+name(m,s,path[0],advance(m,s,path[0]))+'”. I can see a way out in '+path.length+' commands.':
      path===false?'“That’s a blind pocket. Back up a little.”':'“Too many turns to see ahead. '+(tips[m.id]||'Try carrying your loads on foot.')+'”')
  })
  if(m.track&&c.has('mazeWhistle'))add('dog','Call Tul’s finder',{...tools,hint:'Follow a 15-beat path to all four loads, with bare reins.'},()=>{
    c.log('The dog comes running back and traces the route from the start. '+m.track.map(k=>steps[k][2]).join(' · ')+'.')
  })
  add('pause','Pause and go back',tools,()=>{c.move(m.hunt?'mazeHouse':'mazeTrain');c.log('You leave a thread tied to the last nail.')})
}
const tips={
 well:'For X, push O north, then east. Take loads b and c in the jaws and come up the left wall.',
 cradle:'For D, fetch the white calf by mouth first. Reverse at once and go north for the red.',
 fist:'Stand under the grille at C3 and send a walker west.',
 heat:'Wait before moving onto hot steam. You can always stand on the vent.',
 lock:'A straight run north from D3 gets you close. Let your tail hold P.'
}
