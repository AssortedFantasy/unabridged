import {ally} from '../heist/ledger.mjs'
import {people} from './posters.mjs'
import {wards,hub,here,ward,place,hiding,offer,open,award,heart,sneak,work,fight,foot,study,trail,seen,influence,risk,issue,close} from './law.mjs'

// Anyone may follow the circuit and wait at a stop. Perception saves travel,
// a separate investigation opens a bloodless arrest or a third-party hearing.
const friends=[
  c=>c.done('bar:law0')||ally(c,0),
  c=>c.done('sail:pilot')||c.done('spy:law1')||seen(c,'gaolOar'),
  c=>c.done('bar:law6')||c.done('heist:record'),
  c=>c.done('gaol:bird')||seen(c,'gaolBird'),
  c=>c.done('spy:law2')||c.done('spy:welcome'),
  c=>c.done('bar:custody')||c.done('heist:rebate')||ally(c,2)
]
const clues=['The oven clause or Ris','A pilot, Saffron or Tern’s oar','The right to stop work or a preserved pay book','Dorn’s sparrows','The League or a bathhouse refuge','Cress in custody, the eighth man or Selve']
const abilities={craft:work,lore:study,blade:fight,wild:trail,heart}
const stations=['the open road','a squeeze through a crowd','a high wall','a turn back on the trail']
const moves=['Sprint','Mingle','Cut across','Stand still']
const edges=[c=>foot(c)>=2||fight(c)>=3,c=>heart(c)>=3||sneak(c)>=3,c=>trail(c)>=3||work(c)>=3,c=>study(c)>=3||sneak(c)>=3]
const gains=[
 [2,0,1,1],
 [0,2,1,1],
 [0,1,2,1],
 [0,1,0,2]
]
const signals=[
  'The school porter holds up an empty bread basket. The runner slows, reaching for his tally.',
  'The rope sellers pull a length of tarred hemp taut between two stalls. Anne goes under it without losing her hat. You have the width of the lane on her.',
  'The sweepers call out the number on the warrant. Sire turns to tell them they have the wrong form.',
  'At the first bleat Jem stops and counts the kids. While she counts them again you move in.',
  'Nobody says a word. A sheet of blue paper goes into the shop window, wet side out.',
  'One of your men swears he saw the whole thing. Gus has to stay and hear what it was.'
]
// The fourth starting road cannot always be closed even by four perfect moves.
// Forecast from the same terrain and skills used during the chase.
function strides(c){
  const skills=edges.map(fn=>Number(fn(c)))
  return gains.map(row=>row.map((n,i)=>n?n+skills[i]:0))
}
const turn=(t,i)=>(t.road+1+i+t.left)%4
function reach(table,t){
  if(!t.left)return 0
  return Math.max(...table[t.road].map((n,i)=>(i===t.last?0:n)+reach(table,{left:t.left-1,last:i,road:turn(t,i)})))
}
function chances(c,t){
  const best=reach(strides(c),t)
  if(t.gap<=best)return ''
  if(!t.cast&&t.gap<=best+2&&(seen(c,'rope')||seen(c,'wantedCord')))return 'You’ll need the loop at this pace.'
  return 'Out of reach on foot with this gear. Try a rope, a witness or lookouts at the next stop.'
}
const state=(f,j=f.hunt)=>f.traces[j]||{}
// A betrayal follows the hunter from one circuit to another. The prisons
// belong to gaol, but the petitions on its bridge belong to the common roll.
const unheard=f=>people.filter((p,i)=>state(f,i).broken&&!state(f,i).heard)
export function badWord(c){
  const names=unheard(c.f).map(p=>p.name)
  if(names.length)return 'Broken word · '+names.join(', ')+'. Others demand evidence before coming quietly. Reopen the hearing at the Hundredweight bridge.'
}
export function petitions(c,add){
  if(c.at!=='gaolSteps')return
  const f=c.f
  for(const [j,p] of people.entries()){
    const t=state(f,j)
    if(!t.broken||t.heard)continue
    const sum=t.broken==='hearing'?Math.floor(p.pay/2):0
    const act=offer(c,add,'Broken promises')
    act('petition'+j,'Stand surety for '+p.name,'Get the hearing you denied them. '+(sum?'Repay the extra '+sum+' coin. ':'')+'No letter or reward. Restore one trust in '+wards[p.issuer].name+'.',()=>{
      t.heard=true;influence(f,p.issuer,1)
      c.log('They call for the person who swore the first account. Your own name, three times. You stand up and tell the court which part you left out.\n\n'+p.clear+'\n\nThe clerk asks for a forwarding address. There is a noise from the public benches, a short unhappy laugh. Nobody gives you one.')
      c.mark('appeal'+j,'Went back to court for '+p.name)
    },{hours:t.evidence?3:8,cost:sum?{coin:sum}:{}})
  }
}
// A spare hour can finish the setup before the fugitive arrives.
export function signal(c,prev){
  const f=c.f,t=state(f)
  if(f.hunt<0||t.post!==hub(c)||!(prev<t.signal&&f.now>=t.signal))return
  c.log(f.now===t.signal?signals[f.hunt]+' Give chase now to start two closer.':'You missed the signal. The lookouts have gone home.')
}
const road=(f,j=f.hunt)=>{
  const p=people[j],t=state(f,j),h=f.now+(t.hurry||0),slot=Math.floor(h/p.speed)%p.path.length
  return {pos:p.path[slot],next:p.path[(slot+1)%p.path.length],remaining:p.speed-h%p.speed}
}
const informed=(c,j)=>state(c.f,j).evidence||state(c.f,j).seen||friends[j](c)||trail(c)>=3||c.wears('wantedStar')
const atCourt=(c,p)=>hub(c)===wards[p.issuer].seat||hub(c)==='court'
function report(c,j){
  const p=people[j],r=road(c.f,j)
  const exact=informed(c,j)
  return p.name+' · '+p.job+' · '+p.pay+' coin at '+place(c,wards[p.issuer].seat)+'. '+p.claim+'\n\n'+
    (exact?'Now at '+place(c,r.pos)+'. Next '+place(c,r.next)+' in '+r.remaining+'h.':'Patrol circuit, '+p.speed+'h per stop. ')+
    p.path.map(k=>place(c,k)).join(' → ')+'.'+
    (state(c.f,j).evidence?'\n\n'+p.clue:'\n\nInvestigate at '+place(c,p.site)+'. '+clues[j]+' can also help.')
}
export function lead(c){
  const f=c.f
  if(f.hunt<0)return ''
  const j=f.hunt,p=people[j],e=f.escort
  if(e)return p.name+' · '+(e.mode==='caught'?'in custody at '+place(c,wards[e.lock].seat):e.mode==='hide'?'hiding, bound for '+place(c,p.home):'in your custody for '+place(c,wards[p.issuer].seat))+(e.promised&&e.mode==='bound'?' · hearing promised'+(!state(f).evidence?', investigate at '+place(c,p.site):''):'')
  const r=road(f)
  if(hub(c)===r.pos)return p.name+' is here, moving in '+r.remaining+'h.'
  return p.name+' · '+(informed(c,j)?place(c,r.pos)+' for '+r.remaining+'h':'investigate at '+place(c,p.site))
}
export function huntScene(c){
  const f=c.f,j=f.hunt,p=people[j],e=f.escort,t=f.chase
  if(f.page!=='hunt')return
  if(j<0)return 'One live pursuit at a time. The fugitives follow circuits even when you’re away. Get a description, visit a witness or run them down yourself. Sworn prisoners travel openly. Hidden travellers risk capture on the second failed check.'
  if(e)return lead(c)+'. '+(e.mode==='hide'?'Seen '+e.seen+'/2. A refuge at the destination is enough to settle.':e.mode==='caught'?'Bail or call in a favour.':'The Last Court also accepts delivery.')+'\n\n'+p.reason+
    (state(f).evidence?'\n\n'+p.clue+' Present the evidence for a conditional discharge.':'\n\nInvestigate at '+place(c,p.site)+' before handing anyone over.')
  if(t)return p.name+' · distance '+t.gap+' · '+t.left+' moves left · last move '+(moves[t.last]||'none')+'. Next '+stations[t.road]+'. A repeated move earns nothing. Close to zero. '+chances(c,t)+'\n\n'+p.chase
  const watch=state(f)
  return report(c,j)+(road(f).pos===hub(c)?'\n\n'+p.face:'')+
    (watch.post===hub(c)&&watch.signal>f.now?'\n\nLookouts in place. Wait '+(watch.signal-f.now)+'h for the signal.':'')
}
function hold(c,mode,promised=false){
  const f=c.f,p=people[f.hunt]
  f.chase=null;f.escort={mode,seen:0,promised}
  c.log(p.reason+' '+(mode==='hide'?'You agree to make for '+place(c,p.home)+'.':'You turn up the collar of the coat to show the paper badge. Everyone who needs to see it does.'))
}
function scramble(c,add,p){
  const f=c.f,t=f.chase,act=offer(c,add,'Pursuit')
  const table=strides(c)
  for(const [i,m] of moves.entries()){
    const gain=i===t.last?0:table[t.road][i]
    const extra=gain>gains[t.road][i]
    const next=turn(t,i)
    act('pace'+i,m,'Close '+gain+' · next '+stations[next]+(extra?' · skill in use':''),()=>{
      t.gap-=gain;t.road=next;t.left--;t.last=i
      c.log(gain?['The laces go slack round your ankles. You run on the balls of your feet.','You take a quick word for the occasion and call it out. A lane opens up.','You put your hand on the corner and turn your whole weight against the stone.','You come to a dead stop with your back against a door. The hunter’s oldest trick.'][i]:'A moment lost. You nearly have to start again.')
      if(t.gap<=0){c.xp('wild',2);return hold(c,'bound')}
      if(!t.left)lose(c)
    },{hours:0})
  }
  if(!t.cast)act('lasso','Throw a loop','Close two, once per chase. Uses no move.',()=>{
    t.cast=true;t.gap-=2;c.log('A throw to the far side of a turning wheel. The spoke snags it on the way round.')
    if(t.gap<=0)hold(c,'bound')
  },{cost:seen(c,'wantedCord')?{wantedCord:1}:{rope:1},hours:0})
  act('break','Let them run on','The trail continues at the next stop.',()=>lose(c),{hours:0})
}
export function lose(c){
  const f=c.f
  if(!f.chase||f.hunt<0)return
  const t=state(f)
  t.hurry=(t.hurry||0)+people[f.hunt].speed;t.seen=true;f.chase=null
  c.log('You lose the chase. At least you know the run now. '+lead(c))
}
function finish(c,outcome,pay,log){
  const f=c.f,j=f.hunt,p=people[j]
  f.outcomes[j]=outcome;f.escort=null;f.hunt=-1;f.chase=null
  if(pay)c.give('coin',pay)
  c.log(log+(pay?' '+pay+' coin paid.':''))
  if(outcome==='shelter'){
    f.hosted.push(j);c.xp('heart',3);award(c,'haven','Kept a door open for fugitives','wantedLatch')
    if(f.hosted.length>=3)award(c,'line','Brought three fugitives to safety','wantedToken')
  }else{
    f.badges++;influence(f,p.issuer,2);risk(f,p.issuer,-3)
    award(c,'deputy','Took a living prisoner to court','wantedStar')
    if(f.badges>=3)award(c,'marshal','Sworn to three towns','wantedCloak')
    c.xp(outcome==='trial'?'lore':'blade',2)
  }
  if(Object.keys(f.outcomes).length===people.length){
    award(c,'six','Answered every notice on the door','wantedScale')
    c.log('The door is bare. Under the last poster a child has drawn the six faces and given them all alarming eyebrows. There is a place for a seventh.')
  }
}
function evidence(c,add){
  const f=c.f,p=people[f.hunt],t=state(f)
  if(t.evidence)return
  const useful=abilities[p.skill](c)>=3
  const act=offer(c,add,'The other account')
  if(friends[f.hunt](c))act('tip','Call in a corroborating witness',clues[f.hunt]+' will send the particulars here.',()=>{
    t.evidence=true;c.log(p.clue)
  })
  act('inquire',p.look,'At '+place(c,p.site)+'. '+p.skill+' and equipment 3 waives the gift.',()=>{
    t.evidence=true;c.log(p.clue);c.xp(p.skill,2)
  },{hours:2,cost:useful?{}:{[p.item]:1},disabled:hub(c)===p.site?'':'Visit '+place(c,p.site)})
}
function prisoner(c,add,p){
  const f=c.f,e=f.escort,t=state(f),act=offer(c,add,'In company')
  if(e.mode==='caught'){
    const favour=ally(c,1)||c.done('bar:silk')||c.done('spy:law0')||seen(c,'gaolSeal')
    act('bail','Get your passenger back','Orde, black silk, a visitor’s seal or the White charter cancels bail.',()=>{
      e.mode='hide';e.seen=0;c.log('The officer hands back the contents of two pockets one piece at a time. “See that you stay together this time.”')
    },{cost:favour?{}:{coin:4},disabled:hub(c)===wards[e.lock].seat?'':'Visit '+place(c,wards[e.lock].seat)})
    act('exchange','Offer a day in exchange','Work a day in exchange for your passenger. The district sends them here.',()=>{
      e.mode='hide';e.seen=0;c.log('The watch has more boots to polish than any army you have ever seen. The last one belongs to the person you came in for.')
    },{hours:12})
    return
  }
  const free=atCourt(c,p)?'':'Visit '+place(c,wards[p.issuer].seat)+' or the Last Court'
  const costOfWord='Lose local trust. Other fugitives will demand evidence before trusting you.'
  const breakWord=(promise,pay)=>{
    t.broken=promise;f.tags.betrayed=true
    finish(c,'cell',pay,p.cell)
    influence(f,p.issuer,-5)
    c.log('Someone in the queue writes down exactly what you promised '+p.name+'. By evening there’s a copy on the back of every notice. '+badWord(c))
  }
  if(e.mode==='bound'){
    act('handcuff',(e.promised?'Break your word · ':'')+'Collect '+p.pay+' coin on delivery',e.promised?costOfWord:'Leave the prisoner to the advertised proceedings.',()=>e.promised?breakWord('hearing',p.pay):finish(c,'cell',p.pay,p.cell),{disabled:free})
    act('hide','Break the seal and offer refuge','Breach of custody. Travel in hiding to '+place(c,p.home)+'.',()=>{
      e.mode='hide';issue(c,here(c),'Breaking an escort bond',1);c.log('You make a small cut in the red cord. One hard jerk will do it now. “We’ll have to look after each other.”')
    },{hours:0})
  }else{
    const local=hub(c)===p.home
    act('settle','Settle in '+place(c,p.home),'Use a local refuge or provide a coat. Lose the bounty and gain a friend.',()=>{
      finish(c,'shelter',0,p.refuge)
    },{cost:hiding(f,p.home)||c.done('spy:welcome')?{}:{cloth:1},disabled:local?'':'Reach '+place(c,p.home)})
    act('betray','Turn in your passenger','Earn half the price. '+costOfWord,()=>breakWord('shelter',Math.floor(p.pay/2)),{disabled:free})
  }
  if(t.evidence)act('truth','Offer evidence for conditional discharge','Receive half the bounty, clear one local complaint if there is one and gain a correspondent.',()=>{
    const x=f.cases.find(x=>x.ward===p.issuer)
    if(x){close(c,x,'The bench withdraws one local complaint.');open(f,'hunt')}
    finish(c,'trial',Math.ceil(p.pay/2),p.clear)
  },{disabled:free,hours:3})
}
export function hunt(c,add){
  const f=c.f,j=f.hunt,p=people[j],act=offer(c,add,'Bounty notices')
  if(j<0){
    people.forEach((q,k)=>{
      if(f.outcomes[k])return
      act('hunt'+k,q.name+' · '+q.pay+' coin',q.claim+' '+place(c,q.site)+' for evidence.',()=>{
        f.hunt=k;f.traces[k]??={}
        c.log(report(c,k))
      },{hours:0})
    })
    for(const [k,status] of Object.entries(f.outcomes)){
      const q=people[k],i=Number(k)
      if(status==='cell'||state(f,i).reply)continue
      const loc=status==='trial'?q.site:q.home
      act('letter'+k,'Collect a letter from '+q.name,'Held at '+place(c,loc)+'.',()=>{
        state(f,i).reply=true
        c.give(...q.gift);c.log(q.letter+' Received '+q.gift[1]+' × '+c.item(q.gift[0]).name+'.')
      },{disabled:hub(c)===loc?'':'Visit '+place(c,loc),group:'Old addresses'})
    }
    return
  }
  if(f.chase)return scramble(c,add,p)
  evidence(c,add)
  if(f.escort)return prisoner(c,add,p)
  const r=road(f),t=state(f)
  if(r.pos===hub(c)){
    const ready=t.signal===f.now&&t.post===hub(c)
    const gap=8+Number(j>=2)-Number(!!t.evidence)-Number(foot(c)>0)-(ready?2:0)
    const chase={gap,road:(j+f.now)%4,last:-1,left:4}
    act('run','Give chase','Distance '+gap+(ready?' with lookouts':'')+'. Four moves, no time passes. '+chances(c,chase),()=>{
      t.seen=true
      f.chase=chase
      delete t.signal;delete t.post
      c.log(p.chase)
    },{hours:0})
    if(t.evidence||heart(c)>=4){
      const disabled=!t.evidence&&unheard(f).length?'They’ve heard about your last promise. Investigate at '+place(c,p.site)+'.':''
      act('promise','Promise a hearing','Travel openly. Present evidence for half the bounty or break your word for full pay.',()=>hold(c,'bound',true),{disabled})
      act('protect','Offer shelter at '+place(c,p.home),'Travel in hiding. Risk a writ if the watch sees you.',()=>hold(c,'hide'),{disabled})
    }
  }
  if(!informed(c,j))act('find','Ask around for a description','Get live locations. Wild + sight 3 or a deputy’s star also works.',()=>{
    t.seen=true;c.log(p.face+' You will know that face next time.')
  },{cost:{bread:1}})
  if(p.path.includes(hub(c))&&r.pos!==hub(c)){
    const cycle=p.speed*p.path.length,elapsed=(f.now+(t.hurry||0))%cycle
    const hours=Math.min(...p.path.map((k,i)=>k===hub(c)?(i*p.speed-elapsed+cycle)%cycle:Infinity))
    act('waitfor','Wait here in ambush','On this circuit. When the next trip reaches you, give chase.',()=>{
      t.seen=true;c.log('You find a door with a covered entry and a good view of the road. There is a hollow in the stone from somebody else’s boots.')
    },{hours})
    if(hours>=2&&!(t.signal>f.now&&t.post===hub(c))){
      const local=hiding(f,hub(c))||f.trust[here(c)]>=3||friends[j](c)
      act('lookouts','Post lookouts and wait','Give chase immediately on the signal to start two closer. A refuge, trust 3 or a friendly witness covers the fee.',()=>{
        t.seen=true;t.signal=f.now+hours;t.post=hub(c)
        c.log('A few words with the stallholders. One stays out on the step to watch the road.')
      },{hours,cost:local?{}:{coin:2}})
    }
  }
  act('shelve','Take another notice','Keep every lead. Your quarry keeps moving.',()=>{
    f.hunt=-1;c.log('The nail is buried in paper. You borrow a pin to put the notice back.')
  },{hours:0})
}
