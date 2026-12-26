import {guests} from './guests.mjs'
import {titles} from './books.mjs'
import {speech} from './tongues.mjs'
import {weather} from '../weather/climate.mjs'
export const table='arTable'
export const stacks='arStacks'
export const keys=Object.keys(guests)
const actsOf=k=>[guests[k][5][0],guests[k][6][0]]
const index=(k,id)=>actsOf(k).indexOf(titles[id][3])
const choice=(f,k)=>guests[k][5+index(k,f.visits[k].book)]
const guestHead=k=>guests[k][0]
const home=(c,k)=>c.place(guests[k][1]).name
const fluent=(c,k)=>c.done('archive:'+guests[k][2])
const ease=c=>c.rank('heart')+c.trait('speech')
const atTable=(f,k)=>!!f.visits[k]
const offered=(c,k)=>!atTable(c.f,k)&&!c.f.expelled.includes(k)&&(!guests[k][7]||c.done(guests[k][7]))
// A private audience means something different if the visiting reader can
// already pick the publisher out of a crowd. Recognise particular wounds.
const refusal={
  sister:['library:strandings','“We have the pictures they brought in off the reef. The first one had a little pin going down into the paper where his eye was. My sister asked me what that bit was for. Get your hands away from the pictures.”'],
  father:['press:fury','He takes two paper faces out of his pocket. The same boy, before he went out that morning and after the crowd got hold of him. “There was no need for that second printing. You’d already got what you wanted.”'],
  ferry:['library:doubt','“You want to help me with a marriage? You can put your nice hand right back up your arse, my friend.” Sal opens her palm. There is a tooth with a piece of gold in it. “They gave me that instead of the money. Ask what it cost him to get it out.”'],
  boy:['archive:blood','The boy turns red to the roots of his hair. An older woman has got hold of his wrist and for some time it seems as if she will go on talking into his ear forever. He stares at you. “How much a name? Was it enough to live on?”'],
  kitchen:['library:dealer','“There’s a man in the lane with a club for the people who couldn’t pay Moss for the privilege of borrowing from their own children. Get away from the door. I’ll come out when I’m ready.”'],
  jail:['archive:blood','“A man goes into a place like that with his whole history on a slip of paper in the hands of a stranger. A stranger like you.” He takes a half step forward. The people on the bench are up on their feet.'],
  reporter:['press:butcher','Elver takes the book off the end of the table and throws it at your head. The corner takes a great rough chip out of the plaster over your shoulder. “I know your price. It was in every filthy word of that thing I helped to print.”'],
  train:['press:riot','“A man out in front, a man on the side of you, people pushing down from the top. A man that far off you could have got hold of his arm if you had a hand free. Advertising a crowd to come down there. For money. You are some piece of work.”'],
  child:['press:butcher','“My mother can look after herself. If I see her face in the papers one more time I’m going to go to the man who has a crowbar and come up here with him in the night.” The girl at the back is staring at the delicate bones of her daughter’s hands.']
}
// A reader who trusted us yesterday can still see today's paper. Once
// we have made the copy, honour its privacy terms at the doorstep.
// A public question can be sold once. After that everyone at the table
// knows the collector. A previous reader may introduce one person on the
// strength of the very book they returned. The promise covers that copy.
const protectedBy=(f,k)=>f.deposit[k]||f.vouched[k]
const excluded=(c,k)=>(c.done(refusal[k][0])||c.f.expelled.length>0)&&!protectedBy(c.f,k)
const objection=(c,k)=>c.done(refusal[k][0])?refusal[k][1]:
  '“They sang it at the races. Right down to the way the question was put.” On the back of the chair a little slip names the last person who sat here and talked to you. '+guestHead(c.f.expelled.at(-1))+'.'
