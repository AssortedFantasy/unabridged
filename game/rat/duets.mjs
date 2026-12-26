// Tape alphabet and rescue order are also consumed by ratking/understudy.mjs.
// Public flags rat.tapes[rat.reel], rat:duet0..5 and rat:thirteen.
// Only opt-in clockwork affects a run. On older saves the recorder starts
// on the first move and a missing echo simply means a solo outing.
import {wards} from './streets.mjs'
import {around,dial,basic,pour,word,throwAt} from './wash.mjs'
export const cast=[
  {
    name:'Lint',role:'Turns up with a needle. Meet on a wash for 2 wax.',
    ask:'Put one of you at Three and the other at Nine on the same beat.',
    before:'There are scratches on the inside of the kitchen door. One rat has been doing the washing up since before the purchase of the herring exchange. Every night she watches her own hands go home.',
    after:'Lint brings out a serving tray. Arranged on the tray are twenty fingers of wax. She tests them patiently, one by one. The two best hands are completely different sizes.',
  },
  {
    name:'Velvet',role:'Snares the guard at her feet for this beat and the next.',
    ask:'Exchange places in a single beat twice. Start apart. A pipe counts.',
    before:'A flayed sleeve is dancing all by itself. They keep the dancers on one side of a wall and their clothes on the other. The trick is to turn them both through the same hole.',
    after:'A young man comes through at a dead run. He is wearing an entire ballroom gown as a hat. “I know the way out now,” he says, and puts his arm back through. A tiny hand takes it.',
  },
  {
    name:'Tin Ear',role:'Each wash restores your place swap and two free tape skips.',
    ask:'On a fourth beat stand at Four and Eight. On the next wash meet at Six.',
    before:'There are no rooms for deaf children at the Bell School. Tin Ear has been living in a tin for want of any other accommodation. He feels the hours go by with his feet.',
    after:'He climbs down from the tongue of the bell with a satchel full of old toffees. They are all stuck together. By rubbing them with a hot wet rag you get the first one off just before the end of term.',
  },
  {
    name:'Drip',role:'Copies the last basic pool she crossed. Pour it at your feet once per sample.',
    ask:'Have the understudy step into any pool. Meet on a different street to bring her out.',
    before:'In the little tap room under the baths is a portrait of the first person to use them. Every time the baths are filled a very small version of her crawls out of the plughole and begins the long swim home.',
    after:'You wrap her in a scrap of flannel. “Still going?” she says, when you tell her about the portrait. “I’d have thought they’d want somebody else by now.”',
  },
  {
    name:'Joss',role:'If she stands on a grate, climb out from anywhere.',
    ask:'Send the understudy to Nine. Meet at Six. Walk your own rat to Three.',
    before:'The warder locked Joss in and went upstairs. A revolution ensued. When the warder came down again the door of the cell was a national monument and could not be opened without the consent of the Crown.',
    after:'A slab of plaster comes away from the wall. Joss looks through. “I have a suggestion,” she says, and hands you a drawing done in the soot of the lamp. It is a very good likeness of the Crown.',
  },
  {
    name:'Peso',role:'Collects loose chips from each street he visits.',
    ask:'Finish four consecutive beats at mirror numbers adding to 12. Keep changing streets. Six and Twelve don’t count.',
    before:'A lead rat on one pan. An empty sack on the other. On paydays the lead rat coughs up a little list of the names of people whose wages have been rounded down.',
    after:'You pat him very hard on the back. When the coughing stops there are ten or twelve yards of beautiful little copperplate names, and a young bookkeeper in a lead waistcoat.',
  },
]
export const alphabet='R right, L left, F leap right, B leap left, . wait, P side pipe or wait, W with wash, M mirror your move, D copy your move. Up to 24 steps. The strip loops.'
export const reverse=t=>Array.from(t,s=>({R:'L',L:'R',F:'B',B:'F'})[s]||s).join('')
export const step=(letter,jump=0,dir=1)=>({R:1,L:-1,F:2,B:-2,'.':0,P:0,W:dir,M:-jump,D:jump})[letter]??0
const record=(r,old,id)=>{
  const code=id.startsWith('pipe')?'P':({0:'.',1:'R',2:'F',10:'B',11:'L'})[around(r.at-old)]||'.'
  r.record=((r.record||'')+code).slice(0,24)
}
export const moves=['Fill your palm with seed cake.','Mint three loose chips at the understudy’s feet.','Open a grate under the understudy.','Gather two goods from the understudy’s street.','Hide all streets until the wash.','Hurl a pin at the understudy’s street.']
export const masks=['Chop','Slit','Grout','Widow','Moth','Kite']
export function attach(c,r){
  const f=c.f
  if(!f.duet)return
  if(f.parts.includes(0))r.hp=r.max+=1
  r.echo={at:0,tape:f.tapes[f.reel],i:0,skips:2,swap:true,job:f.player,sample:'',score:0,site:-1,found:false,mask:f.mask}
}
export function recordEnd(c,r,safe){
  const f=c.f
  if(r.record)f.trace=r.record
  if(!safe||!r.echo?.found||f.rescued.includes(r.ward))return
  const g=cast[r.ward]
  f.rescued.push(r.ward)
  f.bank+=4
  c.mark('duet'+r.ward,'A second life for '+g.name)
  c.log(g.after+'\n\nFour chips for the Yard. At the winding bench you can now cast '+g.name+'. '+g.role)
  c.xp('heart',2)
  if(f.rescued.length===2)c.log('A thirteenth hole opens in the dial. Two small hands begin to pull the numbers through one after the other. Look under the winding bench.')
}
const pair=(a,b,x,y)=>a===x&&b===y||a===y&&b===x
function test(r,old,previous){
  const e=r.echo,a=r.at,b=e.at,turn=r.turn+1
  switch(r.ward){
    case 0:return pair(a,b,3,9)
    case 1:if(old!==previous&&a===previous&&b===old)e.score++
      return e.score===2
    case 2:if(turn%4===0){
      if(e.score&&a===6&&b===6)return true
      e.score=Number(pair(a,b,4,8))
    }
    break
    case 3:if(e.site<0&&r.rooms[b].pool)e.site=b
      return e.site>=0&&a===b&&a!==e.site
    case 4:if(!e.score&&b===9)e.score=1
      else if(e.score===1&&a===6&&b===6)e.score=2
      return e.score===2&&a===3
    case 5:
      e.score=a+b===12&&a!==6&&a!==old&&b!==previous?e.score+1:0
      return e.score>=4
  }
}
// Runs immediately after the player's order, before feet, guards and wash.
export function duetStep(c,r,old,id,m){
  record(r,old,id)
  const e=r.echo
  if(!e)return
  if(c.f.parts.includes(1)&&!e.toll&&id==='pipe'){r.coins++;e.toll=true;m.push('A chip in back pay.')}
  const prev=e.at,code=e.tape[e.i],wash=(r.turn+1)%4===0
  if(id==='duetswap')e.at=old
  else e.at=code==='P'?(r.rooms[prev].pipe??prev):around(prev+step(code,r.at-old,r.dir))
  e.i=(e.i+1)%e.tape.length
  const p=r.rooms[e.at]
  if(e.job===0&&wash&&r.at===e.at){r.hp=Math.min(r.max,r.hp+2);m.push('Lint patches your coat.')}
  if(e.job===1&&p.foe)p.foe.snare=Math.max(p.foe.snare,2)
  if(e.job===2&&wash){e.swap=true;e.skips=2}
  if(e.job===3&&basic.includes(p.pool))e.sample=p.pool
  if(e.job===5&&p.coins){m.push('Peso picks up '+p.coins+' chips.');r.coins+=p.coins;p.coins=0}
  if(!r.other&&!e.found&&!c.f.rescued.includes(r.ward)&&test(r,old,prev)){
    e.found=true;m.push(cast[r.ward].name+' takes hold of your tail. Get out alive to bring them back.')
  }
}
export function echoLine(r,f){
  const e=r.echo
  if(!e)return ''
  const s=e.score
  const clue=[
    'Three and Nine together.',
    s+'/2 exchanges.',
    s?'Meet at Six next wash.':'Four and Eight on a wash.',
    e.site<0?'Step into a pool.':'Meet anywhere but '+dial(e.site)+'.',
    ['Understudy to Nine.','Meet at Six.','Your rat to Three.'][s],
    s+'/4 mirror steps.',
  ][r.ward]
  const code=e.tape[e.i],next='MD'.includes(code)?(code==='D'?'copy':'mirror'):dial(code==='P'?r.rooms[e.at].pipe??e.at:around(e.at+step(code,0,r.dir)))
  return (e.job<0?'Understudy':cast[e.job].name)+' at '+dial(e.at)+' → '+next+' · '+e.tape.slice(0,e.i)+'['+code+']'+e.tape.slice(e.i+1)+(e.sample?' · '+word(e.sample):'')+
    (r.other||f.rescued.includes(r.ward)?'':e.found?' · Bring '+cast[r.ward].name+' home.':' · '+clue)
}
export function streetDuet(c,r,act,free,exit){
  const e=r.echo
  if(!e)return
  const group='Understudy'
  if(c.has('ratFork')&&!e.fork)act('duetfork','Sound the tuning fork','Reverse the wash once this outing.',m=>{
    r.dir*=-1;e.fork=true;m.push('The children run out of class in the other direction.')
  },group)
  if(c.f.finalShift===1&&!e.bed&&r.at)act('duetspring','Use the return spring','One beat back to Twelve.',m=>{
    e.bed=true;r.at=0;m.push('The little flag flaps wildly.')
  },group)
  if(c.f.finalShift===2&&!e.bed&&r.hp<r.max)free('duetpatch','Use Posy’s patch','Restore up to 4 wax once this outing.',()=>{
    e.bed=true;r.hp=Math.min(r.max,r.hp+4);c.log('A warm spot spreads across your coat.')
  },group)
  if(e.swap&&e.at!==r.at)act('duetswap','Swap places with your understudy','Spend one beat and advance the tape without playing its step.',m=>{
    r.at=e.at;e.swap=false;m.push('Two lengths of string cross in the dark.')
  },group)
  if(e.skips&&e.tape.length>1)free('duetskip','Skip a tape step · '+e.skips,'No beat. The understudy stays put.',()=>{
    e.i=(e.i+1)%e.tape.length;e.skips--;c.log('A pin slides over one hole.')
  },group)
  if(e.sample)act('duetpour','Pour the copy of '+word(e.sample),'Pour here before the understudy moves.',m=>{
    pour(c,r,r.at,e.sample,m);e.sample=''
  },group)
  if(e.job===4&&r.rooms[e.at].grate&&!r.rooms[r.at].grate)free('duetout','Climb through the distant grate','Bring everything home now.',exit,group)
  if(e.mask>=0)act('duetmask',masks[e.mask]+'’s mask',moves[e.mask]+' Once per outing, before the understudy moves.',m=>{
    const p=r.rooms[e.at]
    if(e.mask===0)(r.hand.length<r.cap?r.hand:r.rooms[r.at].goods).push('crumb')
    if(e.mask===1)p.coins+=3
    if(e.mask===2)p.grate=true
    if(e.mask===3)while(p.goods.length&&r.hand.length<r.cap&&m.length<2){r.hand.push(p.goods.shift());m.push('A little parcel arrives.')}
    if(e.mask===4)r.smoke=true
    if(e.mask===5)throwAt(c,r,e.at,'pin',m)
    m.push('The royal mask cracks.');e.mask=-1
  },group)
}


