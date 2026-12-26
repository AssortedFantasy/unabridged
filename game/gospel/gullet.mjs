import {vessels,current,openings} from './shore.mjs'

// The river moves by strokes. No clock hooks. One tide (six beats) fits
// in a preview. All passenger changes are provisional until a safe return.
const places=['Lip','Pin','Shoeless man','Cat','Press','Bride','Hare','Door']
const banks=[
  'Your boat fits exactly into a split in the lip, as if cast from the same mould.',
  'In the roots of the teeth a whole village of little white flags. Each says THOU SHALT. Lower down, in the softer places, somebody has taken a pin and written SHALL I.',
  'On a ledge above the current a headstone made of mashed potato. The tide has taken a little out of the date.',
  'Here the roof of the mouth is striped like the awning of an expensive shop. The stripes are pink and blue and reach almost to the water.',
  'At the back of the tongue there is a linen press. A starched white arm lets down a clean napkin to dab the prow.',
  'Behind the left tonsil a woman has hung a row of wedding dresses by length, shortest first. The longest goes on into the dark.',
  'A jetty of bones laid lengthways. The water under it is full of handsome boys, each just one reflection away from perfect.',
  'Out on the edge of the drop stands an ordinary front door. The paint is a deep blue. There is a glazed fanlight through which a lamp burns very steadily.'
]
const berths={pin:1,ib:2,cat:3,let:5,hare:6}
export const names={pin:'Pin',ib:'Ib',cat:'the cat',let:'Letty',hare:'Hare'}
const arrive={
  pin:'Bet looks at the tiny woman standing on your knuckle. “You,” she says, and puts her hand over the pocket of her apron. “I remember you.”',
  ib:'A man in a clean shirt with a great stain of gravy on his back walks straight up the beach to the kitchen. Nobody remarks on it until one of the younger women says, “That was my dad.”',
  cat:'The first eyes to meet the cat’s belong to a little girl. Both drop at once to their hands and knees. They go up the beach like that, never looking away.',
  let:'Bet, who was married for a time to a priest, drops a stitch she has held on a needle for the best part of seven years. Letty wants you in the Priest’s Pocket on the Kitchen Steps.',
  hare:'Bet catches him under the armpits. He is still growing. You can see her adjust her idea of the length of him as she goes to put his feet on the beach.\n\n“Mama,” he says, “they’ve got a kettle on in there.”'
}
const usedSeats=t=>t.cargo.filter(k=>k!=='pin').length
const absent=(f,k)=>f.saved.includes(k)||f.trip.cargo.includes(k)
const tide=t=>openings[t.gate].sequence
const splash=(t,i=0)=>tide(t)[(t.turn+i)%6]
const tooth=t=>[4,2,6,3,5,1][t.turn%6]
const signed=(n)=>n>0?'+'+n:String(n)
const bank=n=>n+' '+places[n]
const struck=(t,p)=>p===tooth(t)&&t.sign!=='Teeth'&&!t.cargo.includes('pin')
const safe=(t,p)=>p<8&&(!p||t.left>(struck(t,p)?3:1))
const hint=(t,p)=>p>=8?'Over the fall. Lose this voyage.':p<=0?'Land at the Lip with everyone aboard.':
  bank(p)+(struck(t,p)?' · scraping tooth, −2 extra strokes':'')+(safe(t,p)?'':' · out of strokes. Lose this voyage.')
