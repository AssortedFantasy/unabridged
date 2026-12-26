// The last relay is only offered when both clubs exist. The seal must pass
// hand to hand. No more than one handoff per stroke, even in a crowd.
import {beasts,signs} from './ring.mjs'
const defaults=[
  ['Penn',0,0,0,true],['Mackerel',3,1,1,true],['Washer',5,2,2],['Dot',4,4,3,true],['Queen',6,3,5]
]
const signed=b=>1|(b.trail&15)
const holder=b=>b.trail>>4
export const post={
  name:'The letter with no outside',at:'veil',max:11,
  hook:'Send a letter from Penn through three couriers and back. Free riders pass it by touch.',
  intro:'On a stool by the curtain sits a woman in a coat made entirely of pockets. Penn was the first person ever to carry a letter between a dream and the waking world.\n\n“It’s addressed on the inside,” she says. “If we could get it right round a circle we could have a look at the other side.”',
  riders:defaults,
  goal:'Pass the letter through all three couriers and back to Penn. The FREE holder gives it to the first FREE unsigned courier they meet. Only one handoff per stroke. Queen cannot sign.',
  score(b){
    const mask=signed(b),x=b.r[holder(b)]
    if(!x.o)return
    if(mask===15){
      if(b.r[0].s===x.s&&b.r[0].o)b.trail=15
      return
    }
    for(let i=1;i<=3;i++)if(!(mask>>i&1)&&x.s===b.r[i].s&&b.r[i].o){
      b.trail=(i<<4)|mask|(1<<i)
      break
    }
  },
  track:b=>'Holder · '+b.r[holder(b)].name+'. Still to sign · '+(b.r.slice(1,4).filter((x,i)=>!(signed(b)>>(i+1)&1)).map(x=>x.name).join(', ')||'return to Penn'),
  win:b=>b.trail===15,
  home:'Penn rubs her nose against the letter. A small blue eye appears under her thumb.\n\n“Dear Mam,” she reads, “I am with the company of Moth House. My wages are eightpence and I have a room of my own.” Her face puckers with recognition. “That’s the letter I never sent home. I was still sleeping in the cart.”'
}
export const letterGoods={
  fairyPost:{name:'Stamp without a country',desc:'From the relay at the Velvet Border. Post a load home from the Moth House roof without moving or passing a beat.',tags:'paper dream letter',value:5},
  fairyPockets:{name:'Penn’s coat',desc:'Cross between the Velvet Border and Whiteclover Ford, and give any one rider your bridle badge each ride.',tags:'cloth garment dream',slot:'back',traits:{speed:1,spirit:1}}
}
export const beastFromFrame=[2,4,3,0,5,1]
function active(c){
  const m=c.state.flags.moth
  return (m?.team||[]).map(i=>m.pets[i]).filter(p=>p&&p.sleep<=c.hour&&!p.away)
}
function shape(p){return [beastFromFrame[Math.floor(p.kind/6)],p.kind%6]}
export function outfit(c,b){
  const ps=c.f.runners?active(c):[]
  ps.forEach((p,i)=>{
    const [k,l]=shape(p)
    Object.assign(b.r[i+1],{k,l,name:p.name})
  })
  return ps.map(p=>p.id)
}
export function border(c,add){
  const f=c.f
  if(!f.won[0]||!c.done('moth:rafter'))return
  const ford=c.at==='fairyFord',dest=ford?'veil':'fairyFord'
  if(c.wears('fairyPockets'))add('pocket','In Penn’s pocket to '+c.place(dest).name,{group:'The letter with no outside',hours:1},()=>{
    c.move(dest);c.log('Over the course of an hour you become intimately acquainted with a woodlouse, half a peppermint and a ball of very dark fluff.')
  })
  if(ford||f.race||f.hidden)return
  const ps=active(c)
  if(!f.runners&&!ps.length)return
  add('runners',f.runners?'Restore Penn’s couriers':'Send the awake Moth team instead',{hours:0,group:'The letter with no outside',
    hint:f.runners?'The original line can always carry the letter.':ps.map(p=>{
      const [k,l]=shape(p);return p.name+' · '+beasts[k]+' / '+signs[l]
    }).join(', ')+'. Replace couriers in team order. Extra stamps, but some teams cannot win.'},()=>{
    f.runners=!f.runners
    c.log(f.runners?'Penn takes a pinch of brass filings out of a pocket and writes down the team in sparks. The far end of the curtain begins to wriggle.':'The regulars fall in. Mackerel takes the front.')
  })
}
export function deliver(c,team){
  const f=c.f
  c.give('fairyPost',team.length+1)
  c.log('Penn presses '+(team.length+1)+' postage '+(team.length?'stamps':'stamp')+' into your palm. “Even the address is too much weight for some people. Get their things home for them.”')
  if(team.length){
    c.mark('courier','Brought a familiar through the Wild Hunt with the post')
    if(!c.has('fairyPockets')){
      c.give('fairyPockets')
      c.log('Penn shakes out her old coat. There are more pockets on the inside than on the outside. Wear it to step between the Velvet Border and Whiteclover Ford and lend your bridle badge on a ride.')
    }
  }
}
