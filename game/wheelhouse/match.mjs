import {games,signed} from './bank.mjs'
import {start,back,page} from './floor.mjs'

const tally=m=>m.points.reduce((a,b)=>a+b,0)
const rib=['“First race I ever saw,” says the owner. “A lot of splashing. The people on the bank shouted as though they were the ones dying.”','The owner takes her gloves off. Tiny numbers on the knuckles. The current price of a berth on each of her ships.','The pianist bolts the door. There is someone below trying to come through before the last note.']
const text={
  trust:'The people of the Prize sign the charter in one long line. Cal writes her own name and underneath, in a different hand, the name of the dog. A gangplank goes down at the Wheel Yard. The crew adds one shell to future floats.',
  free:'The owner offers you a dozen apprentices or a long roll of silk. You take the silk. Before it has quite cleared the carpet the Prize is in the wind, the first truly private boat on the night sound. The owner will pay you for fresh exhibitions.'
}
export function matchView(f){
  const m=f.match
  if(!m)return '“You put the guarantee up. I’ll even let you set the order.” The owner turns the old proposition round. Three games for the Prize.\n\nFinish above zero units across all three. Double one result before play if you like. Even money goes to the owner. No coin, reads or signals here. You can try again.'
  const s=tally(m)
  if(m.points.length===3)return 'You finish on '+signed(s)+' units. '+(s>0?'The ship is yours. You can sign her over to the crew or race under your own colours. Win again to rewrite the charter.':'“Sailed a little short,” says the owner. She’s agreed to another trial whenever you’re ready.')
  return rib[m.points.length]+'\n\nNet '+signed(s)+' · '+m.order.map((k,i)=>games[k]+' '+signed(m.points[i])).join(' · ')+'\n'+(m.doubled?'Double spent.':m.raise?'Next result counts double.':'One double remaining.')+' Finish above zero after all three games. No coin at risk.'
}
export function matchActions(c,add){
  const f=c.f,m=f.match
  if(!m){
    add('challenge','Accept the challenge',{},()=>{
      f.match={points:[],order:[],raise:false,doubled:false}
      c.log('The owner turns out every light but one.')
    })
    back(c,add)
    return
  }
  if(m.points.length===3){
    const score=tally(m)
    if(score>0)for(const id of ['trust','free'])add('charter'+id,id==='trust'?'Give the Prize to the crew':'Fly your own colours',{hours:0,hint:id==='trust'?'One extra shell each shift.':'Each further win under your own colours pays 8 coin.'},()=>{
      if(f.charter==='free'){
        c.give('coin',8)
        c.log('The owner honours the exhibition clause. Eight coin under your glass.')
      }
      f.charter=id
      f.match=null
      c.mark(id,id==='trust'?'Gave the Prize to her crew':'Won the Prize at the tables')
      if(c.mark('prize','Brought the Prize out of the carpet')){
        c.give('wheelhouseFlag')
        c.xp('heart',3)
      }
      page(c,'office',text[id])
    })
    else add('lost','Offer a handshake',{hours:0},()=>{
      f.match=null
      page(c,'office','The owner takes your hand in both of hers. “I might have been a very different kind of woman,” she says, “if I hadn’t liked this quite so much.”')
    })
    return
  }
  for(const [i,g] of games.entries())if(!m.order.includes(i))add('pick'+i,'Play '+g,{hint:['Up to +4 for perfect balance.','Old Oyster sees to the end.','Raise at will. No money needed.'][i]},()=>{
    m.order.push(i)
    start(c,i,0,'match')
  })
  if(!m.doubled)add('double',m.raise?'Cancel the double':'Double the next result',{hours:0},()=>{
    m.raise=!m.raise;c.log(m.raise?'The owner turns a second lamp up.':'You turn the wick down.')
  })
  add('withdraw','Concede the match',{hours:0,hint:'Lose this match. The surety stays good.'},()=>{
    f.match=null;page(c,'office','The owner returns your marker. “Another time.”')
  })
}
