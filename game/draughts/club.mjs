import {card,beaten,rivals,table,court,room,bench,stairs} from './players.mjs'
import {diff,laws,initial,moveName} from './board.mjs'
import {start,rules,opponent,rings} from './play.mjs'
import {letter} from './pearly.mjs'

export function clubScene(c){
  const f=c.f
  if(f.game)return 'The board against '+opponent(f.game).name+' is under a fruit crate. A boy with an air of great responsibility is sitting on it.'
  const title=f.title?'Return match · '+(f.title>0?'you lead by '+f.title:'you trail by '+(-f.title))+'.':f.title===0?'Level going into the return match.':
    card(f,'mina').win?'You hold the gold mattress.':beaten(f).length>=2?'Mina Lent will defend the gold mattress against you.':'Beat two different regulars to play for the gold mattress.'
  return (f.games?'Bolster · '+f.games+' played. '+title+(f.games&&!f.twin?' A stranger in your coat is playing for money down the back stairs.':''):
    'Pearly Bunt draws a four-by-four grid on a doorstep. “Bolster. They play it up to the palace now. Mind you, we had it here first. We had beds like this.” Your rings push sideways. Their buttons push vertically. Make groups of three in a two-by-two square.')+
    '\n'+(f.first?'You open. Your opponent plays last.':'Your opponent opens. You play last.')+' Eight pushes each. Games are free.'
}
export function clubActions(c,add){
  const f=c.f,group='The doorstep'
  if(c.has('draughtsLatch'))add('sleep','Use the Lent bedroom',{hours:3,hint:'Recover all health.'},()=>{
    c.heal(c.maxHp)
    c.log('A bed as wide as a house. For the first time in Crow Court you go to sleep without counting the squares.')
  })
  if(f.game){
    room(c,add,'sit','Resume with '+opponent(f.game).name,table,'The crate comes off.')
    return
  }
  letter(c,add)
  for(const [key,r] of Object.entries(rivals)){
    const a=card(f,key)
    const history=a.win+a.loss+a.draw?' · '+a.win+'W '+a.draw+'D '+a.loss+'L':''
    const title=key==='mina'
    if(title&&beaten(f).length<2)continue
    const second=title&&f.title!==null
    add('meet'+key,(second?'Return match':r.name)+history,{group,
      hint:(title?(second?'Crow Court. You play last.':'Two games on total points. You open on Night porter.')+' ':'')+
      (second?'':(!title?laws[r.law][0]+'. ':'')+r.hint)+' '+(!a.win?'First win pays '+r.pay+'.':'')},
      ()=>start(c,key,title?{start:titleStart(second),goal:second?'Need a margin of '+(1-f.title)+' or better for the title.':'First of two. Points carry over to Crow Court.'}:{}))
  }
  add('rules','How to play',{hours:0,group:'House rules'},()=>rules(c))
  if(f.kept)add('leak',f.leak?'Withdraw the rumour':'Leak the filed opening',{hours:0,group:'House rules',
    hint:'Except Pearly, regulars study your last game against them. Send the next one this line instead · '+Array.from(rings(f.kept),m=>moveName(+m)).join(' ')},()=>{
    f.leak=f.leak?'':rings(f.kept)
    c.log(f.leak?'“Plays this every time,” Pearly tells a man in a tall hat. “If you want to get the jump on it.”':'Pearly takes the man aside. Evidently you have changed your mind.')
  })
  add('first',f.first?'Give them the opening':'Take the opening',{hours:0,group:'House rules',hint:'Switch who plays first in ordinary games.'},()=>{
    f.first=!f.first
    c.log(f.first?'Pearly gives you the bag of rings. “You’ll have to live through the last reply.”':'The other side gets the first word. You get the last.')
  })
  room(c,add,'study','Go to the study bench',bench,'Beneath the awning the benches are white with old calculations.','Solve problems or go back through a game.')
  if(f.games)room(c,add,'stairs','Take the back stairs',stairs,'A smell of laundry soap, cheap tobacco and burning hair.','Follow the other player in your coat.')
}
const titleStart=second=>initial(second?'street':'clock',undefined,16,second?2:1)
export function clubFinish(c,g,s,resign){
  const f=c.f,r=rivals[g.key]
  const a=f.records[g.key]=card(f,g.key)
  if(!resign&&g.key!=='pearl')a[g.start.law]=rings(g)
  let margin=diff(s)
  if(g.key==='mina'){
    if(!resign&&f.title===null){
      f.title=margin
      c.log('Half time. The return match is on an ordinary board and you play last. You must finish ahead on the two scores combined.')
      return
    }
    if(!resign){
      margin+=f.title
      c.log('Aggregate margin '+(margin>0?'+':'')+margin+'. '+(!margin?'A tie stays with the house.':''))
    }
    f.title=null
  }
  if(resign||margin<0){
    a.loss++
    if(!resign)c.log('Loss. '+r.loss)
  }else if(!margin){
    a.draw++
    c.log('Draw. A groan from two people in the crowd who have come to a private arrangement about your prospects.')
  }else{
    a.win++
    c.log('Win. '+r.win)
    if(a.win===1){
      c.give('coin',r.pay);c.xp('guile',2)
      if(g.key==='ducal')c.give('bread')
      if(g.key==='mina'){
        c.give('draughtsPin');c.mark('champion','Held the gold mattress of Crow Court')
      }else if(beaten(f).length===2)c.mark('contender','Earned a seat opposite Mina Lent')
    }
  }
  if(!resign&&f.games===1){
    c.mark('player','Played Bolster on the steps of Crow Court')
    c.log('“Come down after,” says a very small voice. It is your own voice. You see a person in a coat exactly like yours going through the door to the back stairs.')
  }
}
