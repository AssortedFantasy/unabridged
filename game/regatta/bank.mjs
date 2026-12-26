// The bench season uses the same legal moves, tide and opponent as live
// play. Each player has a different deterministic way to value a stroke.
import {goal,kick,orders,resolve,plan,ids,brief,who,waters} from './pitch.mjs'
import {crew,sides,lineup} from './club.mjs'
import {chart,call} from './live.mjs'

const dx=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))
const style={
  pike:['break up the play','Jorry leans so far over his bow he could lick the number off the next boat.'],
  crab:['work the wings','Din whistles the two outside boats up. “Let them worry about the middle.”'],
  gull:['pass ahead of the defence','Hen puts her finger through a hole in the sock ball. “If it starts coming apart, pass it quicker.”'],
  dace:['keep the ball and run','Olive lets her hands trail beside the boat. It’s all in the legs, she says.'],
  flea:['crowd their goal','Cask has put a chair by the far bell. He would like, he says, to spend his retirement there.'],
  bell:['guard the home bell','Matel plants an unlit lamp by the goal. He can see his whole side in the glass.']
}
const months=[
  ['The hole in the wall','People used to get their hot water here for half a penny. The council has bricked up the tap. Jorry has an estimate for getting the boiler going again. “Fifteen pennies. That’s if I do the smashing.”'],
  ['The little stand','The bath children have made a model of their new stand out of loaves of bread. There’s room on the front bench for a whole family of mice. They need eight names on their petition. Each home goal gets a signature.'],
  ['The older hand','Din sits in the ticket booth with the oldest bathman, writing out the names of the jobs in the club. One of them is “thinking of things to do if it rains”. One is “captain”. Under captain they’ve left space for six names.'],
  ['The open window','Tonight, every window in the dyers’ company rooms is open to the baths. The new water board will be chosen by the winner of the league. Seven points will do it. Across the way a man in a gold chain puts his finger to his lips.']
]
export function beginBank(f){
  return {line:[...f.line],round:0,points:0,cash:4,fans:0,names:[],used:[],p:null,swap:-1,gate:'',paid:0,record:[]}
}
const name=k=>crew[k]+' · '+style[k][0]
export function openGame(s,gate,year){
  const i=s.round+1,r=sides[i]
  s.gate=gate;s.used=[]
  s.p=kick(r.pitch,[...s.line,...r.boats],r.first,year%waters[r.pitch].tide.length)
  if(gate==='kids')s.fans+=2
  if(gate==='box')s.cash+=3
  if(gate==='bet')s.cash++
}
function value(p,k,m,r,res){
  const {q,ring}=res
  if(ring!==-1)return ring===0?900:-900
  const ours=q.ball<3,g=goal(q,0),b=q.spots[q.ball],short=goal(q,1)
  let v=ours?135-dx(b,g)*13:-116+dx(b,short)*8
  if(q.ball!==q.spent[0]&&ours)v+=6
  if(m.i===p.boats.indexOf(k))v+=2
  const guard=q.spots.slice(0,3).includes(short)
  const wing=Math.min(...q.spots.slice(0,3).map(a=>dx(a,g)))
  switch(k){
    case 'pike':return v+(m.target>=0?29:0)+(m.target===r?.i&&r?10:0)
    case 'crab':return v+(m.b%3===1?-5:5)+Math.floor(m.b/3)*4-wing*3
    case 'gull':return v+(m.pass!=null?19:0)-wing*9
    case 'dace':return v+(m.i===p.ball&&m.pass==null?13:0)+(q.ball===p.ball?6:0)
    case 'flea':return v-wing*19+(m.b===g?7:0)
    case 'bell':return v+(guard?25:0)-(ours?0:dx(m.b,b)*4)
  }
}
function callOne(s,k){
  const p=s.p,r=plan(p,sides[s.round+1].style)
  const choices=orders(p,0)
  let best
  for(const m of choices){
    const res=resolve(p,m,r),v=value(p,k,m,r,res)
    if(!best||best.v<v)best={m,res,v}
  }
  return best||{m:null,res:resolve(p,null,r)}
}
export function drive(s,k){
  s.used.push(k)
  if(!s.names.includes(k))s.names.push(k)
  const account=[]
  for(let n=0;n<4;n++){
    const {m,res}=callOne(s,k)
    account.push((m?ids[m.i]+' '+brief(m):'hold')+' → '+(res.ring<0?res.finish:res.ring?'their goal':'our goal'))
    s.p=res.q
    if(Math.max(...s.p.score)===2)break
  }
  const [a,b]=s.p.score
  const over=s.p.beat>=12||Math.max(a,b)===2
  if(over){
    s.points+=a>b?3:a===b?1:0
    s.fans+=a
    s.cash+=s.gate==='bet'&&a===b?6:0
    s.record.push(a+'–'+b)
    s.round++
    s.used=[]
    s.p=null
  }
  return {over,account:account.join(' / '),a,b}
}
const record=s=>s.points+' points · '+s.cash+' pennies · '+s.fans+' signatures · '+s.names.length+'/6 captains.'
export function bankText(f){
  const s=f.season
  if(!s)return 'The players’ division. Four matches. You set prices, make substitutions and choose a captain to call every four beats. Nobody takes the whistle twice in one match.\n\nSeven points win the league. Save fifteen pennies to fire the boiler. Eight signatures build the little stand. Give six different people the whistle to let them run the school. You can come back another year for any you miss.'+(f.bankYears?'\nLast season · '+f.lastTable:'')
  const r=sides[s.round+1]
  const start='Game '+(s.round+1)+'/4 · '+r.name+' · '+record(s)+'\n'+lineup(s.line)
  if(!s.p)return start+'\n'+(f.bankYears?'Next up · '+waters[r.pitch].name+'. '+waters[r.pitch].text:months[s.round][1])+'\nWin 3 points, draw 1. Each goal you score earns one signature.'
  const p=s.p
  return start+'\n'+p.score.join('–')+' · beat '+(p.beat+1)+'/12 · ball '+who(p)+'\n'+chart(p)+'\n'+call(p,plan(p,r.style))+'\nUsed this match · '+(s.used.map(h=>crew[h]).join(', ')||'nobody')+'.'
}
function endYear(c){
  const f=c.f,s=f.season
  f.bankYears++
  f.lastTable=s.record.join(', ')+'. '+record(s)
  c.log('Final table · '+f.lastTable+' The account closes for the year. Your management fee is '+(4+s.points)+' coin.')
  c.give('coin',4+s.points)
  function prize(ok,id,title,scene){
    if(!ok||c.done('regatta:'+id))return
    c.mark(id,title);c.xp('heart',2);c.log(scene)
  }
  prize(s.cash>=15,'boiler','Restored the bath tap','Jorry and his brothers take twelve minutes to dismantle the wall. There is a rush of brown water. The women with buckets stand their ground. They’ve all seen brown water before. You have the use of the private bath whenever you like.')
  prize(s.fans>=8,'stand','Built the little stand','The children get their stand. It’s exactly level with the water and gets swamped at every goal. They also get to choose a fixture at Nine Nails, on any water they please.')
  prize(s.names.length===6,'school','Gave all six the whistle','Six names, six keys. The first lesson at the school is conducted entirely on dry land, with the person who interrupts last inheriting the chair. Thereafter you can make all your substitutions free of charge.')
  prize(s.points>=7,'board','Put the bathers on the water board','The man in the gold chain takes it off and holds it out to Din. Without looking up from the minutes she dips it in the ink, pads it dry and hands it back. “You’ll have to fill it in like everyone else.” The board votes you a silver whistle.')
  if(s.points>=7&&!f.whistle){c.give('regattaWhistle');f.whistle=true}
  f.season=null
}
function subs(c,add){
  const f=c.f,s=f.season,i=s.swap,n=Number(!!s.p&&s.gate!=='kids'&&!c.done('regatta:school'))
  const group='Change a shirt'
  if(i>=0){
    for(const h of f.hired)if(!s.line.includes(h)){
      const off=s.line[i]
      add('send'+h,crew[h]+' for '+crew[off],{group,hours:0,hint:style[h][0]+(s.used.includes(h)?'. Already called this match.':''),disabled:s.p&&s.line.every((k,j)=>s.used.includes(j===i?h:k))?'Leave at least one fresh captain.':''},()=>{
        s.line[i]=h;s.swap=-1;s.cash-=n
        if(s.p)s.p.boats[i]=h
        c.log(crew[h]+' climbs into the '+(i+1)+' shirt. Position and rest stay with the number.')
      })
    }
    add('cancelSub','Keep this player',{hours:0,group},()=>{s.swap=-1;c.log('No change.')})
    return
  }
  if(f.hired.length>3)s.line.forEach((k,j)=>add('sub'+j,'Replace '+crew[k]+(n?' · one penny':''),{hours:0,group,disabled:s.cash<n?'No money for a change.':''},()=>{
    s.swap=j;c.log('The bath children bring up the spare boats.')
  }))
}
export function bank(c,add){
  const f=c.f,s=f.season,group='Players’ division'
  if(!s)add('year','Take the bench for a season',{group,hours:0,hint:'Four matches. Free entry. You can leave between calls.'},()=>{
    f.season=beginBank(f)
    c.log('They give you a stool and a tin cash box. Inside, four pennies. Under the lid someone has written a brief description of each player in bad language.')
  })
  else if(s.swap>=0)return subs(c,add)
  else{
    if(!s.p){
      for(const [k,label,hint] of [
        ['kids','Open the rail to children','Two signatures. Free substitutions this match.'],
        ['box','Sell the upstairs windows','Three pennies in advance.'],
        ['bet','Promise a return game','One penny now and six more for a draw.']
      ])add('gate'+k,label,{hint,group},()=>{
        openGame(s,k,f.bankYears);c.log(sides[s.round+1].intro)
      })
      add('seasonNames','Read the six names',{hours:0,group},()=>{
        c.log('Already called · '+(s.names.map(h=>crew[h]).join(', ')||'none')+'.\n'+Object.keys(crew).map(h=>name(h)+(f.hired.includes(h)?'':' · recruit first')).join('\n'))
      })
    }else{
      for(const k of s.line)if(!s.used.includes(k)){
        const {m}=callOne(s,k)
        add('lead'+k,name(k),{group:'Captain for four beats',hours:0,hint:'First call · '+(m?ids[m.i]+' '+brief(m):'hold')+(s.names.includes(k)?'.':' · new captain.')},()=>{
          const result=drive(s,k)
          c.log(style[k][1]+'\n'+result.account+'.')
          if(result.over){
            c.log('Final score '+result.a+'–'+result.b+'. '+(s.gate==='bet'&&result.a===result.b?'Six pennies on the table. ':'')+record(s))
            if(s.round===4)endYear(c)
          }
        })
      }
    }
    subs(c,add)
    add('seasonBook','Read the season rules',{group,hours:0},()=>c.log('Three points for a win, one for a draw, seven for the league. One signature each time you score. Eight for the stand. Save fifteen pennies for the boiler. Six captains for the school.\n\nEach captain plays four beats with the same boats as normal. Nobody can call twice in one game. Changes before the gate are free. Later they cost a penny unless the children help or the school is open. Recruit in the changing room, then come back.'))
  }
  add('leaveBank','Return to the slip',{group,hours:0,hint:s?'Keep your season in progress.':''},()=>{f.bank=false;c.log('The cash box locks with a snap.')})
}