const introductions=(f,k)=>keys.filter(id=>f.visits[id]?.home&&index(k,f.visits[id].book)>=0&&!Object.values(f.vouched).includes(id))
const harm=(c,k)=>c.done(refusal[k][0])||c.done('press:venom')||c.done('archive:blood')
const delay=(f,k)=>f.visits[k].due
const ready=(c,k)=>c.hour>=delay(c.f,k)
const appointments=c=>Object.keys(c.f.visits).filter(k=>!c.f.visits[k].home)
const privateAsk=(c,k)=>ease(c)>=4||fluent(c,k)
const stop=(f,k)=>f.visits[k].home
const wanted=(f,k)=>f.heard.includes(k)?actsOf(k).join(' or '):'hear them in private to learn what they want'
const act=(add,id,label,fn,hint='',group='At the long table')=>add(id,label,{hours:0,hint,group},fn)
const finish=(c,k,forfeit=false)=>{
  const f=c.f,v=f.visits[k],t=choice(f,k)
  v.home=c.hour
  const alternatives={wax:'oil',paper:'ink',leather:'cloth',glass:'gem'}
  const item=alternatives[t[3]]||t[3]
  c.xp('heart',2)
  if(!forfeit)c.give(item,item==='coin'?7:1)
  c.log(t[2]+'\n\n'+(forfeit?'The book goes back to Tib. Your share goes to the person who takes the name off the sheet.':'In the wrapper of the returned book you find '+(item==='coin'?'seven coin':c.item(item).name.toLowerCase())+'.'))
  c.mark('visit'+k,'Called on '+guestHead(k))
  if(f.deposit[k]){
    c.give('coin',f.deposit[k])
    c.log('Your surety is returned wrapped in a strip of the cover. The note says simply that neither party has a further claim on the other.')
  }
  if(Object.keys(f.visits).filter(a=>stop(f,a)).length>=3&&c.mark('listeners','Started an exchange of books between households')){
    c.give('arBell')
    c.log('Tied to the returned book is a little hand bell. Three hands have written on the tag. “When you come.” “With your arms full of books.” “Ring and we’ll get the door.” It makes the sound of a glass answering a glass at the far end of a long table. The Sunday readers of the Little Gull will know you by it.')
  }
}
const together=(c,k,id,solo)=>{
  const f=c.f,[name]=guests[k],book=titles[id]
  const turn=solo?24:12
  f.visits[k]={book:id,solo,due:c.hour+(solo?1:2)+turn,home:0,notice:false}
  f.guest=''
  c.xp(solo?'craft':'heart',2)
  if(solo)c.xp('lore')
  c.log(name+' with “'+book[1]+'”\n\n'+choice(f,k)[1]+'\n\n'+(solo?'A private copy in a plain wrapper. You leave the reader’s name off the lending sheet.':'A clerk by the window enters the reader’s name beside the title. The sheet goes up on a nail by the door.')+' Visit '+home(c,k)+' in '+turn+' hours.')
}
export function roomScene(c){
  const f=c.f,k=f.guest
  if(!k){
    const invite=keys.filter(id=>offered(c,id))
    return (invite.length?'Hear someone out, then bring the open book or either bookmark from the stacks. A shared reading puts a name on the lending sheet. A private copy keeps it off.':'The salt is being brushed out of the joints in the table for the next visitors.')+
      ' '+Object.keys(f.visits).length+' readings. News in Hartwood, the Little Gull, the railway, the surgery and the debtors’ prison brings other guests.'
  }
  if(excluded(c,k))return guestHead(k)+' · '+home(c,k)+'\n\n'+objection(c,k)+'\n\nPay a refundable deposit or ask a past reader with a suitable book for an introduction.'
  if(f.vouched[k])return guestHead(k)+' · '+home(c,k)+'\n\n'+guestHead(f.vouched[k])+' has offered their copy of “'+titles[f.visits[f.vouched[k]].book][1]+'”. The introduction covers only that book.'
  const g=guests[k]
  return guestHead(k)+' · '+home(c,k)+'\n\n'+g[3]+'\n\n'+(f.heard.includes(k)?'Try “'+wanted(f,k)+'” in the subject index.':privateAsk(c,k)?'You can speak privately now without losing time.':'A private talk takes two hours. Heart plus speech 4 or a certificate in '+speech[g[2]].name+' saves the time.')+
    ' Brought · '+(carry(f).map(id=>titles[id][1]+' ('+titles[id][3]+')').join(', ')||'no books')+'.'
}
const carry=f=>[...new Set([f.open,...f.hold].filter(Boolean))]
export function tableActions(c,add,volume){
  const f=c.f,k=f.guest
  if(!k){
    for(const id of keys)if(offered(c,id))act(add,'meet'+id,'Sit with '+guestHead(id),()=>{
      f.guest=id
      c.log(excluded(c,id)?guests[id][3]:'You draw up a chair at the long table.')
    },home(c,id)+(excluded(c,id)?' · needs surety'+(introductions(f,id).length?' or an introduction':''):''),guests[id][7]?'News of the valley':'New readers')
    for(const id of Object.keys(f.visits).filter(k=>stop(f,k)))act(add,'home'+id,guestHead(id),()=>{
      c.log(choice(f,id)[1]+'\n\n'+choice(f,id)[2])
    },titles[f.visits[id].book][1],guests[id][7]?'Later visits':'Returned copies')
    return
  }
  act(add,'seat','Leave the chair free',()=>{
    f.guest=''
    c.log('You tuck a chair under the table. The place is free for the next person.')
  },'Keep your notes and meet another reader.')
  if(excluded(c,k)){
    for(const id of introductions(f,k)){
      const book=f.visits[id].book
      add('refer'+id,'Ask '+guestHead(id)+' for an introduction',{hours:1,hint:'Read “'+titles[book][1]+'” together or copy it privately. No deposit. Each reader can introduce one person.'},()=>{
        f.vouched[k]=id
        if(!f.heard.includes(k))f.heard.push(k)
        c.log('A book comes sliding along the table. A thumb holds it shut. “I know what came of it last time. I can speak for this much.” The thumb lifts.\n\n'+guests[k][4])
      })
    }
    const amount=c.job==='oath'||c.done('archive:listeners')?3:9
    add('bond','Lodge a surety for silence',{cost:{coin:amount},hint:'Recover your deposit at the home visit. Reduced for sworn witnesses or experienced listeners.'},()=>{
      f.deposit[k]=amount
      c.log('A clean rectangle of leather lies between you on the table. You put the money down and take the opposite seat. Nobody offers you a hand.')
    })
  }
  const heard=f.heard.includes(k)
  if(harm(c,k)&&!f.deposit[k]&&!Object.hasOwn(f.vouched,k)&&(heard||!f.expelled.length)){
    const price=heard?(c.done('press:baron')?30:18):4
    add('betrayguest',heard?'Sell the visitor’s story':'Sell the opening question',{hint:'Take '+price+' coin. Lose this reader forever. The whole table will demand surety. No more buyers for public questions.'},()=>{
      f.expelled.push(k)
      f.guest=''
      c.give('coin',price)
      c.xp('guile',2)
      c.mark('dealer','Sold a reader’s confidence')
      c.log('“'+guestHead(k)+'”\n\n'+(heard?'The agent opens his book at a clean page and waits. You have to tell him the last part twice.':'The agent lifts the page to see if there is anything underneath. “That’s all? I can pay for one of those.”')+' A comic singer at the races will try it out tonight.\n\nYou collect '+price+' coin. The visitor will never come back. The others want surety for your silence.')
    })
  }
  if(excluded(c,k))return
  const via=f.vouched[k]
  if(via)act(add,'decline','Return the borrowed copy',()=>{
    // The book can go to someone else. The conversation stays confidential.
    f.vouched[k]=null
    c.log('You give the book back. The introduction is free to use again. You’ll need an introduction or a deposit to read here.')
  },'Withdraw the introduction before committing to a reading. The conversation stays private.')
  add('private',heard?'Recall the conversation':'Listen in private',{hours:heard||privateAsk(c,k)?0:2},()=>{
    if(!heard){
      f.heard.push(k)
      c.xp('heart')
    }
    c.log(guests[k][4]+'\n\n'+(via?'The borrowed copy of “'+titles[f.visits[via].book][1]+'” lies between you.':'Look in the stacks under '+wanted(f,k)+'.'))
  })
  if(!heard)return
  // No need to change rooms and browse ten titles again to fetch a book
  // already read. Keep both bookmarks intact. Show only one per approach.
  if(!via)for(const tag of actsOf(k)){
    if(carry(f).some(id=>titles[id][3]===tag))continue
    const id=f.read.findLast(id=>titles[id][3]===tag)
    if(!id)continue
    act(add,'fetch'+tag,'Fetch “'+titles[id][1]+'”',()=>volume(c,id),'Last read under '+tag+'. Keeps your bookmarks.','Volumes you know')
  }
  for(const id of via?[f.visits[via].book]:carry(f)){
    const [,title]=titles[id]
    if(index(k,id)<0){
      act(add,'try'+id,'Try “'+title+'”',()=>{
        c.log('You read the first few lines. A small shake of the head. You close the book again. The reader has asked for '+wanted(f,k)+'.')
      },'See if the passage suits.','Other texts')
      continue
    }
    const skilled=c.rank('craft')>=3||c.done('library:founder')
    const group=title
    act(add,'read'+id,'Read “'+title+'” again',()=>volume(c,id,true),'Review before choosing.',group)
    add('give'+id,'Read together at the table',{group,hours:2,hint:'Put the reader’s name on the public lending sheet. Visit in 12 hours. Choose one book for this reader.'},()=>together(c,k,id,false))
    add('copy'+id,'Make a private copy',{group,hours:1,cost:skilled?{}:{cloth:1},hint:'Keep their name off the lending sheet. Extra lore practice. Visit in 24 hours. Craft 3 or Laet’s confession saves cloth.'},()=>together(c,k,id,true))
  }
}

