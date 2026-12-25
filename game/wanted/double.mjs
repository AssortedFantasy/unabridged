// The common roll used to have no notion of who was standing at the desk.
// The name here is free text. The person is anchored by an actual stolen
// possession, removed on issue. Only wanted state is ever changed.
import {active,owner,id,taste,prop,trophies} from '../disgrace/common.mjs'
import {here,hub,ward,offer,award,get,place,influence,risk,wards,pager,open,tab,heart} from './law.mjs'
const escape=['cart','rope','kite','dive','mine','paper','death','turn','army']
const enabled=c=>active(c)&&!!c.state.flags.disgrace?.alias
const prisoner=f=>f.cast&&f.now>=f.cast.until
const present=(c,q)=>hub(c)===q.meet
const title=q=>owner(q.from)+' as “'+q.alias+'”'
function drop(c,keep=false){
  const f=c.f,q=f.cast
  if(!q)return
  const x=get(f,q.writ)
  if(x)x.hold=0
  if(keep)c.give(id(q.from))
  f.cast=null
  if(f.page)open(f)
}
export function freed(c){
  const f=c.f,q=f.cast
  if(!q||get(f,q.writ))return
  c.log('The original writ is gone. The turnkey tears the copy down the middle. '+owner(q.from)+' leaves with the '+prop(q.from).toLowerCase()+' and somebody else’s umbrella.')
  drop(c)
}
export function leadDouble(c){
  const q=c.f.cast
  if(q)return prisoner(c.f)?title(q)+' in the yellow gallery. Make an escape from the Hundredweight to bring your double out. Discharging the writ also frees them.':
    title(q)+' at '+place(c,q.meet)+' · '+(q.until-c.f.now)+' active hours before the van comes.'
  const r=c.f.rival
  if(r)return owner(r.from)+' is using your name at '+place(c,r.where)+'. Settle up under Writs and witnesses.'
}
export function redirectScene(c){
  const f=c.f
  if(f.page==='alias')return 'Lodge a personal effect with your description under the name '+c.state.flags.disgrace.alias+'. The watch puts the charge on its former owner for twelve hours. Find them at the local seat to trade places. Otherwise they go to the Hundredweight and the complaint comes back to you with two more points of evidence.'
}
export function redirect(c,add){
  const f=c.f,x=get(f),q=f.cast,r=f.rival
  const act=offer(c,add,'Another you')
  if(enabled(c)&&!q&&!r&&x){
    if(f.page==='writ'&&!x.work.double&&trophies(c).length)tab(c,add,'alias','Put the writ on somebody else','Spend a trophy from Good company. Twelve hours to meet your double.','Another you')
    if(f.page==='alias'){
      for(const k of pager(c,add,trophies(c))){
        act('blame'+k,'Put it on '+owner(k),'Spend '+prop(k)+'. Meet at '+place(c,wards[x.ward].seat)+'.',()=>{
          const alias=c.state.flags.disgrace.alias
          x.work.double=true;x.hold=f.now+12
          f.cast={from:k,alias,writ:x.id,meet:wards[x.ward].seat,until:x.hold}
          open(f,'cases')
          c.log('A man of ordinary intelligence would ask how you came by it. You make a point of waiting for the other clerk. He goes to the cupboard and comes out with a hat of the right size to arrest '+owner(k)+'.')
          c.mark('borrowed','Had a stand-in arrested on the common roll')
        },{hours:0,cost:{[id(k)]:1}})
      }
    }
  }
  if(!['cases','writ'].includes(f.page))return
  if(q&&!prisoner(f)){
    const victim=owner(q.from),reason=present(c,q)?'':'Find '+victim+' at '+place(c,q.meet)
    act('ditch','Show yourself to the escort','Recover the trophy. The writ comes straight back.',()=>{
      c.log('The escort sees the two of you together, right down to the same offensive tilt of the head. “Rotten luck,” he says, though it isn’t clear to which of you.')
      drop(c,true)
    },{disabled:reason})
    const easy=heart(c)>=4||taste(q.from)==='vanity'
    act('split','Offer to share your name','Hire a double for three inspections. Lose the trophy. Writ resumes.',()=>{
      c.log('“I get the east side of the street,” says '+victim+'. “And if I catch you using my name to borrow anything more substantial than a match I will knock your teeth out.”')
      f.cover+=3;drop(c);award(c,'mirror','Put a second self on wages','wantedSlip')
    },{cost:easy?{}:{coin:3},disabled:reason})
    act('van','Have the van called early','Restore the writ with two extra points of evidence. Move your double to prison.',()=>{
      const y=get(f,q.writ)
      y.hold=0;y.pressure+=2;q.until=f.now
      c.log('You give the first letter of the name. The van doors open like a saint’s two hands and clap shut on '+victim+'.')
    },{hours:0})
  }else if(q){
    act('spend','Sell the second likeness','Close this writ for 8 coin in your pocket. Your double gets out on somebody else’s money and can charge up to 2 more coin and 2 heat on your next arrival at the seat.',()=>{
      const y=get(f,q.writ)
      f.rival={...q,where:q.meet};f.cases=f.cases.filter(z=>z!==y);f.closed++
      if(f.selected===y.id)f.selected=f.cases[0]?.id||0
      c.give('coin',8)
      c.log('They put your portrait on a race card with the likeness of '+owner(q.from)+' beside it. One of the bookmakers buys the warrant out of the gate money. “Which one of them,” says the caption, “will have you first?”')
      drop(c)
    })
  }
  if(r){
    const who=owner(r.from),why=hub(c)===r.where?'':'Find them at '+place(c,r.where)
    act('sellname','Sell them the name outright','Take nine coin. The rival keeps the trophy and you lose two local trust.',()=>{
      c.give('coin',9);influence(f,here(c),-2)
      c.log('“I’ve grown rather fond of '+r.alias+'.” '+who+' folds the letters away very carefully. “Such a pity they have to die.”')
      f.rival=null
    },{disabled:why})
    act('strike','Face them down in public','Demand the trophy back. Lose three local heat as the crowd looks at the other one.',()=>{
      c.give(id(r.from));risk(f,here(c),-3)
      c.log('Both of you draw breath. Both of you shout “Thief!” The crowd tackles the one who sounds more educated. You give '+who+' a salute with the recovered prize.')
      f.rival=null
    },{disabled:why})
  }
}
export function timeDouble(c,prev){
  const f=c.f,q=f.cast
  if(!q||prev>=q.until||f.now<q.until)return
  const target=get(f,q.writ)
  if(!target)return
  target.hold=0;target.pressure+=2
  c.log('The van has taken '+title(q)+' to the Hundredweight. They gave a very good description of you on the way in. The writ is yours again.')
}
export function doubleAfter(c,a,prev){
  const f=c.f
  freed(c)
  if(f.rival&&prev.at!==c.at&&hub(c)===f.rival.where&&!f.rival.met){
    f.rival.met=true;risk(f,here(c),2)
    const n=Math.min(c.count('coin'),2)
    if(n)c.take('coin',n)
    c.log('Someone has been living here under the name of '+f.rival.alias+'. There is a little matter of a hotel bill. '+n+' coin, +2 heat. Open Writs and witnesses to get even.')
  }
  const q=f.cast
  if(!q||!prisoner(f))return
  const route=a.id.startsWith('gaol:')&&escape.includes(a.id.slice(5))&&prev.flags.gaol?.mode&&!c.state.flags.gaol?.mode
  const opened=!prev.marks['gaol:descent']&&c.done('gaol:descent')
  if(!route&&!opened)return
  const x=get(f,q.writ)
  x.pressure=Math.max(0,x.pressure-2);x.work.packet=true
  f.cover+=2
  c.log('The last hand out of the prison fastens on your arm. “Suicide,” mutters '+owner(q.from)+', “ought to be very easy, looking at you.” They shake the prize out of a sleeve and give you two passes in the name you share. They will contradict the whole story.')
  award(c,'two','Broke the wrong self out of the Hundredweight','wantedInk')
  drop(c,true)
}
