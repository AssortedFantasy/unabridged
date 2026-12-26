// Each ride prints six strokes on a ribbon. The salt copy in hotel.mjs
// reads them as a walking route, one letter per step. No timer ashore.
export const people = {c:'Clary', t:'Tonio'}
export const strokes = {
  R:['Right',1,'Walk to the nose'], L:['Left',-1,'Cut back to the tail'],
  U:['Up',2,'Fly from both hands'], D:['Down',-2,'Dip under the bow'], H:['Hold',0,'Stand very still']
}
export const words = s => [...s].map(i=>strokes[i][0]).join(' · ')
export const reverse = i => ({R:'L',L:'R',U:'D',D:'U',H:'H'})[i]
// The six seats follow letter/lines.mjs household order. A visitor wants
// the reflected pair if Tonio calls the wave. A poster opens a sea road.
const callers=['Sal','Don','Leva','Mere','Han','Neri']
const requests=['RL','UH','LR','DU','UD','HD']
const motif=(f,i)=>f.mate==='t'?[...requests[i]].map(reverse).join(''):requests[i]
const invite=(f,pair,s='')=>pair.map(i=>callers[i]+' · '+words(motif(f,i))+(s.includes(motif(f,i))?' ✓':'')).join('. ')
const posterText=[
  'Sal sticks a little sail into the board on the poster. It takes a following wind all the way to the back of the crowd.',
  'Don signals the result with a pocket mirror. A flash answers her from a distance much too great to see across.',
  'Leva lifts a print from the underside of your very wet foot. It makes a beautiful map of the archipelago.',
  'Mere appears with a round basket full of yellow buns. Press a thumb to the underside of one and it turns into a little boat.',
  'Han gives a demonstration of the very same ride from the safety of a deckchair. He is carried away in the chair, still taking bows.',
  'Neri is a quarter of the way up a dune with her skirt over her head before she quite believes the wave is going to stop.'
]
const visits=c=>c.state.flags.letter?.sundayGuests||[]
const pairLabel=g=>g.map(i=>callers[i]).join(' and ')
export function visitorBoard(c,add){
  const f=c.f,guests=visits(c)
  if(!f.mate||!guests.length)return
  if(!f.bill){
    if(guests.length>f.posters.length)add('bill','Play to the Sunday visitors',{hours:0,hint:'Give two islanders a private surf exhibition. '+f.posters.length+'/'+guests.length+' posters.'},()=>{
      f.bill=true
      c.log('Two rows of figures cut from the excursion cards are sitting on the sand. When the wind blows the whole front row bends double with laughter.')
    })
    if(f.posters.length)add('pier','Ride the poster to the Lettered Coast',{hours:1,group:'Travel',hint:'Return on the Sunday coach from the post office desk.'},()=>{
      c.move('ink')
      c.log('You sit on the end of the pier in the picture. A little way below, your own feet are dangling over real water.')
    })
    return
  }
  guests.forEach((g,i)=>{
    if(!f.posters.includes(i))add('show'+i,'Ride for '+pairLabel(g),{group:'Sunday show '+(1+Math.floor(i/6)),hint:'Score 21 on the Apricot wave. Include both pairs. '+invite(f,g)},()=>{
      f.bill=false;launch(c,1,false)
      f.surf.show=i
      f.surf.duo=g.slice()
      c.log('The two visitors hold up their cards. '+invite(f,g))
    })
  })
  add('foldBill','Close the playbill',{hours:0},()=>{f.bill=false;c.log('The little people settle into their seats.')})
}
export const scoreTitle = ['Little Spoon','Apricot Open','Duel at the Spit','The Wedding','The Oyster Bed']
const sign = n=>n>0?'+'+n:String(n)
const tilt = n=>n>0?n+' nose':n<0?-n+' tail':'level'
const copy = f=>f.mate==='c'?'Clary':'Tonio'
const seas = [
  'A low wave with the sun inside it. Your partner cancels every lean. Choose six gestures for your salt copy. No falls here.',
  'Take 24 points off the twins. Each new gesture earns 2, each level finish 2, each tilt of two 1. Immediately reverse a gesture for 3 more. Hold has no reverse.',
  'Old Gaby rides with a full chamber pot balanced on her head. Score 23 and finish level at least three times. She says the pot is strictly theatrical.',
  'Score 25 with all five gestures. The married champions each have the other’s name embroidered on the seat of their drawers. They bow in unison.',
  'The oyster beds throw up a fresh pattern every time. Try for 30 with no help from your partner. Every clean victory pays 4 coin.'
]
const shifts = [[0,0,0,0,0,0],[-1,0,1,-2,2,0],[2,-1,0,2,-2,1],[-2,1,-1,2,0,-1]]
const notes = [
  '“Read the water with your knees, pet. You’ll want your eyes for the view.”',
  '“If you hear me scream it’s all right. I like it.”',
  '“Gaby’s pot has its own little seat on the coach.”',
  '“I know them very well. The tall one is my tailor. So is the other.”',
  '“That noise like a man eating his own moustache. Hear it? The oysters are taking bets.”'
]
const bits = {
  R:[
    'The nose cuts a long ribbon of white silk. There is so little between your toes and the rushing bed of sand.',
    'Three small steps. The wave is chasing your heels up the board, delighted at the game.',
    'You run until you run out of wood. Your partner’s weight at the tail lets you stay there.'
  ],
  L:[
    'You cut across the board in a fine commanding arc. A sheet of water goes up like a fan at a ball.',
    'All your weight on one heel. The horizon sweeps round to meet you.',
    'The tail sits down hard on the wave. For half a heartbeat you are facing straight out to sea.'
  ],
  U:[
    'Your feet leave two wet prints in the palms of your partner’s hands. A little higher and you could see home.',
    'There’s an interval of blue and silence and then the slap of your feet finding wood again.',
    'You rise to the height of a window. Somewhere in the front row a very small person opens both arms to catch you.'
  ],
  D:[
    'You go over backwards into the clean green water. Fingers close on your ankles. Below you a whole town of fish turns to look.',
    'The salt fills your ears. The roar is gone and you can hear the little ring of a spoon in a cup down there.',
    'Head down, you draw a furrow through ten yards of sea with your hair. The wind takes it all apart when you come up.'
  ],
  H:[
    'You hold still. The whole beach moves under your gaze like a picture being unrolled.',
    'One instant of repose. From here the ships that travel by land look perfectly reasonable.',
    'You become so thoroughly a piece of the scenery that a tern leans in to roost on you.'
  ]
}
function line(c,k,n) {
  const f=c.f, p=f.mate==='c'
  if(f.surf.hotel)return {
    R:'The nose taps the hot brass spout.',
    L:'The tail raises the lid of the soap dish.',
    U:'Up you go, through a skin of bubbles.',
    D:'You duck under. There is a tiny hurricane over the plug.',
    H:'You keep as still as the china swans.'
  }[k]
  if(c.done('seaside:kiss'+f.mate)&&f.love===f.mate&&n===5)
    return p?'Clary catches you by the hips. The wind blows her hair across both your mouths at once.':'Tonio looks over at you and smiles the smile you were beginning to think only came out in private.'
  return bits[k][(n+f.rides)%3]
}
function calc(r,k) {
  const h=r.track.length, before=r.track.at(-1), fresh=!r.track.includes(k)
  const raw=r.kind?r.tip+r.push[h]+strokes[k][1]:0
  const tip=r.assist==='c'?0:raw
  const back=!!before&&k!=='H'&&reverse(before)===k
  const pts=(fresh?2:0)+(tip===0?2:Math.abs(tip)===2?1:0)+(back?3:0)
  return {tip,pts,back,fail:Math.abs(tip)>2}
}
function win(r) {
  return [false,r.pts>=24,r.pts>=23&&r.flat>=3,r.pts>=25&&new Set(r.track).size===5,r.pts>=30&&!r.used][r.kind]
}
// Gaby's lesson is opt-in. At most six beats of the same rules the rider
// sees. A tip only promises a line without *further* catches or reversals
// of the wave, so it stays valid for either partner and for visiting pairs.
function lesson(c,r){
  const f=c.f
  if(r.kind===4&&r.used)return '“You’ve had a hand from '+copy(f)+',” Gaby calls. “The oysters saw it. You can still bring a ribbon in. Jump clear if you want a fresh try at the purse.”'
  const start=r.track.length
  let best=null
  function look(a){
    if(a.track.length===6){
      const ok=a.duo?a.pts>=21&&a.duo.every(i=>a.track.includes(motif(f,i))):win(a)
      if(ok&&(!best||best.pts<a.pts))best=a
      return
    }
    for(const k of Object.keys(strokes)){
      const {tip,pts,fail}=calc(a,k)
      if(fail)continue
      look({...a,track:a.track+k,tip,pts:a.pts+pts,flat:a.flat+Number(!tip),assist:''})
    }
  }
  look(r)
  if(!best){
    const help=[]
    if(!r.used&&r.kind!==4)help.push(f.mate==='c'?'a catch from Clary':'a turn from Tonio')
    if(!r.flip&&f.festival==='pool'&&(r.tip||r.track.length<5))help.push(r.tip?'the pool':'the pool once you have some tilt')
    if(!r.guest&&c.done('letter:sundayTrip'))help.push('the honeymooners')
    return help.length?'“You’d need help from here,” Gaby calls. “Try '+help.join(' or ')+'. Then ask me again.”':
      '“No winning line left,” Gaby calls. “Finish for the ribbon or jump clear and try another wave.”'
  }
  const k=best.track[start],t=calc(r,k)
  return '“'+strokes[k][0]+' now. '+(t.back?'The reversal gives you three on top. ':!r.track.includes(k)?'They haven’t seen that one yet. ':'')+'That will leave you '+tilt(t.tip)+'. There’s a way to '+best.pts+' from there.”'
}
function launch(c,n,hotel) {
  const f=c.f
  let push=n===4?Array.from({length:6},()=>c.rand(5)-2):shifts[n].slice()
  if(f.mate==='t')push=push.map(i=>0-i)
  f.surf={kind:n,track:'',pts:0,flat:0,tip:0,push,used:false,assist:'',flip:false,guest:false,hotel}
  c.move('seasideWave')
  if(hotel){
    c.log(f.mate==='c'?'“Budge over, pet.” Clary steps in. Half the bath gets out.':'Tonio winds a little brass handle. A six-inch breaker comes rolling up from the plug end of the bath.')
    return
  }
  c.log(f.mate==='c'?'Clary plants one foot on the board and pulls you up so hard you go clean over her shoulder. “Other side, dear.”': 'Tonio lies on the board until the last possible moment. Then he rises like a man called upon to make an important speech at dinner.')
  c.log(notes[n])
}
function land(c,ok) {
  const f=c.f, r=f.surf, n=r.kind
  f.surf=null
  c.move(r.hotel?'seasideKiss':'seasideSand')
  if(!ok)return
  f.rides++
  f.ribbon=r.track
  f.rode[f.mate]=true
  if(!f.book.includes(r.track)&&f.book.length<3)f.book.push(r.track)
  if(f.rides===1) {
    c.mark('copy','Taught the sea to dance')
    c.log('When you come up for air there are four of you. Two are made of bottle-green water, riding your wave again. A ribbon of kelp printed with your last six gestures floats down between you.')
    c.log('Under the wave the great pink flank of a building can be seen. A cake on a stand goes sailing past one of its windows. “Ah,” says Tonio. “They’ve started without us.” You can swim down to the Hotel Kiss from Sugar Sand.')
    c.xp('wild',2)
  }
  c.log('Your copy knows '+words(r.track)+'.'+(n?' '+r.pts+' points · '+r.flat+' level.':''))
  if(!n)return
  if(r.duo){
    if(r.pts<21||r.duo.some(i=>!r.track.includes(motif(f,i)))){
      c.log('Encore, please. Score 21 and include both requests. '+invite(f,r.duo,r.track))
      return
    }
    f.posters.push(r.show)
    c.log(r.duo.map(i=>posterText[i]).join(' ')+'\n\n'+pairLabel(r.duo)+' sign the poster. You find five coin in the staples.')
    c.give('coin',5)
    if(f.posters.length===1){
      c.mark('poster','Made a road by giving a show')
      c.log('You can ride the picture to the Lettered Coast and back from the post office.')
    }
    if(f.posters.length===15){
      c.mark('fifteen','Gave a private show for every pair on the Banks')
      c.give('seasidePrint')
      c.log('The entire audience climb out of their pictures and come splashing into the sea. In a moment the ink runs. On the beach, one last, perfect print of everybody together.')
    }
    return
  }
  if(r.pts>f.best[n])f.best[n]=r.pts
  if(!win(r)) {
    c.log(['','The twins beat you. They are identical right down to the tooth that each is missing. Try for 24.','Gaby upends the pot on herself. It was full of rose petals. Try for 23 with three level finishes.','The tailors win again. From sheer force of habit one tries to take your inside leg as you pass. Try for 25 with all five gestures.','A hundred small hard mouths open and close in polite applause. Try for 30 without a catch or a turn from your partner.'][n])
    return
  }
  f.won[f.mate]=true
  if(!f.cups.includes(n)) {
    f.cups.push(n)
    c.xp('heart',3)
    c.give('coin',[0,6,8,12,4][n])
    c.mark('cup'+n,'Won '+scoreTitle[n]+' with '+copy(f))
    c.log(['','One twin gives you a blue rosette, the other takes it back. They pin it to your partner so you have to walk down the beach together. You split the purse. Gaby is waiting at the Spit.',
      'Gaby pours wine from a second, very similar vessel. “I’ll pass,” says your partner with perfect courtesy. The Wedding is yours to enter.',
      'The tailors produce a sash made from the parts of the costumes that didn’t make the final cut. For a few minutes you have to stand entwined under it while Tonio’s apprentice executes a rapid portrait in burnt cork. You may challenge the Oyster Bed.',
      'One enormous oyster opens to reveal four coins resting on a bolster of purple velvet. It must have felt them going down.'][n])
    if(n===3)c.give('seasideSash')
  } else {
    if(n===4)c.give('coin',4)
    c.log('Again the pennant goes to '+copy(f)+' and '+c.name+'.'+(n===4?' The oysters pay up.':' The purse goes to the runners-up this time.'))
  }
}
export function surfScene(c) {
  const r=c.f.surf
  if(!r)return 'The board has washed up on the sand.'
  if(r.hotel)return 'In the bath with '+copy(c.f)+' · '+r.track.length+'/6 · '+(words(r.track)||'Start a fresh ribbon.')+'\n\nPrevious ribbon · '+words(c.f.ribbon)+'.'
  if(!r.kind)return copy(c.f)+' balances you. '+r.track.length+'/6 · '+(words(r.track)||'Show the sea your steps.')+' Up, Down, Left and Right move your copy in the hotel. Hold keeps it still.'
  return (r.duo?'Reach 21. Perform both requested pairs in sequence within the ride, either pair first. '+invite(c.f,r.duo,r.track):r.kind===4&&r.used?'Oyster prize forfeited. Finish to keep this ribbon or jump clear to try again.':seas[r.kind])+'\n\nBeat '+(r.track.length+1)+'/6 with '+copy(c.f)+' · tilt '+tilt(r.tip)+' · '+r.pts+' points · '+r.flat+' level. '+(words(r.track)||'')+
    '\n\nWave pushes now and next · '+r.push.slice(r.track.length).map(sign).join(' / ')+'. Add your lean. Below −2 or above +2 spills both riders. '+(r.assist?'Clary will level the board this beat.':'')
}
export function surfActions(c,add) {
  const f=c.f,r=f.surf
  if(!r) {
    add('wash','Swim to Sugar Sand',{},()=>{c.move('seasideSand');c.log('Warm as soup in the shallows.')})
    return
  }
  for(const [k,[name,d,motion]] of Object.entries(strokes)) {
    const t=calc(r,k)
    const hint=r.kind?'Lean '+sign(d)+' → '+tilt(t.tip)+(t.fail?' · fall, lose this ride':' · +'+t.pts+(t.pts===1?' point':' points')+(t.back?' with reversal':'')):name+' in the hotel'
    add('step'+k,r.hotel?name:name+' · '+motion,{hours:0,hint},()=>{
      if(t.fail) {
        c.log('The board turns edge on. So does the world. You surface in a party of bathers who have been trying to remember the name of a particular cheese. “Fennel jack,” says '+copy(f)+', taking a long breath. Your previous ribbon is safe.')
        land(c,false)
        return
      }
      c.log(line(c,k,r.track.length))
      r.track+=k
      r.pts+=t.pts
      r.tip=t.tip
      if(!t.tip)r.flat++
      r.assist=''
      if(r.track.length===6)land(c,true)
    })
  }
  // Bath edits only change the track. Competition tilt and scores never apply.
  if(r.hotel){
    const i=r.track.length
    if(i)add('unpick','Undo '+strokes[r.track.at(-1)][0],{hours:0,group:'Bath',hint:'Remove the last gesture.'},()=>{
      r.track=r.track.slice(0,-1)
      c.log('A little hot water takes the crease right out.')
    })
    if(i&&r.track!==f.ribbon.slice(0,i))add('splice','Keep the old ending',{hours:0,group:'Bath',hint:'Complete with '+words(f.ribbon.slice(i))+'.'},()=>{
      r.track+=f.ribbon.slice(i)
      land(c,true)
    })
    if(!i)add('trace','Copy the first five beats',{hours:0,group:'Bath',hint:'Undo steps to change an earlier beat.'},()=>{
      r.track=f.ribbon.slice(0,5)
      c.log('The two strips of kelp cling together.')
    })
  }
  if(!r.kind)add('coast','Hold through the rest',{hours:0,hint:'Complete the ribbon with Holds.'},()=>{
    r.track=r.track.padEnd(6,'H')
    c.log(r.hotel?'The last bubbles settle.':'You let the wave bring you in.')
    land(c,true)
  })
  if(r.kind)add('coach','Ask Gaby to call a move',{hours:0,group:'Partner',hint:'Reveal one winning step if any remain without more help. No effect on prizes.'},()=>{
    c.log(lesson(c,r))
  })
  if(r.kind&&r.tip&&!r.flip&&f.festival==='pool')add('pool','Reflect the tilt in the pool',{group:'Partner',hours:0,hint:'Once per ride. Change tilt to '+tilt(-r.tip)+'. Legal at the Oyster Bed.'},()=>{
    r.tip=-r.tip;r.flip=true
    c.log('Two little hands lift the board from underneath. You have exchanged ends with your reflection.')
  })
  if(r.kind&&!r.guest&&c.done('letter:sundayTrip'))add('standIn','Let the honeymooners take a beat',{group:'Partner',hours:0,hint:'Once per ride, erase this wave push. The gesture still counts. Legal at the Oyster Bed.'},()=>{
    r.push[r.track.length]=0
    r.guest=true
    c.log('For an instant the board rides on two small shoulders instead of on the wave. You can do exactly as you like with the next step.')
  })
  if(r.kind&&!r.used) {
    if(f.mate==='c')add('brace','Call for Clary’s catch',{group:'Partner',hours:0,hint:'Once per ride. Your next gesture finishes level. Forfeit oyster prize.'},()=>{
      r.assist='c';r.used=true
      c.log('Clary braces her knees against the gunwale. “Give me everything you’ve got.”')
    })
    else add('mirror','Turn the board with Tonio',{group:'Partner',hours:0,hint:'Once per ride. Reverse the sign of every remaining wave push. Forfeit oyster prize.'},()=>{
      r.push=r.push.map((v,i)=>i<r.track.length?v:0-v);r.used=true
      c.log('You sail backwards for a few feet. Tonio is grinning. All the remaining pushes have changed sides.')
    })
  }
  add('bail','Jump clear',{group:'Partner',hours:0,hint:'Drop this ride. Keep your last ribbon.'},()=>{
    c.log(r.hotel?'Two heads bob up in the suds.':'Two heads bob up in the foam. The board arrives a little further down the beach.');land(c,false)
  })
}
export function boards(c,add,hotel=false) {
  const f=c.f
  if(!f.mate)return
  for(const n of [0,1,2,3,4]){
    if(hotel&&n||n>1&&!f.cups.includes(n-1))continue
    add('ride'+n,hotel?'Make a ribbon in the bath':'Ride '+scoreTitle[n],{group:'Tandem with '+copy(f),hint:seas[n]+(f.best[n]?' Best '+f.best[n]+'.':'')},()=>launch(c,n,hotel))
  }
}


