// Each settlement points at a real village ID or a boat trade. No reservation.
// legacy book[n].invited supplies one displaced relative, see legacy/letters.mjs.
// Active references retain a snapshot when their signer dies or changes jobs.
import {adults,person,bond,houses,whereabouts,trades,jobName,make,join,traits,note,act} from './common.mjs'
import {vacancy} from './sim.mjs'
import {arrivals,baggage,caseText,caseActions} from './porters.mjs'
const call=act('The last mile')
const seats=['work','roof','friend']
const labels=['Find a master','Ask for a bed','Make a friend']
const witness=['At work. Sets the offered trade.','At home. Their yard offers a bed if one is free.','Away from home and work. Introduces a circle of friends.']
const titled=['Master','Roof','Friend']
export const mileState=()=>({mile:{at:'',tab:'',list:{},done:{},page:0,returning:''}})
export const mileItems={
  villagePass:{name:'Copper doorstep',slot:'charm',traits:{speech:2,speed:2},tags:'copper metal key',desc:'A tiny model of the step at the Cut. The reverse bears a long list of names.'}
}
const papers=f=>f.mile.list[f.mile.at]
const finished=f=>Object.keys(f.mile.done)
const index=f=>f.mile.tab.slice(1)*1
const title=(f,k)=>f.mile.list[k].name
const market=f=>f.mile.done
const passage=c=>arrivals(c).filter(x=>!c.f.mile.list[x.id])
function point(c,id,text){c.f.mile.tab=id;c.f.mile.page=0;c.log(text)}
const navigate=(c,add,key,label,tab,hint='')=>call(add,key,label,hint,()=>point(c,tab,label+'.'))
const compatible=(p,j)=>p.nature===j.nature||p.trade===j.job||traits[j.nature][2]===p.trade||p.trust>=2
function wanted(c,p,i,h){
  const place=whereabouts(c,p,c.hour+h)
  if(place.includes(' · '))return false
  const work=place===trades[p.trade]?.[1],home=place===houses[p.h]
  return i===0?work:i===1?home:!home&&!work
}
function candidates(c,j,i){
  const rows=[]
  for(const p of adults(c.f)){
    if(j.refs.some(r=>r?.id===p.id))continue
    for(let n=0;n<25;n++)if(wanted(c,p,i,n)){
      rows.push({p,n,match:compatible(p,j)})
      break
    }
  }
  return rows.sort((a,b)=>a.n-b.n||Number(b.match)-Number(a.match)||a.p.id-b.p.id)
}
const who=(j,i)=>j.refs[i]?.name||'—'
const grade=j=>j.refs.filter(r=>r?.match).length
function summary(f,j){
  const status=j.refs.map((r,i)=>titled[i]+' · '+who(j,i)+(r?.match?' ★':'')).join(' / ')
  const bed=j.refs[1]?.h
  return j.name+' · '+jobName(j.job)+' · '+traits[j.nature][0]+'\n'+status+
    (bed!=null?'\n'+houses[bed]+' · '+vacancy(f,bed)+' spare beds. No reservations.':'')+
    '\n'+(j.outcome?'Baggage · '+j.outcome:'There is still the matter of the '+baggage(j)+'.')
}
export function mileScene(c){
  const f=c.f,m=f.mile,j=papers(f)
  if(!j)return 'At the Cut a pair of boots stands on a stool. Everything else from the lost coach is in the water. The driver carries each passenger the last mile in the same pair of boots.\n\nFind three neighbours to vouch for a newcomer. Unpack what came with them. Offer a fresh start here or a life on the road. '+finished(f).length+' settled.'
  if(m.tab==='case')return caseText(c,j)
  if(/^p\d$/.test(m.tab)){
    const i=index(f)
    return j.name+' · '+witness[i]+' Catch a neighbour now or wait until their next likely appearance. A star means shared trade, temperament, aptitude or trust 2. At two stars the newcomer starts skilled.\n\nWaits advance time everywhere. Changes in health, work and the weather can spoil a forecast.'
  }
  if(m.tab==='place')return summary(f,j)+'\n\n'+(grade(j)>=2?'Skilled, rank 3.':'Rank 1.')+' You may take the offered trade or keep the old one. A new resident joins the rate book for life. Carters follow the road, supplying the cooperative every week.'
  return j.pitch+'\n\n'+summary(f,j)
}
function sign(c,j,i,p){
  const f=c.f
  j.refs[i]={id:p.id,h:p.h,name:p.name,job:p.trade,match:compatible(p,j)}
  const flavor=[
    trades[p.trade]?.[9]||'Keep your eyes on the business at hand.',
    p.mate?'“Mind the kettle. We keep it on the step to let it cool.”':'“You’ll want the spare key. I’ll see if I can remember who had it last.”',
    '“Come back whenever you like. It’ll give me an excuse to get out of the house.”'
  ]
  point(c,'',p.name+' signs. '+flavor[i])
}
function appointments(c,add,j,i){
  const f=c.f,m=f.mile,rows=candidates(c,j,i)
  const n=Math.max(1,Math.ceil(rows.length/6)),pno=m.page%n
  for(const {p,n:delay,match} of rows.slice(6*pno,6*pno+6)){
    const when=whereabouts(c,p,c.hour+delay),h=(c.time+delay)%24
    const details=i===0?jobName(p.trade):i===1?houses[p.h]+' · '+vacancy(f,p.h)+' free':p.name+' · '+traits[p.nature][0]
    const label=(delay?'Wait '+delay+'h · ':'Ask ')+p.name+(match?' ★':'')
    call(add,'portVisit'+p.id,label,details+'. '+when+' at '+h+'h.'+(delay?' Wait only, then ask.':''),()=>{
      if(delay){m.page=0;c.log('You walk down the lane together to find '+p.name+'.')}
      else sign(c,j,i,p)
    },{hours:delay||1})
  }
  if(n>1)call(add,'portNext','More neighbours · '+(pno+1)+'/'+n,'',()=>{m.page=(pno+1)%n;c.log('The next names on the list.')})
  if(i===0&&j.keeper&&j.reply==='open')call(add,'portKeeper','Ask '+j.keeper+' by post ★','Offer '+jobName(j.offer)+' from Malkin. No introduction in the lane.',()=>{
    j.refs[i]={id:0,name:j.keeper,job:j.offer,match:true}
    point(c,'','A letter with a folded corner. “To whom it may concern. I would trust the bearer with my entire house. It was theirs first.”')
  },{hours:1})
  call(add,'portStand','Let the clerk stand in','Free. No star or personal introduction. '+['Keep the old trade.','Try any yard with space.','The clerk keeps in touch.'][i],()=>{
    j.refs[i]={id:0,name:'Clerk',job:j.job,match:false}
    point(c,'','The clerk pulls off a glove and signs with a ring finger dipped in ink.')
  },{hours:2})
}
function finish(c,j,h){
  const f=c.f,m=f.mile,k=m.at,rank=grade(j)>=2?3:1
  const job=j.newJob?j.refs[0].job:j.job
  const signers=j.refs.map(r=>person(f,r.id)).filter(Boolean)
  let id=0
  for(const p of signers)bond(p)
  for(let i=0;i<signers.length;i++)for(const q of signers.slice(i+1))join(f,signers[i].id,q.id,1)
  if(h>=0){
    const p=make(f,h,j.age,{name:j.name,nature:j.nature,trade:job,rank,trust:1+grade(j),money:j.purse??6,line:j.family?['Malkin']:[]})
    id=p.id
    for(const q of signers)join(f,id,q.id,j.refs[2].id===q.id?5:3)
    note(c,j.name+' takes a room at '+houses[h]+' and starts as a '+jobName(job)+'. '+j.after,true)
  }else{
    note(c,j.name+' joins the long cart. '+j.after+' At each settlement the cooperative gets '+rank+' '+jobName(job)+' shifts.',true)
  }
  market(f)[k]={id,job,rank}
  c.xp(trades[job][4],2)
  c.mark('mile'+k,'Walked the last mile with '+j.name)
  if(finished(f).length===3){
    c.give('villagePass');c.mark('porters','Found a place for three travellers')
    c.log('A tiny copper doorstep arrives in the post with three pairs of muddy footprints on it.')
  }
  m.at='';m.tab=''
}
function places(c,add,j){
  const f=c.f,base=j.refs[1].h
  if(j.job!==j.refs[0].job)call(add,'portJob','Switch to '+jobName(j.newJob?j.job:j.refs[0].job),'Applies to residents and carters.',()=>{
    j.newJob=!j.newJob;c.log('The trade is changed on the papers.')
  })
  const title=jobName(j.newJob?j.refs[0].job:j.job)
  for(let i=0;i<6;i++){
    const n=vacancy(f,i)
    if(!n)continue
    const tag=base==null||base===i||!vacancy(f,base)
    call(add,'portBed'+i,houses[i]+' · '+n+' free','Final. Join as '+title+'.'+(!tag?' Pay to transfer the bed offer.':''),()=>finish(c,j,i),{cost:tag?{}:{coin:2},hours:1})
  }
  call(add,'portRoad','Take the long cart','Final. Supply '+(grade(j)>=2?3:1)+' weekly '+title+' shifts instead of moving in.',()=>finish(c,j,-1),{hours:1})
}
function overview(c,add){
  const f=c.f,m=f.mile
  const options=[...Object.values(m.list).filter(j=>!market(f)[j.id]),...passage(c)]
  for(const j of options)call(add,'port'+j.id,(m.list[j.id]?'Rejoin ':'Walk with ')+j.name,j.pitch,()=>{
    m.list[j.id]??={...j,refs:[null,null,null],game:{}}
    m.at=j.id;point(c,'',j.pitch)
  },{group:j.family?'From Malkin Basin':'Waiting at the Cut'})
  for(const k of finished(f)){
    const r=market(f)[k],p=person(f,r.id)
    call(add,'portStory'+k,title(f,k)+' · '+(!r.id?'on the road':p?houses[p.h]:'remembered'),'Find out what became of them.',()=>{
      const j=m.list[k]
      c.log(j.after+' '+(!r.id?'The cart brings '+r.rank+' '+jobName(r.job)+' shifts each week.':p?p.name+' lives at '+houses[p.h]+'. '+jobName(p.trade)+', trust '+p.trust+'.':'The original paper has been transferred to the burial book.'))
    },{group:'New beginnings'})
  }
}
export function mileActions(c,add){
  const f=c.f,m=f.mile,j=papers(f)
  if(!j)return overview(c,add)
  if(m.tab){
    navigate(c,add,'portBack','Back to '+j.name,'')
    if(m.tab==='case')caseActions(c,add,j)
    else if(m.tab==='place')places(c,add,j)
    else appointments(c,add,j,index(f))
    return
  }
  if(!j.outcome)navigate(c,add,'portBag','Unpack the '+baggage(j),'case')
  for(let i=0;i<3;i++)navigate(c,add,'port'+seats[i],(j.refs[i]?'Replace · ':'')+labels[i],'p'+i,witness[i])
  if(j.outcome&&j.refs.every(Boolean))navigate(c,add,'portPlace','Offer a place','place','Choose a trade and a yard or the long cart.')
  call(add,'portOther','Walk with someone else','Keep these papers.',()=>{m.at='';c.log('You leave the papers in the pocket of a dry coat.')})
}
