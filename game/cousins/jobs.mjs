import {decks,kin,who,names,tempers} from './kin.mjs'
import {open,back,giftsOf,skilled,ids,tie,change,nurse,relation} from './table.mjs'
import {wedding} from './wedding.mjs'
import {window} from './window.mjs'
import {move} from './move.mjs'

const contracts={wedding,window,move}
export const officeInit=()=>({
  cast:[],job:'',work:null,clients:{},history:{},post:{},contractDeck:0
})
const skills=f=>[0,1,2,3].map(g=>f.cast.some(i=>skilled(f,i,g)))
const status=(f,i)=>who(i)+' ('+giftsOf(f,i)+', '+tempers[kin[i].temper]+', trust '+f.trust[i]+')'
const introduce=f=>{
  if(!f.cast.length)return 'Choose two Nocks. A close pair (+2) anticipates each other. A feuding pair (−2) has other uses. At trust 4 a player gives the performance everything.'
  return f.cast.map(i=>status(f,i)).join(' & ')+(f.cast.length===2?' · '+relation(tie(f,...f.cast)):'')
}
function troupe(c){
  const f=c.f,[a,b]=f.cast,[hands,voice,eyes,nerve]=skills(f),bond=tie(f,a,b)
  return {a,b,hands,voice,eyes,nerve,bond,close:bond>=2,feud:bond<=-2,
    devotion:f.cast.filter(i=>f.trust[i]>=4).length,
    actor:c.done('stage:house')||c.trait('voice')>=1||c.past==='court',
    captain:c.done('sail:charted')||c.trait('sail')>=1||c.job==='ford'}
}
function end(c,choice){
  const f=c.f,job=f.job,contract=contracts[job],result=contract.outcomes[choice],s=troupe(c)
  f.clients[job]=choice
  f.history[job]=f.cast.slice()
  f.work=null;f.job=''
  for(const i of f.cast)nurse(f,i,2)
  const rel=change(f,s.a,s.b,disputed(f)?-1:1)
  open(f,'office')
  c.give('coin',result.pay)
  c.xp(result.skill,3)
  c.log(result.text+'\n\n'+names(f.cast)+' · '+relation(rel)+'. '+result.pay+' coin. Read the follow-up letter at the office.')
  c.mark(job,result.mark)
  if(Object.keys(f.clients).length===3)c.log('On each receipt there is a little bird pecking at a stone. Under the third there is also a name. “MOTHER. Charge to my old account.”')
}
// A private settlement can improve a pair again, including after a public job.
const disputed=f=>tie(f,...f.cast)<=-2
export function officeScene(c){
  const f=c.f,job=contracts[f.job]
  if(f.page==='office')return [
    'KIN TO LET. One cousin in charge and two to oblige. Aunts, witnesses, embarrassing in-laws. No burials without a body.',
    'Available · '+(Object.keys(contracts).filter(j=>!f.clients[j]).map(j=>contracts[j].name).join(' · ')||'All the commissions are in.'),
    'Both players gain 2 trust. Their tie grows one step closer unless already in a feud (−2 or worse), in which case it falls one step. Jobs can wait while you eat at home.',
    f.job?'In rehearsal · '+job.name+' · '+introduce(f):''
  ].filter(Boolean).join('\n\n')
  if(f.page==='cast')return [job.name+' · '+job.letter,job.tip,introduce(f),f.work?'Starting over clears this rehearsal. Other commissions have to wait unless you release the players.':''].filter(Boolean).join('\n\n')
  if(f.page==='work')return job.name+' · '+introduce(f)+'\n\n'+job.scene(c,troupe(c))
  if(f.page==='mail'){
    const result=job.outcomes[f.clients[f.job]]
    return job.name+' · '+names(f.history[f.job])+'\n\n'+result.text+'\n\n'+result.letter
  }
}
const act=(add,id,label,effect,hint='',group='Kin to let')=>add(id,label,{hours:0,group,hint},effect)
export function officeActions(c,add){
  const f=c.f
  if(f.round<2)return
  if(!f.page){
    act(add,'office','Kin to let · office',()=>open(f,'office'),'Hire out a pair of relations. '+Object.keys(f.clients).length+'/3 commissions.')
    return
  }
  if(!['work','cast','office','mail'].includes(f.page))return
  const job=contracts[f.job]
  if(f.page==='work'){
    job.actions(c,add,troupe(c),choice=>end(c,choice))
    act(add,'office','Pause at the office',()=>open(f,'office'),'You can come back to this exact moment.')
    return true
  }
  if(f.page==='mail'){
    const r=job.outcomes[f.clients[f.job]]
    if(!f.post[f.job])add('reply',r.reply,{hint:r.effect},()=>{
      f.post[f.job]=true;r.give(c)
    })
    act(add,'office','File the letter',()=>{f.job='';open(f,'office')})
    return true
  }
  if(f.page==='office'){
    back(f,add)
    if(f.work){
      act(add,'resume','Resume '+job.name,()=>open(f,'work'))
      act(add,'recast','Recast from the beginning',()=>{f.work=null;open(f,'cast')},'Discard the scene and keep the commission.')
    }else{
      for(const [j,t] of Object.entries(contracts)){
        if(!f.clients[j])act(add,'hire'+j,t.name,()=>{f.job=j;open(f,'cast')},t.letter)
        else act(add,'mail'+j,'Read '+t.sender+(f.post[j]?'':' · new'),()=>{f.job=j;open(f,'mail')},t.name,'Letters')
      }
    }
    return true
  }
  act(add,'office','Return to the letters',()=>{f.job='';open(f,'office')})
  if(f.cast.length===2){
    add('begin','Take the commission',{hours:1,hint:job.forecast(c,troupe(c))},()=>{
      f.work=job.init(c,troupe(c));open(f,'work');c.log(job.start)
    })
    for(const i of f.cast)act(add,'release'+i,'Release '+who(i),()=>{f.cast=f.cast.filter(j=>j!==i)})
  }else{
    for(const [d,[label]] of decks.entries())if(d!==f.contractDeck)
      act(add,'look'+d,label,()=>{f.contractDeck=d},names(ids.slice(d*4,d*4+4)),'Other decks')
    for(const i of ids.slice(f.contractDeck*4,f.contractDeck*4+4)){
      if(f.cast.includes(i))act(add,'release'+i,'Release '+who(i),()=>{f.cast=[]})
      else act(add,'choose'+i,'Cast '+who(i),()=>{f.cast.push(i)},status(f,i)+(f.cast.length?' · '+relation(tie(f,i,f.cast[0])):''),decks[f.contractDeck][0])
    }
  }
  return true
}
