import {initial,analyse,choose,shove,tally,score,diagram,moveName,row,laws,legal,diff} from './board.mjs'
import {rivals,table,court} from './players.mjs'
import {replies} from './pearly.mjs'

export const position=(g,path=g.line)=>Array.from(path).reduce((s,m)=>shove(s,+m),g.start)
export const notation=(start,line)=>Array.from(line,(m,i)=>moveName(+m,i%2?3-start.turn:start.turn)).join(' ')
export function rules(c,linked=false){
  c.log('You insert a ring ○ at one end of a row. 2→ enters on the left of row 2 and pushes right. The other player inserts a button ● at the top or bottom of a column. A↓ enters at the top of A. Occupied squares push the next piece along, up to the first vacancy □. If the line is full, the far piece falls. Never play the same row twice in a row. Buttons must change columns too.')
  c.log('A bed is any two-by-two square with at least three of one colour. Beds can overlap. Each is named for its top left square. A1, for example, covers A1 B1 A2 B2. Only the final beds count. A knocked-off enemy is worth a permanent point. Nobody scores for knocking their own piece off. The local rules are on the board.')
  c.log('Moves show the scores immediately after each push, yours first. You still have to survive the reply. '+(linked?'The first score is upstairs. Play the same row on every board.':'Try out both sides in chalk before committing.'))
}
export function chart(s){
  const details=[1,2].map(t=>{
    const {owned,falls}=tally(s,t)
    return (t===1?'○':'●')+' '+(owned.join(' ')||'no beds')+' · '+falls+' knocked off'
  })
  return diagram(s)+'\n'+details.join('\n')
}
export function viewBoard(s){
  return chart(s)+'\n'+(s.left?(s.turn===1?'○ Row':'● Column')+' to move · '+s.left+(s.left===1?' push':' pushes')+' left'+
    (s.rest===-1?'':' · '+(s.turn===1?'Row '+(s.rest+1):'Column '+'ABCD'[s.rest])+' rests')+
    (s.other===-1?'':(s.turn===1?' · No reply on '+'ABCD'[s.other]:' · Reply off row '+(1+s.other))):'Bell')+
    '\n'+laws[s.law][0]+'. '+laws[s.law][1]
}
export function moveActions(add,s,prefix,group,onMove){
  for(const m of legal(s)){
    const next=shove(s,m)
    const side=s.turn===1
    const fall=next.one>s.one||next.two>s.two?' · +1 fall':''
    add(prefix+m,moveName(m,s.turn)+'   '+score(next),{group,hours:0,
      hint:(side?row(next,m):'Push '+(m%2?'up':'down'))+fall},()=>onMove(m,next))
  }
}
export function adviser(c,s,depth=4){
  const {m,v}=analyse(s,depth)[0]
  const turn=s.turn,after=shove(s,m)
  let note=moveName(m,turn)+' gives '+score(after)+'.'
  if(after.left){
    const reply=choose(after,depth-1)
    note+=' Expect '+moveName(reply,after.turn)+' for '+score(shove(after,reply))+'.'
  }
  if(s.left<=depth)note+=' Against perfect replies '+(v===0?'it draws.':(turn===1?'rings':'buttons')+(v>0?' win':' lose')+' by '+Math.abs(v)+'.')
  c.log(note)
}
export function chalk(c,add,g){
  const s=position(g,g.line+g.trial)
  if(s.left)moveActions(add,s,'try','Chalk · '+(s.turn===1?'rings':'buttons'),m=>{
    g.trial+=m
    c.log('Chalk only. '+notation(position(g),g.trial))
  })
  if(g.trial)add('undo','Rub out last push',{hours:0},()=>{g.trial=g.trial.slice(0,-1);c.log('Back one push.')})
  add('real','Return to the live board',{hours:0},()=>{g.trial=null;c.log('Nothing has moved.')})
}
export const opponent=g=>g.guest||rivals[g.key]
export const rings=g=>Array.from(g.line).filter((m,i)=>i%2===g.start.turn-1).join('')
function tell(g){
  if(!g.watch)return
  const line=rings(g)
  if(g.watch.startsWith(line)&&line.length<g.watch.length)return +g.watch[line.length]
}
export function auto(g,s){
  // A stand-in wears a former game like a glove. Transposing rows into
  // columns preserves the ban on successive moves on the same line.
  if(g.glove)return Number(g.glove[Math.floor(g.line.length/2)])
  const ai=opponent(g)
  const next=tell(g)
  if(next!==undefined&&s.left>=2){
    // A read is a wager. Blend the safe line with what the rival expects
    // to happen if the rings follow the score sheet. Neither sees the future.
    const list=analyse(s,ai.depth,ai.style,g.offset)
    for(const x of list){
      const after=shove(shove(s,x.m),next)
      const trap=after.left?analyse(after,Math.max(1,ai.depth-2),ai.style)[0].v:-diff(after)
      x.v=x.v*.35+trap*.65
    }
    return list.sort((a,b)=>b.v-a.v)[0].m
  }
  return choose(s,ai.depth,ai.style,g.offset)
}
export function start(c,key,options={}){
  const ai=options.guest||rivals[key]
  const g=c.f.game={key,from:c.at,line:'',start:initial(ai.law,undefined,16,c.f.first?1:2),
    trial:null,offset:0,tips:key==='pearl'?8:1+(c.rank('lore')>=3?1:0)+(c.trait('focus')>=2?1:0)+Number(c.done('cards:answer')),...options}
  c.move(table)
  c.log(ai.open)
  if(key!=='pearl'&&!g.guest){
    const old=c.f.records[key]?.[g.start.law]
    g.watch=c.f.leak||old||''
    if(g.watch)c.log(ai.name+' has '+(c.f.leak?'the line you leaked':'your last game on this board')+' open on the bench. While you follow it, expect traps.')
    c.f.leak=''
  }
  if(g.start.turn===2){
    const m=auto(g,g.start)
    g.line=String(m)
    c.log(ai.name+' opens '+moveName(m,2)+'. You get the last push.')
  }
}
export function matchScene(c){
  const g=c.f.game,trial=g.trial!==null,s=position(g,g.line+(g.trial||''))
  return (trial?'Chalk · ':'')+'You ○ '+score(s)+' ● '+opponent(g).name+'\n'+viewBoard(s)+
    (tell(g)!==undefined&&!trial?'\nThey expect '+moveName(tell(g))+'. Deviate once to throw off the read.':'')+
    (g.goal?'\n'+g.goal:'')+(c.f.games?'':'\nMake beds of at least 3 in a 2×2 square. Only the last position pays for beds. Move labels preview scores before the reply.')
}
export function tableActions(c,add,finish){
  const g=c.f.game,s=position(g)
  if(g.trial!==null)return chalk(c,add,g)
  if(g.confirm){
    add('stay','Keep playing',{hours:0},()=>{g.confirm=false;c.log('You sit back down.')})
    add('resign','Yes, concede',{hours:0,hint:'Lose any stake. No game on file.'},()=>{
      c.f.game=null;c.move(g.from);c.log('You tip the board into the box.');finish(c,g,s,true)
    })
    return
  }
  moveActions(add,s,'push','Push a ring', (m,next)=>{
    g.line+=m
    let log='○ '+moveName(m)
    if(next.left){
      const reply=auto(g,next)
      g.line+=reply
      log+='   ● '+moveName(reply,2)
      next=shove(next,reply)
    }
    c.log(log)
    if(!next.left){
      c.f.game=null;c.move(g.from)
      // Keep the rival's read at the deal, before clubFinish updates it.
      const rival={key:g.key,offset:g.offset,watch:g.watch||'',glove:g.glove||'',carry:g.key==='mina'?c.f.title:null}
      c.f.last={line:g.line,start:g.start,name:opponent(g).name,rival}
      c.f.games++
      c.log('Bell. You ○ '+score(next)+' ● '+opponent(g).name+'\n'+chart(next))
      finish(c,g,next,false)
    }
  })
  const group='At the table'
  if(c.f.letter==='home'&&!g.seen&&s.left>=2)add('bunt','Consult Mr Bunt’s book',{hours:0,group,hint:'Once this game. See the actual reply and score for each push.'},()=>replies(c,g,s,auto))
  add('tip','Ask for a line · '+g.tips,{hours:0,group,hint:'Four pushes ahead, including yours. Extra tips for Lore 3, focus 2 and Pearly’s letter.',disabled:g.tips?'':'No whispers left'},()=>{
    g.tips--;adviser(c,s)
  })
  add('chalk','Try both sides in chalk',{group,hours:0,hint:'Explore any continuation without changing the game.'},()=>{g.trial='';c.log('Two bits of chalk. Your opponent goes out for a walk.')})
  add('rules','How to play',{group,hours:0},()=>rules(c))
  add('rise','Leave the game set up',{group,hours:0,hint:'Resume in Crow Court.'},()=>{c.move(court);c.log('A boy sits guard over the pieces.')})
  add('concede','Concede…',{group,hours:0},()=>{g.confirm=true;c.log('This will cost you the game and lose any stake.')})
}
