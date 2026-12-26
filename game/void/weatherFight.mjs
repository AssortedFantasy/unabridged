import {cards,rooms,label,name,draw,mix,deal,sum} from './weatherCards.mjs'
import {storms,roads} from './weatherBook.mjs'
const riders={
  S:'Shell stops first 3 blow.',A:'Ash in discard if hit.',H:'Heals 3 if it breaks through.',C:'Lose 1 welcome on a breach.'
}
const empty=()=>[0,0,0]
const enemy=r=>storms[r.road][r.stage]
const damage=b=>b.attack.map((n,i)=>Math.max(n-b.guard[i],0))
const foes=(r,b)=>enemy(r)[3][(b.watch-1)%enemy(r)[3].length]
export const welcome=r=>enemy(r)[2]+Number(r.hard)*2
const life=r=>enemy(r)[1]+Number(r.hard)*6
function dawn(c,r){
  const b=r.battle
  b.watch++
  const order=foes(r,b),extra=Math.max(0,b.watch-4)
  b.attack=order.slice(0,3).split('').map((n,i)=>+n+Number(r.hard)+Number(i===b.watch%3)*extra)
  b.rider=order[3]||''
  b.shell=b.rider==='S'?3:0
  b.beats=3+b.store;b.store=0;b.open=[];b.tube=false;b.called=false
  b.guard=b.next;b.next=empty();b.spent=0;b.last=0;b.hit=0;b.count=0
  draw(c,b,r.seat==='loft'?6:5)
  if(r.seat==='door')b.guard[(b.watch-1)%3]+=2
}
export function begin(c,r){
  const e=enemy(r)
  r.battle={
    draw:mix(c,r.deck),hand:[],bin:[],store:r.seat==='bell'?1:0,
    hp:life(r),calm:0,watch:0,next:empty(),cup:true
  }
  if(r.letter){
    const pile=r.battle.draw
    pile.splice(pile.indexOf(r.letter),1);pile.push(r.letter)
  }
  r.battle.lodger=r.lodger
  dawn(c,r)
  c.log(e[0]+'. '+e[4])
}
const explain=b=>!b.hit?'A dry watch without a blow earns 2 welcome.':'A blow has been struck.'
export function battleScene(r){
  const b=r.battle,d=damage(b),e=enemy(r)
  if(r.stack)return [
    'In hand · '+b.hand.map(name).join(', '),
    'Still to draw, in room order · '+[...b.draw].sort((a,b)=>cards[a].r-cards[b].r).map(name).join(', '),
    'Discard · '+(b.bin.map(name).join(', ')||'empty'),
    'The discard is shuffled as soon as the draw pile runs out. Single use fittings stay out until the next encounter.'
  ].join('\n\n')
  return [
    roads[r.road]+' · encounter '+(r.stage+1)+'/3 · hull '+r.hull+'/'+r.cap+' · watch '+b.watch+' · '+b.beats+' beats.',
    e[0]+' · strength '+b.hp+(b.shell?' + shell '+b.shell:'')+' · welcome '+b.calm+'/'+welcome(r)+'. Break the storm at zero strength or bring it in at full welcome.',
    rooms.map((room,i)=>room+' · attack '+b.attack[i]+' vs '+b.guard[i]+' guard'+(d[i]?' → lose '+d[i]:' · safe')+(b.next[i]?' · banked '+b.next[i]:'')).join('\n'),
    (riders[b.rider]||'')+' '+explain(b)+' '+(b.called?'Tube used.':b.tube?'Tube open. Take an order for free.':'Open the speaking tube by using '+rooms.filter((_,i)=>!b.open.includes(i)).join(' and ')+'.'),
    b.watch>=4?'Storm gathering. One attack grows stronger each watch.':''
  ].filter(Boolean).join('\n\n')
}
export function battleActions(c,add,r,won,failed){
  const b=r.battle,e=enemy(r)
  const group='Watch'
  if(r.stack){
    add('resumeWatch','Return to the watch',{hours:0},()=>{r.stack=false})
    return
  }
  const resolve=()=>{
    if(r.hull<=0){failed();return}
    if(b.hp&&b.calm<welcome(r))return
    const saved=b.calm>=welcome(r)
    c.log(e[saved?6:5])
    r.rescued.push(saved);r.battle=null;won()
  }
  b.hand.forEach((id,i)=>{
    const a=cards[id]
    add('play'+i,(i+1)+'. '+label(id),{group:'Fittings · cost in beats',hint:a.text,hours:0,disabled:a.cost>b.beats?'Too few beats.':(a.effects.some(([t,n])=>t==='burn'&&n>=r.hull)?'Would sink you.':'')},()=>{
      const [title,n]=deal(c,r,b,i)
      c.log(title+'. '+(n?n+' through the shell. ':'')+b.beats+' beats left.')
      resolve()
    })
  })
  if(b.tube){
    for(const [id,title] of [['guard','All hands · 2 guard everywhere'],['parley','Open the door · 2 welcome'],['free','Ring for another beat and draw one']]){
      add('pipe'+id,title,{hours:0,group:'Speaking tube'},()=>{
        b.called=true;b.tube=false
        if(id==='guard')b.guard=b.guard.map(n=>n+2)
        if(id==='parley')b.calm+=2
        if(id==='free'){b.beats++;draw(c,b,1)}
        c.log('You hear the order repeated all through the walls.');resolve()
      })
    }
  }
  const leak=sum(damage(b))
  if(b.lodger)add('relieve','Let a lodger take the watch',{group,hours:0,hint:'Once per encounter. Cancel every attack. Repeat your hand next watch with fresh beats.'},()=>{
    b.lodger=false
    const kept=[...b.hand];b.hand=[]
    if(!b.hit)b.calm+=2
    c.log('A light comes on in the little room at the back of the house. For a while the roof and the walls do the work themselves.')
    if(b.calm>=welcome(r)){resolve();return}
    b.draw.push(...kept.reverse())
    dawn(c,r)
  })
  if(b.cup)add('cup','Rally in the kitchen',{group,hours:0,hint:'Once per encounter. Discard hand, draw five and gain one beat.'},()=>{
    b.cup=false;b.bin.push(...b.hand);b.hand=[];b.beats++;draw(c,b,5)
    c.log('The kettle boils over. The watch change comes early.')
  })
  add('passWatch','End watch · '+(leak?'lose '+leak+' hull':b.hit?'dry':'+2 welcome'),{group,hours:1,hint:'Discard hand. Fresh guard and beats next watch. '+(b.tube?'You still have a free order.':'')},()=>{
    if(leak){
      r.hull-=leak
      if(b.rider==='H')b.hp=Math.min(life(r),b.hp+3)
      if(b.rider==='C')b.calm=Math.max(0,b.calm-1)
      if(b.rider==='A')b.bin.push('ash')
      c.log('The whole cottage rings. '+leak+' hull lost. '+(riders[b.rider]||''))
    }else if(!b.hit){
      b.calm+=2
      c.log('Through the speaking tube, the first faint sounds of someone breathing. Two welcome.')
    }else c.log('Nothing gets through. The roof slates settle into place.')
    if(r.hull<=0||b.calm>=welcome(r)){resolve();return}
    b.bin.push(...b.hand);b.hand=[]
    dawn(c,r)
  })
  add('stack','Check draw and discard',{hours:0,group},()=>{r.stack=true})
}
