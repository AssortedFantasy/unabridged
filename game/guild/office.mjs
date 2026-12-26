// Every contract snapshots its party, terms, rolls and house bonuses. Jobs
// settle legs in absolute time. Only the debrief pays out or advances a story.
import {hall,jobLimit,partyLimit,bond,built,near,list,goods,grant,skills,squad,traits,link,pause,named,status} from './common.mjs'
import {lands,sequel,nameOf,opened,disputed} from './countries.mjs'
import {laws} from './house.mjs'
import {weather} from '../weather/climate.mjs'
import {kitTraits} from './kit.mjs'
import {veteran} from './lives.mjs'
const terms={
  careful:['Survey','The client pays 4 coin less. Lower all targets by 2. Each leg takes 2h longer.',-2,-4,2],
  plain:['Deliver','Pass any two tests for full pay.',0,0,0],
  oath:['Swear completion','Earn another 9 coin. Need all three tests. Failed legs cause double injury.',0,9,0],
  express:['Carry the surgeon’s chest','Earn 7 extra coin. Actual weather at each arrival raises targets by up to 4. Gear, field manuals and armour help.',1,7,0],
  race:['Race the mail','Each leg takes 2h less. All targets increase by 2. Earn 5 extra coin.',2,5,-2],
}
const empty={term:'plain',stock:0,boost:-1}
export const boardLine=c=>c.f.jobs.map(j=>j.ids[0]+' · '+lands[j.id].name+' · '+(j.result?'report ready':(j.next-c.hour)+'h to '+skills[j.legs[j.i]]+' ('+(j.i+1)+'/3)')).join('\n')
export function board(c,add){
  const f=c.f
  for(const [id,l] of Object.entries(lands)){
    if(f.jobs.some(j=>j.id===id))continue
    if(disputed(c,id)){
      link(c,add,'read'+id,'Rule on '+l.name,'letter','An answer is needed.','Urgent letters',{land:id})
      continue
    }
    const q=sequel(c,id)
    add('plan'+id,nameOf(c,id),{group:f.keys.includes(id)?'Standing contracts':q?'Follow-up jobs':'New petitions',
      hours:0,hint:l.name+'. '+(q?.legs||l.legs).map(i=>skills[i]).join(' → ')+'. '+goods(l.goods)+'.',
      disabled:!opened(c,id)?'Win '+l.need+' contracts':''},()=>{
      f.dice[id]??=Array.from({length:3},()=>[c.rand(4),c.rand(4)])
      pause(c,'orders',{land:id,...empty})
    })
  }
  if(f.picks.length)add('clear','Stand down '+list(f.picks),{hours:0},()=>{f.picks=[];c.log('A chorus of groans from the doorway. The boots start coming off again.')})
}
export function muster(c,add,limit){
  const f=c.f
  for(const [i,id] of named(c).entries()){
    const picked=f.picks.includes(id)
    add('pick'+id,(picked?'Stand down ':f.picks.length?'Add ':'Lead with ')+id,{group:i<5?'Roll call':'More hands',hours:0,hint:traits(squad(c,[id])),
      disabled:picked?'':status(c,id)||(f.picks.length>=limit?'Party full':'')},()=>{
      if(picked)f.picks=f.picks.filter(k=>k!==id)
      else f.picks.push(id)
    })
  }
  if(f.picks.length>1)add('rotate','Give command to '+f.picks[1],{hours:0,group:'Roll call'},()=>f.picks.push(f.picks.shift()))
}
function contract(c){
  const f=c.f,id=f.land,l=lands[id],q=sequel(c,id),ids=[...f.picks]
  const v=squad(c,ids),lead=f.people[ids[0]],law=f.law,t=terms[f.term],legs=q?.legs||l.legs
  const paired=f.pairs.some(key=>key.split('-').every(k=>ids.includes(k)))
  const goodwill=Number(c.done(l.mark))
  const station=Object.keys(f.country).map(k=>sequel(c,k).stat)
  const power=v.map((x,i)=>x+station.filter(n=>n===i).length+Number(paired)+goodwill+Number(f.end==='family')+
    Number(i===1&&near(c,'press','lamps'))+Number(i===0&&f.rank>=2)+
    (lead?Number(lead.bond>=4)+Number(Boolean(lead.office))+Number(lead.v[i]===Math.max(...lead.v)):0))
  const dt=5+l.need+t[4]+Number(law==='scout')-Number(built(c,'lamps'))
  return {
    cover:f.term==='express'?packCover(c,ids):null,id,ids,power,legs,law,term:f.term,dt,boost:f.boost,
    target:l.target.map(n=>n+(q?3:0)+t[2]),
    pay:9+3*l.need+(q?4:0)+t[3]-(law==='share'?2:0),
    skip:near(c,'beds','chapel'),reroll:near(c,'birds','lamps'),salvage:near(c,'forge','still'),meal:built(c,'pantry'),
    food:f.stock*(near(c,'forge','pantry')?2:1),dice:f.dice[id],paired,goodwill,
    i:0,pass:0,next:c.hour+dt,report:[],wounds:{},result:'',bonus:0,
  }
}
const needed=j=>j.term==='oath'&&j.law!=='rescue'?3:2
const roll=j=>j.power[j.legs[j.i]]+(j.boost===j.i?2:0)
const headline=j=>j.ids.join(' · ')+'\n'+terms[j.term][0]+' · '+needed(j)+'/3 required · '+j.pay+' coin · '+j.food+' provisions · '+j.dt+'h per leg.'
function packCover(c,ids){
  const total={wet:0,fog:0,frost:0,heat:0}
  for(const k of ids){
    const p=kitTraits(c.f.people[k].kit),manual=c.f.manuals[k]
    total.wet+=(p.haul||0)+(p.guard||0)
    total.fog+=(p.sight||0)+(p.focus||0)
    total.frost+=(p.warmth||0)+(p.vigor?2:0)
    total.heat+=(p.might||0)+(p.stealth||0)
    if(manual)total[['fog','heat','frost'][manual.station]]++
  }
  return total
}
function risk(c,j,i){
  if(!j.cover)return {n:0,note:''}
  const w=weather(c,lands[j.id].at,j.next+(i-j.i)*j.dt)
  const k=w.frost?'frost':w.wet?'wet':w.fog?'fog':w.heat?'heat':''
  const n=k?Math.max(0,(w.storm?4:w.wet||w.heat?3:2)-j.cover[k]):0
  return {n,note:' · '+w.kind+' '+w.temp+'°C (+'+n+')'}
}
const test=(c,j,i,see)=>{
  const {n,note}=risk(c,j,i)
  const score=j.power[j.legs[i]]+(j.boost===i?2:0), req=j.target[i]+n
  return (i+1)+'. '+skills[j.legs[i]]+' '+score+' + '+(see?j.dice[i][0]:'0–3')+' vs '+req+note+(j.boost===i?' (push)':'')
}
export function ordersText(c){
  const j=contract(c),l=lands[j.id]
  return (sequel(c,j.id)?.tale||l.ask)+'\n\n'+headline(j)+'\n'+j.legs.map((_,i)=>test(c,j,i,built(c,'press'))).join('\n')+
    '\n\nEqual wins. A ration covers up to 2 short on a roll. Each miss injures a member. Captain adds 1 in their best fields. '+
    (j.paired?'Campfire pair +1. ':'')+(j.goodwill?'Known here +1. ':'')+(j.reroll?'One reroll. ':'')+(j.skip?'First injury spared. ':'')+(j.cover?'Weather cover — wet '+j.cover.wet+', cold '+j.cover.frost+', fog '+j.cover.fog+', heat '+j.cover.heat+'. Forecasts may change. ':'')+
    (laws[j.law]?.[0]||'Ordinary pay')+'.'
}
export function orders(c,add){
  const f=c.f,j=contract(c),limit=partyLimit(c)
  link(c,add,'board','Back to contracts','board','Keep this muster.')
  const cost={};if(f.wins)cost.bread=1;if(f.stock)cost.bread=(cost.bread||0)+f.stock
  add('send','Dispatch to '+lands[j.id].name,{group:'Orders',hours:0,cost,
    disabled:!j.ids.length?'Pick a captain':j.ids.length>limit?'Only '+limit+' members':f.jobs.length>=jobLimit(c)?'Finish a current job first':'',
    hint:'First test in '+j.dt+'h. At most one company per country. Pay and stories await at the guild.'},()=>{
    f.jobs.push(j);f.picks=[];delete f.dice[j.id];pause(c,'board')
    c.log(j.ids[0]+' signs on the captain’s line. '+terms[j.term][0]+'. '+lands[j.id].name+' in '+j.dt+' hours. You can follow their progress in the red book.')
  })
  link(c,add,'terms','Write the terms','terms','Set pay, planned push and supplies.','Orders')
  muster(c,add,limit)
}
export function write(c,add){
  const f=c.f,j=contract(c)
  link(c,add,'orders','Return to orders','orders')
  for(const [k,[label,hint]] of Object.entries(terms)){
    add('set'+k,label,{group:'Client’s terms',hint,hours:0,disabled:f.term===k?'Selected':''},()=>{f.term=k})
  }
  for(const [i,n] of j.legs.entries())add('boost'+i,(f.boost===i?'Cancel push':'Push')+' on leg '+(i+1)+' · '+skills[n],{group:'Forced march',hours:0,hint:'+2 here only. Four hours of recovery for the captain on return.'},()=>{f.boost=f.boost===i?-1:i})
  for(const n of [0,1,2,3])add('pack'+n,n?'Pack '+n+' extra bread':'No extra provisions',{group:'Rations',hours:0,disabled:f.stock===n?'Selected':'',hint:'Each provision covers a shortfall of one or two, automatically.'},()=>{f.stock=n})
}
export function tick(c,from,to){
  const f=c.f
  if(!f.joined||!f.jobs.length)return
  for(const j of f.jobs)while(!j.result&&j.next<=to){
    const i=j.i, dice=j.dice[i], {n,note}=risk(c,j,i), req=j.target[i]+n, l=lands[j.id]
    let score=roll(j)+dice[0], detail='Leg '+(i+1)+'. '+skills[j.legs[i]]+' '+score+'/'+req+note+'. '
    if(score<req&&j.reroll){score=roll(j)+dice[1];j.reroll=false;detail+='Reroll '+score+'. '}
    if(score<req&&j.food&&req-score<=2){j.food--;score=req;detail+='Used a provision. '}
    if(score>=req){
      j.pass++;if(score>=req+3&&j.law!=='rescue')j.bonus++
      detail+='Passed. '
    }else if(j.skip){j.skip=false;detail+='Miss, no injury. '}
    else{
      const id=j.ids[i%j.ids.length],n=Math.max(2,Math.min(12,req-score)*(j.law==='rescue'?1:2))*(j.term==='oath'?2:1)
      j.wounds[id]=(j.wounds[id]||0)+n;detail+='Miss. '+id+' hurt. '
    }
    j.report.push(detail+(sequel(c,j.id)?['On the approach.','At the heart of the trouble.','Coming home.'][i]:l.notes[i]))
    if(++j.i===3){
      j.result=j.pass>=needed(j)?'Success':'Failure'
      if(j.boost>=0)j.wounds[j.ids[0]]=(j.wounds[j.ids[0]]||0)+4
      for(const [k,n] of Object.entries(j.wounds)){
        const p=f.people[k]
        // An eight-hour rest can pass the moment they arrive.
        p.until=j.next+Math.ceil(n/(built(c,'beds')?2:1))
      }
      c.log('Word from '+l.name+'. '+j.result+' ('+j.pass+'/3). '+j.ids[0]+' has left a report at the guild.')
    }else j.next+=j.dt
  }
}
function settle(c,j){
  const f=c.f,l=lands[j.id],q=sequel(c,j.id),won=j.result==='Success'
  veteran(c,j)
  let final=''
  if(won){
    f.wins++
    if(j.cover){c.give('guildTea',2);c.mark('express','Delivered the surgeon’s chest');c.log('The surgeon sends two field doses back with the runner.')}
    const pay=j.pay+j.bonus
    c.give('coin',pay);grant(c,l.goods);if(j.law==='scout')grant(c,l.goods)
    if(j.meal)c.give('bread')
    if(j.salvage)c.give('iron')
    final='Net pay '+pay+' coin. '+goods(l.goods)+(j.law==='scout'?' twice':'')+(j.meal?', 1 bread':'')+(j.salvage?', 1 iron':'')+'.'
    f.people[j.ids[0]].lead++
    if(!f.letters.includes(j.id)){
      f.letters.push(j.id);final+=' A letter needs a ruling on the board.'
      c.mark('first','Brought the first guild contract home')
    }else if(q&&!f.keys.includes(j.id)){
      f.keys.push(j.id);final+='\n\n'+q.finish+' A new expedition is available in the map room.'
      c.mark('key'+j.id,'Found a way below '+l.name)
    }
  }else final='No pay. '+j.ids[0]+' has marked the dangerous ground. Train, change the terms or take provisions and try again.'
  for(const id of j.ids){
    const h=f.people[id];h.jobs++
    bond(c,id,1+Number(won&&j.law==='share'))
    // Learn weakest field encountered every second job, capped below school.
    if(!(h.jobs%2)){
      const i=[...j.legs].sort((a,b)=>h.v[a]-h.v[b])[0]
      if(h.v[i]<3){h.v[i]++;final+=' '+id+' learned '+skills[i]+'.'}
    }
  }
  f.jobs=f.jobs.filter(t=>t!==j)
  f.archive.unshift(l.name+' — '+j.result+'\n'+headline(j)+'\n'+j.report.join('\n')+'\n\n'+final)
  f.archive.length=Math.min(f.archive.length,6)
  c.xp('heart',won?2:1);c.log(f.archive[0])
}
export function tracking(c,add){
  const f=c.f,home=c.at===hall
  for(const j of f.jobs){
    const g=lands[j.id].name
    if(j.result){
      if(home)add('pay'+j.id,'Hear '+j.ids[0]+'’s report',{hours:0,group:g,hint:j.result+' · '+j.pass+'/3. Release party, collect pay and letters.'},()=>settle(c,j))
      continue
    }
    if(home&&f.page!=='reports'||!home&&!built(c,'birds')||!home&&!f.signals)continue
    const id=j.id
    add('check'+id,'Read dispatches from '+g,{hours:0,group:g,hint:test(c,j,j.i,built(c,'press'))+'. '+(j.next-c.hour)+'h remaining.'},()=>{
      c.log(headline(j)+'\n'+j.report.join('\n')+'\n\nAhead\n'+j.legs.slice(j.i).map((_,i)=>test(c,j,j.i+i,built(c,'press'))).join('\n'))
    })
    if((home&&f.page==='reports')||(!home&&f.signals)){
      add('supply'+id,'Send a food parcel',{group:g,cost:{bread:1},hours:0,hint:'Cover a miss by up to 2.',disabled:j.food>=3-j.i?'Fully supplied':''},()=>{
        j.food++;c.log('Tied tight against the weather and away into the changing light.')
      })
      if(j.boost<0||j.boost>=j.i)add('force'+id,j.boost===j.i?'Cancel forced march':'Push on the next leg',{group:g,hours:0,hint:'+2 on this leg, replaces a later push. Captain needs 4h recovery.'},()=>{
        j.boost=j.boost===j.i?-1:j.i;c.log('Fresh orders for '+j.ids[0]+'.')
      })
      if(home)add('wait'+id,'Wait for next dispatch',{scheduled:true,hours:j.next-c.hour,group:g},()=>c.log('You sit down beside the door with the accounts.'))
    }
  }
  if(f.jobs.some(j=>!j.result)&&!home&&built(c,'birds'))add('signals',f.signals?'Put away message slips':'Give field orders',{hours:0,group:'Guild pigeons'},()=>{f.signals=!f.signals})
  if(home&&f.page==='reports')f.archive.forEach((line,i)=>add('past'+i,(i+1)+'. '+line.split('\n')[0],{hours:0,group:'Recent reports'},()=>c.log(line)))
}
