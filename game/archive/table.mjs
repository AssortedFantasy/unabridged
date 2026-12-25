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
const excluded=(c,k)=>c.done(refusal[k][0])&&!c.f.deposit[k]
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
    c.log('The fourth person at the table puts a little hand bell in your lap. “When you get here with your arms full of books, ring. We’ll get the door.” It makes the sound of a glass answering a glass at the far end of a long table. The Sunday readers of the Little Gull will know you by it.')
  }
}
const together=(c,k,id,solo)=>{
  const f=c.f,[name]=guests[k],book=titles[id]
  const turn=solo?24:12
  f.visits[k]={book:id,solo,due:c.hour+(solo?1:2)+turn,home:0,notice:false}
  f.guest=''
  c.xp(solo?'craft':'heart',2)
  if(solo)c.xp('lore')
  c.log(name+' with “'+book[1]+'”\n\n'+choice(f,k)[1]+'\n\n'+(solo?'A private copy in a plain wrapper. You keep the old name off the lending sheet.':'A reader by the window takes a little slip of paper and writes the title on it for the next gathering.')+' Visit '+home(c,k)+' in '+turn+' hours.')
}
export function roomScene(c){
  const f=c.f,k=f.guest
  if(!k){
    const invite=keys.filter(id=>offered(c,id))
    return (invite.length?'Hear someone out, then read a book together. You can bring the last volume you opened in the stacks or either bookmark. Private copies take cloth. Reading here costs nothing.':'The salt is being brushed out of the joints in the table for the next visitors.')+
      ' '+Object.keys(f.visits).length+' readings. News in Hartwood, the Little Gull, the railway, the surgery and the debtors’ prison brings other guests.'
  }
  if(excluded(c,k))return guestHead(k)+' · '+home(c,k)+'\n\n'+refusal[k][1]+'\n\n'+(f.heard.includes(k)?'They want a deposit before you go any further with the reading.':'No private conversation without a deposit. You can still take the first public question to a dealer.')
  const g=guests[k]
  return guestHead(k)+' · '+home(c,k)+'\n\n'+g[3]+'\n\n'+(f.heard.includes(k)?'Try “'+wanted(f,k)+'” in the subject index.':privateAsk(c,k)?'You can speak privately now without losing time.':'A private talk takes two hours. Heart plus speech 4 or a certificate in '+speech[g[2]].name+' saves the time.')+
    ' Brought · '+(carry(f).map(id=>titles[id][1]+' ('+titles[id][3]+')').join(', ')||'no books')+'.'
}
const carry=f=>[...new Set([f.open,...f.hold].filter(Boolean))]
export function tableActions(c,add){
  const f=c.f,k=f.guest
  if(!k){
    for(const id of keys)if(offered(c,id))act(add,'meet'+id,'Sit with '+guestHead(id),()=>{
      f.guest=id
      c.log(guests[id][3]+(excluded(c,id)?'\n\n'+refusal[id][1]:''))
    },home(c,id),guests[id][7]?'News of the valley':'New readers')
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
    const amount=c.job==='oath'||c.done('archive:listeners')?3:9
    add('bond','Lodge a surety for silence',{cost:{coin:amount},hint:'Recover your deposit at the home visit. Reduced for sworn witnesses or experienced listeners.'},()=>{
      f.deposit[k]=amount
      c.log('A clean rectangle of leather lies between you on the table. You put the money down and take the opposite seat. Nobody offers you a hand.')
    })
  }
  if(harm(c,k)&&!f.deposit[k]){
    add('betrayguest','Sell the visitor’s story',{hint:'Take '+(c.done('press:baron')?30:18)+' coin. Permanently lose this visitor and any chance of a reading. You can still visit other readers.'},()=>{
      const price=c.done('press:baron')?30:18
      f.expelled.push(k)
      f.guest=''
      c.give('coin',price)
      c.xp('guile',2)
      c.mark('dealer','Sold a reader’s confidence')
      c.log('“'+guestHead(k)+'”\n\nThe agent at the back turns the sheet over. He has a man waiting to put the words in the mouth of a comic singer at the races. He keeps a big book of things said by people who thought they were going to be heard in silence. His list of requests for the evening is up to five pages.\n\nYou collect '+price+' coin. The visitor will never come back.')
    })
  }
  if(excluded(c,k))return
  const heard=f.heard.includes(k)
  add('private',heard?'Recall the conversation':'Listen in private',{hours:heard||privateAsk(c,k)?0:2},()=>{
    if(!heard){
      f.heard.push(k)
      c.xp('heart')
    }
    c.log(guests[k][4]+'\n\nLook in the stacks under '+wanted(f,k)+'.')
  })
  if(!heard)return
  // No need to change rooms and browse ten titles again to fetch a book
  // already read. Keep both bookmarks intact. Show only one per approach.
  for(const tag of actsOf(k)){
    if(carry(f).some(id=>titles[id][3]===tag))continue
    const id=f.read.findLast(id=>titles[id][3]===tag)
    if(!id)continue
    act(add,'fetch'+tag,'Fetch “'+titles[id][1]+'”',()=>{
      f.open=id
      c.log(titles[id][1]+'\n\n'+titles[id][4])
    },'Last read under '+tag+'. Keeps your bookmarks.','Volumes you know')
  }
  for(const id of carry(f)){
    const [,title,,,text]=titles[id]
    if(index(k,id)<0){
      act(add,'try'+id,'Try “'+title+'”',()=>{
        c.log('You read the first few lines. A small shake of the head. You close the book again. The reader has asked for '+wanted(f,k)+'.')
      },'See if the passage suits.','Other texts')
      continue
    }
    const skilled=c.rank('craft')>=3||c.done('library:founder')
    const group=title
    act(add,'read'+id,'Read “'+title+'” again',()=>c.log(text),'Review before choosing.',group)
    add('give'+id,'Read together at the table',{group,hours:2,hint:'Keep the notes here. Visit in 12 hours. Choose one book for this reader.'},()=>together(c,k,id,false))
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
      c.log(refusal[k][1]+'\n\nYou send a message to the lending desk. A clerk comes back with the slip torn in two. They let you in.')
      finish(c,k,true)
    })
    add('visit'+k,(publicName?'Strike the name yourself and visit ':'Call on ')+guestHead(k),{group,hours:hours+(publicName?3:0),
      hint:hint+(publicName?'They’ve heard what you did. Spend three extra hours clearing the lending record to keep your gift.':hurt?'Your private copy kept their name off the record.':'')},()=>{
      if(hurt)c.log(refusal[k][1]+'\n\n'+(publicName?'Three hours with the district ledger. You find the name under a different spelling and cut it out. You leave a small square of paper on the step. After a while the door opens.':'“Did you give them my name?” You hold up the wrapper, as plain as the day you folded it. They turn it over twice before they ask you in.'))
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
  if(f.guest)news.push(guestHead(f.guest)+' · '+(excluded(c,f.guest)?'deposit required at the long table':wanted(f,f.guest))+'.')
  for(const k of appointments(c))news.push(guestHead(k)+' · '+home(c,k)+(ready(c,k)?' now.':' in '+(delay(f,k)-c.hour)+'h.')+(excluded(c,k)&&!f.visits[k].solo?' They want their name off the lending sheet.':''))
  return news.join(' ')
}
