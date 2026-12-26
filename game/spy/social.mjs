import {influence,study,fingers,ally,grudge,price} from '../heist/ledger.mjs'
// The dry side of the baths. Deals, source relationships, counteroffers,
// fieldwork at real locations, and the three borrowed public lives.
import {powers,posts,agents,faces,postAt,ok,perk,raise,strain,fits,cool,flare,tension,boardLine,clout,room,wash} from './world.mjs'
import {deliver,free,transfer} from './network.mjs'

export const files=f=>f.sides.reduce((v,s)=>v+s.files,0)
export const boxes=f=>f.board.reduce((v,s)=>v+s.pouch.length,0)
export function spend(f,n){
 for(const s of f.sides){
   const used=Math.min(n,s.files)
   s.files-=used
   n-=used
 }
}
const job=(f,i)=>f.people[i]
const status=(f,i)=>{
 const a=job(f,i)
 if(!a.in)return 'Meet at '+posts[i].name
 if(a.home)return 'Retired. '+agents[i].perk
 if(a.held!==-1)return 'Held by '+powers[a.held].short
 const second=a.owed<0?'':a.exposed?' · Turned by '+powers[a.owed].short:' · Unexplained income'
 return 'Trust '+a.trust+'/3 · Strain '+a.stress+'/3'+second
}
export const lines=f=>f.sides.map((s,i)=>powers[i].short+' · Standing '+s.rep+' · '+clout(f,i)+' districts · '+s.files+' files'+(s.rank?' · '+powers[i].rank:'')).join('\n')
const pension=f=>f.sides[1].rank?0:perk(f,1)?1:3
const self=f=>faces[f.face].name+' · Suspicion '+f.doubt[f.face]+'/5'
const memory=f=>f.board.flatMap((b,i)=>b.clue?[posts[i].name]:[])

export function offices(c){
 const f=c.f
 if(c.at===room){
   const face=faces[f.face]
   return [self(f)+'. '+face.old,face.skill,'Memories recovered · '+(memory(f).join(', ')||'none')+'. '+(f.graft<0?'Fit one district memory for an extra safe territory.':'Borrowed familiarity · '+posts[f.graft].name+'.'),
    f.challenged?face.question:''].filter(Boolean).join('\n\n')
 }
 if(c.at===wash){
   const x=[self(f)+' · '+tension(f)+' · '+boxes(f)+' files outside.',lines(f)]
   if(f.page==='staff'){
     if(f.selected<0)x.push(agents.map((a,i)=>a.name+' · '+status(f,i)).join('\n'))
     else{
       const i=f.selected,a=agents[i],s=f.people[i]
       x.push(a.name+' · '+status(f,i)+' · Loyal to '+powers[a.side].short+'. '+a.skill)
       if(!s.favour&&!s.home)x.push(a.plea)
     }
   }
   if(f.page==='office'&&f.selected>=0){
     const a=powers[f.selected]
     x.push(a.portrait+' '+a.tactic,a.cause+' '+a.office.replace('6 coin',price(c,6)+' coin'))
   }
   if(f.page==='files')x.push(posts.map((p,i)=>boardLine(f,i)+' · '+c.place(p.place).name).join('\n'))
   return x.join('\n\n')
 }
 const i=postAt(c)
 if(i>=0&&f.active&&f.field){
   const d=f.board[i]
   if(d.pouch.length||!d.clue||!f.people[i].in||d.noise>=2)return boardLine(f,i)+' · '+self(f)+'. '+posts[i].box
 }
}

