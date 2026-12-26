// A plan is calculated from dates in the live rate book. It never rolls
// ahead speculatively or snapshots another adventure. Future pregnancies,
// remarriages and encounters can therefore change the next visit.
import {lane,days,age,alive,person,name,act,bond} from './common.mjs'
import {bookName} from './identity.mjs'
import {rememberReturn} from './intimate.mjs'
export const planning=()=>({bookmark:0,alert:false,roadDay:0,letters:[],lastSent:0,watchFor:'',waitDay:0})
const call=act('Keep a date')
const write=act('Letters home')
export const chapters=[0,3,6,10,14,18]
export const phase=(f,p)=>chapters.findLastIndex(n=>age(f,p)>=n)
const watched=(f,p)=>f.family.includes(p.id)||f.spouse===p.id||p.id===f.bookmark||f.walking===p.id
export function dates(c,only=false){
  const f=c.f,xs=[]
  function put(day,p,text,kind=''){
    if((only&&!watched(f,p)&&p.id!==0)||day<=f.day)return
    xs.push({day,id:p.id,kind,title:(p.name?p.name+' · ':'')+text})
  }
  if(f.bairn)put(f.bairn,{id:0},'Birth at Long Cottage')
  for(const p of alive(f)){
    if(p.due)put(p.due,p,'A child expected')
    if(p.suit&&(p.id<p.suit||watched(f,p)))put(p.date,p,'Banns with '+name(f,p.suit),'banns')
    if(p.end-f.day<=days){
      if(!p.extra)put(p.end-14,p,'Time to arrange relief')
      put(p.end-1,p,'Last day at home')
    }
    if(watched(f,p)){
      const cur=phase(f,p),y=age(f,p)
      if(f.family.includes(p.id)){
        const year=chapters[cur+1]
        if(year)put(p.born+days*year,p,'New chapter at '+year,'chapter')
      }
      if(p.id===f.bookmark||p.spouse){
        const next=p.born+(y+1)*days
        if(next<p.end)put(next,p,'Turns '+(y+1))
      }
      if(y<18)put(p.born+18*days-1,p,'Last day of apprenticeship')
      if(p.illness>1)put(f.day+p.illness,p,'Back on foot')
      if(p.grief>1)put(f.day+p.grief,p,'End of mourning')
    }else if(age(f,p)===17)put(p.born+18*days,p,'Comes of age')
  }
  const contract=f.stories.shirts
  if(contract?.step===2&&contract.until)put(contract.until,{id:0},'Last delivery day for shirts')
  const unique=new Set()
  return xs.sort((a,b)=>a.day-b.day).filter(x=>{
    const k=x.day+'-'+(x.kind==='banns'?Math.min(x.id,f.people[x.id].suit):x.id)
    if(unique.has(k))return false
    unique.add(k);return true
  })
}
export function timely(c,n){
  const f=c.f
  const missed=dates(c).filter(x=>x.day<=f.day+n)
  const current=f.family.map(k=>person(f,k)).filter(p=>p&&!p.memories?.includes(phase(f,p))&&p.born+days*(chapters[phase(f,p)+1]||999)<=f.day+n)
  const items=[]
  if(current.length)items.push('Last chance now for a chapter with '+current.map(p=>p.name).join(', ')+'.')
  if(missed.length)items.push('By day '+(f.day+n)+' · '+missed.slice(0,4).map(x=>x.title+' (day '+x.day+')').join(', ')+(missed.length>4?' and '+(missed.length-4)+' more.':'.'))
  return items.join('\n')
}
function jump(c,add,x,id,title){
  if(!x)return
  const f=c.f,n=x.day-f.day,confirm=n>=14&&(f.waitDay!==x.day||f.watchFor!==id)
  const hint='Day '+x.day+' · '+x.title+'. '+(confirm?'Review what else will pass.':n+' days everywhere, to about 8h.')
  call(add,id,confirm?title:f.watchFor===id&&f.waitDay===x.day?'Confirm · day '+x.day:title,hint,()=>{
    if(confirm){f.watchFor=id;f.waitDay=x.day;f.skip=0;c.log('To day '+x.day+' for '+x.title+'. '+timely(c,n)+' Pick this date again to commit.');return}
    f.watchFor='';f.waitDay=0;f.skip=0
    c.log('You circle the day set aside for '+x.title+'. The common work of the lane fills in the space around it.')
  },{scheduled:true,hours:confirm?0:n*24+8-c.time})
}
export function planScene(c){
  const f=c.f,b=person(f,f.bookmark),xs=dates(c,true)
  const out=[]
  if(b)out.push('Following '+b.name+'.')
  if(f.alert)out.push('Post from home is open.')
  if(f.waitDay>f.day)out.push('Review the journey to day '+f.waitDay+'. '+timely(c,f.waitDay-f.day))
  else if(f.skip)out.push('Before you confirm · '+(timely(c,f.skip)||'No known family dates in the next '+f.skip+' days.'))
  else if(xs.length)out.push('Your dates · '+xs.slice(0,4).map(x=>'Day '+x.day+' · '+x.title).join('\n'))
  return out.join('\n')
}
export function planner(c,add){
  const f=c.f,all=dates(c),home=dates(c,true)
  const next=all[0],kin=home[0],chapter=home.find(x=>x.kind==='chapter')
  const ward=home.find(x=>x.id===f.bookmark&&x.id)
  jump(c,add,next,'firstDate','Next known event')
  if(kin&&kin.day!==next?.day)jump(c,add,kin,'homeDate','Next family date')
  if(chapter&&![next?.day,kin?.day].includes(chapter.day))jump(c,add,chapter,'chapterDate','Next childhood chapter')
  if(ward&&![next?.day,kin?.day,chapter?.day].includes(ward.day))jump(c,add,ward,'watchDate','Date for '+name(f,f.bookmark))
  if(f.waitDay||f.skip)call(add,'declineDate','Cancel the long wait','',()=>{f.skip=0;f.waitDay=0;f.watchFor='';c.log('You put the leaf back under the clip.')})
  write(add,'notify',f.alert?'Close the post':'Ask for letters on the road',f.alert?'No more correspondence while travelling.':'A journal reminder of the next family date. Write home after three days away.',()=>{
    f.alert=!f.alert
    c.log(f.alert?'You prick a hole in the leaf beside your name. With the book held up to a light the hole becomes a little star. Post for you is to follow the road.':'You slip a piece of black paper under the hole. The post stays in the lane.')
  })
  if(f.letters.length)write(add,'archive','Read the household letters','Last six letters.',()=>c.log(f.letters.join('\n\n')))
}
export function rememberDate(c,add,p){
  const f=c.f
  call(add,'watchFor',f.bookmark===p.id?'Stop following dates':'Mark '+p.name+'’s page','Show birthdays and important dates under Spend time here. Family dates are included automatically.',()=>{
    f.bookmark=f.bookmark===p.id?0:p.id
    c.log(f.bookmark?'The red ribbon goes in beside '+p.name+'. The dates will be on your calendar.':'You pull the ribbon clear and wind it on a finger.')
  })
}
export function dueSoon(c){
  if(!c.f.alert)return ''
  const xs=dates(c,true)
  return xs[0]?'Diary · '+xs[0].title+', day '+xs[0].day+'.':''
}
function archive(f,text){
  f.letters.unshift('Day '+f.day+' · '+text);if(f.letters.length>6)f.letters.pop()
}
export function letterRoad(c,add){
  const f=c.f
  if(!f.alert||c.at===lane||!f.roadDay||f.day-f.roadDay<3||f.day-f.lastSent<3)return
  const recipients=[...new Set([f.bookmark,f.spouse,...f.family])].map(id=>person(f,id)).filter(Boolean)
  if(!recipients.length)return
  const index=Math.max(0,recipients.findIndex(p=>p.id===f.address))
  const p=recipients[index],next=recipients[(index+1)%recipients.length]
  const free=c.done('core:post')||['folio','wolf','house'].includes(c.job)
  if(next!==p)write(add,'address','Address it to '+next.name+' instead',
    'Cycle through '+recipients.map(q=>q.name).join(', ')+'. Keep your calendar bookmark.',()=>{
      f.address=next.id
      c.log('You turn the card over to write the address. '+next.name+', '+c.place(lane).name+'.')
    })
  write(add,'postcard','Write home to '+p.name,'Send a little of '+c.place(c.at).name+'. Earn trust. One card every three days away.'+
    (f.spouse&&p.id!==f.spouse?' Only a letter to '+name(f,f.spouse)+' counts towards your homecoming.':''),line=>{
    const letter='“'+(line||'I thought of you here.')+'” · '+bookName(c)+', '+c.place(c.at).name+'.'
    f.lastSent=f.day;bond(p);p.posted=f.day;p.card=letter
    archive(f,'To '+p.name+' · '+letter);c.log(letter+' A carter promises to see it delivered to '+p.name+'. It will go in the household book.')
  },{hours:1,cost:free?{}:{ink:1},input:{label:'Postcard',initial:'I would have liked you to see this.',limit:120}})
}
export function travel(c,a,prev){
  const f=c.f
  if(!f.day||prev.at===c.at)return
  if(prev.at===lane){
    f.roadDay=f.day;f.departed=c.fame;f.address=0
    if(f.knot)f.dueHome=f.day+f.knot
    for(const p of alive(f))if(watched(f,p))p.was=age(f,p)
  }
  if(c.at===lane&&f.roadDay){
    const n=f.day-f.roadDay
    if(n>0)rememberReturn(c,f,n)
    f.dueHome=0
    if(n>=7){
      const p=person(f,f.spouse)||f.family.map(k=>person(f,k)).find(Boolean)||person(f,f.bookmark)
      if(p){
        const sent=p.posted>=f.roadDay
        const text=age(f,p)<4?'You ask '+p.name+' to come to you. A fist closes round somebody else’s finger. You have the good sense to sit quietly and wait.':
          sent?p.name+' comes to the door holding a piece of your last letter. The rest has been passed round so often it’s lost.':
          p.was<age(f,p)?p.name+' has put a new mark on the door since you went away. Somebody has labelled it with a date and no other words.':
          c.fame>f.departed?p.name+' has heard three different versions of your travels. There is a fourth place on the page for the one you’ll tell.':
          'You knock before opening your own door. Inside, '+p.name+' is laughing at something somebody said while you were still out in the lane.'
        archive(f,text);c.log(text)
        if(p.spouse){f.homecoming={days:n,wrote:!!sent,card:sent?p.card||'':'',deeds:c.fame-f.departed,id:p.id,day:f.day}}
        if(!sent&&n>=28)bond(p,-1)
      }
    }
    f.roadDay=0
  }
}
