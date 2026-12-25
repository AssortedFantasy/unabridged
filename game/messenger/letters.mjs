import {neighbours} from './contacts.mjs'
import {distant} from './far.mjs'
import {read,voice,fast} from './bench.mjs'
import {send,depart,summary,give,title,onDay} from './roads.mjs'

const register=[...neighbours,...distant]
export const byId=Object.fromEntries(register.map(p=>[p.id,p]))
const goodsHere=(c,goods)=>Object.fromEntries(Object.entries(goods).filter(([k])=>k in c.items))
// Preserve the letter that actually went into the bag. A change after posting
// is a new fact on the current desk, never a rewrite of the old sheet.
function enclosure(c,p) {
  if(p.id==='red')return c.f.chats.gilly?.met===1
    ? 'He brought your key. I put it in the back of the new door, to see how it would feel to come in that way.'
    : 'He brought your invitation all folded up and I put my name on the outside. You have it in writing now.'
  if(p.id==='sing')return c.f.chats.red?.met===1
    ? 'Yes, that was my kitchen table you saw them measuring out for a post counter.'
    : 'I heard the hammer every time it came down. I heard what they said about the stone at the window too.'
  if(p.id==='edie'&&c.done('loop:witness'))return 'The people at the inquiry have been very particular about the names. Don’t put my hospital name on the outside.'
  if(p.id==='pim'&&c.past==='siege')return 'As between old hands you will understand the position. The men are beginning to count the number of days since they slept anywhere else.'
  if(p.id==='yarrow'&&c.job==='oath')return 'A witness, even to the existence of the dog, would be an enormous comfort.'
  if(p.id==='cook'&&c.done('feast:host'))return 'I have heard from the White Apron that you’re a good person to ask about old soldiers who wake in the night.'
  return ''
}
const dated=(c,key,h)=>(c.state.marks[key]?.hour??Infinity)<=h
// Only new deeds provoke a scan after registration. Local times on letters
// refer to receipt at a post stop; reading them is a separate player choice.
export function invitations(c) {
  const f=c.f,n=Object.keys(c.state.marks).length
  if(f.seen===n)return
  f.seen=n
  let incoming=[]
  for(const p of register){
    if(f.chats[p.id]||!c.done(p.when))continue
    f.chats[p.id]={stage:'incoming',ask:0,last:0,extra:enclosure(c,p)}
    send(c,{kind:'letter',id:p.id,name:p.who+' · '+p.subject},p.at,f.home)
    incoming.push(p.who)
  }
  if(incoming.length)c.log((incoming.length===1?'A letter from '+incoming[0]+' is addressed':incoming.length+' letters are addressed')+' to you at '+title(c,f.home)+'. Track them in the mainland post book.')
}

