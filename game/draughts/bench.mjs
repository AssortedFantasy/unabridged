import {initial,analyse,choose,shove,diff,score,moveName,laws} from './board.mjs'
import {court,room} from './players.mjs'
import {notation,position,rules,moveActions,viewBoard,adviser} from './play.mjs'
import {boardLabel,bills} from './double.mjs'
import {practiceActions,practiceScene} from './practice.mjs'

// The continuation from each slip has exactly one winning first push.
// Keep the setup as actual play so revisions of the rules can't strand studies.
const slips=[
  ['street','522004722114570','The missing button','“Look sharp. I’ve got the baby’s smock in my lap and I told them I would be done by the bell.”','The missing button turns up four pages later, pressed into the paper. The child is now a bailiff.'],
  ['street','41236531642653','Against the reply','“My sister has found a way to win this with the rings. I am prepared to pay half my week’s wages to prove her a liar.”','Down the margin a line of pennies has left eleven round green stains. The twelfth was a farthing.'],
  ['river','21447255334416','A great wash','“Water through the whole house. Left me sitting on my bed watching the other one go out.”','The survivors played with mutton bones dug out of the garden. Fay is the girl holding down the roof in the drawing.'],
  ['moon','4610320563315','Marriage banns','“Your father never could abide a loss. His favourite word was adjourned.”','Job Lent and Maud Grocer married over this unfinished game. Their daughter’s first writing appears on the back, an entire page of the letter M.'],
  ['stair','6446724604407','At the four doors','“Four men at four corners, each paid to keep me out. No one paid to keep me in.”','A scrap from a notebook found under Mr Orris’s chair. His wife got away as far as the lettered coast. He sends her a chair rent every week.'],
  ['cold','7537650674412','The holy fright','“Devil made me a present of my worst bed. Answer him for me. I have a birth to see to.”','Sister Birch writes back that it worked. She sends a lock of soft black hair and a small wax hoof.'],
  ['clock','0145024117330','A porter asleep','“Went in on Thursday in possession of all my faculties and a pair of good wool trousers. Came out the previous day.”','The trousers went round again and were claimed by the porter. Their owner has asked for an extension of time.'],
  ['street','216501672065','Four to shut','“Play it to the end for me, stranger. I have the key to the house and they won’t go till I do.”','An old game between Pearly and her father. She shut him up in the house that night with the board set, so he would still be there in the morning.'],
  ['clock','227403311473','Last hand','“I can make one honest move in this game and then my hand wants to do it again whatever the board. Please show me how to get out.”','This is the only known signature of Mina Lent’s first stand-in. She used a little round O. The editor has mistaken it for a diagram.']
]
function setup(index){
  const [law,line]=slips[index]
  return {name:slips[index][2],start:position({start:initial(law,undefined,16,line.length%2?2:1),line}),line:'',index}
}
const heading=s=>'You ○ '+score(s)+' ● Column\n'+viewBoard(s)
export function studyScene(c){
  const f=c.f,g=f.study
  if(g){
    if(g.practice)return practiceScene(g)
    const s=position(g)
    return g.name+' · '+(g.index===undefined?'Reconstruction. Move either side.':g.over||'Find a win against the strongest defence.')+
      '\n'+heading(s)+(g.line?'\n'+notation(g.start,g.line):'')+
      (g.original?'\nOn file · '+notation(g.start,g.original):'')
  }
  return 'The column is called IN BED WITH THE READER. A penny to the setter, three to the first solver. Pearly has kept the nine letters that made her late for work. Solved '+f.solved.length+'/9.'+
    (f.print?'\nIn print · “'+f.print.title+'”. '+(f.print.when>c.hour?'Next post in '+(f.print.when-c.hour)+'h.':f.print.when?'Letters waiting.':'Post collected.'):'')
}
function openStudy(f,record,i=0){
  const last=record.linked?.boards[i]||record
  const name=record.linked?boardLabel(record.linked,i):record.name
  f.study={name,start:last.start,original:last.line,line:last.line,record,board:i}
}
const gameName=g=>g.linked?bills[g.linked.bill].name:g.name
function reply(c,g){
  let s=position(g)
  if(s.left){
    const m=choose(s,s.left)
    s=shove(s,m)
    g.line+=m
    c.log('Reply '+moveName(m,2)+'.')
  }
  if(s.left)return
  g.over=diff(s)>0?'Solved.':diff(s)===0?'A draw. Find a win.':'Beaten. Try again.'
  c.log(g.over)
  if(diff(s)>0){
    c.log(slips[g.index][4])
    if(!c.f.solved.includes(g.index)){
      c.f.solved.push(g.index)
      c.give('coin',3);c.xp('lore')
      if(c.f.solved.length===3)c.mark('solver','Answered three of Pearly’s letters')
      if(c.f.solved.length===slips.length){
        c.give('draughtsLens')
        c.mark('correspondent','Cleared the back post in Crow Court')
        c.log('The editor brings you a little brass counting glass. By looking through the thin end you can read the writing on both sides of the paper at once.')
      }
    }
  }
}
function studyMoves(c,add,g){
  const f=c.f,s=position(g),review=g.index===undefined
  if(g.practice)return practiceActions(c,add,g)
  if(s.left){
    moveActions(add,s,'set','Set a '+(s.turn===1?'ring':'button'),m=>{
      g.line+=m
      c.log(moveName(m,s.turn))
      if(!review)reply(c,g)
    })
    add('analyse','Read the best line',{hours:0,hint:'Exact with up to five pushes left. Otherwise looks four pushes ahead.'},()=>adviser(c,s,s.left===5?5:4))
  }
  if(review){
    practiceActions(c,add,g)
    const linked=g.record?.linked
    if(linked)linked.boards.forEach((b,i)=>{
      if(i!==g.board)add('look'+i,'Review '+boardLabel(linked,i)+' · '+score(position(b)),{
        hours:0,group:'Linked boards',hint:'Open the played result on board '+(i+1)+'. Replaces this variation.'
      },()=>{openStudy(f,g.record,i);c.log('Pearly turns the page.')})
    })
    if(g.line)add('back','Step back',{hours:0},()=>{g.line=g.line.slice(0,-1);c.log('One push earlier.')})
    if(g.line.length<g.original.length)add('forward','Follow the record',{hours:0,hint:'Restore the played line through the next push.'},()=>{
      g.line=g.original.slice(0,g.line.length+1);c.log('Pearly reads from the book.')
    })
    add('rewind','Go to the opening',{hours:0},()=>{g.line='';c.log('Every first move is possible again.')})
    add('end','Go to the result',{hours:0},()=>{g.line=g.original;c.log('The last move as played.')})
    if(s.turn===1&&s.left>0&&s.left<=5){
      add('compose','Test this as a problem',{hours:0,hint:'Two to five pushes are best. Need one move that wins, or one that saves a draw.'},()=>{
        const [best,next]=analyse(s,s.left)
        if(best.v<0||next.v>=0&&best.v===0||next.v>0){
          c.log(best.v<0?'Every push loses. Try a different reply or go back a move.':'More than one solution. Try a different position.')
          return
        }
        f.copy={start:s,answer:best.m,win:best.v}
        c.log('Accepted. '+moveName(best.m)+(best.v?' is the only win.':' saves the only draw.')+' Set it in type at the bench or take it to the Little Gull if you’re the publisher.')
      })
    }else if(s.left>5||!s.left)add('near','Jump to a late ring move',{hours:0,hint:'Restore a position with four or five pushes left for composition.'},()=>{
      g.line=g.original.slice(0,g.start.turn===1?-4:-5)
      c.log('The played position, rings to move.')
    })
  }else if(g.line)add('retry','Reset the letter',{hours:0},()=>{
    f.study=setup(g.index);c.log(slips[g.index][3])
  })
  add('rules','How to play',{hours:0},()=>rules(c))
  add('close','Back to the bench',{hours:0},()=>{f.study=null;c.log('The board goes back on its hook.')})
}
export function press(c,add,office){
  const f=c.f
  if(!f.copy)return
  const p=f.copy
  const reuse=f.print&&JSON.stringify(f.print.start)===JSON.stringify(p.start)
  add('column',office?'Print a Bolster supplement':'Print your problem',{hours:office?1:2,
    cost:office||c.state.bag.cardsClip||c.rank('craft')>=4?{}:{ink:1},
    input:{label:'Problem title',initial:'A bad night',limit:38},
    hint:laws[p.start.law][0]+' · '+p.start.left+(p.start.left===1?' push. ':' pushes. ')+(office?'National edition, 12 coin.':'Local edition, 5 coin. Craft 4 or Readers’ clip saves ink.')+
      (f.print?' Replaces your last column.':'')+' Hear from the readers in 12h.',
    disabled:reuse?'Already in print':''},title=>{
    f.print={...p,title:title||'A bad night',when:c.hour+12,office}
    f.copy=null
    c.give('coin',office?12:5);c.xp('craft')
    c.mark('setter','Set an original Bolster problem')
    c.log('“'+f.print.title+'”. The diagram is scarcely bigger than a biscuit. You have to buy a copy and fold it up to feel how solid it is.')
  })
}
export function studyActions(c,add){
  const f=c.f
  if(f.study)return studyMoves(c,add,f.study)
  if(f.last){
    add('review','Reopen the last game',{hours:0,hint:gameName(f.last)+'. Replay the finish against the same players, try variations or make a problem.'},()=>{
      openStudy(f,f.last);c.log('The little mistakes come back to you first.')
    })
    add('keep','File the last game',{hours:0,hint:f.kept?'Replace the saved game with '+gameName(f.last)+'.':'Keep a separate copy to revisit later.'},()=>{
      f.kept=f.last;c.log('Pearly files the game in the big drawer.')
    })
  }
  if(f.kept)add('drawer','Reopen the filed game',{hours:0,hint:gameName(f.kept)},()=>{openStudy(f,f.kept);c.log('Out comes the drawer.')})
  const p=f.print
  if(p&&p.when&&c.hour>=p.when)add('mail','Open your readers’ letters',{hours:0},()=>{
    p.when=0
    c.give('coin',(p.office?10:4)*(f.letter==='post'?2:1))
    c.log('A water carrier has played “'+p.title+'” out on the counter with sixteen patty pans and made a small fortune off the customers. Here is your share.'+(p.office?' There is a notice from overseas asking why the water carriers here have so much free time.':''))
  })
  press(c,add,false)
  for(const [i,[law,line,title]] of slips.entries())add('puzzle'+i,title,{group:i<5?'Left-hand page':'Right-hand page',hours:0,
    hint:(f.solved.includes(i)?'Solved · ':'')+laws[law][0]+' · '+(16-line.length)+(line.length===15?' push':' pushes')},()=>{
      f.study=setup(i);c.log(slips[i][3])
    })
  room(c,add,'out','Return to the doorstep',court,'Somebody has moved all the chairs into the shade.')
}
