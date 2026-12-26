// House calls, neighbourhood decisions and personal advancement. All pair
// effects use the same undirected graph that chance meetings build up.
import {houses,places,age,alive,adults,person,residents,name,edge,kin,closeness,join,traits,bond,clamp,act,menu,oneOf,can,known,note,record,whereabouts,timeline,description,jobName,trades,jobs,founders,weatherNow} from './common.mjs'
import {vacancy,bedsFor,dependants,ready,compatible,engage,apart,wedding,work} from './sim.mjs'
import {recognition,tutors} from './identity.mjs'
import {rememberDate} from './diary.mjs'
const call=act('House calls')
const neighbours=act('Neighbours')
const labour=act('Lessons and work')
const chatter=act('At the door')
const tales={
  careful:['“I turned the calendar over in my sleep. Ever done that? Woke up a day late for everything.”','“You must come and see how I’ve got the sheets arranged. Each fold sits inside another like that.”','“I’ve put half my pay in the roof. It’s either the safest place in the house or the stupidest.”'],
  merry:['“They shut the inn windows at the high part. I suppose that’s something to do with the tune.”','“We told a fellow the whole village goes round the well once at noon. He waited till gone three.”','“I’ve found a little dance you can do sitting down. Shall I show you?”'],
  shy:['“I can tell by the way they close the gate who it is. You put a hand behind you to stop the bang.”','“I was up with the birds today. Didn’t know there were quite so many.”','“I keep meaning to go to the coast. I’ve got a little stone here someone brought me.”'],
  proud:['“What do you reckon this coat cost? Go on. Feel the collar.”','“They put me at the foot of the table. That was all right. I just took the meat with me.”','“There are plenty that would do it cheaper. You tell them I said good luck.”'],
  steady:['“There’s a half mile on the drovers’ road where you can’t hear a thing. Sometimes I turn round and do it twice.”','“You leave the gate as you found it. Unless there’s a child on it. Take them off first.”','“Old boots keep their shape if you stuff them with grain. Then you can feed the hens.”'],
  fierce:['“I used to pray for patience. Then I noticed it was always me doing the praying.”','“There’s a man at the quay owes me two teeth. I’ll know him by the sound he makes when he whistles.”','“They had a meeting to decide if I was invited to the next meeting. I went.”']
}
const quiet=['The little head rolls sideways in sleep. You put a flat hand against the warm cloth and feel the tiny ribs move.','A fist comes out of the blanket and opens like a flower. A whole bright button in it.','The child makes a soft clicking sound with the tongue. You discover after a while that you are doing it too.']
const kids=['“If you found a big pile of dead kings would you be allowed to keep the money in their pockets?”','“I’ve got a horse. It’s just that I can’t tell you where I keep it.”','“When it’s snowing in other countries, I think we ought to be told.”','“I covered up the hole with a leaf. There could be anything down there.”']
const first=(f,p)=>!p.spoken&&p.id<=16?founders[p.id-1][8]:age(f,p)<4?quiet[(f.day+p.id)%quiet.length]:age(f,p)<13?kids[(f.day+p.id)%kids.length]:tales[p.nature][(f.day+p.id)%3]
const reachable=(c,p)=>!whereabouts(c,p).endsWith('asleep')
export const selected=c=>person(c.f,c.f.focus)
export const addTalk=(c,add,p,fn)=>{
  const f=c.f
  if(!p)return
  if(!reachable(c,p)){
    const wait=Array.from({length:24},(_,i)=>i+1).find(i=>!whereabouts(c,p,c.hour+i).endsWith('asleep'))||1
    chatter(add,'wake','Come back when '+p.name+' is up','Wait here for '+wait+' hours.',()=>c.log('You do a few errands while the house stirs.'),{hours:wait})
    return
  }
  fn()
}
export function street(c){
  const f=c.f
  if(f.yard<0)return houses.slice(0,f.made.cottage?7:6).map((x,h)=>x+' · '+(residents(f,h).map(p=>p.name).join(', ')||'vacant')).join('\n')
  const h=f.yard
  const due=residents(f,h).filter(p=>p.due).map(p=>p.due)
  if(h===6&&f.bairn)due.push(f.bairn)
  return houses[h]+' · '+places[h]+'\n\n'+residents(f,h).map(p=>p.name+' · '+whereabouts(c,p)).join('\n')+
    due.map(day=>'\nBed reserved for day '+day+'.').join('')+'\nFree beds '+vacancy(f,h)+' · Roof damage '+f.damage[h]+'/4.'
}
export function houseCalls(c,add){
  const f=c.f
  if(f.yard<0){
    houses.slice(0,f.made.cottage?7:6).forEach((h,i)=>call(add,'yard'+i,h,residents(f,i).map(p=>p.name).join(', ')||'Vacant.',()=>{
      f.yard=i;c.log(places[i])
    }))
    call(add,'names','Find someone by name','Check age, occupation and current whereabouts.',()=>menu(c,'register','The list is in order of arrival.'))
    return
  }
  for(const p of residents(f,f.yard))select(c,add,p)
  if(f.damage[f.yard])repair(c,add,f.yard)
  call(add,'all','Go to another house','',()=>{f.yard=-1;c.log('You walk on down the row.')})
}
function select(c,add,p){
  const f=c.f
  call(add,'see'+p.id,p.name+' · '+age(f,p),jobName(p.trade)+' · '+whereabouts(c,p)+' · Trust '+p.trust+'.',()=>{
    f.focus=p.id;f.yard=p.h;f.mode='door';f.detail='';f.filter=0
    c.log((p.id<=16?houses[p.h]+' · ':'')+p.name+' is at '+whereabouts(c,p)+'.')
  },{group:houses[p.h]})
}
export function register(c,add){for(const p of alive(c.f))select(c,add,p)}
function repair(c,add,h){
  const f=c.f,strong=can(c,'craft','might')>=4
  const planks=[...new Set([...oneOf(c,'wood','wood'),...c.tagged('tile'),...c.tagged('slate')])].slice(0,4)
  if(!planks.length)planks.push('wood')
  for(const id of planks)call(add,'roof'+id,'Repair with '+c.item(id).name,strong?'Mend the whole roof.':'Mend two points. Craft + might 4 mends it all.',()=>{
    f.damage[h]=strong?0:Math.max(0,f.damage[h]-2);c.xp('craft',2)
    for(const p of residents(f,h))bond(p)
    note(c,'You pass the bucket back down from the roof of '+houses[h]+'. The people underneath can put their beds back in the right corners.')
  },{cost:{[id]:1},hours:3,group:'Storm damage'})
}
function family(f,p){
  const children=Object.values(f.people).filter(q=>q.parents.includes(p.id))
  const close=alive(f).filter(q=>q!==p&&Math.abs(closeness(f,p.id,q.id))>=2).sort((a,b)=>closeness(f,p.id,b.id)-closeness(f,p.id,a.id))
  const parents=p.parents.map(k=>name(f,k))
  if(p.otherParent)parents.push(p.otherParent)
  return [parents.length?'Parents · '+parents.join(', '):'',children.length?'Children · '+children.map(q=>q.name).join(', '):'',
    p.guardian?'Guardian · '+name(f,p.guardian):'',close.length?'Ties · '+close.slice(0,6).map(q=>q.name+' '+closeness(f,p.id,q.id)).join(', '):''].filter(Boolean).join('\n')
}
export function doorstep(c){
  const f=c.f,p=selected(c)
  if(!p)return 'You find the room unlocked. The bed has been stripped. Look in the family book for news.'
  const t=trades[p.trade]
  let text=p.name+' · '+houses[p.h]+'\n'+description(f,p)+' · Trust '+p.trust+'/12 · Savings '+p.money+' coin.\n'+family(f,p)
  if(p.keptTrade)text+='\nKeeps '+p.keptTrade.origin+'’s tools · one extra '+jobName(p.keptTrade.job)+' shift each week at work.'+(p.keptTrade.last?' Last supplied on day '+p.keptTrade.last+'.':'')
  if(f.detail==='trade')return text+'\n\n'+(p.study?'Learning '+jobName(p.study)+' · '+p.lessons+'/4.':'Choose a trade. The first lesson sets a new direction.')+' A pupil needs 4 lessons for an adult change or 2 before turning 18. A new course loses old lessons.'
  if(f.detail==='pair')return text+'\n\nInvite someone to share a task. Kin and children can build friendships. Unattached adults within eighteen years of each other can start courting at +5. A quarrel below +2 breaks a courtship, at −4 a marriage.'
  if(f.detail==='gift')return text+'\n\n'+p.name+' '+traits[p.nature][4]+'. Favourite gift · '+traits[p.nature][3]+'. Choose an offering from your pack.'
  if(f.detail==='move')return text+'\n\nA move changes the people they see most and can make room for children.'
  return text+'\n\nNow · '+whereabouts(c,p)+'\n'+timeline(c,p)+(t?'\n'+t[0]+' · '+t[2]+'–'+t[3]+'h at '+t[1]+'.':'')+(p.study?'\nStudying · '+jobName(p.study)+' '+p.lessons+'/4.':'')
}
function gifts(c,add,p){
  const f=c.f,favourite=traits[p.nature][3]
  const things=[...new Set([favourite,'bread','herb','cloth','salt','oil','ink','rope','wood',...['flower','art','luxury','fruit','toy','medicine','food','garment'].flatMap(k=>c.tagged(k))])].filter(id=>c.has(id))
  const page=f.filter||0
  if(!things.length)chatter(add,'empty','Check pockets','',()=>c.log('Empty. Try a favourite gift from Cloth Market.'))
  things.slice(page,page+6).forEach(id=>{
    const x=c.item(id),special=x.tags.includes('art')||x.tags.includes('luxury')||x.tags.includes('flower')&&p.nature==='shy'||x.tags.includes('toy')&&age(f,p)<18
    const n=id===favourite?3:special?2:1
    chatter(add,'offer'+id,'Give '+x.name,'+'+n+' trust. The gift stays here.',()=>{
      p.gift=f.day;bond(p,n);f.detail=''
      c.log(p.name+(age(f,p)<3?' watches the brightly wrapped bundle.':n===3?' looks at you with undisguised delight. “How did you know?”':n===2?' puts your gift in the good cupboard.':' makes a little show of refusing before taking it.'))
    },{cost:{[id]:1},disabled:p.gift===f.day?'Already gave a gift today':''})
  })
  if(things.length>6)chatter(add,'next','More gifts','Cycle through the things in your pack.',()=>{f.filter=page+6<things.length?page+6:0;c.log('You search the other pocket.')})
}
function friends(c,add,p){
  const f=c.f
  const xs=alive(f).filter(q=>q!==p)
  xs.sort((a,b)=>closeness(f,p.id,b.id)-closeness(f,p.id,a.id))
  const start=f.filter>=xs.length?0:f.filter
  for(const q of xs.slice(start,start+6)){
    const n=closeness(f,p.id,q.id)
    const status=kin(f,p,q)?'Family':p.mate===q.id?'Spouse':p.suit===q.id?'Courting':compatible(f,p,q)?'Possible courtship':'Friendship'
    neighbours(add,'tie'+q.id,q.name+' · '+n,status+'. '+age(f,q)+' · '+whereabouts(c,q)+'.',()=>{
      f.with=q.id;f.detail='visit';c.log('You ask after '+q.name+'.')
    })
  }
  if(xs.length>6)neighbours(add,'another','More neighbours','Cycle by strength of tie.',()=>{f.filter=start+6<xs.length?start+6:0;c.log('You turn the page.')})
}
function pair(c,add,p){
  const f=c.f,q=person(f,f.with)
  if(!q)return
  const x=p.id,y=q.id,n=closeness(f,x,y),id=edge(x,y)
  const spent=f.meet[id]===f.day
  const together=whereabouts(c,p)===whereabouts(c,q)
  const much=can(c,'heart','speech')>=4||p.nature===q.nature||together
  const response=(n,text)=>{
    join(f,x,y,n);f.meet[id]=f.day
    note(c,p.name+' and '+q.name+' '+text+' Tie '+closeness(f,x,y)+'.')
  }
  neighbours(add,'shared','Share a task with '+q.name,'Tie '+n+' → '+Math.min(12,n+(much?3:2))+'. Matching temperaments, same place or heart + speech 4 helps.',()=>{
    c.xp('heart');response(much?3:2,age(f,p)<12||age(f,q)<12?'build a little house under the stairs.':'stand at opposite ends of a long wet sheet. The first twist sends a fountain up between them.')
  },{disabled:spent?'Already together today':'',hours:together?1:2})
  if(age(f,p)>=18&&age(f,q)>=18){
    const good=can(c,'guile','stealth')>=4
    neighbours(add,'seed','Pass on an insult','Tie −3. '+(good?'Conceal your part.':'Lose 2 trust with each. Guile + stealth 4 hides it.'),()=>{
      if(!good){bond(p,-2);bond(q,-2)}
      c.xp('guile');response(-3,'eat in two different rooms. You know precisely which word did it.')
    },{hours:1,disabled:spent?'Already together today':''})
    if(compatible(f,p,q))neighbours(add,'match','Offer an introduction','Both must agree. Tie +5 and trust 1 with either. Four days to the wedding.',()=>{
      engage(f,p,q);c.log(q.name+' shakes the offered hand. At the door, a second time, with the hat off. Banns on day '+p.date+'.')
    },{disabled:n<5?'Needs a tie of 5':Math.max(p.trust,q.trust)<1?'Earn someone’s trust first':''})
    if(p.suit===q.id)neighbours(add,'bells','Host the wedding today','Bring the date forward. Tie 3 or more.',()=>{
      wedding(c,p,q);bond(p,2);bond(q,2)
      c.log('You hold the little ring while they say the words. So much care taken over the exact size of it, so little allowed for the shaking of hands.')
    },{cost:{bread:2},disabled:n<3?'They are having doubts':'',hours:2})
    if((p.suit===q.id||p.mate===q.id)&&n<1)neighbours(add,'separate','Help them separate','Both agree. End the relationship. No new matches for three weeks.',()=>{
      apart(f,p,q,'have parted by agreement');c.log('You sit with them while they make two piles of the things they own. In the middle, untouched, a little brass clock.')
    },{hours:2})
  }
  if(age(f,p)<18&&age(f,q)>=18&&!p.parents.some(k=>person(f,k))&&!p.ward)neighbours(add,'guardian','Ask '+q.name+' to take the child in','Set a guardian. Child moves in and shares the family name in the book.',()=>{
    p.guardian=y;p.h=q.h;p.parents.push(y);bond(p,2);join(f,x,y,4)
    note(c,q.name+' has taken responsibility for '+p.name+'. On the back of a door a new mark goes in, level with the top of a small head.',true)
  },{disabled:q.h!==p.h&&vacancy(f,q.h)<1?'No spare bed':q.trust<2?'Needs guardian trust 2':''})
  neighbours(add,'change','Choose another neighbour','',()=>{f.detail='pair';c.log('You look for another name.')})
}
function teaching(c,add,p){
  const f=c.f,y=age(f,p)
  jobs.forEach((k,i)=>{
    const [title,,, ,skill,,material,tag]=trades[k]
    const tool=oneOf(c,material,tag)[0]||material
    const mentor=alive(f).find(q=>q!==p&&(q.trade===k||q.last===k&&q.trade==='elder')&&q.trust>=2)
    const trade=tutors[c.job],show=trade?.[0]===k
    const amount=show||can(c,skill,skill==='craft'?'focus':skill==='lore'?'sight':skill==='heart'?'speech':'might')>=4||mentor||traits[p.nature][2]===k?2:1
    const studied=p.study===k?p.lessons:0
    if(k===p.trade)return
    labour(add,'teach'+k,title+' · '+(p.study===k?studied+'/4':'start'),'+'+amount+' lesson'+(amount===2?'s':'')+(show?' by demonstration':mentor?' with '+mentor.name:'')+'. '+trades[k][9],()=>{
      p.study=k;p.lessons=clamp(studied+amount,0,8);p.studied=f.day;c.xp(skill)
      c.log(p.name+' learns to work as a '+title+'. '+(show?trade[1]:trades[k][9]))
      if(y>=18&&p.lessons>=4){
        work(f,p,k,2);c.mark('career','Helped a neighbour start a new trade')
        c.log('You hear the thump of a sign going up over the door. '+p.name+' has changed trades.')
      }
    },{hours:2,cost:show?{}:{[tool]:1},group:i<5?'Apprenticeships':'Other trades',disabled:p.studied===f.day?'One lesson a day':''})
  })
}
function moving(c,add,p){
  const f=c.f,children=dependants(f,p),needed=bedsFor(p)+children.length
  for(let h=0;h<6;h++)if(h!==p.h){
    neighbours(add,'move'+h,houses[h],'Move '+p.name+(children.length?' with '+children.length+' children':'')+(p.due?' and reserve a bed for the baby':'')+'. '+vacancy(f,h)+' beds free.',()=>{
      p.h=h;for(const baby of children)baby.h=h
      f.yard=h;f.detail=''
      note(c,p.name+' has moved to '+houses[h]+'. It takes three trips with the handcart and one last trip for the cat.',true)
    },{hours:3,disabled:vacancy(f,h)<needed?'Needs '+needed+' free beds':''})
  }
}
export function doorActions(c,add){
  const f=c.f,p=selected(c)
  chatter(add,'list','Back to the register','',()=>menu(c,'register','You put the house key back on its hook.'))
  if(!p)return
  if(f.detail){
    chatter(add,'cancel','Back to '+p.name,'',()=>{f.detail='';c.log('You come back to the door.')})
    return ({gift:gifts,pair:friends,visit:pair,trade:teaching,move:moving})[f.detail](c,add,p)
  }
  rememberDate(c,add,p)
  addTalk(c,add,p,()=>{
    const y=age(f,p),bonus=can(c,'heart','speech')>=5
    chatter(add,'talk',y<4?'Sit by the cradle':'Talk to '+p.name,'Earn '+(bonus?2:1)+' trust. Once per day.',()=>{
      c.log(!p.spoken&&recognition(c,p)||first(f,p));p.spoken=f.day;bond(p,bonus?2:1);c.xp('heart')
    },{disabled:p.spoken===f.day?'Already talked today':'',hours:1})
    const detail=(key,label,hint,disabled='')=>chatter(add,key,label,hint,()=>{f.detail=key;f.filter=0;c.log(label+'.')},{disabled})
    detail('gift','Offer a gift','Favourite · '+traits[p.nature][3]+'.')
    if(y>=4)detail('pair','Arrange a visit','Build friendships, propose a match or sow a quarrel.')
    if(y>=10&&y<70)detail('trade','Teach a trade','One lesson a day. Skilled friends help.',p.trust<1?'Needs trust 1':'')
    if(y>=18&&!p.spouse)detail('move','Find another room','Move to a yard with space.',p.trust<3?'Needs trust 3':'')
    if(p.illness){
      const herb=oneOf(c,'herb','medicine')[0]||'herb'
      chatter(add,'nurse','Take a turn at the bedside','Clear sickness. Earn 2 trust.',()=>{
        p.illness=0;bond(p,2);c.xp('heart',2);c.log('You wash the cups and hang up a fresh cloth. They’ll be out of bed by dinner.')
      },{hours:2,cost:c.done('kin:rounds')||can(c,'lore','focus')>=5?{}:{[herb]:1}})
    }
    if(p.grief)chatter(add,'comfort','Keep company','Shorten mourning by three days.',()=>{
      p.grief=Math.max(0,p.grief-3);bond(p);c.log('You sit at the table with a newspaper between you. On the windowsill the stopped clock keeps very poor time.')
    },{hours:3})
    if(p.due&&!p.bundle){
      const blanket=oneOf(c,'cloth','bedding')[0]||'cloth'
      chatter(add,'bundle','Make a layette','A blanket gives the child a start in life and another half year.',()=>{
        p.bundle=blanket;bond(p,2);c.xp('craft',2);note(c,'You turn down the corner of the blanket for '+p.name+' and put a little stitched hare there. It has one blue eye.')
      },{cost:{[blanket]:1},hours:2})
    }
    if(p.end-f.day<=14&&!p.extra)chatter(add,'care','Arrange relief at home','Once only. Add 14 days, or 28 with heart + spirit 6 or a travelling surgery.',()=>{
      const days=c.done('kin:rounds')||can(c,'heart','spirit')>=6?28:14;p.extra=true;p.end+=days;bond(p,2)
      note(c,p.name+' agrees to a spell in the good room with the sun on the bed. A little more time. '+days+' days.',true)
    },{cost:{bread:1,herb:1},hours:3,group:'Last days'})
    if(p.trust>=3&&trades[p.trade]&&p.rank>=2&&p.coach!==f.day)labour(add,'learn','Work alongside '+p.name,'Learn '+trades[p.trade][4]+' and take home '+trades[p.trade][5]+'.',()=>{
      p.coach=f.day;c.xp(trades[p.trade][4],2);c.give(trades[p.trade][5]);c.log(trades[p.trade][9]+' Your hands ache but the work is good.')
    },{hours:3})
  })
}