const talents={
  Speech:'Call passengers and work the press one length away.',
  Teeth:'The scraping tooth passes you by. Gnaw the bank to move one out against any current.',
  Breath:'Blow instead of rowing to travel two lengths out against any current. Rest the gift two strokes.',
  Heat:'Warm a passenger, or steam ahead two lengths against any current. Rest the gift two strokes.'
}
function duration(c){
  const f=c.f
  return vessels[f.boat].beats+(f.prayer==='whole'?2:0)+(c.state.bag.deepShell?2:0)+(f.saved.includes('ib')?2:0)
}
export function launch(c,add){
  const f=c.f
  if(f.trip){
    add('resume','Slip back into your boat',{hours:0},()=>{c.move('gospelGullet');c.log('Bet lets out the line.')})
    add('abandon','Call off this voyage',{hours:0,hint:'Lose all progress on this trip.'},()=>returnTrip(c,false))
    return
  }
  const needBook=f.boat==='book'&&!c.state.bag.fenBoat
  const disabled=!f.boat?'Ready a boat on the Kitchen Steps.':!f.gate?'Open a way through the lip.':needBook?'Recover the folding coracle or change boats.':''
  if(f.end&&f.saved.length===5&&!f.bet)add('mother',f.invited?'Leave Bet ashore':'Invite Bet for a passage',{hours:0,hint:'Visit 7, 4 and 1 in order, then bring her home in one trip. She takes the line.'},()=>{
    f.invited=!f.invited
    c.log(f.invited?'“I keep thinking,” she says, “there’s something I should have brought back from there.” She takes the line off the post. “We’ll start at the door. Come back by the cupboard and stop at the little flags.”':'Bet makes fast the line.')
  })
  add('launch','Go down the throat',{disabled,hint:disabled?'Your boat and passage are reusable.':duration(c)+' strokes · '+vessels[f.boat].seats+' seat(s). '+(talents[f.hand]||'Carry a miracle on your tongue for an advantage.')+(f.packed?' Bread packed.':'')},()=>{
    f.trip={boat:f.boat,gate:f.gate,sign:f.hand,left:duration(c),turn:0,p:0,cargo:[],last:0,cool:0,leap:false,boot:false,fish:!!c.state.bag.shIce,door:false,feast:false,asked:false}
    if(f.invited)f.trip.mother=0
    c.move('gospelGullet')
    c.log('When your boat goes over the lip the people on the beach close their eyes.\n\nThe sea goes on inside. There is a little more of it than you would expect. A row of landing stages stands above the current. Against each is a number cut deep in the gum.')
  })
}
export function afloat(c){
  const f=c.f,t=f.trip
  if(!t)return 'There is an open way to the beach.'
  const nearby=Object.keys(berths).filter(k=>!absent(f,k)).map(k=>berths[k]+' '+names[k]).join(' · ')
  const carried=[...t.cargo.map(k=>names[k]),t.boot&&'boot',t.fish&&'sprat',t.door&&'door key'].filter(Boolean)
  return bank(t.p)+' — '+banks[t.p]+'\n\n'+t.left+' strokes left · '+usedSeats(t)+'/'+vessels[t.boat].seats+' seats · Aboard: '+(carried.join(', ')||'just you')+'.'+
    '\n\n0 Lip (return) · 4 Press (supplies) · 7 Door · 8 Fall (loss).'+(nearby?' Waiting: '+nearby+'.':'')+
    '\n\nCurrent now and next: '+Array.from({length:6},(_,i)=>current(splash(t,i))).join(' / ')+'. '+(t.sign==='Teeth'?'':t.cargo.includes('pin')?'Safe from the scraping tooth.':'Tooth strikes '+tooth(t)+' then '+tooth({...t,turn:t.turn+1})+' (−2 strokes).')+
    (t.sign?' '+t.sign+' — '+talents[t.sign]+(t.cool?' Rest '+t.cool+'.':''):'')+
    (t.mother!==undefined?'\n\nBet is with you. Next — '+bank([7,4,1,0][t.mother])+'.':'')
}
function returnTrip(c,success){
  const f=c.f,t=f.trip
  f.trip=null;c.move('gospelLip')
  if(!success){
    c.log('The boat goes to pieces. You feel the little tug of Bet’s line, the horrible wet rush of coming out backwards. On the beach there is a boat just like the one you lost. Those still inside will be waiting at their stations.')
    return
  }
  c.log('The women on the hem look up. Above you the roof of the world is full of little white birds.')
  if(t.mother===3){
    f.bet=true;f.invited=false;c.mark('bet','Brought Bet home with the morning paper')
    c.give('gospelNews');c.xp('lore',3)
    c.log('That evening, over tea, Bet opens the paper. A child has lost a scarf. Somebody is giving away a dog. There will be a frost.\n\nFor seven winters the Gospel has been the only paper you could buy on the beach. She makes Hare stand up and read every word of this one aloud. When he comes to a notice about the drains she shuts her eyes.\n\n“Read that bit again.”')
  }
  if(t.door&&!f.door){f.door=true;c.mark('door','Brought back the latchkey of the world')}
  for(const k of t.cargo){
    f.saved.push(k);c.log(arrive[k]);c.xp(k==='hare'?'heart':'wild',2)
    c.mark(k,'Brought '+names[k]+' out of the mouth of God')
    if(k==='hare'&&t.asked)f.witness=true
  }
  if(!f.saved.includes('hare')||!f.door){
    if(t.door)c.log('Hare at the sixth jetty will know what to do with this key.')
    else if(t.cargo.includes('hare'))c.log('“It’s a blue door at seven. Put your hand through the letter box. There’s a key.”')
  }else if(!f.inside)c.log('Hare is waiting with the key at the chapel. “There’s something you’ve got to see.”')
}
function row(c,p,desc){
  const t=c.f.trip
  const hit=struck(t,p)
  t.last=t.p;t.p=p;t.turn++;t.left-=hit?3:1
  if(t.cool)t.cool--
  c.log(desc+(hit?' A great square tooth scrapes a yard of paint off you. Two extra strokes gone.':''))
  if(p<=0||p>7||t.left<=0)return returnTrip(c,p<=0)
  if(t.mother!==undefined&&[7,4,1][t.mother]===p){
    c.log([
      'Bet goes up to the door and puts her head to the letter box. You ask what she can see. “An awful lot of milk bottles. A pair of shoes.” She puts her hand through the slot and draws out a newspaper. It comes out damp and folded like a wing.',
      'From the press Bet takes one of her own good linen sheets. She lays the paper flat in a fold of it and winds the handle of the press until the salt runs out. “If you get the ink on the cloth they come and charge you for a second copy.”',
      'Under the white flags she sits down and hangs the paper in the breeze. For the first time you notice the date. It is the morning after the last cut. “Just to be sure,” she says.'
    ][t.mother++])
  }
}
function ways(c,add){
  const f=c.f,t=f.trip,s=splash(t)
  function move(id,label,p,desc,fn){
    if(p===t.p&&id!=='cling'||p<=0&&t.p===0)return
    const landing=p<=0?'Lip':p>=8?'Fall':p+(struck(t,p)?' · tooth −2':'')+(safe(t,p)?'':' · lost')
    add(id,label+' → '+landing,{hours:0,group:'Row',hint:hint(t,p)},()=>{
      if(fn)fn()
      row(c,p,desc)
    })
  }
  move('in','Row in (+1)',t.p+s+1,'One hard pull and the blade comes out pink.')
  move('float','Drift ('+signed(s)+')',t.p+s,'You lay the oar flat and let the water have you.')
  move('out','Row out (−1)',t.p+s-1,'The oar flexes like a finger.')
  if(t.p)move('cling','Hold fast',t.p,'Hand over the gunwale, fingers in the gum. The current passes.')
  if(t.boat==='bowl'&&s===0)move('scull','Scull outward',t.p-2,'You rock the bowl hard and it scoots over the surface like a flea.')
  if(t.boat==='skin'&&!t.leap)for(const a of [-3,3])move(a<0?'spring':'vault','Jump '+(a<0?'out':'in'),t.p+a,'The pudding bucks over a whole swallow.',()=>t.leap=true)
  if(t.boat==='book'&&!t.leap&&t.turn)move('fold','Turn back a page',t.last,'You find your place by a greasy mark.',()=>t.leap=true)
  if(t.sign==='Teeth')move('gnaw','Bite outward',t.p-1,'Cog by cog you eat your way home.')
  if(t.sign==='Breath'&&!t.cool)move('blow','Blow outward',t.p-2,'Your breath dents the facing bank.',()=>t.cool=3)
  if(t.sign==='Heat'&&!t.cool)move('steam','Steam inward',t.p+2,'The water goes white under the stern.',()=>t.cool=3)
}
function landings(c,add){
  const f=c.f,t=f.trip
  const reach=n=>Math.abs(n-t.p)<=(t.sign==='Speech'||(n===6&&f.prayer==='broken')?1:0)
  const group='Landing'
  function take(k,label,cond,how,hint,story,fn){
    if(!reach(berths[k])||absent(f,k))return
    const full=usedSeats(t)>=vessels[t.boat].seats&&k!=='pin'
    const canLand=t.cargo.some(id=>id!=='pin'&&reach(berths[id]))
    add('take'+k,label,{hours:0,group,disabled:full?(canLand?'All seats taken. Set someone down or return to the Lip.':'All seats taken. Return to the Lip or take a passenger back to their landing.'):cond?'':how,hint},()=>{
      t.cargo.push(k)
      if(fn)fn()
      c.log(story)
    })
  }
  take('pin','Give Pin a lift',true,'','Rides free and warns you clear of the scraping tooth.',
    'A little woman in a dress of tripe takes a long running jump and lands on your lower lip. “Mind the third molar. They were going to pull it last winter.” She settles in your ear.')
  take('ib','Fit the boot to Ib',t.boot,'Fetch a boot from the press at 4.','He’ll mend your boats. Two more strokes on future voyages.',
    'The man is so old the tops of his ears have gone transparent. “If it’s no trouble,” he says, “I’ll hang the other foot over the side. They buried me in a hurry.”')
  take('cat','Coax the cat aboard',t.fish||t.sign==='Heat'||f.packed,'Fetch a sprat at 4, carry Heat or pack a sacrament.','Uses a sprat, warmth or packed bread in that order.',
    'At the noise you make sucking on a tooth, the whole seven years of the famine crawls out of a sleeve in the striped awning. Its little stomach hangs down over its feet. It climbs into your lap and goes on kneading long after you think it must be asleep.',
    ()=>{if(t.fish)t.fish=false;else if(t.sign!=='Heat')f.packed=false})
  take('let','Offer Letty your hand',splash(t)<=0||t.sign==='Speech','She’ll jump on a still or outward tide. Speech can persuade her.','The current that carries her dress must run toward home.',
    'She leans out a long way. “The trick is to shut your eyes.” You shut yours. Something lands in the boat with the smack of a wet sheet. “I was talking to myself,” she says.')
  take('hare','Take Hare home',true,'','He wants to see the door at 7 before you go. You can take him straight home.',
    'The boy steps in and hands you a present wrapped in a handkerchief. Inside is a perfect row of small white teeth. “Tell Ma I did try the obvious thing.” He points up the river. “Can we look at that door before we go?”')
  if(reach(4)){
    for(const [id,obj,key,verse] of [
      ['boot','a boot','ib','You haul a large left boot out of a stack of sheets. Somebody has written FOR A MAN on a strip of linen tied to the lace.'],
      ['fish','a sprat','cat','The china dish on top of the press yields a sprat. It still has one edge of a slice of bread attached to it.']
    ])if(!t[id]&&!absent(f,key))add('press'+id,'Fetch '+obj,{group,hours:0,hint:'No seat needed.'},()=>{
      t[id]=true;c.log(verse)
    })
    if(!t.feast)add('feast','Drink the starch',{group,hours:0,hint:'Once here each voyage. Restore 3 strokes.'},()=>{
      t.feast=true;t.left+=3;c.log('Cool, gritty, thick enough to stand an oar in. There is a very faint taste of someone’s Sunday shirt.')
    })
  }
  if(t.p===7){
    if(!f.door&&!t.door)add('latch','Feel through the letter box',{hours:0,group,hint:'Carry the key home. No seat needed.'},()=>{
      t.door=true;c.log('A length of elastic and a key that comes off in your hand. From the other side of the door there is a little sound of consternation. A chair pushed back. Then a hush so complete you can hear a cat walking across the table.')
    })
    if(t.cargo.includes('hare')&&!t.asked)add('look','Lift Hare to the fanlight',{hours:0,group,hint:'Give him a look at the other side.'},()=>{
      t.asked=true;c.log('“Ma? Ma, what are you doing in there?”\n\nYou nearly drop him. He comes down hand over hand. “It’s our kitchen,” he says. “Before. She’s got the green mug.”')
      if(t.cargo.includes('cat'))c.log('He puts his ear to the panel. A faint, threatening rumble. The cat in the boat puts up its back. “Oh,” he says. “You’re already in there.”')
      if(t.cargo.includes('let'))c.log('Letty stands up. “What am I wearing?” The boy looks again. “Blue.” She sits back down. “Thank God. I thought I’d got married in it.”')
    })
  }
  for(const k of t.cargo)if(reach(berths[k])&&k!=='pin')add('leave'+k,'Set down '+names[k],{hours:0,group:'Aboard',hint:'Free a seat here. No refund for food.'},()=>{
    t.cargo.splice(t.cargo.indexOf(k),1);c.log('You hold the boat steady until the weight comes off.')
  })
}
export function insideActions(c,add){
  const f=c.f
  if(f.trip){
    landings(c,add)
    ways(c,add)
    if(f.packed)add('eat','Eat the sacrament',{hours:0,hint:'Spend your packed bread for four more strokes.'},()=>{
      f.packed=false;f.trip.left+=4;c.log('You break the face in two. The half with the eye tastes better.')
    })
  }
  add('line','Pull Bet’s line',{hours:0,hint:'Abandon this voyage. Lose its passengers and finds. No injury.'},()=>{
    if(f.trip)returnTrip(c,false)
    else {c.move('gospelLip');c.log('A hand takes yours.')}
  })
}
