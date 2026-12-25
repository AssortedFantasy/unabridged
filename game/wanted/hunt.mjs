import {ally} from '../heist/ledger.mjs'
import {people} from './posters.mjs'
import {wards,hub,here,ward,place,hiding,offer,open,award,heart,sneak,work,fight,foot,study,trail,seen,influence,risk,issue} from './law.mjs'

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
const state=(f,j=f.hunt)=>f.traces[j]||{}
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
  if(e)return p.name+' · '+(e.mode==='caught'?'in custody at '+place(c,wards[e.lock].seat):e.mode==='hide'?'hiding, bound for '+place(c,p.home):'in your custody for '+place(c,wards[p.issuer].seat))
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
  if(t)return p.name+' · distance '+t.gap+' · '+t.left+' moves left · last move '+(moves[t.last]||'none')+'. Next '+stations[t.road]+'. A repeated move earns nothing. Close to zero.\n\n'+p.chase
  return report(c,j)+(road(f).pos===hub(c)?'\n\n'+p.face:'')
}
function hold(c,mode){
  const f=c.f,p=people[f.hunt]
  f.chase=null;f.escort={mode,seen:0}
  c.log(p.reason+' '+(mode==='hide'?'You agree to make for '+place(c,p.home)+'.':'You turn up the collar of the coat to show the paper badge. Everyone who needs to see it does.'))
}
function scramble(c,add,p){
  const f=c.f,t=f.chase,act=offer(c,add,'Pursuit')
  for(const [i,m] of moves.entries()){
    const extra=Number(edges[i](c)&&gains[t.road][i]>0)
    const gain=i===t.last?0:gains[t.road][i]+extra
    const next=(t.road+1+i+t.left)%4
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
  if(e.mode==='bound'){
    act('handcuff','Collect '+p.pay+' coin on delivery','Leave the prisoner to the advertised proceedings.',()=>finish(c,'cell',p.pay,p.cell),{disabled:free})
    act('hide','Break the seal and offer refuge','Breach of custody. Travel in hiding to '+place(c,p.home)+'.',()=>{
      e.mode='hide';issue(c,here(c),'Breaking an escort bond',1);c.log('You make a small cut in the red cord. One hard jerk will do it now. “We’ll have to look after each other.”')
    },{hours:0})
  }else{
    const local=hub(c)===p.home
    act('settle','Settle in '+place(c,p.home),'Use a local refuge or provide a coat. Lose the bounty and gain a friend.',()=>{
      finish(c,'shelter',0,p.refuge)
    },{cost:hiding(f,p.home)||c.done('spy:welcome')?{}:{cloth:1},disabled:local?'':'Reach '+place(c,p.home)})
    act('betray','Turn in your passenger','Earn half the price. Local witnesses will remember.',()=>{
      finish(c,'cell',Math.floor(p.pay/2),p.cell);influence(f,p.issuer,-5)
      f.tags.betrayed=true
    },{disabled:free})
  }
  if(t.evidence)act('truth','Offer evidence for conditional discharge','Receive half the bounty, clear one local complaint if there is one and gain a correspondent.',()=>{
    const x=f.cases.find(x=>x.ward===p.issuer)
    if(x){
      f.cases=f.cases.filter(y=>y!==x)
      if(f.selected===x.id)f.selected=f.cases[0]?.id||0
      c.log('The bench withdraws your writ for '+x.title+'.')
    }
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
    act('run','Give chase','Four moves to catch up. No time passes during the chase.',()=>{
      t.seen=true
      f.chase={gap:8+Number(j>=2)-Number(!!t.evidence)-Number(foot(c)>0),road:(j+f.now)%4,last:-1,left:4}
      c.log(p.chase)
    },{hours:0})
    if(t.evidence||heart(c)>=4){
      act('promise','Promise a hearing','Ask the fugitive to come quietly. You decide the outcome at court.',()=>hold(c,'bound'))
      act('protect','Offer shelter at '+place(c,p.home),'Travel in hiding. Risk a writ if the watch sees you.',()=>hold(c,'hide'))
    }
  }
  if(!informed(c,j))act('find','Ask around for a description','Get live locations. Wild + sight 3 or a deputy’s star also works.',()=>{
    t.seen=true;c.log(p.face+' You will know that face next time.')
  },{cost:{bread:1}})
  const offset=p.path.findIndex(k=>k===hub(c))
  if(offset>=0&&r.pos!==hub(c)){
    const hours=(offset*p.speed-(f.now+(t.hurry||0))%(p.speed*p.path.length)+p.speed*p.path.length)%(p.speed*p.path.length)
    act('waitfor','Wait here in ambush','On this circuit. When the next trip reaches you, give chase.',()=>{
      t.seen=true;c.log('You find a door with a covered entry and a good view of the road. There is a hollow in the stone from somebody else’s boots.')
    },{hours})
  }
  act('shelve','Take another notice','Keep every lead. Your quarry keeps moving.',()=>{
    f.hunt=-1;c.log('The nail is buried in paper. You borrow a pin to put the notice back.')
  },{hours:0})
}