export function fieldActions(c,add){
  const f=c.f
  for(const k of appointments(c)){
    const [,at]=guests[k]
    if(at!==c.at||!ready(c,k))continue
    const w=weather(c), sheltered=c.trait('rain')>0||!(w.wet||w.storm)
    const hours=(fluent(c,k)?0:1)+(sheltered?0:1),group='Returned books'
    const hurt=excluded(c,k),publicName=hurt&&!f.visits[k].solo
    const hint=titles[f.visits[k].book][1]+'. '+(sheltered?'':'An extra hour in bad weather without rain protection. ')+(fluent(c,k)?'You speak the local language. ':'')
    if(publicName)add('clerk'+k,'Send a clerk to strike the name of '+guestHead(k),{group,hours,hint:hint+'The clerk gets your gift. You can still finish the visit.'},()=>{
      c.log(objection(c,k)+'\n\nYou send a message to the lending desk. A clerk comes back with the slip torn in two. They let you in.')
      finish(c,k,true)
    })
    add('visit'+k,(publicName?'Strike the name yourself and visit ':'Call on ')+guestHead(k),{group,hours:hours+(publicName?3:0),
      hint:hint+(publicName?'They’ve heard what you did. Spend three extra hours clearing the lending record to keep your gift.':hurt?'Your private copy kept their name off the record.':'')},()=>{
      if(hurt)c.log(objection(c,k)+'\n\n'+(publicName?'Three hours with the district ledger. You find the name under a different spelling and cut it out. You leave a small square of paper on the step. After a while the door opens.':'“Did you give them my name?” You hold up the wrapper, as plain as the day you folded it. They turn it over twice before they ask you in.'))
      finish(c,k)
    })
  }
}
export function post(c,to){
  const f=c.f
  for(const k of appointments(c)){
    const v=f.visits[k]
    if(v.notice||v.due>to)continue
    v.notice=true
    c.log('A folded slip from the West Bank Library. “'+titles[v.book][1]+'” is ready for collection. Visit '+guestHead(k)+' at '+home(c,k)+'.')
  }
}
export function guestsNote(c){
  const f=c.f,news=[]
  if(f.guest)news.push(guestHead(f.guest)+' · '+(excluded(c,f.guest)?'deposit or introduction at the long table':f.vouched[f.guest]?'read the borrowed copy at the long table':wanted(f,f.guest))+'.')
  for(const k of appointments(c))news.push(guestHead(k)+' · '+home(c,k)+(ready(c,k)?' now.':' in '+(delay(f,k)-c.hour)+'h.')+(excluded(c,k)&&!f.visits[k].solo?' They want their name off the lending sheet.':''))
  return news.join(' ')
}