export function identity(c,add){
 const f=c.f,i=f.face,x=faces[i]
 const title='Changing rooms'
 if(f.challenged){
   x.answers.forEach((ans,n)=>add('reply'+n,ans,{group:'A stranger knows you'},()=>{
     f.challenged=false
     if(n===x.right){
       f.verified[i]=true
       f.doubt[i]=Math.max(0,f.doubt[i]-2)
       c.log(x.yes+' The life fits. Suspicion drops by two.')
       c.xp('heart')
       if(f.verified.every(Boolean))c.mark('many','Lived three other lives convincingly')
     }else{
       c.log(x.no)
       strain(c,2)
     }
   }))
   return
 }
 faces.forEach((a,n)=>{
   if(n!==i&&n!==f.lost)add('wear'+n,'Wear '+a.name+' · '+f.doubt[n]+'/5',{group:title,hint:a.job+'. '+a.skill},()=>{
     f.face=n
     c.log(a.old)
   })
 })
 if(f.doubt[i])add('rinse','Rinse the borrowed life',{group:title,hours:4,hint:'Clear suspicion for this life. Lose its recognition and fitted memory.'},()=>{
   f.doubt[i]=0
   f.verified[i]=false
   f.graft=-1
   c.log('A smell of wet wool. The last few days float to the surface. A girl takes them away in a little net.')
 })
 if(!f.verified[i]&&fits(f,i)){
   add('papers','Read the previous tenant’s letters',{group:title,hours:2},()=>c.log(x.hint))
   add('pass','Go out among old friends',{group:title,hint:'Answer a question about your past. Failure adds 2 suspicion.'},()=>{
     f.challenged=true
     c.log(x.question)
   })
 }
 if(f.verified[i]&&fits(f,i)&&c.hour>=f.nextPay[i])add('salary','Draw '+x.name+'’s pay',{group:title,hint:x.gift+' +1 suspicion. Once per day.'},()=>{
   f.nextPay[i]=c.hour+24
   if(i===0)c.give('coin',5)
   if(i===1){c.give('salt',2);c.give('rope')}
   if(i===2)c.give('iron',2)
   c.log('The paymaster looks at your hands, then at the signature on the voucher. He signs underneath it.')
   strain(c)
 })
 f.board.forEach((d,n)=>{
   if(d.clue&&f.graft!==n)add('fit'+n,'Remember '+posts[n].name,{group:'Borrow a memory',hint:'Treat this drop as friendly for personal jobs. Replaces the last memory.'},()=>{
     f.graft=n
     c.log(posts[n].recall)
   })
 })
}

function person(c,add,i){
 const f=c.f,a=f.people[i],s=agents[i],group=s.name
 if(a.home){
   add('visit','Visit '+s.name,{group},()=>c.log(s.home+' '+s.perk))
   return
 }
 if(!a.in){
   add('letter','Write to '+s.name,{group,hours:6,hint:'Recruit by post. Starts with one trust, or two with heart + speech 4. Visit '+c.place(posts[i].place).name+' to meet in person.'},()=>{
     a.in=true;a.trust=influence(c)>=4?2:1
     c.log(s.intro+' In the lower margin a note in another hand reads, “Can you vouch for this person?”')
   })
   return
 }
 if(a.order||f.due)return
 if(a.held!==-1){
   add('bail','Post surety for '+s.name,{group,cost:{coin:ally(c,1)?1:influence(c)>=4?2:4}},()=>free(c,i))
   if(c.done('wanted:deputy')||a.held===0&&f.sides[0].rank||c.done('bar:silk')||c.done('heist:trial'))add('writ','Serve a writ of release',{group,hint:'Use your influence with the court.'},()=>free(c,i))
   add('exchange','Substitute a false prisoner',{group,hours:8,hint:'Release the prisoner. Leave your cover at maximum suspicion.'},()=>{
     strain(c,5)
     free(c,i)
   })
   return
 }
 if(a.owed>=0){
   if(!a.exposed)add('audit','Open the pay packet',{group,hours:study(c)>=3?0:3},()=>{
     a.exposed=true
     c.log('Two sets of books. One is in '+powers[a.owed].rival+'’s own hand. On the date of your first meeting there is a little star.')
   })
   else{
     add('forgive','Buy back the second contract',{group,hours:4,hint:'Costs one file of any colour. Stop the leaks. +1 trust.',disabled:!files(f)?'No files in hand.':undefined},()=>{
       spend(f,1)
       a.owed=-1;a.exposed=false
       a.trust=Math.min(3,a.trust+1)
       c.log('In the steam the page goes limp and the letters drift off it like tadpoles. “How much of it was true?” you ask. “Except the part about the money? All of it.”')
     })
     add('turn','Feed a false address',{group,hint:'Fool the sponsor. Their hunter misses one watch. The source disappears into custody.'},()=>{
       const h=a.owed
       f.rivals[h].benched=true
       a.held=h;a.owed=-1;a.exposed=false
       a.trust=0
       c.log('A man stands waving at the wrong window. A long three hours later, two others come to take '+s.name+' away.')
       c.mark('double','Turned an agent against a second master')
     })
   }
 }
 if(a.trust<3||a.stress>0)add('supper','Share a quiet supper',{group,cost:{bread:1},hint:'Restore one trust and remove all strain.'},()=>{
   a.trust=Math.min(3,a.trust+1)
   a.stress=0
   c.log('First you talk about the people you miss. The second half of the meal is taken up with the ones you’re glad to see the back of.')
 })
 if(!a.favour){
   add('kind','Stand by '+s.name,{group,hours:4,hint:'Spend one '+c.item(s.gift).name+'. Full trust. Opens retirement.',cost:{[s.gift]:1}},()=>{
     a.trust=3;a.favour='kind'
     c.log(s.soft)
     c.xp('heart',2)
   })
   add('hard','Sell the opportunity',{group,hint:'Earn 8 coin. Lose all trust. The source will take a second contract.'},()=>{
     a.trust=0;a.favour='hard'
     a.owed=s.side;a.exposed=true
     c.give('coin',8)
     c.log(s.hard)
   })
 }
 if(a.favour&&a.trust===3&&a.owed<0)add('retire','Settle a pension',{group,hint:'Permanently lose this operative. '+s.perk},()=>{
   a.home=true
   if(i===5)for(const b of f.people)if(b.owed>=0)b.exposed=true
   c.log(s.home+' '+s.perk)
   if(f.people.filter(b=>b.home).length>=3)c.mark('retired','Brought three sources safely into retirement')
 })
}

