// Cards have fixed rooms. Effects resolve left to right after paying beats.
// Counters live on a single fight, except hull. Printed room order is part
// of the game: visiting all three each watch opens the speaking tube.
export const rooms=['Porch','Parlour','Attic']
export const suits=['Cinder','Lilt','Quince','Loom','Arch','Black','Lamp']
const card=(name,r,cost,text,effects)=>({name,r,cost,text,effects})
export const cards={
  // Original fittings.
  shovel:card('Ash shovel',0,1,'3 blow. 1 guard.',[['hit',3],['guard',1]]),
  poker:card('Fire poker',1,1,'4 blow.',[['hit',4]]),
  vane:card('Weather vane',2,1,'2 blow. Draw one.',[['hit',2],['draw',1]]),
  boot:card('Sea boots',0,1,'4 guard. Carry 1 into next watch.',[['guard',4],['hold',1]]),
  tea:card('Pot of tea',1,1,'3 guard. 1 welcome.',[['guard',3],['warm',1]]),
  sheet:card('Roofing lead',2,1,'5 guard.',[['guard',5]]),
  mat:card('Turn the mat',0,1,'2 guard everywhere.',[['all',2]]),
  glass:card('Looking glass',1,1,'1 welcome. Copy the strongest guard to this room.',[['warm',1],['mirror',0]]),
  lull:card('Low cloud',2,1,'2 welcome.',[['warm',2]]),
  // Cinder — borrow against the hull, then fire all the stored heat.
  kiln:card('Kiln mouth',1,1,'7 blow. Lose 1 hull.',[['burn',1],['hit',7]]),
  slag:card('Hot filings',0,0,'3 blow. Put ash in discard. Single use.',[['hit',3],['ash',1],['out',1]]),
  brick:card('Brick eggs',2,2,'6 guard. 2 guard in other rooms. Brace for 3 next watch.',[['guard',4],['all',2],['hold',3]]),
  gale:card('Frozen gale',2,1,'Blow equal to total guard. Single use.',[['broad',0],['out',1]]),
  kilnGirl:card('Senn’s lesson',0,1,'2 guard. 1 welcome per room used this watch.',[['guard',2],['census',1]]),
  // Lilt — work on the whole face of the sea.
  wave:card('Great swell',2,2,'4 guard everywhere.',[['all',4]]),
  drop:card('Pip’s choice',0,0,'1 welcome. Draw one. Single use.',[['warm',1],['draw',1],['out',1]]),
  diver:card('Brass diver',1,1,'4 guard. Move all this room’s spare guard to gaps.',[['guard',4],['spill',0]]),
  ear:card('Ear of the sea',2,1,'2 guard. Echo the last blow at full strength.',[['guard',2],['echo',0]]),
  flood:card('Borrow the ocean',1,2,'3 blow for each defended room. 2 welcome.',[['deluge',3],['warm',2]]),
  // Quince — rearrange your hand and anticipate a watch.
  stalk:card('Pull a root',0,1,'Draw two. If played first, refund the beat.',[['draw',2],['lead',1]]),
  pollen:card('Sleepy pollen',2,1,'Take 2 off the attack on every room.',[['dull',2]]),
  shepherd:card('Shepherd’s crook',1,1,'3 blow. Move spare guard from every room to gaps.',[['hit',3],['level',0]]),
  sole:card('Seven leaves',2,0,'Carry 3 guard into next watch. Draw one. Single use.',[['hold',3],['draw',1],['out',1]]),
  orchard:card('Growing feet',0,2,'6 blow. 2 more per watch after the first.',[['grow',2]]),
  // Loom — timing, leftovers, stored beats.
  overtime:card('Overtime',1,0,'2 beats now. Lose 1 hull. Single use.',[['burn',1],['beat',2],['out',1]]),
  bell:card('Bell’s birthday',0,2,'3 welcome. Repair 2 hull. Single use.',[['warm',3],['heal',2],['out',1]]),
  strike:card('All hands out',1,1,'2 guard everywhere. Store one beat for next watch.',[['all',2],['store',1]]),
  hours:card('Off the clock',2,0,'2 blow per spent beat so far. Single use.',[['hours',2],['out',1]]),
  double:card('Split shift',0,1,'Repeat the last blow. 2 welcome if there hasn’t been one this watch.',[['split',2]]),
  // Arch and Black.
  bloom:card('Window box',1,1,'2 guard. Repair 2 hull. Single use.',[['guard',2],['heal',2],['out',1]]),
  knife:card('Gutter knife',0,1,'4 blow. Clear ash from hand for 3 more blow each.',[['clean',3]]),
  tot:card('Tot’s ladle',2,1,'Draw two. 2 guard for each card drawn.',[['ladle',2]]),
  welcome:card('Empty chair',1,1,'2 welcome. Double it with an empty hand.',[['chair',2]]),
  wick:card('Home wick',2,0,'Open the speaking tube at once. Single use.',[['tube',1],['out',1]]),
  twin:card('Two right hands',1,2,'5 blow. Add as much welcome as your last blow, up to 3.',[['twin',3],['hit',5]]),
  leap:card('Dark step',0,1,'2 guard everywhere. Move spare guard to gaps.',[['all',2],['level',0]]),
  hatch:card('Hatchling',2,2,'5 blow. Repair 3 hull. Single use.',[['hit',5],['heal',3],['out',1]]),
  // Correspondents on the lamp world. Also draftable from their letters.
  dala:card('Burning letter',0,1,'3 blow per different room used this watch.',[['rooms',3]]),
  post:card('Running post',1,0,'Carry 2 guard into next watch everywhere. Single use.',[['carry',2],['out',1]]),
  knot:card('Six hands',2,1,'Reduce each attack by 1. Draw two.',[['dull',1],['draw',2]]),
  album:card('A longer winter',0,1,'1 welcome per watch elapsed including this one, up to 4.',[['winter',4]]),
  ash:card('Chimney ash',1,1,'No effect. Single use.',[['out',1]])
}
export const basic=['shovel','poker','vane','boot','tea','sheet','mat','glass','lull']
export const shelves=[
  ['kiln','slag','brick','gale','kilnGirl'],['wave','drop','diver','ear','flood'],
  ['stalk','pollen','shepherd','sole','orchard'],['overtime','bell','strike','hours','double'],
  ['bloom','knife','tot','welcome','wick'],['twin','leap','hatch'],['dala','post','knot','album']
]
export const name=id=>cards[id].name
export const label=id=>rooms[cards[id].r]+' · '+name(id)+' ('+cards[id].cost+')'
export const mix=(c,a)=>{
  const out=[...a]
  for(let i=a.length-1;i>0;i--){
    const j=c.rand(i+1),temp=out[j];out[j]=out[i];out[i]=temp
  }
  return out
}
export function draw(c,b,n){
  let drawn=0
  while(n-->0&&b.hand.length<8){
    if(!b.draw.length){
      if(!b.bin.length)break
      b.draw=mix(c,b.bin);b.bin=[]
    }
    b.hand.push(b.draw.pop());drawn++
  }
  return drawn
}
const moveSpare=(b,from)=>b.guard.forEach((g,i)=>{
  const transfer=Math.min(Math.max(b.guard[from]-b.attack[from],0),Math.max(b.attack[i]-g,0))
  b.guard[from]-=transfer;b.guard[i]+=transfer
})
export const sum=a=>a.reduce((n,x)=>n+x,0)
export const mend=(r,n)=>{r.hull=Math.min(r.cap,r.hull+n)}
export function deal(c,r,b,index){
  const id=b.hand.splice(index,1)[0],a=cards[id],i=a.r
  let used=false,damage=0
  const hit=n=>{
    if(n<=0)return
    const left=Math.max(0,n-b.shell)
    b.shell=Math.max(0,b.shell-n);b.hp=Math.max(0,b.hp-left)
    b.last=n;b.hit+=n;damage+=left
  }
  b.beats-=a.cost;b.spent+=a.cost
  if(!b.open.includes(i))b.open.push(i)
  if(b.open.length===3&&!b.called)b.tube=true
  for(const [type,n] of a.effects){
    switch(type){
      case 'hit':hit(n);break
      case 'guard':b.guard[i]+=n;break
      case 'warm':b.calm+=n;break
      case 'draw':draw(c,b,n);break
      case 'hold':b.next[i]+=n;break
      case 'all':b.guard=b.guard.map(v=>v+n);break
      case 'mirror':b.guard[i]=Math.max(...b.guard);break
      case 'burn':r.hull-=n;break
      case 'ash':b.bin.push('ash');break
      case 'out':used=true;break
      case 'broad':hit(sum(b.guard));break
      case 'census':b.calm+=b.open.length*n;break
      case 'spill':moveSpare(b,i);break
      case 'echo':hit(b.last);break
      case 'deluge':hit(n*b.guard.filter(Boolean).length);break
      case 'lead':if(!b.count)b.beats+=n;break
      case 'dull':b.attack=b.attack.map(v=>Math.max(0,v-n));break
      case 'level':for(let j=0;j<3;j++)moveSpare(b,j);break
      case 'grow':hit(6+n*(b.watch-1));break
      case 'beat':b.beats+=n;break
      case 'heal':mend(r,n);break
      case 'store':b.store+=n;break
      case 'hours':hit(n*b.spent);break
      case 'split':if(b.last)hit(b.last);else b.calm+=n;break
      case 'clean':hit(4+n*b.hand.filter(k=>k==='ash').length);b.hand=b.hand.filter(k=>k!=='ash');break
      case 'ladle':b.guard[i]+=n*draw(c,b,2);break
      case 'chair':b.calm+=b.hand.length?n:2*n;break
      case 'tube':if(!b.called)b.tube=true;break
      case 'twin':b.calm+=Math.min(b.last,n);break
      case 'rooms':hit(n*b.open.length);break
      case 'carry':b.next=b.next.map(v=>v+n);break
      case 'winter':b.calm+=Math.min(b.watch,n);break
    }
  }
  b.count++
  if(!used)b.bin.push(id)
  return [a.name,damage]
}
