/*
  Nine Crossings. A passenger is {id,side,lane,p,rate,ward,mute}. Board order
  is entry order, even across moves and changes of allegiance. A play takes
  place on a copy. No rolls or peeking at unrevealed draws in the search.
  Grow the catalogue with register() in stock.mjs. Hooks receive a fresh
  perspective on the current board, so chained effects see earlier changes.
*/
import {card, suits} from './stock.mjs'
import {skillPlay} from './stamps.mjs'

export const boats=['Oak','Ash','Elm']
export const modes={
  home:['Brackenford','Higher power wins. Tied prizes carry forward.'],
  low:['Customs','Each total above 8 counts as zero.'],
  moon:['Moon race','Odd bells score normally. On even bells the smallest positive total wins.'],
  fire:['Bonfire','After sailing, everyone still waiting loses 2 power.'],
  lee:['Lee shore','After sailing, the strongest on each side aboard earns 1 brass, even in defeat.'],
  wreck:['Shipwreck','The losing crew returns as silent copies on the next ferry at half power, rounded up.'],
  loan:['Usury','Paid passages cost 1 brass. Winners take a brass from the loser. No consolation brass.'],
  frost:['Long winter','All three prizes on the final circuit are worth 5.'],
  rain:['The flood','The route changes each circuit. A ferry can sail twice in succession.'],
  guild:['Union rules','Each extra suit on your ferry adds 2 power.'],
}
export const name=id=>card(id).name
export const suit=id=>card(id).suit
export const face=id=>name(id)+' '+card(id).p
export const desc=id=>suits[suit(id)]+' · '+card(id).text
export const clamp=p=>Math.max(0,Math.min(30,p))
export const crew=(b,lane,side)=>b.units.filter(x=>(lane==null||x.lane===lane)&&(side==null||x.side===side))
export const lanes=[0,1,2]
export const unique=xs=>[...new Set(xs)]
export const cur=b=>b.route[b.t%9]
export const soon=(b,n=1)=>b.route[(b.t+n)%9]
export const toll=b=>b.mode==='loan'?1:2
export const prize=b=>(b.t>=6&&b.mode==='frost'?5:1+Math.floor(b.t/3))+b.pot
export const totals=(b,lane=cur(b))=>[0,1].map(side=>{
  const xs=crew(b,lane,side)
  return xs.reduce((s,x)=>s+x.p,0)+(b.mode==='guild'?Math.max(0,unique(xs.map(x=>suit(x.id))).length-1)*2:0)
})
export function compare(b,[x,y]=totals(b)){
  if(b.mode==='low'){if(x>8)x=0;if(y>8)y=0}
  if(b.mode==='moon'&&b.t%2&&x&&y)return Math.sign(y-x)
  return Math.sign(x-y)
}
export const shuffle=(c,xs)=>{
  const out=xs.slice()
  for(let i=out.length-1;i>0;i--){
    const j=c.rand(i+1)
    ;[out[i],out[j]]=[out[j],out[i]]
  }
  return out
}
export function start(c,decks,mode='home',first=1){
  return {t:0,first,mode,route:[0,1,2].flatMap(i=>mode==='rain'&&i?shuffle(c,lanes):lanes),
    hand:decks.map(d=>d.slice(0,4)),draw:decks.map(d=>d.slice(4)),brass:[0,0],
    units:[],score:[0,0],pot:0,archive:[[],[]],wins:[0,0],played:[[],[]],results:[]}
}
export function copy(b){
  return {...b,uses:b.uses?.slice(),route:b.route.slice(),hand:b.hand.map(h=>h.slice()),draw:b.draw.map(h=>h.slice()),brass:b.brass.slice(),
    units:b.units.map(x=>({...x})),score:b.score.slice(),archive:b.archive.map(a=>a.slice()),
    wins:b.wins.slice(),played:b.played.map(p=>p.slice()),results:b.results.slice()}
}
function born(id,side,lane,p=card(id).p,mute=false){
  return {id,lane,side,p:clamp(p),rate:0,ward:false,mute}
}
function cast(b,u,when,won=0,depth=0,id=u.id){
  const effect=card(id)[when]
  if(!effect||u.mute||depth>2)return
  const side=u.side, foe=1-side, lane=u.lane, now=cur(b), next=soon(b), later=soon(b,2)
  const group=(s,l)=>crew(b,l,s).filter(x=>x!==u)
  const friends=group(side), enemies=group(foe), allies=group(side,lane), foes=group(foe,lane)
  function order(xs,d=1){return xs.slice().sort((a,b)=>d*(b.p-a.p))}
  // Each hostile operation breaks one ward instead of applying. Silence and
  // movement are operations too. Friendly effects, weather and rates bypass it.
  function change(x,fn){
    if(!x)return false
    if(x.side!==side&&x.ward){x.ward=false;return false}
    fn(x)
    return true
  }
  function set(x,n){return change(x,y=>{y.p=clamp(n)})}
  function boost(x,n){return x&&set(x,x.p+n)}
  function add(xs,n){for(const x of xs)boost(x,n)}
  function grow(x,n){return change(x,y=>{y.rate+=n})}
  function move(x,l){if(x&&x.lane!==l)return change(x,y=>{y.lane=l})}
  function hush(x){return change(x,y=>{y.mute=true;y.ward=false;y.rate=0})}
  function ward(x){if(x)x.ward=true}
  function coin(n,s=side){b.brass[s]=Math.max(0,Math.min(9,b.brass[s]+n))}
  function spawn(card,l,p,s=side,silent=true){
    if(!card||b.units.length>=30)return
    const x=born(card,s,l,p,silent)
    b.units.push(x)
    return x
  }
  function echo(x,hook='play',result=won){
    if(x&&!x.mute)cast(b,u,hook,result,depth+1,typeof x==='string'?x:x.id)
  }
  function flip(x){return change(x,y=>{y.side=1-y.side})}
  const out=order(enemies)[0],top=order(foes)[0],best=order(allies)[0]
  effect({u,b,side,foe,lane,now,next,later,won,depth,foes,allies,friends,enemies,
    top,best,out,strong:xs=>order(xs)[0],weak:xs=>order(xs,-1)[0],
    get:(l,s=side)=>group(s,l),ours:b.archive[side],theirs:b.archive[foe],
    set,boost,add,grow,move,hush,ward,coin,spawn,echo,flip,change,
    cash:b.brass[side],debt:b.brass[foe],ahead:b.score[side]-b.score[foe],
    gain:n=>boost(u,n),drift:n=>grow(u,n),to:l=>move(u,l)})
}
export function board(b,side,{i,lane,pay}){
  const [id]=b.hand[side].splice(i,1)
  const u=born(id,side,lane,card(id).p+(pay?2:0))
  if(pay)b.brass[side]-=toll(b)
  b.units.push(u)
  b.played[side].push(id)
  skillPlay(b,side,u)
  cast(b,u,'play')
  return u
}
// No new passengers can join a crossing already in progress. The manifest
// is fixed, the water clears, then each Wake resolves in manifest order.
export function sail(b){
  const lane=cur(b), sums=totals(b), result=compare(b,sums), winner=result>0?0:result<0?1:-1
  const aboard=crew(b,lane), stake=prize(b)
  b.pot=winner<0?stake:0
  if(winner>=0){
    b.score[winner]+=stake
    b.wins[winner]++
    if(b.mode==='loan'&&b.brass[1-winner]&&b.brass[winner]<9){
      b.brass[1-winner]--;b.brass[winner]++
    }
  }
  for(const s of [0,1]){
    if(winner!==s&&b.mode!=='loan')b.brass[s]++
    if(b.mode==='lee'&&aboard.some(x=>x.side===s))b.brass[s]++
    b.brass[s]=Math.min(9,b.brass[s])
  }
  b.units=b.units.filter(x=>x.lane!==lane)
  for(const u of aboard)b.archive[u.side].push(u.id)
  for(const u of aboard)cast(b,u,'wake',winner<0?0:winner===u.side?1:-1)
  if(b.mode==='wreck'&&winner>=0)for(const u of aboard){
    if(u.side!==winner&&b.units.length<30)b.units.push(born(u.id,u.side,soon(b),Math.ceil(u.p/2),true))
  }
  for(const x of b.units)x.p=clamp(x.p+x.rate-(b.mode==='fire'?2:0))
  const r={lane,sums,winner,stake}
  b.results.push(r)
  b.t++
  b.first=1-b.first
  if(b.t<9)for(const s of [0,1])b.hand[s].push(b.draw[s].shift())
  return r
}
export function moves(b,s){
  const out=[]
  for(let i=0;i<b.hand[s].length;i++)for(const lane of lanes){
    out.push({i,lane,pay:false})
    if(b.brass[s]>=toll(b))out.push({i,lane,pay:true})
  }
  return out
}
export function showMove(b,s,m){
  return name(b.hand[s][m.i])+(m.pay?' (+2)':'')+' → '+boats[m.lane]
}
export const tag=x=>name(x.id)+' '+x.p+(x.rate?(x.rate>0?'↑':'↓')+Math.abs(x.rate):'')+(x.ward?'◇':'')+(x.mute?'×':'')

