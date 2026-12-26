// Bookmakers work in counters. Risk is confined to a four-card licence exam.
// The same tune can trigger more than one liability.
import {deal,form} from './kettle.mjs'
import {tracks,play,signal,course,table} from './flight.mjs'
import {off} from './racing.mjs'

const punters=[
  ['Sefa','A chimney brush for luck, across both knees. She always puts a little on two birds. She saw them flying together this morning.'],
  ['The pea union','A shop steward and two auditors climb up carrying a single coin between them.'],
  ['Fisher Pell','His nose runs in the bright sunlight. He cranes his neck for a glimpse of a particular bird.'],
  ['Erris','Before he lost his voice he worked the stalls for Kett. Now he mimes the odds with his hands.'],
  ['The porter','The porter brings a forecast folded in an old invoice. A wet boot print on the crease.'],
  ['Lucky Hudi','“See this?” She has a thumb missing. “Shark as big as a house. That’s all he got.”']
]
const matches=(key,s)=>key[0]==='-'?key[1]===s[1]:s.startsWith(key)
const call=(q,b)=>q.key[0]==='-'?b.wing[q.key[1]].name+' second':Array.from(q.key,i=>b.wing[i].name).join(' then ')
const possible=(book,r)=>book.coins+book.quotes.reduce((s,q)=>q.yes?s+q.stake-(matches(q.key,r)?q.due:0):s,0)
const written=u=>u.quotes.filter(q=>q.yes).length
const summary=u=>{
  const xs=u.race.results.map(r=>possible(u,r))
  return 'After this race '+Math.min(...xs)+'–'+Math.max(...xs)+' counters · '+xs.filter(x=>x>u.coins).length+'/24 chances to profit.'
}
function fresh(c,coins=14,round=1,n=0){
  const race=deal(c),keys=[...new Set(race.results.map(s=>s[0]))],runner=[...new Set(race.results.map(s=>'-'+s[1]))],pairs=[...new Set(race.results.map(s=>s.slice(0,2)))]
  const quotes=[]
  for(let i=0;i<6;i++){
    const pool=(i===5?runner:i===4?pairs:keys.length?keys:runner)
    const key=pool.length?pool.splice(c.rand(pool.length),1)[0]:c.pick(race.results).slice(0,2)
    const stake=[2,3,2,3,1,2][i]
    const count=race.results.filter(s=>matches(key,s)).length
    const due=Math.max(stake+1,Math.round(stake*24/count)+(c.rand(5)-3))
    quotes.push({key,stake,due,count,yes:false})
  }
  return {race,coins,round,n,quotes}
}
export function bankScene(f){
  const u=f.bank,b=u.race
  return ['Clerk’s trial '+u.round+'/4 · '+u.coins+' counters · '+(u.n+written(u))+'/10 slips · finish with 18 counters.',
    'Taking a slip adds its stake now. Pay the full amount if it hits. Accept any number. Only counters are at risk. A negative balance ends the trial.',
    tracks[b.k].name+' · '+course(tracks[b.k].road.slice(4))+' · '+table(b.wing),
    form(b),summary(u),f.bankLast].filter(Boolean).join('\n\n')
}
function close(c){
  const f=c.f,u=f.bank,b=u.race,r=c.pick(b.results),tune=r.slice(2)
  const coins=possible(u,r),n=u.n+written(u)
  f.bankLast=signal(tune)+' · '+off(play(b.wing,tracks[b.k].road.slice(4),tune))+'. '+coins+' counters after settlement.'
  c.log(f.bankLast)
  if(coins<0||u.round===4){
    f.bank=null
    if(coins>=18&&n>=10){
      c.give('coin',8);c.xp('guile',2)
      if(c.mark('bank','Kept an honest book over Oyster Street'))c.give('derbyPencil')
      c.log('Kett punches the licence with a little iron punch in the shape of a bird. “You’ve got the place on Sundays if you like.” Eight coin and free form sheets.')
    }else c.log((coins<0?'The last handful of red counters have to come out of Kett’s pocket.':'The final tally reads '+n+' slips and '+coins+' counters.')+' “You should have seen my first book,” he says. “They thought it was some kind of hymn.” Try again for free.')
  }else f.bank=fresh(c,coins,u.round+1,n)
}
export function bank(c,add){
  const f=c.f,u=f.bank
  if(!u){
    if(f.days>=2&&!f.kettle)add('book','Keep the book for Kett',{group:'Red curtain',hours:0,hint:'Four races for a licence. Deal in counters. Your money is safe.'},()=>{
      f.bank=fresh(c);f.bankLast=''
      c.log('Behind the curtain, a perfectly ordinary little desk. Pencil in the groove. A drawer full of counters. Fourteen are yours.')
    })
    return
  }
  u.quotes.forEach((q,i)=>{
    const next={...u,quotes:u.quotes.map((v,j)=>i===j?{...v,yes:!v.yes}:v)}
    add('quote'+i,(q.yes?'Return':'Take')+' '+punters[i][0]+' · '+call(q,u.race)+' · '+q.stake+' in, '+q.due+' out',{group:'Order book',hours:0,hint:q.count+'/24 hit. '+punters[i][0]+'. '+summary(next)},()=>{
      q.yes=!q.yes;c.log(q.yes?punters[i][1]:'A single stroke through the name.')
    })
  })
  add('settle','Close the book · '+written(u)+' slips',{group:'Till',hint:summary(u)},()=>close(c))
  add('fold','Return the pencil',{group:'Till',hours:0,hint:'Abandon the licence trial.'},()=>{
    f.bank=null;c.log('Kett has all the time in the world. “Come in again on Sunday.”')
  })
}