export const friends=f=>Object.values(f.chats).filter(ch=>ch.stage==='done').length
export const calls=c=>Object.keys(c.f.chats).filter(id=>c.f.chats[id].stage==='call'&&byId[id].visit.at===c.at)
function thank(c,p,ch) {
  ch.stage='done'
  c.mark('friend'+p.id,'Kept up a correspondence with '+p.who)
  if(friends(c.f)>=5)c.mark('circle','Made five friends on the mainland post')
  if(friends(c.f)>=12&&c.mark('dozen','Learned twelve hands by their writing')){
    c.give('msgCrown')
    c.log('The postman can tell one of your people from a great distance now. He pins his best badge to your coat.')
  }
}
export function answerBack(c,b,h) {
  const ch=c.f.chats[b.id],p=byId[b.id]
  b.kind=b.kind==='reply'?'answer':'parcel'
  if(b.kind==='answer') {
    b.goods=goodsHere(c,p.choices[ch.answer].goods)
    b.name='Re. '+p.subject
    ch.stage='coming'
    if(p.id==='ot'&&dated(c,'road:wild',h))ch.revised='No horses for the King since the day they opened up the grass. Our office here is a shepherd’s hut again. Enclose a little from the old store while we’ve still a roof to put it under.'
    if(p.id==='silk'&&dated(c,'silk:strike',h)&&!dated(c,'silk:treaty',h)&&!dated(c,'silk:buyout',h))ch.revised='Nothing comes off the shaft today. I have your answer and the women have taken the time on the line to put a parcel together for you out of what we had in the house.'
  } else {
    b.name='From '+p.who
    b.text=p.notes[(ch.ask-1)%p.notes.length]
    if(p.id==='ot'&&dated(c,'road:wild',h))b.text=ch.ask%2?'A whole spring gone into the heads of grass this year. Nobody cutting them for dispatch.':'The foals come right up to the old post house. We have left a hole through the fence for them.'
    b.goods=goodsHere(c,p.goods)
  }
  depart(c,b,b.dst,b.returnTo,h,b.swift)
}
export function receive(c,b) {
  const f=c.f,p=byId[b.id],ch=f.chats[p.id]
  f.pen=p.id
  if(b.kind==='letter') {
    ch.open=onDay(c.hour);ch.stage='open'
    c.log('You break the seal. '+p.who+' · '+title(c,p.at)+'.')
  } else if(b.kind==='answer'){
    ch.arrival=onDay(c.hour)
    c.log(p.who+' has written back.'+(Object.keys(b.goods).length?' Enclosed · '+summary(c,b.goods)+'.':''))
    if(p.visit)ch.stage='call'
    else thank(c,p,ch)
  }
  f.page='read'
}
const status=(c,p,ch)=>({
  incoming:'On the road or in your bag',open:'Awaiting your reply',going:'Your reply has gone',coming:'Return letter in the post',
  call:p.visit?'Visit '+title(c,p.visit.at):'',done:'Standing exchange'
})[ch.stage]
function list(c) {
  const f=c.f, order=['open','call','incoming','coming','going','done']
  return Object.keys(f.chats).map(id=>byId[id]).filter(p=>p&&(!f.invites||f.chats[p.id].stage==='call'))
    .sort((p,q)=>order.indexOf(f.chats[p.id].stage)-order.indexOf(f.chats[q.id].stage))
}
export function letterScene(c) {
  const f=c.f
  if(f.page==='names') {
    const n=list(c).length
    return (f.invites?'Invitations · ':'Correspondence · ')+n+' names. '+friends(f)+' standing exchanges.\n\nOpen the bags for deliveries. Your hands can be full, your letters will wait. After an invitation, return here at the named stop. Completed exchanges can send parcels once a day.'
  }
  if(f.page!=='read'&&f.page!=='visit')return
  const p=byId[f.pen],ch=f.chats[p.id]
  if(f.page==='visit')return p.visit.title+'\n\n'+p.visit.text
  const reply=p.choices[ch.answer]
  const now=p.id==='ot'&&c.done('road:wild')?'The royal service has closed. The shepherds still take private letters at the old address.\n\n':''
  return now+p.who+' · '+title(c,p.at)+' · '+p.subject+'\n\n'+p.text+(ch.extra?'\n\n'+ch.extra:'')+
    (reply?'\n\nYou wrote · '+(ch.replyLabel||reply.label)+'.':'')+
    (ch.arrival?'\n\nReceived '+ch.arrival+'\n\n'+(ch.revised||reply.text):'')+
    (ch.met!==undefined?'\n\n'+p.visit.title+' · '+p.visit.choices[ch.met].text:'')+
    '\n\n'+status(c,p,ch)+'.'
}
const need=(c,k)=>k==='heart'?voice(c):k==='lore'?read(c):c.rank(k)
function choice(c,a) {
  const label=a.skill==='heart'?'Heart + speech':a.skill==='lore'?'Lore + reading frame':a.skill[0].toUpperCase()+a.skill.slice(1)
  const gain=summary(c,goodsHere(c,a.goods))
  return {cost:a.cost,hint:gain?'Receive '+gain+'.':'',disabled:need(c,a.skill)<a.rank?'Need '+label+' '+a.rank:''}
}
function visit(c,show,id) {
  c.f.pen=id
  show('visit',byId[id].who+' is expecting you.')
}

