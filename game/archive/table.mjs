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
const offered=(c,k)=>!atTable(c.f,k)&&(!guests[k][7]||c.done(guests[k][7]))
const delay=(f,k)=>f.visits[k].due
const ready=(c,k)=>c.hour>=delay(c.f,k)
const appointments=c=>Object.keys(c.f.visits).filter(k=>!c.f.visits[k].home)
const privateAsk=(c,k)=>ease(c)>=4||fluent(c,k)
const stop=(f,k)=>f.visits[k].home
const wanted=(f,k)=>f.heard.includes(k)?actsOf(k).join(' or '):'hear them in private to learn what they want'
const act=(add,id,label,fn,hint='',group='At the long table')=>add(id,label,{hours:0,hint,group},fn)
const finish=(c,k)=>{
  const f=c.f,v=f.visits[k],t=choice(f,k)
  v.home=c.hour
  const alternatives={wax:'oil',paper:'ink',leather:'cloth',glass:'gem'}
  const item=alternatives[t[3]]||t[3]
  c.xp('heart',2)
  c.give(item,item==='coin'?7:1)
  c.log(t[2]+'\n\nIn the wrapper of the returned book you find '+(item==='coin'?'seven coin':c.item(item).name.toLowerCase())+'.')
  c.mark('visit'+k,'Called on '+guestHead(k))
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
  const g=guests[k]
  return guestHead(k)+' · '+home(c,k)+'\n\n'+g[3]+'\n\n'+(f.heard.includes(k)?'Try “'+wanted(f,k)+'” in the subject index.':'Private talk is free. Heart and speech 4 or a certificate in '+speech[g[2]].name+' saves two hours.')+
    ' Brought · '+(carry(f).map(id=>titles[id][1]+' ('+titles[id][3]+')').join(', ')||'no books')+'.'
}
const carry=f=>[...new Set([f.open,...f.hold].filter(Boolean))]
export function tableActions(c,add){
  const f=c.f,k=f.guest
  if(!k){
    for(const id of keys)if(offered(c,id))act(add,'meet'+id,'Sit with '+guestHead(id),()=>{
      f.guest=id
      c.log(guests[id][3])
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
  const heard=f.heard.includes(k)
  add('private',heard?'Recall the conversation':'Listen in private',{hours:heard||privateAsk(c,k)?0:2},()=>{
    if(!heard){
      f.heard.push(k)
      c.xp('heart')
    }
    c.log(guests[k][4]+'\n\nLook in the stacks under '+wanted(f,k)+'.')
  })
  if(!heard)return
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
    add('copy'+id,'Make a private copy',{group,hours:1,cost:skilled?{}:{cloth:1},hint:'Extra lore practice. Visit in 24 hours. Craft 3 or Laet’s confession saves cloth.'},()=>together(c,k,id,true))
  }
}

export function fieldActions(c,add){
  const f=c.f
  for(const k of appointments(c)){
    const [,at]=guests[k]
    if(at!==c.at||!ready(c,k))continue
    const w=weather(c), sheltered=c.trait('rain')>0||!(w.wet||w.storm)
    add('visit'+k,'Call on '+guestHead(k),{group:'Returned books',hours:(fluent(c,k)?0:1)+(sheltered?0:1),
      hint:titles[f.visits[k].book][1]+'. '+(sheltered?'':'An extra hour in bad weather without rain protection. ')+(fluent(c,k)?'You speak the local language.':'')},()=>finish(c,k))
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
  if(f.guest)news.push(guestHead(f.guest)+' · '+wanted(f,f.guest)+'.')
  for(const k of appointments(c))news.push(guestHead(k)+' · '+home(c,k)+(ready(c,k)?' now.':' in '+(delay(f,k)-c.hour)+'h.'))
  return news.join(' ')
}
