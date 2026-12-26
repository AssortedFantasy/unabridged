// Play the end of an archived match against the people who were there.
// Keep the original deal and each real reply, never update a live record.
import {legal,shove,moveName,diff,score,laws} from './board.mjs'
import {position,auto,viewBoard,moveActions} from './play.mjs'
import {bills,summary,forecast,linkedMoves} from './double.mjs'

const positions=g=>g.boards.map(b=>position(b))
function fromRecord(rec,turns){
  const cut=16-2*turns+rec.start.turn-1
  const boards=(rec.linked?.boards||[rec]).map(b=>({start:b.start,line:b.line.slice(0,cut)}))
  let stitches=rec.linked?.budget||0
  // Each stitch makes exactly one of the simultaneous ring pushes differ.
  for(let i=rec.start.turn-1;i<cut;i+=2)if(boards.some(b=>b.line[i]!==boards[0].line[i]))stitches--
  return {boards,stitches:Math.max(0,stitches),reverse:-1,bill:rec.linked?.bill||'',turns}
}
function reply(rec,g,m){
  if(g.bill)return forecast(g,m)
  const b=g.boards[0]
  let s=shove(position(b),m),line=b.line+m
  if(!s.left)return [{s,line}]
  const reply=auto({...rec.rival,start:b.start,line},s)
  return [{s:shove(s,reply),line:line+reply,reply}]
}
function next(g,lines){
  return {...g,reverse:-1,stitches:g.stitches-Number(g.reverse>=0),
    boards:lines.map(({line},i)=>({start:g.boards[i].start,line}))}
}
// Linked terms use the same winning margin as the live deal.
function margin(rec,states){
  return rec.linked?bills[rec.linked.bill].margin(states.map(diff)):diff(states[0])+(rec.rival.carry||0)
}
function suggest(rec,g){
  let best
  for(const m of legal(position(g.boards[0]))){
    const lines=reply(rec,g,m)
    const v=lines[0].s.left?suggest(rec,next(g,lines)).v:margin(rec,lines.map(x=>x.s))
    if(!best||v>best.v)best={m,v}
  }
  return best
}
export function practiceScene(study){
  const rec=study.record,g=study.practice,states=positions(g),s=states[0]
  const old=(rec.linked?.boards||[rec]).map(b=>score(position(b))).join(' · ')
  const intro='Practice · '+(g.bill?bills[g.bill].name:rec.name)+' · Played '+old+
    (rec.rival?.carry!=null?' · First leg '+(rec.rival.carry>0?'+':'')+rec.rival.carry:'')
  if(!s.left){
    const v=margin(rec,states)
    const result=g.bill?(v>0?'Met the terms.':'Missed the terms.'):
      v>0?'Win.':v===0?(rec.rival.carry!=null?'Tied. House keeps the title.':'Draw.'):'Loss.'
    return intro+'\nThis time '+states.map(score).join(' · ')+'. '+result
  }
  return intro+'\n'+(g.bill?summary(g):'You ○ '+score(s)+' ● '+rec.name+'\n'+viewBoard(s))
}
export function practiceActions(c,add,study){
  const rec=study.record,g=study.practice,back='On the slate'
  if(!g){
    if(rec?.linked||rec?.rival)add('practice','Replay the last three turns',{hours:0,
      hint:(rec.linked?'All '+rec.linked.boards.length+' boards together. ':'')+'Same opponents and reads. Undo freely. No prizes or stakes.'},()=>{
      study.practice=fromRecord(rec,3)
      c.log('Pearly gets three people to stand back so you have room to make the same mistake again.')
    })
    return
  }
  const s=position(g.boards[0])
  function play(m,lines){
    study.practice={...next(g,lines),previous:{...g,reverse:-1}}
    c.log('○ '+moveName(m)+(lines[0].reply==null?' · Bell.':'   ● '+lines.map(x=>moveName(x.reply,2)).join(' · ')))
  }
  if(s.left){
    if(g.bill)linkedMoves(c,add,g,play)
    else moveActions(add,s,'again','Push a ring',m=>play(m,reply(rec,g,m)))
    if(s.left<=6)add('save','Look for a way through',{hours:0,group:back,
      hint:'Test every line to the bell against these players.'+(g.bill?' Includes any stitch set now. No later stitches.':'')},()=>{
      const {m,v}=suggest(rec,g)
      c.log((v>0?'Try ':g.bill?'The terms are out of reach on this line. Best try ':v===0?'You can hold a draw with ':'No win here. Limit the damage with ')+moveName(m)+'.')
    })
    if(g.bill)add('local','Read these rules',{hours:0,group:back},()=>c.log(g.boards.map(b=>laws[b.start.law].join('. ')).join('\n')))
  }
  if(g.previous)add('retract','Take back a turn',{hours:0,group:back},()=>{
    study.practice=g.previous;c.log('Back through the reply and your push.')
  })
  if(g.turns<8)add('earlier','Start a turn earlier',{hours:0,group:back,hint:'Restore the played line with '+(g.turns+1)+' turns left.'},()=>{
    study.practice=fromRecord(rec,g.turns+1);c.log('Pearly reads out an earlier position.')
  })
  add('leavePractice','Return to the reconstruction',{hours:0,group:back},()=>{
    delete study.practice;c.log('The slate wipes clean. Your record is untouched.')
  })
}