export function letters(c,add,show) {
  const f=c.f
  if(f.page==='book'||f.page==='names')for(const id of calls(c))add('meet'+id,byId[id].visit.title,{
    group:'Invitations here',hours:0,hint:byId[id].who
  },()=>visit(c,show,id))
  if(f.page==='names'){
    const entries=list(c),pages=Math.ceil(entries.length/6)
    if(entries.length||f.invites)add('filter',f.invites?'Show everyone':'Show invitations only',{hours:0,group:'Correspondence'},()=>{
      f.invites=!f.invites;f.letterPage=0;c.log('Name, place, terms of the meeting.')
    })
    if(pages>1)add('leaf','Next six names · '+(f.letterPage%pages+1)+'/'+pages,{hours:0,group:'Correspondence'},()=>{
      f.letterPage=(f.letterPage+1)%pages;c.log('The alphabetical index has given out. New letters come first.')
    })
    const start=pages?f.letterPage%pages*6:0
    for(const p of entries.slice(start,start+6)){
      const ch=f.chats[p.id]
      add('name'+p.id,p.who,{group:'Correspondence',hours:0,hint:p.subject+' · '+status(c,p,ch),disabled:ch.stage==='incoming'?'Collect the first letter from the bags':''},()=>{
        f.pen=p.id
        show('read','The first page is dated '+ch.open+'.')
      })
    }
  }
  if(f.page!=='read'&&f.page!=='visit')return
  const p=byId[f.pen],ch=f.chats[p.id]
  if(f.page==='visit'){
    p.visit.choices.forEach((a,i)=>add('act'+i,a.label,{...choice(c,a),group:p.visit.title,hours:2},()=>{
      ch.met=i
      give(c,goodsHere(c,a.goods))
      c.xp(a.skill,3)
      thank(c,p,ch)
      show('names',a.text+'\n\nThe two of you agree to keep a standing exchange by post.')
    }))
  } else if(ch.stage==='open') {
    p.choices.forEach((a,i)=>{
      const opts=choice(c,a)
      const label=p.id==='ot'&&i===1&&c.done('road:wild')?'Ask for news of the old riders':a.label
      add('reply'+i,label,{...opts,group:'Choose one reply',hours:1,hint:opts.hint+' Return to '+title(c,f.home)+'.'},()=>{
        ch.answer=i
        ch.replyLabel=label
        ch.stage='going'
        c.xp(a.skill,2)
        send(c,{kind:'reply',id:p.id,name:'Reply to '+p.who,returnTo:f.home},c.at,p.at,fast(c))
        show('book','You address the reply to '+p.who+' and write '+title(c,f.home)+' on the back. The carrier will bring the answer there unless you meet them first.')
      })
    })
  } else if(ch.stage==='call')add('meet'+p.id,p.visit.title,{hours:0,group:'Invitation',disabled:p.visit.at===c.at?'':'Meet at '+title(c,p.visit.at)},()=>visit(c,show,p.id))
  else if(ch.stage==='done'){
    const fee=voice(c)>=6?{}:{msgSheet:1}
    add('again','Send a new sheet of news',{hours:1,cost:fee,group:'Standing exchange',
      hint:'Receive '+summary(c,goodsHere(c,p.goods))+' at '+title(c,f.home)+'. Heart + speech 6 waives paper.',
      disabled:f.mail.some(b=>b.id===p.id)?'Parcel already in the post':ch.last===c.day?'Once a day':''},()=>{
      ch.ask++;ch.last=c.day
      send(c,{kind:'again',id:p.id,name:'News for '+p.who,returnTo:f.home},c.at,p.at,fast(c))
      show('book','You fill the margins with what you have heard since last you wrote.')
    })
  }
  add('names','Back to correspondence',{group:'Index',hours:0},()=>{f.invites=false;show('names','You put the letter away in its own fold.')})
}
