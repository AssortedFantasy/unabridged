import {initial,legal,score,shove,moveName,diff,diagram,laws,choose} from './board.mjs'
import {position,start,rules,rings} from './play.mjs'
import {rivals,room,court} from './players.mjs'
import {beginHouse,houseScene,houseActions} from './house.mjs'

// All boards in a match have the same initiative. Grouped pushes therefore
// always have the same set of legal rows, regardless of local laws.
export const bills={
  door:{name:'One hand, two beds',keys:['pearl','tanner'],fee:0,pay:7,
    goal:'Finish ahead on combined points.',
    margin:d=>d[0]+d[1],
    intro:'“Hold your arm up.” Two right sleeves go up. On the other side of the partition a woman coughs impatiently. “Try to win both games. But either of us can carry the other.”',
    win:'Gideon pays one purse into two outstretched hands. For a long time neither hand lets go.'},
  cage:{name:'Break the bank',keys:['porter','pearl'],fee:2,pay:11,
    goal:'Win both boards outright.',
    margin:d=>Math.min(...d),
    intro:'The little book downstairs gives twelve to one against a double win. Gideon watches you sign the wager and has it changed to five and a half.',
    win:'A remarkable noise, made by several hundred people realising at once that it is possible to take Uncle Gideon’s money.'},
  fix:{name:'The short pour',keys:['ducal','tanner'],fee:0,pay:18,
    goal:'Win upstairs. Lose downstairs by 1 to 3 points.',
    margin:([up,down])=>Math.min(up,-down,4+down),
    intro:'Gideon shows you the slip. He has put everything on a narrow loss downstairs. Upstairs he needs a sensation. Nobody has ever seen the little duke cry.',
    win:'Under the table you pass the money from your right hand to his left. Across the landing another right hand opens. A girl who put next week’s rent on you sees it happen.'},
  lock:{name:'Seven against the landlord',keys:['mina','porter','ducal'],fee:0,pay:22,
    goal:'Win at least two boards. Three wins earn the red glove.',
    margin:d=>[...d].sort((a,b)=>b-a)[1],
    intro:'The seven Mina Lents come down in their identical gold pins. Six of them want to stop. One has taken Gideon’s side. That one sits down at the clock board. The other six fold their hands over yours.',
    win:'The six hands get very heavy. The paper on the table says that Uncle Gideon must surrender all the contracts in the house. He puts his good pen in his mouth and bites it right through.'},
}
const visitors=f=>f.twin?.name||'Monday'
const won=(f,k)=>f.bills.includes(k)
const authority=c=>won(c.f,'cage')||won(c.f,'fix')||c.done('draughts:champion')||c.done('cards:shark')||c.done('draughts:solver')
const first=(g,i)=>position(g.boards[i])
export const boardLabel=(g,i)=>rivals[bills[g.bill].keys[i]].name
const common=(g,i,s)=>String(i+1)+'. '+boardLabel(g,i)+' · '+laws[s.law][0]+' · '+score(s)+(s.other<0?'':' · '+'ABCD'[s.other]+' rests')
export function summary(g){
  const s=first(g,0)
  return bills[g.bill].goal+' You ○ first in every score. '+(s.left<=1?'1 move':Math.ceil(s.left/2)+' moves')+' left.'+
    (g.reverse>=0?' Board '+(g.reverse+1)+' pushes in the opposite direction.':'')+
    (s.rest<0?'':' Row '+(s.rest+1)+' rests.')+'\n'+g.boards.map((b,i)=>{
      const x=position(b)
      return common(g,i,x)+'\n'+diagram(x)+'  ·  falls '+x.one+'–'+x.two
    }).join('\n')
}
function deal(c,k){
  const b=bills[k]
  c.f.pair={bill:k,stitches:c.state.bag.cardsNeedle?(c.done('cards:backhelm')?2:1):0,reverse:-1,boards:b.keys.map(key=>{
    const r=rivals[key],start=initial(r.law,undefined,16,2)
    return {start,line:String(choose(start,Math.min(r.depth,3),r.style))}
  }),tips:(c.state.bag.cardsPressman?2:1)+(c.trait('focus')>=2?1:0)+(c.f.deed==='school'?2:0)}
  c.f.pair.budget=c.f.pair.stitches
  c.log(b.intro)
}
function end(c,g,result){
  const f=c.f,b=bills[g.bill],d=result.map(diff)
  f.pair=null
  f.games+=d.length
  f.last={name:boardLabel(g,0),...g.boards[0],linked:{bill:g.bill,boards:g.boards,budget:g.budget}}
  const ok=b.margin(d)>0,report=result.map((s,i)=>boardLabel(g,i)+' '+score(s)).join(' · ')
  c.log(report)
  if(ok){
    if(!won(f,g.bill)){
      f.bills.push(g.bill)
      c.give('coin',b.pay);c.xp('heart',2)
      c.log(b.win)
      if(g.bill==='fix')c.mark('short','Threw a game for Uncle Gideon')
      if(g.bill==='cage')c.mark('rail','Broke the book on the back stairs')
      if(g.bill==='lock'){
        c.mark('seven','Brought six champions out of hiding')
        c.give('draughtsWrit')
        c.log('The seventh Mina takes off her pin and walks out into the street. “I’m going to sit here till somebody asks me for a game.” Nobody has ever asked her before.')
      }
    }else{
      if(g.bill==='cage')c.give('coin',7)
      c.log('The bookkeeper marks your win and the crowd starts arguing over the interesting bits.')
    }
    if(g.bill==='lock'&&d.every(x=>x>0)&&!c.done('draughts:sweep')){
      c.mark('sweep','Won all three games with one hand')
      c.give('draughtsGlove')
      c.log('Three wins. Six hands give you one red glove, finger by finger.')
    }
  }else c.log('You missed the terms. “Look,” says '+visitors(f)+', spreading your fingers one at a time, “we’ve still got all these.”')
  if(g.bill==='door'&&!f.heard){
    f.heard=true
    c.log('A row of little bells sounds upstairs. Your partner points. Seven bells. Seven women all called Mina Lent, cut one after another from an old wax mattress. Six have asked for their hands back. Uncle Gideon has said they may have them when three doors open at once.')
  }
}
// The other players keep their own styles. Advice can calculate one actual
// reply on each board, including how each of those replies affects the bet.
export function forecast(g,m){
  return g.boards.map((board,i)=>{
    const local=g.reverse===i?m^1:m
    const s=shove(position(board),local),r=rivals[bills[g.bill].keys[i]]
    if(!s.left)return {s,line:board.line+local}
    const reply=choose(s,Math.min(r.depth,3),r.style)
    return {s:shove(s,reply),line:board.line+local+reply,reply}
  })
}
export function linkedMoves(c,add,g,onPush){
  for(const m of legal(first(g,0))){
    const scores=g.boards.map((board,i)=>score(shove(position(board),g.reverse===i?m^1:m)))
    add('both'+m,moveName(m)+'   '+scores.join(' · '),{hours:0,group:'Push all boards',hint:'Scores before replies, top to bottom.'},()=>{
      onPush(m,forecast(g,m))
    })
  }
  if(g.stitches)g.boards.forEach((b,i)=>{
    add('seam'+i,g.reverse===i?'Remove the stitch':'Reverse board '+(i+1),{hours:0,group:'Binder’s needle · '+g.stitches,
      hint:'The next push on this board goes the other way along the same row. Only one board at a time.'},()=>{
      g.reverse=g.reverse===i?-1:i
      c.log(g.reverse<0?'The hands move together again.':'The thread passes through '+boardLabel(g,i)+'’s table and comes up on the other side.')
    })
  })
}
function linked(c,add,g){
  if(g.confirm){
    add('keep','Keep playing',{hours:0},()=>{g.confirm=false;c.log('The hands come back together.')})
    add('drop','Abandon these games',{hours:0},()=>{c.f.pair=null;c.log('You let go. There is no refund.')})
    return
  }
  linkedMoves(c,add,g,(m,lines)=>{
    if(g.reverse>=0){g.stitches--;g.reverse=-1}
    lines.forEach(({line},i)=>{g.boards[i].line=line})
    if(!lines[0].s.left)end(c,g,lines.map(x=>x.s))
    else c.log('○ '+moveName(m)+'   Replies '+lines.map(x=>moveName(x.reply,2)).join(' · '))
  })
  if(first(g,0).left>1)add('peek','Read all replies · '+g.tips,{hours:0,hint:'Scores after their actual replies. Extra reading for focus 2.',disabled:g.tips?'':'No readings left'},()=>{
    g.tips--
    c.log(legal(first(g,0)).map(m=>moveName(m)+'   '+forecast(g,m).map(x=>score(x.s)).join(' · ')).join('\n'))
  })
  add('local','Read these rules',{hours:0},()=>{
    rules(c,true)
    c.log(g.boards.map(b=>laws[b.start.law].join('. ')).join('\n'))
  })
  add('fold','Abandon the bout…',{hours:0},()=>{g.confirm=true;c.log('Forfeit these boards and any stake?')})
  room(c,add,'out','Leave these boards set',court,'The cramp in your hand goes away as soon as you cross the landing.','Return by the back stairs.')
}
export function backScene(c){
  const f=c.f
  if(f.playHouse)return houseScene(c)
  if(f.pair)return summary(f.pair)
  if(!f.twin)return 'At the far end of the passage your double is losing a game in your coat. You rub your eye. The double rubs the same eye and knocks the board over. “Oh good,” says the double. “I thought I was going to have to go on for ever.”'
  return visitors(f)+' is '+(f.deed==='school'?'at the board with the new class.':f.deed==='hire'?'working a shift on the landing.':f.deed==='own'?'playing left-handed in the street.':'waiting for you to move your right hand.')+
    '\n'+(!f.heard?'Try One hand, two beds. You make the same move on two different boards.':
      won(f,'lock')?'The six have their contracts back. '+(f.deed?'The landing is yours.':'Yours is the last contract still to settle.'):
      authority(c)?'Gideon will put up the contracts at three tables.':'Gideon only plays with sharks. Break the bank, fix a game, solve three letters, win the title or earn a reputation on the stair at the Silver Thimble.')
}
export function backActions(c,add){
  const f=c.f
  if(f.playHouse)return houseActions(c,add)
  if(f.pair)return linked(c,add,f.pair)
  if(!f.twin){
    add('name','Ask for a name',{hours:0,input:{label:'The name you hear',initial:'Monday',limit:22}},name=>{
      f.twin={name:name||'Monday'}
      c.mark('double','Met a second self on the back stairs')
      c.give('draughtsCast')
      c.log('“'+visitors(f)+'. I came off the mattress you sat on. The wax underneath takes such a good impression now.” Your new acquaintance pulls the sleeve of your coat down. “Uncle Gideon rents me out to go on playing when you’ve gone home. I’d like to keep the wages.”')
    })
  }else{
    const group='On the landing'
    beginHouse(c,add)
    for(const [k,b] of Object.entries(bills)){
      if(k!=='door'&&!f.heard||k==='lock'&&!authority(c)||k==='fix'&&(won(f,k)||won(f,'lock')))continue
      add('bill'+k,b.name,{hours:2,group,cost:b.fee?{coin:b.fee}:{},hint:b.goal+' '+(won(f,k)?k==='cage'?'Pays 7 coin.':'Exhibition.':'First success pays '+b.pay+'.')+' '+b.keys.map(id=>laws[rivals[id].law][0]).join(', ')+'.'},()=>deal(c,k))
    }
    if(f.last){
      const rec=f.last
      add('wax','Play against your own hand',{hours:1,group,hint:'Face your last sequence as columns · '+Array.from(rings(rec),m=>moveName(+m,2)).join(' ')},()=>{
        start(c,'twin',{guest:{name:visitors(f),open:'“I’ll be you,” says '+visitors(f)+'. “You be somebody better.” Every ring move from your last game will be repeated down a column.'},glove:rings(rec),start:initial(rec.start.law,undefined,16,2)})
      })
    }
    if(won(f,'lock')&&(!f.deed||f.deed==='hire')){
      const cost=f.deed==='hire'?{coin:20}:{}
      add('school','Open a night school together',{group,hours:3,cost,hint:'Two extra readings per linked bout. Teach one paying class each day. Permanent.'},()=>{
        f.deed='school';c.mark('school','Kept a school on the landing')
        c.log('The first week nobody comes. In the second week a small boy brings a button. By the time he goes home all four flights are sitting on the stairs.')
      })
      add('own','Give the other hand its freedom',{group,hours:1,cost,hint:'A parting gift. Play independent hands at the Silver Thimble. Permanent.'},()=>{
        f.deed='own';c.give('draughtsThumb');c.mark('freedom','Let a second self go')
        c.log('You each drop a needle. One of you picks it up. The other, for the first time, waits. It takes a while to discover how to ask for a game.')
      })
      if(!f.deed)add('hire','Rent your double to the rail',{group,hours:0,hint:'Take 30 coin and earn 9 per shift. Costs 20 to buy out.'},()=>{
        f.deed='hire';c.give('coin',30);c.mark('hire','Took Gideon’s old chair')
        c.log('It is a much better chair than it looked from the other side of the table. At the end of the passage a right hand goes on playing.')
      })
    }
    if(['hire','school'].includes(f.deed)&&c.day!==f.shift)add('shift',f.deed==='hire'?'Collect a shift’s wages':'Teach the morning class',{hours:f.deed==='hire'?0:1,hint:f.deed==='hire'?'9 coin.':'5 coin and heart practice.'},()=>{
      f.shift=c.day
      if(f.deed==='hire'){
        c.give('coin',9);c.log('You hold your hand palm up. The hand opposite turns over and tips the money into it.')
      }else{
        c.give('coin',5);c.xp('heart');c.log('You draw the same game twice. In one of them a child finds a move that nobody has seen before.')
      }
    })
  }
  room(c,add,'out','Go out to Crow Court',court,'By daylight the windows opposite look like ordinary windows again.')
}
export function mirrorFinish(c,s,resign){
  if(resign)return
  if(diff(s)>0){
    c.log('“So that’s how to beat you.” Your double takes out a pencil.')
    if(!c.done('draughts:mirror')){c.mark('mirror','Outplayed a former self');c.give('coin',5)}
  }else c.log('“I like playing you. I think I could get used to it.”')
}