function sponsor(c,add,i){
 const f=c.f,p=powers[i],s=f.sides[i],group=p.name
 const fileOK=fits(f,i)||s.rep>=1||s.rank
 if(!fileOK)add('audience','Obtain a visitor’s ticket',{group,hours:5,hint:'Restore access with one day’s worth of paperwork.'},()=>{
   s.rep=1
   c.log('You take a number. The usher hands you a pencil to cross out the names of everyone who hasn’t survived the wait.')
 })
 if(!fileOK)return
 f.sides.forEach((other,k)=>{
   if(i===k||!other.files)return
   add('sell'+k,'Trade a '+powers[k].short+' file',{group,hint:price(c,6)+' coin. +2 standing here, −1 with the victim. +1 tension.'},()=>{
      other.files--
      c.give('coin',price(c,6))
      raise(c,i,2);raise(c,k,-1);flare(f)
      c.log(p.rival+' reads to the bottom of the page, then again from the bottom up. “Is this the only copy?”')
   })
 })
 if(s.files)add('bury','Return a stolen file',{group,hint:'Burn a file about this office. +1 standing. Reduce tension by 3.'},()=>{
   s.files--
   raise(c,i,1)
   cool(f,3)
   c.log('You put the page back exactly where it came from. In the morning an unsigned note thanks you for your discretion.')
 })
 if(!f.due&&s.rep>=2)add('steer','Direct the hunt',{group,hint:'Spend 2 standing. Send the hunter to the site you choose next.'},()=>{
   f.page='steer'
   c.log('“And where exactly was this sighting?”')
 })
 if(!s.rank)add('rank','Accept office · '+p.rank,{group,disabled:s.rep<4?'Need four standing.':undefined,hint:p.office},()=>{
   s.rank=true
   c.log(p.deal)
   c.mark('rank'+i,'Appointed '+p.rank)
   if(f.sides.every(z=>z.rank))c.mark('all','Drew a salary from all three services')
 })
 if(!s.law)add('mandate','Secure '+p.mandate,{group,hint:p.edict+' Earn 18 coin. Stand down the hunter for a watch.',disabled:s.rep<6||clout(f,i)<3?'Need six standing and three districts.':f.due?'Wait for the runners.':undefined},()=>{
   s.law=true
   f.rivals[i].benched=true
   cool(f,3)
   c.give('coin',18)
   c.log(p.edict)
   c.mark('law'+i,p.mandate)
 })
}

