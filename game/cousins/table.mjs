import {decks,gifts,tempers,kin,who,names} from './kin.mjs'
import {rows,dispute,pairName} from './rows.mjs'
import {gossip,spread,whisper} from './birthday.mjs'

export const ids=kin.map(k=>k.i)
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
export const initialFamily=()=>({
  name:'',page:'',deck:0,focus:0,round:0,trust:ids.map(()=>0),bonds:{},confided:[],settled:{},
  seats:[],spoon:-1,visits:[],sponsor:{},career:{},keep:false
})
export const nurse=(f,i,by=1)=>f.trust[i]=clamp(f.trust[i]+by,0,5)
export const key=(a,b)=>Math.min(a,b)+'/'+Math.max(a,b)
export const tie=(f,a,b)=>f.bonds[key(a,b)]??(dispute(a,b)?-2:kin[a].deck===kin[b].deck?1:0)
export const change=(f,a,b,by)=>{
  const r=dispute(a,b)
  return f.bonds[key(a,b)]=clamp(tie(f,a,b)+by,-3,r&&!f.settled[r.i]?-1:3)
}
export const skilled=(f,i,g)=>kin[i].talent===g||(f.career[i]===2&&kin[i].wants===g)
export const giftsOf=(f,i)=>gifts.filter((g,j)=>skilled(f,i,j)).join('+')
export const relation=v=>['enemies','feud','frost','strangers','friendly','close','inseparable'][v+3]
const adjacent=seats=>seats.slice(1).map((b,j)=>[seats[j],b])
const pairTalk=[
  ['produce the same dirty joke in chorus, down to the tiny pause after “allow me”','decide to take the dog fishing together. Neither has a dog','make room for each other with their elbows in perfect time','keep looking up in surprise at the things they have in common'],
  ['take opposing sides in a dispute about how much is a pinch','pass the bread round the long way','discover that they have both been promised the same funeral plot','refuse to acknowledge that anybody has said anything at all']
]
const signed=n=>n>0?'+'+n:''+n
const talentLine=(f,i)=>[giftsOf(f,i),tempers[kin[i].temper]].join(', ')
export const open=(f,page)=>{f.page=page}
export const see=(f,i)=>{f.focus=i;f.deck=kin[i].deck;open(f,'visit')}
const sauce=c=>c.has('bread')?'bread':c.state.bag.feastLunch?'feastLunch':'bread'
const polite=c=>c.rank('heart')>=4||c.state.bag.wheelPlate||c.state.bag.sailScarf||c.job==='house'

// Use one pure projection for every part of the dinner, including new introductions.
export function project(c,toast=false,seats=c.f.seats,spoonAt=c.f.spoon){
  const f=c.f
  const pairs=adjacent(seats).map(([a,b],j)=>{
    const r=dispute(a,b),old=tie(f,a,b)
    const bad=Math.abs(kin[a].temper-kin[b].temper)===2
    const spoon=spoonAt===j
    const row=r&&!f.settled[r.i]
    const d=spoon?2:toast?1:old<0||(!old&&bad)?-1:1
    return {a,b,j,old,row,next:Math.min(row?-1:3,Math.max(-3,old+d))}
  })
  const pledges=[],peace=[]
  for(const i of seats){
    if(f.sponsor[i]!=null||f.trust[i]<1)continue
    const teacher=pairs.filter(p=>p.next>0&&(p.a===i||p.b===i))
      .map(p=>p.a===i?p.b:p.a).find(j=>(f.launch==='school'||f.parties[j]||kin[i].deck!==kin[j].deck)&&skilled(f,j,kin[i].wants))
    if(teacher!=null)pledges.push([i,teacher])
  }
  for(let j=1;j<seats.length-1;j++){
    const a=seats[j-1],b=seats[j+1],m=seats[j],r=dispute(a,b)
    if(r&&!f.settled[r.i]&&r.pair.every(i=>f.confided.includes(i))&&f.trust[m]>=1&&pairs[j-1].next>0&&pairs[j].next>0)
      peace.push([r,m])
  }
  return {pairs,pledges,peace}
}
function preview(c,toast=false,seats=c.f.seats){
  const {pairs,pledges,peace}=project(c,toast,seats)
  return [
    pairs.map(({a,b,next})=>who(a)+'/'+who(b)+' '+signed(next)).join(' · '),
    pledges.length?'Wishes ready for '+pledges.map(([i])=>who(i)).join(', '):'',
    peace.length?'Peace for '+peace.map(([r])=>pairName(r)).join(', '):''
  ].filter(Boolean).join('. ')
}
function finishRow(c,r,ending){
  const f=c.f
  f.settled[r.i]=ending
  const [a,b]=r.pair
  f.bonds[key(a,b)]=ending===1?2:0
  if(ending===1){
    nurse(f,a);nurse(f,b);c.xp('heart',3)
  }else{
    const lead=r.pair[ending-2],other=a===lead?b:a
    nurse(f,lead,-2);nurse(f,other,2);c.xp('guile',3)
    for(const i of ids)if(!r.pair.includes(i))change(f,other,i,1)
  }
  c.log(r.end[ending-1])
  c.mark('row'+r.i,ending===1?'Made peace over '+r.name.toLowerCase():'Made a scandal of '+r.name.toLowerCase())
  if(rows.every(row=>f.settled[row.i])){
    c.give('cousinsCloth')
    c.mark('peace','Cleared the four old quarrels aboard the Aunt')
    c.log('They lay a wide square of linen over your shoulders and lower one corner to conceal your blushes. You keep Em’s wedding cloth.')
  }
}

