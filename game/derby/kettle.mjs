// Sunday kettle. Wagers are on independent public races, never the player's
// calls. Each permutation of the four remaining bells has equal probability.
// Two independent pools (singles and forecasts) settle at the closing price.
import {lofts,tracks,play,newWing,standing,table,course,card,signal} from './flight.mjs'
import {off} from './racing.mjs'

function ways(s){
  return s.length?Array.from(s,(x,i)=>ways(s.slice(0,i)+s.slice(i+1)).map(rest=>x+rest)).flat():['']
}
const tunes=ways('0123')
const pairs=Array.from({length:4},(_,i)=>[0,1,2,3].filter(j=>i!==j).map(j=>''+i+j)).flat()
const singles=['0','1','2','3']
const totals=xs=>xs.reduce((sum,x)=>sum+x,0)
const odds=(b,key)=>b.results.filter(s=>s.startsWith(key)).length
const payout=(b,key,stake=0)=>{
  const pool=key.length===1?singles:pairs
  const on=k=>b.pool[k]+totals(b.tickets.filter(t=>t.key===k).map(t=>t.stake))
  const pot=totals(pool.map(on))+stake
  return Math.floor((stake||on(key)-b.pool[key])*pot/(on(key)+stake))
}
const ticket=(b,key)=>Array.from(key,x=>b.wing[x].name).join(' then ')
const road=b=>tracks[b.k].road.slice(b.calls.length)
const eligible=b=>b.results.filter(s=>s.slice(2).startsWith(b.calls.slice(4)))
const chances=(b,key)=>eligible(b).filter(s=>s.startsWith(key)).length
const bid=(b,t)=>t.sold!=null?t.sold:Math.floor(chances(b,t.key)*payout(b,t.key)*(b.full?4:3)/8)
export const kettleInit=()=>({kettle:null,days:0,net:0,forecasts:0,singles:0,winner:'',guide:false,paper:false,stake:1,ticket:'',sample:''})
export function deal(c){
  let best=null, quality=-1
  for(let draw=0;draw<6;draw++){
    const k=c.rand(8)+3, calls=c.pick(tunes), list=lofts.slice(0,9)
    const wing=play(Array.from({length:4},()=>newWing(list.splice(c.rand(list.length),1)[0])),tracks[k].road,calls)
    for(const bird of wing)if(lofts.slice(0,3).some(b=>b.name===bird.name))bird.name='Little '+bird.name
    // Result strings are winner, runner-up, then the four closing calls.
    const results=tunes.map(tune=>standing(play(wing,tracks[k].road.slice(4),tune)).slice(0,2).join('')+tune)
    const b={k,calls,wing,results,pool:{},tickets:[]}
    const q=24-Math.max(...singles.map(i=>odds(b,i)))+new Set(results.map(s=>s[0])).size
    if(q>quality){best=b;quality=q}
    if(q>=16)break
  }
  // The rail bets on current form, favouring the leaders, while a few
  // clerks always do the maths. Crowd money stays put after the fourth call.
  for(const key of [...singles,...pairs]){
    const fav=standing(best.wing).indexOf(+key[0])===0
    best.pool[key]=key.length===1?2+c.rand(4)+(fav?6:0)+Math.floor(odds(best,key)/2):1+c.rand(2)+(fav?1:0)+Math.floor(odds(best,key)/2)
  }
  return best
}
const hasPaper=c=>c.f.paper||c.rank('lore')>=4||c.state.bag.pressCard||c.done('derby:bank')
export const clerk=f=>f.annuity==='in business'?'Tully':'Kett'
const fractions=(b,k)=>odds(b,k)+'/24'
const value=(b,t)=>t.sold!=null?'sold for '+t.sold:'returns '+payout(b,t.key)
export function form(b){
  return b.wing.map((a,i)=>a.name+' · '+card(a)+' · '+fractions(b,String(i))+' wins').join('\n')
}
const path=(b,tune)=>play(b.wing,road(b),tune)
export function kettleScene(c){
  const f=c.f,b=f.kettle
  if(!b)return ['Independent races · '+f.singles+' singles and '+f.forecasts+' forecasts landed · '+(f.net>0?'+':'')+f.net+' coin overall.',f.winner].filter(Boolean).join('\n\n')
  const late=b.calls.length>4
  return [tracks[b.k].name+' · '+signal(b.calls)+' · '+table(b.wing),
    'Ahead · '+course(road(b))+(late?'':' · Each bell rings once in random order. Ties go left.'),
    late?eligible(b).map(r=>signal(r.slice(-2))+' → '+off(path(b,r.slice(-2)))).join('\n'):
    hasPaper(c)?form(b):b.wing.map(a=>a.name+' · '+card(a)).join('\n'),
    b.tickets.length?'Slips · '+b.tickets.map(t=>ticket(b,t.key)+' ('+t.stake+') '+value(b,t)).join(' · '):'',
    f.guide?'Back the winner or forecast the first two in order. The hint includes your stake in the return. Your second slip can increase what your first pays. After two more bells trade either slip for a sure price or wait and see. The Little birds are trained doubles of your home stock.':'',
    f.sample?'If '+signal(f.sample)+' next · '+table(path(b,f.sample)):''].filter(Boolean).join('\n\n')
}
function settle(c){
  const f=c.f,b=f.kettle,tune=c.pick(eligible(b)),last=path(b,tune.slice(-2))
  f.days++
  let line=signal(tune.slice(-2))+' · '+off(last)+'. '
  for(const t of b.tickets){
    const hit=tune.startsWith(t.key)
    if(t.sold!=null){
      line+=ticket(b,t.key)+' sold for '+t.sold+(hit?' (worth '+payout(b,t.key)+'). ':'. ')
      continue
    }
    if(!hit){
      line+=ticket(b,t.key)+' misses. '
      if(c.done('derby:ruling')&&f.rebate!==c.day){
        f.rebate=c.day;f.net++;c.give('coin');line+='League rebate 1. '
      }
      continue
    }
    const win=payout(b,t.key)
    c.give('coin',win);f.net+=win
    line+=ticket(b,t.key)+' returns '+win+'. '
    if(t.key.length===2){
      f.forecasts++
      if(c.mark('forecast','Called the first two home at the Sunday kettle')){
        c.give('derbyGlass');c.xp('guile',2)
        c.log(clerk(f)==='Kett'?'“You’ve the eyes for it,” says Kett. “Have the rest.” He drops a little leather case into your hat.':'Tully reaches up to the shelf for a little leather case. “He was always leaving these at the window. You’ll make better use of them.”')
      }
    }else f.singles++
  }
  f.winner=line.trim();f.kettle=null;f.ticket='';f.paper=false;f.guide=false;f.sample=''
  c.log(f.winner)
  if(f.days===2)c.log(clerk(f)+' wipes a circle in the window and points out the small red curtain at the back. “Fancy sitting on the other side?”')
}
export function kettle(c,add){
  const f=c.f,b=f.kettle
  if(!b){
    add('racecard','Open the next race card',{group:'Sunday kettle',hint:'Watch for free or stake 1 or 3 coin on up to '+(f.annuity==='in business'?3:2)+' slips. Four of eight calls are in.'},()=>{
      f.kettle=deal(c);f.kettle.full=f.annuity==='two shops';f.guide=!f.days
      c.log(clerk(f)+' turns the handle. Four ivory counters drop in a row on the green baize. The pigeons are already halfway home.')
    })
    return
  }
  if(b.calls.length>4){
    b.tickets.forEach((t,i)=>{
      if(t.sold!=null||!bid(b,t))return
      const buyer=b.full?'Tully':clerk(f)
      add('sell'+i,'Sell '+ticket(b,t.key)+' for '+bid(b,t),{hours:0,group:'Buyback',hint:'Guaranteed coin now. '+buyer+' keeps any payout.'},()=>{
        t.sold=bid(b,t);c.give('coin',t.sold);f.net+=t.sold;c.log(buyer==='Kett'?'Kett pins your slip to his sleeve.':b.full?'Tully pays the full average through her window. Across the street Kett lifts his hat.':'Tully slips the ticket behind the glass of the clock.')
      })
    })
    add('photo','Watch the finish',{group:'Last two bells',hours:0,hint:'Settle all remaining slips.'},()=>settle(c))
    return
  }
  const already=k=>b.tickets.some(t=>t.key===k)
  if(b.tickets.length<(f.annuity==='in business'?3:2)){
    if(!f.ticket)singles.forEach(k=>{
      const offer=already(k)?'Single already backed. Pick a second bird for a forecast.':'Single pays '+payout(b,k,f.stake)+' for '+f.stake+' or pick a second bird.'
      add('back'+k,'Back '+ticket(b,k),{group:'Choose a leader',hours:0,hint:offer+(hasPaper(c)?' '+fractions(b,k)+' wins.':'')},()=>{
        f.ticket=k
      })
    })
    else {
      for(const key of [f.ticket,...pairs.filter(k=>k.startsWith(f.ticket))]){
        const p=payout(b,key,already(key)?0:f.stake)
        add('slip'+key,(key.length===1?'Win · ':'Forecast · ')+ticket(b,key),{group:'Place bet',cost:{coin:f.stake},disabled:already(key)?'Already backed.':'',hours:0,
          hint:'Returns '+p+' coin including stake.'+(hasPaper(c)?' Lands '+fractions(b,key)+'.':'')},()=>{
            f.net-=f.stake;b.tickets.push({key,stake:f.stake});f.ticket=''
            c.log(ticket(b,key)+' for '+f.stake+'. '+clerk(f)+' sets the slip under your saucer.')
          })
      }
      add('leavebet','Change leader',{group:'Place bet',hours:0},()=>{f.ticket=''})
    }
    add('up','Change stake from '+f.stake+' to '+(4-f.stake),{group:'Form',hours:0},()=>{f.stake=4-f.stake})
    if(!hasPaper(c))add('print','Work out all 24 finishes',{cost:{ink:1},group:'Form',hint:'Show exact chances. Free at Lore 4, with a Publisher’s card or as a licensed bookmaker.'},()=>{
      f.paper=true;c.log('The last figures go up the side of the column. You blot them with your thumb.')
    })
    for(const i of singles)add('sample'+i,'Preview '+signal(i),{hours:0,group:'Form',hint:table(path(b,i))},()=>{f.sample=i})
  }
  add('turn','Draw two more bells',{group:'Sunday kettle',hint:'Close the pools and see the final two possibilities.'},()=>{
    const tune=c.pick(tunes).slice(0,2)
    b.wing=path(b,tune);b.calls+=tune;f.sample='';f.ticket=''
    c.log(clerk(f)+' throws the bolt across the little window. '+signal(tune)+'. '+table(b.wing)+'.')
  })
  add('bethelp',f.guide?'Close betting rules':'Read betting rules',{hours:0,group:'Sunday kettle'},()=>{f.guide=!f.guide})
}


