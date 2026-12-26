import {courts,intents,serve,play,order,status} from './courts.mjs'
import {loc,steps} from './burrow.mjs'
// Ball games use the nursery calves. Decisions at the nursery give early
// access to a fitting. Two wins unlock both. The score book stores only bests.
export const tagStart=()=>({tag:null,wins:[],tagKit:'',bests:{}})
const wide=s=>[...s].map(ch=>String.fromCharCode(ch.charCodeAt(0)+65248)).join('')
function board(m,s){
  const rows=[wide('+'+'ABCDEFG'.slice(0,m.width))]
  for(let i=0;i<m.size;i+=m.width){
    let line=String(i/m.width+1)
    for(let j=i;j<i+m.width;j++){
      const a=s.b[0].indexOf(j),b=s.b[1].indexOf(j),v=m.tiles[j]
      line+=a>=0?String(a+1):b>=0?'ABCDE'[b]:'12345ABCDE'.includes(v)||v==='*'&&s.hold!==-1||v==='+'&&s.checked?'.':v
    }
    rows.push(wide(line))
  }
  return rows.join('\n')
}
const names={bare:'Plain collar',guard:'Tail guard',pivot:'Turning strap'}
const kit=f=>f.tagKit||(f.home==='X'?'guard':'pivot')
const score=(m,s)=>[
  'Red 1 home X '+loc(m,m.goals[0]),'White A home Y '+loc(m,m.goals[1]),
  s.checked?'':'stamp + '+loc(m,m.check),m.jump[0]>=0?'@ tunnels':''
].filter(Boolean).join(' · ')
const finishText=['Red wins. Collect the purse.','White scores. Undo or try again.','Draw after 22 turns.']
const playbook='You move, then White replies. Enter * to hang the bell from your tail. If there is a +, carry it head first through + before scoring. A stolen bell keeps its stamp. Bring head 1 to X while carrying. White aims for Y.\n\nSteal with your head next to their last letter, even round a corner but never diagonally. Stealing uses a turn. Reversing swaps head and tail. Step on either @ to emerge at the other. Tails move out of the way on their own turn only.'
export function tagScene(c){
  const f=c.f,r=f.tag
  if(!r)return [f.home==='D'?'The calves come up the warm channel from deep water. One has learned to turn on a coin.':'The calves bang their heads against the rails of the hillside pens. Edda has made a padded guard for the bell.',
    names[kit(f)]+' · '+f.wins.length+' wins. Beat five local rivals to let the calves run the course alone. Each new challenger costs an hour. Undo freely.'].join(' ')
  const s=r.s,m=courts[r.index]
  return [m.name+' · '+m.rival+' '+m.takes+'.',
    board(m,s),score(m,s),status(m,s),
    'Turn '+s.turn+'/22 · turns of body '+s.flips.join('/')+' · holds '+s.rests+(s.ward?' · tail guarded':''),
    s.won!==-1?finishText[s.won]:'Red moves first. Steal from beside White’s tail. '+(s.checked?'Bring the bell to X.':'Stamp the bell at + then bring it to X.'),
    r.book?playbook:''].filter(Boolean).join('\n')
}
function start(c,i){
  const f=c.f,m=courts[i],type=kit(f)
  f.tag={index:i,type,path:[],s:serve(m,type),book:!f.wins.length}
  c.log(m.opening)
}
const call=k=>k==='turn'?'reverses':k==='rest'?'holds':k==='catch'?'reaches for your bell':'goes '+steps[k][2].toLowerCase()
function report(m,s,r){
  const n=r.n
  const result=[]
  if(r.answer)result.push('White '+call(r.answer)+' at '+loc(m,n.b[1][0])+'.')
  if(s.ward&&!n.ward)result.push('Your guard breaks the snatch.')
  if(!s.checked&&n.checked)result.push('The bell is stamped.')
  if(s.hold!==n.hold||r.red.hold!==n.hold)result.push(status(m,n)+'.')
  if(n.won!==-1)result.push(finishText[n.won])
  return result.join(' ')
}
function victory(c,m,r){
  const f=c.f,i=r.index,newWin=!f.wins.includes(i),record=r.s.turn<(f.bests[i]??23)
  f.tag=null
  if(newWin){
    f.wins.push(i);c.give('coin',5);c.xp('wild',2)
    c.log(m.closing+' Five coins from the gate.')
    if(f.wins.length===2)c.log('The saddler lets you keep both the guard and the turning strap. Fit one at a time.')
    if(i===4){
      c.give('mazeBit');c.mark('freehill','Let the calves run the bare hill without riders')
      c.log('The calves come back at dusk and every dusk thereafter. On their own terms. Folt turns the old bit into a belt buckle for you.')
    }
    if(i===5){
      c.give('mazeTooth');c.mark('granddam','Ran the hill against the oldest bridge')
      c.log('A loose tooth big enough to cut a boat from. On the root a line of early writing. “This is my mother’s address.”')
    }
  }else c.log(m.rival+' asks for another match.')
  if(record){
    f.bests[i]=r.s.turn
    c.log('Course record · '+r.s.turn+' turns.')
  }
}
export function tagActions(c,add){
  const f=c.f,r=f.tag
  if(!r){
    for(const [i,m] of courts.entries()){
      if(i===5?!c.done('crypt:jaw'):i>0&&!f.wins.includes(i-1))continue
      add('game'+i,m.name+' · '+m.rival,{group:'Bell tag',hint:(f.bests[i]?'Best '+f.bests[i]+' turns. ':'')+(m.check<0?'Race straight home.':'Stamp the bell at +.')},()=>start(c,i))
    }
    for(const [k,name] of Object.entries(names)){
      if(k===kit(f)||k!=='bare'&&f.wins.length<2&&k!==(f.home==='D'?'pivot':'guard'))continue
      add('fit'+k,name,{group:'Fit the red calf',hours:0,hint:{guard:'Block the first theft.',pivot:'One more reversal.',bare:'No assistance.'}[k]},()=>{
        f.tagKit=k;c.log('Edda checks the fit. '+name+'.')
      })
    }
    add('downhill','Return to Whalebone Common',{hours:0},()=>{c.move('mazeTrain');c.log('The calves follow as far as the gate.')})
    return
  }
  const m=courts[r.index],s=r.s
  if(s.won===0)add('purse','Claim the match',{hours:0},()=>victory(c,m,r))
  if(s.won<0){
    const list=intents(m,s)
    for(const move of list){
      const {k,n,red}=move
      add('tag'+k,order(m,k,red),{hours:0,group:'Red calf',hint:report(m,s,move)},()=>{
        r.s=n;r.path.push(k)
        c.log(order(m,k,red)+'. '+report(m,s,move))
      })
    }
  }
  const book={hours:0,group:'Match'}
  if(r.path.length){
    add('recall','Undo the turn',book,()=>{
      r.path.pop()
      r.s=r.path.reduce((s,k)=>play(m,s,k).n,serve(m,r.type))
      c.log('The referee waves it back. '+status(m,r.s)+'.')
    })
    add('replay','Reset the match',book,()=>start(c,r.index))
  }
  add('book',r.book?'Close the rulebook':'Read the rulebook',book,()=>{r.book=!r.book;c.log('Two thumbprints, one red and one of white flour.')})
  add('quit','Leave the pitch',book,()=>{f.tag=null;c.log('You rub the calves down with straw and send them running back up the hill.')})
}
