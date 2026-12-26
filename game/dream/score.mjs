// The pocket opera. Each bar is one hand. Used cards are out of circulation
// until the bar line, even if a turn empties the draw pile. This keeps every
// chain finite. All per-card effects use the same reducer as action previews.
import {figure,unique} from './thread.mjs'

// image, breath, title, applause, cover, draw, noise, rule
const sheet={
  drip:['R',1,'Leaky flute',2,4],
  rest:['R',0,'Mouse rest',0,2],
  gust:['G',1,'Tin wing',5],
  wind:['G',0,'Updraught',0,0,2],
  bang:['T',1,'Biscuit drum',7,0,0,2],
  tap:['T',1,'Rattle',3,1,1],
  turn:['D',1,'Turn the handle',2,2,1],
  drum:['D',1,'Trapdoor',0,0,0,0,'point'],
  thunder:['R',2,'Thunder in a thimble',6,8],
  wash:['R',1,'Hose down the house',0,2,0,-4],
  jar:['R',0,'Bottle the rain',1,1,0,0,'bank'],
  flood:['R',1,'All the gutters',1,0,0,0,'rain'],
  birds:['G',1,'Round of birds',2,0,1,0,'choir'],
  fly:['G',2,'Loop the loop',10,0,1],
  duet:['G',1,'Two on the wire',3,0,1,0,'next'],
  loft:['G',0,'Lift the roof',0,0,1,1,'breath'],
  lion:['T',2,'Lion’s mouth',16,0,0,3],
  snap:['T',0,'Peanut crack',4,0,0,2],
  eat:['T',1,'Eat the chorus',0,0,0,0,'eat'],
  hum:['T',1,'Hum through wire',2,1,0,0,'hum'],
  lock:['D',1,'Lock the gates',3,3,0,0,'lock'],
  ghost:['D',0,'Stage door',1,0,0,0,'mirror'],
  room:['D',2,'Full house',4,2,0,0,'room'],
  return:['D',1,'Revolving wings',3,2,2,0,'next'],
  // Morning decisions. Both versions remain useful on the hardest bills.
  send:['R',0,'Sal’s post horn',1,2,1,-1],
  seal:['R',1,'Two volumes',2,2,2,0,'next'],
  pass:['G',1,'The finish line',6,0,0,0,'breath'],
  touch:['G',1,'Flying lesson',2,0,2,0,'choir'],
  books:['T',1,'Charity concert',4,0,1,-3],
  witness:['T',2,'Cross-examination',5,4,0,0,'hum'],
  lease:['D',1,'Big front room',4,2,0,0,'bank'],
  rail:['D',1,'Overnight express',6,1,0,0,'mirror'],
  // A visiting pair from Saint Orra’s Keep. No import of waking required.
  trick:['G',0,'Palm a note',2,0,1,0,'swap'],
  rye:['T',1,'Rye’s double beat',4,1,0,0,'copy'],
  hat:['D',0,'The long brim',0,0,1,0,'point']
}
export const deck=['drip','drip','rest','gust','gust','wind','bang','tap','turn','turn','drum','tap']
export const rares=Object.keys(sheet).slice(8,24)
export const cards=Object.fromEntries(Object.entries(sheet).map(([id,[k,cost,name,points,cover=0,draw=0,din=0,rule='']])=>[id,{id,k,cost,name,points,cover,draw,din,rule}]))
const rules={
  point:'Score your cover without spending it.',
  bank:'Carry unused cover into the next bar.',
  rain:'Add 3 cover per rain in hand.',
  choir:'Score 2 per card played earlier this bar.',
  next:'Draw one more card next bar.',
  breath:'Gain 1 breath now.',
  eat:'Score 2 per card in hand, discard that hand and draw 3.',
  hum:'Score your current noise.',
  lock:'Block all incoming noise at the bar line.',
  mirror:'Change this image to the request.',
  room:'Score 4 per different image left in hand.',
  swap:'Swap the last two beats before playing.',
  copy:'Score the previous card’s printed applause again.'
}
export const describe=a=>[
  a.points?'+'+a.points+' applause':'',a.cover?'+'+a.cover+' cover':'',
  a.draw?'draw '+a.draw:'',a.din?(a.din>0?'+':'')+a.din+' noise':'',rules[a.rule]
].filter(Boolean).join(' · ')
export const label=a=>a.name+' · '+figure[a.k]+' · '+a.cost+' breath'
export function shuffle(c,input){
  const pile=input.slice()
  for(let i=pile.length-1;i>0;i--){
    const j=c.rand(i+1),copy=pile[i];pile[i]=pile[j];pile[j]=copy
  }
  return pile
}
export function draw(c,b,n){
  for(let i=0;i<n&&b.hand.length<8;i++){
    if(!b.pile.length)b.pile=shuffle(c,b.discard.splice(0))
    if(!b.pile.length)break
    b.hand.push(b.pile.pop())
  }
}
export const symbols=s=>[...s].map(k=>figure[k]).join(' · ')
export function play(b,slot,ask){
  const a=cards[b.hand.splice(slot,1)[0]],k=a.rule==='mirror'?ask:a.k
  const old=b.score,clap=k===ask
  let note='',pull=a.draw
  b.breath-=a.cost;b.score+=a.points+(clap?2:0)
  if(b.cast==='ice'&&!b.used.length)b.score++
  b.cover+=a.cover;b.noise=Math.max(0,b.noise+a.din)
  switch(b.site){
    case 'wool':if(!a.cost)b.score+=3;break
    case 'nail':if(b.used.length%2){b.noise++;b.score+=3}break
    case 'cells':if(clap)b.score+=3;break
    case 'river':if(a.cover)b.score+=2;break
    case 'R':if(k==='R')b.noise=Math.max(0,b.noise-1);break
    case 'G':if(k==='G')pull++;break
    case 'T':if(k==='T')b.score+=3;break
    case 'D':if(k==='D'&&!b.door){b.breath++;b.door=true}break
  }
  switch(a.rule){
    case 'point':b.score+=b.cover;break
    case 'bank':b.bank=true;break
    case 'rain':b.cover+=3*b.hand.filter(x=>cards[x].k==='R').length;break
    case 'choir':b.score+=2*b.used.length;break
    case 'next':b.next++;break
    case 'breath':b.breath++;break
    case 'eat':b.score+=2*b.hand.length;b.discard.push(...b.hand.splice(0));pull=3;break
    case 'hum':b.score+=b.noise;break
    case 'lock':b.lock=true;break
    case 'room':b.score+=4*unique(b.hand.map(x=>cards[x].k));break
    case 'swap':b.trace=[...b.trace.slice(-2)].reverse().join('');break
    case 'copy':b.score+=cards[b.used.at(-1)]?.points||0;break
  }
  b.used.push(a.id)
  b.trace=(b.trace+k).slice(-3)
  if(b.trace.length===3){
    const [x,y,z]=b.trace
    if(x===z&&x===y){
      if(x==='R'){b.noise=Math.max(0,b.noise-4);note='Rain washes away 4 noise.'}
      if(x==='G'){b.breath++;pull+=2;note='Gulls bring a breath and two cards.'}
      if(x==='T'){b.score+=9;note='Teeth bring 9 applause.'}
      if(x==='D'){b.bank=true;b.cover+=6;note='Doors close. Add 6 cover and carry any left.'}
      b.chord=x
    }else if(x===z){if(b.site!=='G'){b.breath++;note='A rhyme returns 1 breath.'}}
    else if(x!==y&&y!==z){pull++;note='Three images draw a card.'}
  }
  return {pull,text:a.name+' · +'+(b.score-old)+' applause'+(clap?' including the request':'')+'. '+note}
}
export function preview(b,i,ask){
  const temp={...b,hand:b.hand.slice(),discard:[],used:b.used.slice()}
  const {text}=play(temp,i,ask)
  return text+(temp.noise>=12?' Wakes the house!':'')+' '+describe(cards[b.hand[i]])
}