export function reception(c,add){
 const f=c.f,group='Service counter'
 const back=()=>{f.page='home';f.selected=-1}
 if(f.page!=='home')add('home','Back to the counter',{group,hours:0},()=>{
   back()
   c.log('You put the little service bell under a towel.')
 })
 if(f.page==='staff'){
   if(f.selected!==-1)person(c,add,f.selected)
   agents.forEach((a,i)=>{
     if(i!==f.selected)add('agent'+i,a.name+' · '+a.title,{hours:0,group:'Source book',hint:status(f,i)},()=>{
       f.selected=i
       c.log(a.intro)
     })
   })
   return
 }
 if(f.page==='steer'&&!f.due){
   const i=f.selected
   posts.forEach((p,k)=>add('direct'+k,'Send to '+p.name,{group,hours:0,hint:boardLine(f,k)},()=>{
     f.rivals[i].to=k
     f.rivals[i].benched=false
     raise(c,i,-2)
     f.page='office'
     c.log(powers[i].rival+' pins the address to a lapel. “If this is a joke I’ll find out where you live.”')
   }))
   return
 }
 if(f.page==='office'||f.page==='steer'){
   if(f.selected!==-1)sponsor(c,add,f.selected)
   powers.forEach((a,i)=>{
     if(i!==f.selected)add('office'+i,'Visit '+a.rival,{group:'Visitors',hours:0,hint:a.office.replace('6 coin',price(c,6)+' coin')},()=>{
       f.page='office';f.selected=i
       c.log(a.hello)
     })
   })
   return
 }
 for(const [page,title,hint] of [
   ['staff','Open the source book','Recruit, free, rest or retire your people.'],
   ['office','Receive the three services','Sell files, earn rank and move hostile patrols.'],
   ['files','Locate dead drops','Check the six locations and collect by runner.']
 ]){
   if(f.page===page)continue
   add(page,title,{group,hours:0,hint},()=>{
      f.page=page;f.selected=-1
      c.log(hint)
   })
 }
 if(boxes(f)){
   const cost=c.has("spyBlue")?0:pension(f)
   add('run','Collect all '+boxes(f)+' files',{group,hours:3,cost:cost?{coin:cost}:{},hint:'A runner visits every dead drop.'},()=>{
     f.board.forEach((_,n)=>deliver(f,n))
     c.log('The runner hangs six pairs of stockings over a pipe in the drying room. Letters rustle as the feet come off.')
   })
 }
 if(f.page==='files')add('mute',f.field?'Suspend field work':'Resume field work',{group,hours:0,hint:'Hide or show spy actions in public places.'},()=>{
   f.field=!f.field
   c.log(f.field?'You open the field book again.':'You put the field book away.')
 })
 if(f.news.length)add('news','Read the district gazette',{group,hours:0},()=>c.log(f.news.join('\n')))
}
export function field(c,add){
 const f=c.f,i=postAt(c)
 if(i<0||!f.active||!f.field)return
 const p=posts[i],x=f.board[i],a=f.people[i],s=agents[i],group='Dead drop · '+p.name
 if(!a.in)add('meet'+i,'Meet '+s.name,{group,hint:s.skill},()=>{
   a.in=true
   c.log(s.intro)
 })
 if(!x.clue)add('memory'+i,p.find,{group,hours:2,hint:'Recover a memory for the changing room.'},()=>{
   x.clue=true
   c.log(p.recall)
   c.xp('lore')
   if(f.board.every(d=>d.clue))c.mark('album','Recovered all six rooms of memory')
 })
 if(x.pouch.length)add('collect'+i,'Empty the drop',{group,hint:p.box+' Collect '+x.pouch.length+' files.'},()=>{
   const haul=powers.flatMap((h,k)=>{
     const count=x.pouch.filter(n=>n===k).length
     return count?[count+' '+h.short+(count===1?' file':' files')]:[]
   })
   deliver(f,i)
   c.log(p.card+' Collected '+haul.join(', ')+'.')
 })
 if(x.noise>=2)add('clear'+i,'Sweep for observers',{group,hours:3,hint:'Clear all noise here. No patrol movement.'},()=>{
   x.noise=0
   c.log('You spot a man carrying a package addressed to the house behind him. You help him find it.')
 })
 const extra=(fits(f,x.owner)||f.graft===i?0:1)+Number(grudge(c,2))-Number(fingers(c)>=5)
 if(f.doubt[f.face]<5&&x.noise<4)add('copy'+i,'Make a private copy',{group,hours:2,hint:'Take one '+powers[x.owner].short+' file in hand. +'+(1+extra)+' suspicion, +2 noise.'},()=>{
   f.sides[x.owner].files++
   x.noise=Math.min(4,x.noise+2)
   c.log(p.task+' '+p.card)
   strain(c,1+extra)
   c.xp('guile')
 })
}
