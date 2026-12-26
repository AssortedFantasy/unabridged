// Four yard trials. The judges score movements as well as conformation.
// Each animal gets one entry a day. In-season classes get a second purse.
import {chosen,traits,ready,rank,clamp,go,statNames} from './base.mjs'
import {season} from '../weather/climate.mjs'
const judges=[
  ['Pulling pair','summer',0,'phbptp','Wallace',
    'An old man at the bottom of the ring has taken a polished cylinder out of his pocket. “Plumb line. We used to be married to the plough on this farm. If it ran crooked it was the last meal you had there.”',
    'Wallace unclips the trace and sits down on a sack. “We wouldn’t let a man put his weight against the collar when I was young. Didn’t want a team that couldn’t do it on their own.” He looks up at you. “Then we had the first winter in the pass alone.”'],
  ['Dairy table','spring',1,'thtbhp','Miss Unwin',
    '“Milk animals to the left of me. Egg layers on the right. Fleece and so forth in the middle. If anybody wants my opinion about what you can get out of a good mule I’ll tell them afterwards.”',
    '“Quiet forequarter, excellent condition. Quality of the handling apparent in every fibre.” She makes you a copy of the mark sheet for Marn. Under the last figure she writes, in a rapid school hand, “I said so.”'],
  ['Town walk','autumn',2,'bhpbtb','Petrov',
    'Petrov shakes out a great red sheet. Under it a boy stands with an iron pan and spoon. A motor cart is being backed in at the bottom gate. “It’s what you’ll find in any city,” says Petrov. “Except we’ve left out the fire.”',
    'Petrov pays out from a bag sewn to the waist of his trousers. “It was on this road my father was killed, bringing the little ones in from the fields. A good quiet animal means a lot to us here.”'],
  ['Six gates','winter',3,'pbptbh','Mam Grey',
    'Mam Grey has drawn six gates on a piece of blue card in neat perspective. She holds it out at arm’s length and calls rapidly for adjustments to the gates in the ring. Scores of men run to and fro in the mud.',
    'You are both covered in what used to be the floor of the ring. Grey pulls a long face and writes out the ticket. “Try not to get it dirty on the way home.” When you turn it over you see your score has been written out in gold.']
]
// Each movement changes impulsion and footing. One of each finishes
// balanced. Match the exercise, conserve strength and finish on balance.
const moves={
  p:['Pull',2,0,-2,'Tighten the trace.'],
  h:['Halt',-1,0,2,'Let the feet come square.'],
  b:['Back',-1,-1,-1,'Two steps to the gate.'],
  t:['Turn',0,1,-1,'Show the outside flank.'],
  r:['Rub down',0,0,3,'Spend a movement to settle up.']
}
function score(c,r,k){
  const [,,,calls]=judges[r.class],match=calls[r.turn]===k
  const [label,dx,dy,de]=moves[k]
  const rush=k==='r'?0:r.rush+dx,bend=k==='r'?0:r.bend+dy
  const tired=r.energy+de<0
  const danger=Math.abs(rush)>2||Math.abs(bend)>1
  const balanced=rush===0&&bend===0
  const first=!r.used.includes(k)&&k!=='r'
  const n=(match?4:k==='r'?0:1)+(first?1:0)+(balanced&&k!=='r'?2:0)-(tired?4:0)-(danger?3:0)
  return {...r,energy:clamp(r.energy+de,0,r.pool),rush,bend,turn:r.turn+1,
    score:r.score+n,used:r.used+k,last:n,note:(match?'Right call. ':'')+(danger?'Overbalanced. ':'')+(tired?'Spent. ':'')+(balanced?'Square. ':'')}
}
function close(c,r,a){
  const f=c.f,[title,s,j,,,finish,win]=judges[r.class]
  f.round=null;a.shown=c.day
  if(r.score<r.goal){
    c.log('The runner takes your number down. '+r.score+' marks out of the '+r.goal+' needed. “Take another go tomorrow. Watch the pull and the turn, and finish square when you can.”')
    return
  }
  // The steward promises the purse on entry, before even the entry hour
  // passes. Keep that offer across midnight and any break in the trial.
  const n=r.purse??(s===season(c)?20:10)
  a.blue=true;a.trust=clamp(a.trust+1);c.give('coin',n);c.xp('heart',2)
  c.log(win+'\n\n'+a.name+' takes '+title+' with '+r.score+' marks and wins '+n+' coin.')
  if(!f.prizes.includes(r.class)){
    f.prizes.push(r.class);c.give('ranchBell')
    if(f.prizes.length===4){
      c.give('ranchRosette');c.mark('champion','Won all four classes at Cross Sticks')
      c.log('Marn makes a rosette of the four colours and presses it flat between two boards in the doorway. A day later a letter arrives at the yard. Someone has been keeping a close eye on the judging. Ask Marn about it.')
    }
  }
}
const animal=c=>c.f.round?c.f.herd.find(a=>a.id===c.f.round.id):chosen(c.f)
const forecast=c=>4+Math.min(4,Math.floor((rank(c,'heart','speech')+animal(c).trust)/3))
function points(c,a,i){
  return traits(a)[i]+Math.floor((a.shape+a.trust)/2)+Number(a.gen>=2)+Number(c.wears('ranchComb'))
}
export function ringScene(c){
  const f=c.f,r=f.round,a=animal(c)
  if(!a)return 'Select an animal in the stock book to enter a class.'
  if(!r)return a.name+' · '+f.prizes.length+'/4 classes. Starting marks come from condition, trust and the class trait. Heart and speech add energy. One entry per animal per day.'
  const [title,,,calls]=judges[r.class]
  return a.name+' · '+title+' · '+r.score+'/'+r.goal+' marks · energy '+r.energy+'/'+r.pool+' · pull '+r.rush+' · turn '+r.bend+'. Stay within ±2 pull and ±1 turn. Square both for a bonus.\n\nRemaining calls · '+[...calls.slice(r.turn)].map(k=>moves[k][0]).join(' → ')+'. Match +4, first use +1, square +2. Overbalance −3, exhausted −4.'
}
export function ring(c,add){
  const f=c.f,r=f.round,a=animal(c)
  if(!a)return
  if(!r)judges.forEach(([title,s,j,,who,line],i)=>{
    const n=points(c,a,j)
    add('enter'+i,title+(f.prizes.includes(i)?' ✓':''),{hint:who+' judges '+statNames[j]+'. Start on '+n+' marks with '+forecast(c)+' energy. Need 30. '+(season(c)===s?'Double purse.':'Double in '+s+'.'),disabled:a.shown===c.day?'Already shown today.':!ready(a)||a.preg?'Choose a fit adult, not expecting.':f.freight?.id===a.id?'Finish the freight booking.':''},()=>{
      const pool=forecast(c)
      f.round={id:a.id,class:i,score:n,used:'',turn:0,energy:pool,pool,rush:0,bend:0,goal:30,purse:season(c)===s?20:10}
      c.log(line+'\n\nThe steward reads out the six calls. Each movement earns marks. Rubbing down resets the pull and turn and restores three energy.')
    })
  })
  else{
    for(const [k,[label]] of Object.entries(moves)){
      const q=score(c,r,k)
      add('do'+k,label,{hours:0,hint:(q.last>=0?'+':'')+q.last+' marks · energy '+q.energy+' · pull '+q.rush+' · turn '+q.bend+'. '+q.note},()=>{
        f.round=q
        c.log(moves[k][4]+' '+q.note)
        if(q.turn===6)close(c,q,a)
      })
    }
    add('withdraw','Withdraw from the ring',{hours:0,hint:'No prize or daily entry used.'},()=>{f.round=null;c.log('You lead her back through the gate. Somebody on the rail gets down to help with the latch.')})
  }
}
export function letters(c,add){
  const f=c.f
  if(f.prizes.length<4||f.settlement)return
  if(!f.letter)add('letter','Read the old account',{hours:0,hint:'A letter for Marn after the fourth ribbon.'},()=>{
    f.letter=1;c.log('A trial sheet from a hundred years ago. At the head is a family name that used to be over the gate here. In the margin, interest added year by year on the wooden roof, the first bull, a cart load of stone, permission to cross the stream.\n\n“Whole of the valley was sold up to pay that,” says Marn. “Buyer had to clear it. Funny how it comes back round to us.”\n\nThere is a way to defeat the claim. Read what the buyer actually paid on the other side. You’ll need ink and a steady hand or somebody who can remember.”')
  })
  else if(f.letter===1)add('copy','Take an impression',{cost:rank(c,'lore','focus')>=6||f.homes>=3?{}:{ink:1},hint:'Lore and focus 6 or three sponsored families supply the missing text.'},()=>{
    f.letter=2;c.log('For the price of a calf, a thousand acres. A transfer made on condition of winter feed to any family delivering an animal in milk to the valley. None of the feed has been forthcoming.\n\nMarn takes the paper off you while you’re still reading it. “How many of them do you reckon we can find? Suppose we took the books and went round the houses.”')
  })
  else if(f.letter===2)add('interview','Call the valley roll',{hours:f.homes>=3?1:6},()=>{
    f.letter=3;c.log('Every door. Even the ones standing on their own in the bracken at the tops of the fields. Some people you call on have been dead for a very long time but they have enough to say about the winter feed.\n\nBy nightfall a second column runs down the page, higher, much higher than the first. A dozen sent you away. “Take me off the list,” one said. “Nobody wants what happened then to happen again.”')
  })
  else for(const [k,label,cost,hint,line] of [
    ['common','Put the valley in common',{ranchHay:6},'Shelters on all fields. Twelve feeds in the manger.','The old claimants arrive in a cart. They stand together outside it, a small group of respectable people who can’t make out where the buildings have gone. With the fences down, the horned cattle look like a great moving town.'],
    ['share','Keep separate holdings',{coin:12},'Full soil and seed on every field. A dairy can for your own use.','The claims cancel each other and are struck out in the same black hand. Outside, all over the valley, people are walking their boundaries, shaking hands across them, clearing the grass out of the long ditches.']
  ])add(k,label,{hint:'Permanent. '+hint,cost},()=>{
    f.settlement=k
    if(k==='common'){for(const p of f.fields)p.shelter=true;f.manger+=12}
    else{for(const p of f.fields){p.seed=true;p.soil=5}c.give('ranchMilkCan')}
    c.mark('valley','Cleared the old grazing debt');c.xp('heart',3)
    c.log(line+'\n\nMarn comes back before dark with a whole pocket full of chalk. “There’s some things you put down on paper and some things you’re going to want to rub out in a day or two.”')
  })
}

