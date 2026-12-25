import {hiring,doubt} from './bias.mjs'
import {owed,atOdds} from './promise.mjs'
import {cast,friend,affection,label,traits,name,allowed,init,names,halls,newRecord} from './company.mjs'
import {aid,lessons,make,suppliers,capacity,bonus,items} from './skills.mjs'
import {past,witness,remember} from './voices.mjs'
import {hester,leadHester} from './hester.mjs'
import {nico,leadNico,crossing} from './nico.mjs'
import {sen,leadSen} from './sen.mjs'
import {lua,leadLua} from './lua.mjs'
import {glass,leadGlass} from './glass.mjs'
import {wedding,leads,ferry} from './wedding.mjs'
import {weather} from '../weather/climate.mjs'

function lead(c){
 const f=c.f,k=f.active,p=friend(f)
 if(k==='hester')return leadHester(p)
 if(k==='nico')return leadNico(p)
 if(k==='sen')return leadSen(p)
 if(k==='lua')return leadLua(c,p)
 if(leads[k])return leads[k][p.story]
 return leadGlass(k,p)
}
function canMeet(c,k){
 const defs=cast[k]
 if(!allowed(c,k)||k===c.f.active)return false
 if(c.f.roster[k])return halls.includes(c.at)||c.at===defs.meet||!defs.meet
 return defs.meet?c.at===defs.meet:true
}
function local(c){return names.filter(k=>canMeet(c,k))}
function leave(c){
 const f=c.f
 if(f.active)c.log(cast[f.active].stop)
 f.active=''
 f.page=''
 delete f.lesson
 delete f.ready
 delete f.until
 delete f.plan
}
function invitations(c,add){
 const f=c.f
 for(const k of local(c)){
   const person=cast[k],met=f.roster[k]
   add('take'+k,met?'Set out again with '+person.name:person.call||'Invite '+person.name+' along',{group:met?(person.meet?'Old friends':'Long ties'):'Meet a companion',hours:1,hint:person.work+'. '+traits(person.base)+'. '+(f.active?'Relieve '+name(c)+' and clear preparations.':'Travel together. You can part any time.')},()=>{
     leave(c)
     f.active=k
     f.roster[k]??=newRecord()
     f.page='story'
     c.log(met?person.back:hiring(c,k))
     if(!met)c.mark(k,'Set out with '+person.name)
   })
 }
 if(f.active)add('alone','Travel without a lead companion',{group:'Part for now',hours:0,hint:'End preparations and skill sharing. Meet again at a stopping place. Private relationships continue.'},()=>{
   leave(c)
 })
}
function menu(c,add,id,text,hint,line){
 add(id,text,{hours:0,group:'Together',hint},()=>{c.f.page=id;c.log(line||text+'.')})
}
function headings(c,add){
 const f=c.f,n=name(c),p=friend(f),x=cast[f.active],mem=past(c)
 menu(c,add,'story',n+'’s business',lead(c),lead(c))
 menu(c,add,'help','Ask for help','Use effort to work, heal or prepare for the next challenge.',n+' puts down the pack. “Where do we start?”')
 menu(c,add,'talk','Talk on the road',mem.length?'Tell '+n+' about '+mem.length+' past deeds.':'How you’re getting on, your travels and things unsaid.',n+' offers you a place to sit.')
 menu(c,add,'lessons','Trade lessons','Combine skills with another friend or spend memories for experience.','You get the notebooks out.')
 menu(c,add,'make','Make equipment together','Trade materials and effort for kit. Craft 2–5.',n+' finds a good clear patch of ground.')
 menu(c,add,'supplies','Send for supplies','Guile 1–5. Bring common goods here at a premium.','You reckon up what’s left.')
 menu(c,add,'meet','Change companions','Lead bonuses and shared lessons end on parting. Meet old friends at the inn or along the main roads.',local(c).length?'There’s a little time before you leave.':'No one else to meet here. Try the Fox and Firkin.')
}
function talk(c,add){
 const f=c.f,k=f.active,p=friend(f),v=cast[k]
 doubt(c,add)
 if(p.disagree){
  add('listen','Hear the objection · '+c.state.marks[p.disagree].title,{group:'Old trouble',hours:2,hint:'Set the matter to rest. Heart 3 restores extra trust.'},()=>{
    c.log(({
      'disgrace:accuse':c.state.flags.disgrace.swaps.some(x=>x.done&&!x.cleared)?'“You don’t need me to tell you what to do. If you want me to tell the other fellow, take me along. You can give it in your language and I’ll see they get it in theirs.”':'“I did notice you put it right. You see how long it takes. They’ll remember what you said the first time a good deal longer than the second.”',
      'sail:spoil':'“There was a woman came down to the water every morning. Her boy was on the list. I wish I’d been able to tell her what I knew.”',
      'lists:alone':'“You could go another hundred miles and never feel that pull on you again. All the same, when you turned round I should like you to think about who else is carrying the weight.”',
      'host:pupils':'“It was a game to them. It was a way of getting out of the house and having somebody to look up to. I know that’s how I got in.”',
      'silk:buyout':'“I know what they must have offered. I had the same thing once. I can still see the gentleman tapping the back of the envelope to make sure I knew there was a second sheet.”'
     })[p.disagree]+' You let the silence go on long enough for the pace of your breathing to fall together again.')
    if(p.moreObjections?.length)p.disagree=p.moreObjections.shift()
    else delete p.disagree
    affection(p,c.rank('heart')>=3?2:1)
  })
 }
 const pending=past(c)
 for(const key of pending.slice(0,5))add('past'+key,'Tell of “'+c.state.marks[key].title+'”',{hours:1,group:'Before we met',hint:'Hear a companion’s view and earn a memory. They may disagree.'},()=>remember(c,key,true))
 if(pending.length>5)add('tellall','Tell the whole story',{group:'Before we met',hours:4,hint:'Recall the next five past deeds together.'},()=>pending.slice(0,5).forEach(key=>remember(c,key,true)))
 if(!p.smile&&p.stops.length>=3)add('smile','Go a little way arm in arm',{group:'On the road',hint:'A good day. Gain 2 trust.'},()=>{p.smile=1;affection(p,2);c.log(v.laugh);c.xp('heart')})
 if(!p.oldFriend&&p.trust>=9&&p.stops.length>=6)add('oldFriend','Ask to be remembered',{group:'On the road',disabled:atOdds(p)||p.disagree?'Settle what’s still between you first.':'',hint:'Put a name in the book. Gain a memory and 3 Heart experience.'},()=>{
   p.oldFriend=1
   const place=c.place(p.stops[0]).name
   c.log('“If I’m the one who goes first,” you begin, and find the rest much harder than you’d expected. '+v.name+' can give you the hour you arrived at '+place+', the way you were dressed and an almost word-perfect account of what you said to one another the first night out.\n\n“I’ll tell them that. Would that do?”')
   p.insight=(p.insight||0)+1;c.xp('heart',3);c.mark('friend'+k,'Made a promise to '+v.name)
 })
 if(p.rested!==c.day)add('view','Take in the view together',{group:'On the road',hint:'First visit together at each place earns trust. Once daily. The weather matters.'},()=>{
   p.rested=c.day
   const w=weather(c),also=p.views?.includes(c.at)
   p.views??=[]
   if(!also){affection(p);p.views.push(c.at)}
   const line=w.heat?'You hold the shade steady for '+v.name+' and then take a turn sitting in it.':w.storm?'Once it’s clear neither of you is going to get any wetter you can settle down to enjoying the violence of it.':w.fog?'The furthest thing you can see is the end of the hand '+v.name+' holds out to measure the distance.':w.snow?'A white rim along the top of everything, no matter how narrow. You turn out your cuffs.':w.rain?'Little rivers elbow their way past your feet. You give the tributaries names.':w.frost?'By the time you get the frost off the ground there’s enough to fill a cup.':'You squeeze in together where you can both see to the greatest distance.'
   c.log(c.place(c.at).name+'. '+line+(also?' The second time you see a place you find out what you missed the first.':''))
   c.heal(3)
 })
 if(Object.keys(p.memory).length||p.returnDue||p.sorry||p.broke||p.hearing)add('look','Leaf through the travelling book',{group:'On the road',hours:0},()=>{
   const note=p.returnDue?'“'+p.promised+'” · '+({owed:'my turn next',late:'overdue',kept:'kept',mended:'made good, late'})[p.returnDue]+'.':''
   const row=p.sorry?'An apology · “'+p.sorry+'”':p.answer==='no'?'An unfinished argument about work.':''
   const record=p.statement?'You withdrew your words in front of Ida.':p.hearing?'A private apology · “'+p.hearing+'”':p.deaf?'You spoke for Nico in the mess kitchen.':''
   c.log(['On the road with '+v.name+' · '+p.stops.length+' places.',note,row,record,...Object.entries(p.memory).slice(-8).map(([id,h])=>'Day '+(1+Math.floor(h/24))+' · '+(c.state.marks[id]?.title||p.saw[id]||'A day together'))].filter(Boolean).join('\n'))
 })
}
export function actions(c,add){
 const f=c.f
 crossing(c,add);ferry(c,add)
 if(!f.active){
  if(f.page==='meet')invitations(c,add)
  else{
    if(!local(c).length)return
    const first=local(c)[0]
    add('meet',!f.roster[first]?'Talk to '+cast[first].name+(local(c).length>1?' and others':'')+' about travelling together':'Travelling companions',{hours:0,hint:'Choose whom to invite. You can take one lead companion at a time.'},()=>{
      f.page='meet'
      c.log('There’s room for one person to take the lead on the road. Those who’ve travelled with you before can meet you at the inn, at the main towns and along the high road.')
    })
    return
  }
 }else{
  const k=f.active,x=cast[k],p=friend(f)
  if(!f.page){
    add('with',x.name+' · '+f.reserve+' effort',{hours:0,hint:lead(c)},()=>{
      f.page='menu'
      c.log(x.name+' · '+label(p)+'. '+traits(bonus(c))+'. '+lead(c))
    })
    return
  }
  if(f.page==='menu')headings(c,add)
  else {
    if(f.page==='meet')invitations(c,add)
    if(f.page==='story')(leads[k]?wedding:({nico,hester,lua,sen})[k]||glass)(c,add)
    if(f.page==='help')aid(c,add)
    if(f.page==='make')make(c,add)
    if(f.page==='lessons')lessons(c,add)
    if(f.page==='supplies')suppliers(c,add)
    if(f.page==='talk')talk(c,add)
    menu(c,add,'menu','Back to '+x.name,'Help, personal business, supplies, lessons and travel.',x.name+' · '+traits(bonus(c))+'.')
  }
 }
 add('close','Close companion menu',{hours:0,group:'Together'},()=>{f.page='';c.log('Ready to move on.')})
}
export function scene(c){
 const f=c.f
 if(!f.active||!f.page)return
 const p=friend(f),x=cast[f.active]
 const header=x.name+' · '+x.work+' · '+label(p)+' ('+p.trust+'/12). '+traits(bonus(c))+'. Effort '+f.reserve+'/'+capacity(c)+' · '+(p.insight||0)+' memories.'+(p.broke?' A private row. Talk it over to restore advanced talents.':p.trust<5?' At 5 trust gain '+traits(x.later)+'.':'')+(f.until>c.hour?' '+f.plan+' · '+(f.until-c.hour)+'h.':'')
 const body=({story:lead(c),menu:lead(c),meet:'Change the lead at a meeting place or leave your companion to travel alone.',talk:(p.question&&!p.answer?p.words+'\n\n':'')+p.stops.length+' places together. At 3 and 6 places make time for a walk. Memories come from deeds witnessed or retold.',make:'Use ordinary materials or substitute materials from your pack. Craft two ranks above the job saves all fitting costs.',help:'Rest to refill effort. Every three Heart ranks add one. Preparations improve at ranks 4 and 7. A new plan replaces the last one.',supplies:'Guile reduces markups every two ranks. At 5 trust save one more coin. Guile 7 shortens the wait to 1 hour.',lessons:'Recruit another friend and reach 3 trust with each. Heart 3 copies their first talent. Heart 6 and Lore 4 copy both. Heart 8 and Lore 7 include advanced talents. A new lesson or a new lead replaces the last lesson. Lore 3 saves a memory, 6 saves ink.'})[f.page]
 return header+(owed(c)?'\n'+owed(c):'')+'\n\n'+body
}
export function journal(c){
 const f=c.f
 if(f.active)return name(c)+' · '+lead(c)+(friend(f).broke||friend(f).disagree?' There’s something to talk over.':'')+(owed(c)?' '+owed(c):'')
}
export function after(c,a,before){
 const f=c.f,k=f.active
 if(a.id.startsWith('bond:')&&before.at===c.at)return
 f.page=''
 if(!k)return
 if(!allowed(c,k)){
   leave(c)
   return
 }
 const p=friend(f)
 if(before.at!==c.at&&!p.stops.includes(c.at)&&p.stops.length<120)p.stops.push(c.at)
 if(a.id==='rest'){
   f.reserve=capacity(c)
   if(!p.night){p.night=1;c.log(cast[k].rest)}
   return
 }
 const id='!'+a.id
 const unseen=!p.memory[id]
 witness(c,a,before)
 if(unseen&&p.memory[id])p.saw[id]=a.label
}
export function defeat(c){
 if(c.f.active)c.log(cast[c.f.active].hurt)
}
export {init,items,bonus as bonuses}