function serve(c,toast){
  const f=c.f,s=f.seats,{pairs,pledges,peace}=project(c,toast)
  const reach=spread(c,toast)
  const head=s[0],k=kin[head]
  ++f.round
  c.log('Supper '+f.round+'. '+who(head)+(toast?' carves the pudding. ':' ladles out the onion soup. ')+who(s.at(-1))+' says grace, a little late.')
  for(const i of s)nurse(f,i)
  for(const {a,b,next,old,row} of pairs){
    f.bonds[key(a,b)]=next
    c.log(who(a)+' and '+who(b)+' '+(row?'fight about '+dispute(a,b).name.toLowerCase():c.pick(pairTalk[Number(next<1)]))+'. '+relation(old)+' → '+relation(next)+'.')
  }
  for(const [i,t] of pledges){
    f.sponsor[i]=t
    c.log(who(t)+' takes '+who(i)+' on. Visit '+who(i)+' to see how the first lesson went.')
  }
  for(const [r,m] of peace){
    c.log(who(m)+' lays a hand on each of the two sleeves.')
    finishRow(c,r,1)
  }
  if(f.career[head]===1){
    c.give(k.item,2)
    c.log(k.name+' brings you two lots of '+c.item(k.item).name+' from the day’s work.')
  }
  // Offstage: the head invites a neglected relative back to help with the washing up.
  const left=ids.filter(i=>!s.includes(i)&&!dispute(i,head)&&tie(f,i,head)<3)
  const j=left.sort((a,b)=>f.trust[a]-f.trust[b]||tie(f,b,head)-tie(f,a,head))[0]
  if(j!=null){
    const rel=change(f,j,head,1)
    nurse(f,j)
    c.log(who(j)+' comes to dry up with '+who(head)+'. Now '+relation(rel)+'. You slip '+who(j)+(toast?' a piece of pudding.':' the heel of the loaf.'))
  }
  gossip(c,reach)
  f.visits=[];f.spoon=-1
  if(!f.keep)f.seats=[]
  c.heal(5);c.xp('heart')
  open(f,'')
  if(f.round===1)c.mark('table','Took the head of the Nock table')
  if(f.round===2)c.log('There is a knock on the outside of the hull. One finger pokes in through the scupper, wearing a wedding band. “I’m told you people hire out relations?” The office is open.')
}
const goal=(c,i)=>{
  const f=c.f,k=kin[i],s=f.sponsor[i],career=f.career[i]
  return career===1?k.stay+' · brings 2 '+c.item(k.item).name+' at the head of the table':career===2?k.go+' · learnt '+gifts[k.wants]:s!=null?'Lesson with '+who(s)+' · choose a future':'Needs '+gifts[k.wants]+(f.launch==='school'?'':' from another deck or a birthday teacher')
}
const card=(c,i)=>{
  const f=c.f,s=f.seats
  return 'Trust '+f.trust[i]+'/5. '+talentLine(f,i)+(f.parties[i]?', birthday teacher':'')+'. '+goal(c,i)+'.'+(s.includes(i)?' Seat '+(s.indexOf(i)+1)+'.':'')
}
const feudOf=i=>rows.find(r=>r.pair.includes(i))
function ties(f,i){
  return [3,2,1,-1,-2,-3].map(n=>{
    const list=ids.filter(j=>i!==j&&tie(f,i,j)===n).map(who)
    return list.length?relation(n)+' with '+list.join(', '):''
  }).filter(Boolean).join(' · ')
}
export const familyScene=c=>{
  const f=c.f,i=f.focus,k=kin[i],r=feudOf(i)
  if(!f.name)return 'WANTED. One spare cousin. Must eat at table, carry the soup between warring parties, remember who’s who. Hammock provided. Apply to Em, aboard the Mustard Aunt.'
  if(f.page==='visit')return [
    k.life+' '+card(c,i),
    ties(f,i),
    f.trust[i]||f.sponsor[i]!=null?(f.career[i]?[k.home,k.out][f.career[i]-1]:k.wish+' To help, seat '+k.name+' beside a friendly teacher at supper.'):'Lend a hand or invite '+k.name+' to supper to hear a wish.',
    r&&(f.settled[r.i]?r.end[f.settled[r.i]-1]:r.intro+' '+(f.confided.includes(i)?r.voices[r.pair.indexOf(i)]:'At trust 2, ask in private.'))
  ].filter(Boolean).join('\n\n')
  if(f.page==='rows')return 'Listen to both sides at trust 2. Put a third person who trusts you between them at supper. Both neighbours must finish friendly (+1 or better) with the go-between. Without a settlement, the enemies can never get above −1 together.\n\nOr repeat one confidence in public. You lose 2 trust with the speaker. The other gains 2 trust and warms by one step to everyone else. Both ways close the dispute for good.'
  if(f.page==='table')return [
    f.seats.length?names(f.seats):'Lay two to five places from left to right. The first carves, the last says grace.',
    'Serve soup for free. Friends grow closer. Enemies get worse. Strangers clash if tender meets cutting or orderly meets wild. Pass the silver spoon across one gap for +2 instead. A bread pudding gives every other pair +1 too.',
    'Everyone gains 1 trust. At 1 trust before supper, a friendly neighbour (+1 or better) '+(f.launch==='school'?'from any deck':'from another deck')+' can teach a wished-for skill. Birthday teachers can teach their own deck too.',
    f.party?'Party for '+who(f.party.target)+' · '+(f.party.know.includes(f.party.target)?'they know':'still a secret'):'',
    decks[f.deck].join(' · ')
  ].filter(Boolean).join('\n\n')
  return [
    'Cousin '+f.name+' · '+f.round+' suppers · '+Object.keys(f.career).length+'/16 futures · '+Object.keys(f.settled).length+'/4 quarrels settled.',
    f.seats.length?'Places laid · '+names(f.seats):'',
    f.round<2?'Get to know a few people, then lay the table. The family hires out stand-in relatives after your second supper.':'',
    ids.some(i=>f.sponsor[i]!=null&&!f.career[i])?'Ready to choose a future · '+ids.filter(i=>f.sponsor[i]!=null&&!f.career[i]).map(who).join(', '):'',
    decks[f.deck].join(' · ')
  ].filter(Boolean).join('\n\n')
}
const menu=(add,id,label,fn,hint='',group='Household')=>add(id,label,{hours:0,hint,group},fn)
export const back=(f,add)=>menu(add,'home','Back to the household',()=>open(f,''))
function visit(c,add){
  const f=c.f,i=f.focus,k=kin[i],r=feudOf(i)
  const group='With '+k.name
  if(!f.visits.includes(i)){
    add('help',k.chore,{group,hint:'Gain 1 trust. Once between suppers.'},()=>{
      f.visits.push(i);nurse(f,i);c.xp(['craft','heart','lore','guile'][k.talent]);c.log(k.remark)
    })
    add('gift','Bring '+c.item(k.item).name,{group,hint:'Gain 2 trust instead of helping.',cost:{[k.item]:1},hours:0},()=>{
      f.visits.push(i);nurse(f,i,2);c.log(k.name+' turns the parcel over, looking for the price. “You really shouldn’t have.”')
    })
  }
  if(r&&!f.settled[r.i]&&!f.confided.includes(i))add('secret','Ask about '+r.name.toLowerCase(),{group,disabled:f.trust[i]<2?'Trust 2':''},()=>{
    f.confided.push(i);c.log(r.voices[r.pair.indexOf(i)])
  })
  if(f.sponsor[i]!=null&&!f.career[i])for(const [j,label,hint,text] of [
    [1,k.stay,'Permanently brings 2 '+c.item(k.item).name+' when carving.',k.home],
    [2,k.go,'Permanently learns '+gifts[k.wants]+' for teaching and outside work. Still lives here.',k.out]
  ])add('future'+j,label,{group,hint,hours:2},()=>{
    f.career[i]=j;nurse(f,i,2);c.xp(j===1?'craft':'heart',2);c.log(text)
    if(Object.keys(f.career).length===16){
      c.give('cousinsSpoon');c.mark('wishes','Made room for sixteen dreams')
      c.log('The silver spoon comes back to you with sixteen tiny portraits on the handle. You take it everywhere now.')
    }
  })
  seat(c,add,i,group)
  menu(add,'table','Lay the table',()=>open(f,'table'))
  if(r)menu(add,'rows','Family quarrels',()=>open(f,'rows'))
}
function seat(c,add,i,group){
  const f=c.f,s=f.seats,pos=s.indexOf(i),k=kin[i]
  if(pos>=0)menu(add,'drop'+i,'Remove '+k.name,()=>{s.splice(pos,1);f.spoon=-1},'Leave that person off the list.',group)
  else if(s.length<5)add('seat'+i,'Seat '+k.name,{group,hours:0,hint:card(c,i)+' '+preview(c,false,[...s,i])},()=>{
    s.push(i);open(f,'table')
  })
}
export function familyActions(c,add){
  const f=c.f
  if(!f.name){
    add('join','Take the spare hammock',{input:{label:'What does the family call you?',initial:c.name,limit:26}},answer=>{
      f.name=answer||'Duck'
      c.log('“Welcome, Cousin '+f.name+'.” Em gives you a silver spoon. “If I so much as look at May, put this between us.” Below your hammock sixteen pairs of shoes march off to work.')
      c.mark('kin','Became an honorary Nock')
    })
    return
  }
  if(f.page)back(f,add)
  if(f.page==='visit')return visit(c,add)
  if(f.page==='rows'){
    for(const r of rows){
      const group=r.name+' · '+pairName(r),done=f.settled[r.i]
      for(const [j,i] of r.pair.entries()){
        menu(add,'visit'+i,'See '+who(i)+(done?' · settled':f.confided.includes(i)?' · heard':' · trust '+f.trust[i]),()=>see(f,i),done?r.end[done-1]:f.confided.includes(i)?r.voices[j]:r.intro,group)
        if(!done&&f.confided.includes(i))add('tell'+i,'Expose '+who(i)+'’s secret',{group,hint:'Permanent. '+who(i)+' loses 2 trust. '+who(r.pair[1-j])+' gains allies.'},()=>finishRow(c,r,j+2))
      }
    }
    return menu(add,'table','Lay the table',()=>open(f,'table'))
  }
  if(f.page==='table'){
    const s=f.seats,disabled=s.length<2?'Seat at least two':'',group='Serve supper'
    add('soup','Serve onion soup',{group,disabled,hint:preview(c)+' '+whisper(c,false),hours:2},()=>serve(c,false))
    add('toast','Serve bread pudding',{group,disabled,hint:preview(c,true)+(polite(c)?' The house provides bread.':'')+' '+whisper(c,true),hours:2,cost:polite(c)?{}:{[sauce(c)]:1}},()=>serve(c,true))
    for(const {a,b,j,next,row} of project(c).pairs){
      const target=j===f.spoon?-1:j
      const after=project(c,false,s,target).pairs[j].next
      menu(add,'spoon'+j,(target<0?'Lift spoon · ':'Pass spoon · ')+who(a)+' & '+who(b),()=>{f.spoon=target},
        'Soup forecast here '+signed(next)+' → '+signed(after)+'.'+(row?' The quarrel caps this tie at −1 until you settle it.':''),'Silver spoon')
    }
    if(s.length){
      menu(add,'undo','Lift last place · '+who(s.at(-1)),()=>{s.pop();if(f.spoon>=s.length-1)f.spoon=-1})
      menu(add,'clear','Clear the places',()=>{f.seats=[];f.spoon=-1})
      menu(add,'keep',f.keep?'Clear after supper':'Keep places for next time',()=>{f.keep=!f.keep})
    }
  }else{
    menu(add,'table','Lay the table',()=>open(f,'table'),'Invite two to five people. Supper builds trust and brings teachers and pupils together.')
    menu(add,'rows','Family quarrels',()=>open(f,'rows'),'Learn two sides of a story and decide who gets to hear it.')
  }
  for(const [j,d] of decks.entries())if(f.deck!==j)
    menu(add,'deck'+j,d[0],()=>{f.deck=j},names(ids.slice(j*4,j*4+4)),'Other decks')
  for(const i of ids.slice(f.deck*4,f.deck*4+4)){
    const group=decks[f.deck][0]
    if(f.page==='table')seat(c,add,i,group)
    menu(add,'visit'+i,'Visit '+who(i),()=>see(f,i),card(c,i),group)
  }
}
