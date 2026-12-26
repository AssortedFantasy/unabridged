// The Cut Stair. At any refuge or 1D4 call the two flights. :teeth unlocks
// chalk on maze boards. :flights licenses custom bridges. :jaw can connect
// 2B2 to mazeTrain after maze:mouth. Shortcuts never alter flow or freight.
import {here,code,title} from './atlas.mjs'
import {around,dirs,camp,pass} from './stone.mjs'
import {page,riskText,stride} from './base.mjs'
import {first,scores,march,glyph,finish,token,advise,location,register} from './duets.mjs'

export const flightStart=()=>({flights:[],records:{},voices:[],flight:null,bridge:[],rigging:[]})
const old={dams:{},breaches:{}}
const current=r=>r.moves.at(-1)
const score=r=>r.custom||scores[r.i]
const pair=ns=>ns.map(code).join(' ↔ ')
const atTable=(f,n)=>n===15||n===21||camp(f,n)
const tableHere=(f,n)=>atTable(f,n)||f.flights.length===6
const reference=r=>r.cast?'Plaster cast':'Living ground'
const track=(r,f)=>r.cast?old:f
const cue=['Together','Hold Red','Hold White','Ring through walls']
const finishLine=(r)=>finish(score(r),current(r))
const opt={group:'Twin flights',hours:0}
function compact(d,s,i){
  const what=i?'White':'Red',heard=i?s.white:s.red
  return what+' · '+(i?d.white:d.red)+' at '+title(s.pos[i])+' → '+code(d.end[i])+(d.custom?'':heard?' · heard':' · voice at '+code(d.stars[i]))
}
export function flightText(c){
  const f=c.f,r=f.flight
  if(!r)return ['Two files climb the Cut Stair. What I do with the red file on one flight, the white answers on the other. A blank wall stops only that file. No bodies move until I close a crossing.',
    'Scores '+f.flights.length+'/6 · voices '+f.voices.length+'/6'+(f.bridge.length?' · my bridge '+pair(f.bridge):''),
    f.flights.length===6?'To build a bridge, pin a different room you have visited. Sound a new duet where you stand.':''].filter(Boolean).join('\n')
  const s=current(r),d=score(r)
  return [d.title+' · '+reference(r)+' · '+s.bells+' bells',
    compact(d,s,0),compact(d,s,1),
    cue[r.mode]+' · '+s.holds+' holds left. '+(finishLine(r)?'Both are in place. Close to finish.':'Pull Red’s direction. A blocked file stays still.'),
    r.rules?'Reach both arrows at the same time. Each file can visit its own voice on the way. Hold one for a single bell with a knot, free if the one resting stands in sunlight. Gaps carry sound, closed sluices do not. Your excavations change the ways. A plaster cast restores the original layout for this score alone. Leave any time with Back to the room.':''
  ].filter(Boolean).join('\n')
}
function begin(c,i,custom=null){
  const d=custom||scores[i],s=first(d)
  if(custom)s.holds=16
  if(c.done('crypt:music'))s.holds++
  c.f.flight={i,custom,moves:[s],mode:0,cast:false,rules:false}
  c.log(d.intro)
}
const guard=(f,n)=>f.seen.includes(n)
function close(c){
  const f=c.f,r=f.flight,d=score(r),s=current(r)
  f.flight=null
  if(r.custom){
    if(f.trove.includes(5))f.counter=f.bridge
    f.bridge=d.end
    c.mark('arch','Hung a private stair in the crypt')
    c.log('I chalk the ends of a new staircase. The lines come together in the middle. A passage at '+pair(f.bridge)+' until I build another.')
    return
  }
  const fresh=!f.flights.includes(r.i)
  if(fresh){
    f.flights.push(r.i)
    c.give('coin',4);c.xp('lore',2)
    c.log(d.close+' There are four coins in the offering box.')
    if(!r.i)c.mark('steps','Fed both files on the Cut Stair')
    if(r.i===1){
      c.mark('teeth','Learned the art of a false wall')
      c.give('cryptChalk')
      c.log('Loy lets me take a piece of her white chalk. “Draw a door with it. She’ll believe you.” In the Glass Marches they keep a passage for such animals under the red cellar steps.')
    }
    if(r.i===5){
      c.mark('flights','Brought both engineers to the Bridge of Teeth')
      c.log('The road to the bridge is mine now. I can also make a stair between any two rooms I’ve visited. The engineers are waiting at 2B2. From the Postern, south, down and east.')
    }
  }
  f.records[r.i]=Math.min(f.records[r.i]??999,s.bells)
  if(token(s)&&!f.voices.includes(r.i)){
    f.voices.push(r.i);c.give('ctGlass');c.log(d.truth+' I keep a shard of black glass.')
    if(f.voices.length===6){
      c.give('cryptBowl');c.mark('refrain','Recovered all twelve voices')
      c.log('A bead of water rolls round the lip of the two bowls. It sings in every one of the twelve voices. There is a way to lift the bridge without striking a blow.')
    }
  }
  if(!fresh)c.log('I finish on bell '+s.bells+'. Best here · '+f.records[r.i]+'.')
}
// Choose two starting notes reached by the reverse of a playable short walk.
// A start near each endpoint also lets a player compose their own solution
// with the sixteen spare knots. Isolated rooms stay at their destination.
function offstage(f,n,avoid){
  const q=[n],seen=new Set(q)
  for(let i=0;i<q.length&&i<5;i++)for(const j of around[q[i]]){
    if(j>=0&&!seen.has(j)&&j!==avoid&&pass(f,q[i],j)){seen.add(j);q.push(j)}
  }
  return q.at(-1)
}
function building(c,add){
  const f=c.f,n=here(c),m=f.target
  if(f.flights.length<6)return
  add('ownStair','Compose a private stair',{...opt,disabled:m<0||m===n?'Pin another room on the survey.':!guard(f,m)?'Visit the far room first.':'',hint:'Solving replaces only your last private crossing.'},()=>{
    const d={title:'The stair I made',start:[offstage(f,n,m),offstage(f,m,n)],end:[n,m],stars:[-1,-1],response:[2,3,0,1,5,4],
      custom:true,red:'Foot',white:'Head',intro:'My two ends. My sixteen knots. White takes exactly the opposite step. The ghost of a connection will hold only if I can bring both ends home.'}
    begin(c,6,d)
  })
}
function moves(c,add,field,r){
  const f=c.f,s=current(r),d=score(r),g=track(r,f)
  const group='Pull the red rope'
  const step=(next,line)=>{
    if(r.mode===3)next.burned=true
    r.moves.push(next);r.mode=0
    const note=[]
    if(!s.red&&next.red)note.push('Red heard.')
    if(!s.white&&next.white)note.push('White heard.')
    c.log([line,...note,finish(d,next)?'They’re both there.':''].filter(Boolean).join(' '))
  }
  if(finishLine(r))add('cadence',d.custom?'Raise the stair':'Close the score',{group,hint:d.custom?'Replace your old bridge.':token(s)?'Both voices.':'Repeat later for the two voices.'},()=>close(c))
  for(const [k,v] of dirs.entries()){
    const hold=r.mode===1?0:r.mode===2?1:-1
    let next=march(d,s,g,k,hold)
    if(r.mode===3){
      // The well bell ignores every door on this one note.
      const pos=s.pos.map((n,i)=>around[n][i?d.response[k]:k])
      next=pos.every(j=>j<0)?null:register(d,{...s,pos:pos.map((j,i)=>j<0?s.pos[i]:j)})
    }
    const free=hold!==-1&&field[s.pos[hold]].sun
    if(free&&next)next.holds++
    if(!next)continue
    const line=location(next)
    const to=next.pos.map((j,i)=>j===s.pos[i]?'stay':glyph(d,i,k).toLowerCase()).join(' / ')
    add('bellStep'+k,v+' · '+line,{group,hours:0,hint:to+(free?' · held in sun':''),
      disabled:s.bells>=96?'96 bells. Undo or restart.':''},()=>step(next,line+'.'))
  }
  if(r.mode)add('unhold','Ring together',opt,()=>{r.mode=0;c.log('Both ropes side by side.')})
  else {
    for(const i of [0,1]){
      const sun=field[s.pos[i]].sun
      add('holdFile'+i,cue[i+1],{...opt,disabled:s.holds||sun?'':'No knots. Rest in sun instead.',hint:sun?'Free in sunlight.':'Spend one knot on the next bell.'},()=>{
        r.mode=i+1;c.log('One turn round the peg. Pull the red direction as usual.')
      })
    }
    if(c.state.bag.mazeBell&&!s.burned)add('through',cue[3],{...opt,hint:'Bell from the well. Once per score, both ignore obstacles.'},()=>{
      r.mode=3;c.log('I bring the small bell out from under my coat. The line tightens.')
    })
    if(c.done('maze:mouth')&&!s.swap&&s.bells<96)add('fileSwap','Exchange files inside Madder',{...opt,hint:'Swap locations once per score.'},()=>{
      const next=register(d,{...s,pos:[s.pos[1],s.pos[0]],swap:true})
      step(next,'Two jaws open. Out comes each file in the other’s place.')
    })
  }
  const book={group:'Score book',hours:0}
  if(r.moves.length>1)add('bellUndo','Undo last bell',book,()=>{r.moves.pop();r.mode=0;c.log('I take the last knot out. '+location(current(r))+'.')})
  if(!d.custom&&!finishLine(r))add('listenFlights','Listen ahead',{...book,hint:'First step on a plain route. Ignores optional voices.'},()=>{
    const route=advise(d,s,g)
    c.log(route?'The next note is '+dirs[route[0]]+'. '+route.length+' plain bells from here.':'I hear nothing. Try knots, undo or start on the plaster cast.')
  })
  if(!d.custom&&!r.cast)add('plaster','Restart on the plaster cast',{...book,hint:'Listen to the crypt before your alterations.'},()=>{
    begin(c,r.i);f.flight.cast=true
  })
  add('bellRules',r.rules?'Close the music book':'Read the music book',book,()=>{r.rules=!r.rules;c.log('My fingers leave two grey smudges.')})
  add('bellStop','Abandon this score',book,()=>{f.flight=null;c.log('I unhook the ropes. The files disperse.')})
}
export function flightActions(c,add,field){
  const f=c.f
  if(f.flight)return moves(c,add,field,f.flight)
  for(const [i,d] of scores.entries()){
    if(i>f.flights.length)break
    const done=f.flights.includes(i)
    add('flight'+i,d.title,{...opt,hint:pair(d.end)+(done?' · best '+f.records[i]+(f.voices.includes(i)?' · both voices':' · voices missing'):'')},()=>begin(c,i))
  }
  building(c,add)
}
export function flightMenu(c,add,field){
  const f=c.f,n=here(c)
  if(tableHere(f,n))add('flights',f.flight?'Resume the two flights':'Ring the Cut Stair',{group:'Expedition',hours:0,hint:'Guide two processions with one bell rope. No travel.',},()=>page(c,'flights','A red line and a white one. Both hum under the same finger.'))
  const links=f.flights.map(i=>scores[i].end)
  if(f.bridge.length)links.push(f.bridge)
  if(f.counter.length)links.push(f.counter)
  const targets=new Set(links.filter(x=>x.includes(n)).flat().filter(k=>k!==n))
  for(const k of targets)add('echoStep'+k,'Take the double stair to '+title(k),{group:'Twin flights',hint:riskText(c,k,field[k])},()=>{
    c.log('The other flight is full of people going the same way.')
    stride(c,k,field)
  })
}
