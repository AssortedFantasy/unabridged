// Solitaire on the actual Nine Crossings board. A pair is two consecutive
// normal plays. Checking safety after both plays but before Wakes matters.
// Keep a deal and at most nine decisions. Replay does not reroll weather.
import {boats,board,copy,crew,cur,desc,face,lanes,modes,name,sail,start,tag,toll,totals} from './battle.mjs'
import {cases,inspections} from './backs.mjs'
import {active} from './edition.mjs'
import {starter} from './people.mjs'
import {weather} from '../weather/climate.mjs'

export const source={plain:'Starter',deck:'Standard',open:'Open'}
const pop=(list,t)=>list[t%list.length]
const label=(g,t)=>inspections[g.plan[t]][0]
const rear=(g,t,l)=>(l+g.twist[t])%3
const twistName=['together','back one ferry ahead','back one ferry behind']
const hands=['Face','Back']
export function make(c,key,extra={}){
  const f=c.f,r=f.verso,p=cases[key],who=r.mate,stock=r.stock
  const front=stock==='plain'?starter:stock==='deck'?f.deck:active(f)
  const b=start(c,[front,p.pack.split(' ')],p.mode,0)
  const sky=weather(c,'green')
  b.press={wet:sky.wet,bright:sky.kind==='clear'||sky.heat,wind:sky.wind,suit:'',tool:''}
  b.uses=[0,0]
  if(who==='lock')b.brass=[4,4]
  if(who==='cast')for(const lane of lanes)for(const side of [0,1]){
    b.units.push({id:'M5',lane,side,p:2,rate:0,ward:false,mute:true})
  }
  const g={key,b,base:copy(b),played:[],safe:0,cuts:2+Number(!!c.state.bag.draughtsCast)+Number(c.done('draughts:champion'))+(who==='pint'?3:0),
    free:who==='helm'||c.done('draughts:freedom'),stay:Number(who==='debt'),target:p.target,
    plan:b.route.map((_,i)=>pop(p.plan.split(' '),i)),twist:b.route.map((_,i)=>who==='finch'?0:+pop(p.twist,i)),...extra}
  if(r.ending==='thread'){g.cuts+=2;g.stay++}
  g.begin={cuts:g.cuts,stay:g.stay}
  clear(g)
  return g
}
function clear(g){
  g.i=null;g.j=null;g.pay=[false,false];g.turn=g.b.first;g.panel=''
}
export function simulate(g,m){
  const a=copy(g.b),t=a.t
  if(m.i!==m.j)[a.hand[1][m.i],a.hand[1][m.j]]=[a.hand[1][m.j],a.hand[1][m.i]]
  a.first=m.turn
  // These are consecutive plays. A tax, gift or exchange on the first
  // card can change which fares are possible for the second.
  const funds=[]
  for(const side of [a.first,1-a.first]){
    funds[side]=a.brass[side]
    if(m.pay[side]&&funds[side]<toll(a))return {funds,blocked:hands[side]+' has '+funds[side]+' brass at boarding. Cancel its fare or change the pair.'}
    board(a,side,{i:m.i,lane:side?rear(g,t,m.l):m.l,pay:m.pay[side]})
  }
  const lane=cur(a),sums=totals(a)
  const occupied=lanes.filter(l=>totals(a,l).every(n=>n>0)).length
  const hit=inspections[g.plan[t]][1](...sums,crew(a,lane,0),crew(a,lane,1),occupied)
  const pardon=!hit&&g.stay
  const text=boats[lane]+' '+sums.join('–')+' · '+(hit?'safe':pardon?'pardon':'miss')+(g.plan[t]==='fleet'?' ('+occupied+' paired)':'')
  sail(a)
  return {b:a,hit,pardon,text,funds}
}
export function advance(g,m){
  const {b,hit,pardon,text}=simulate(g,m)
  if(pardon)g.stay--
  if(m.i!==m.j)g.cuts--
  if(hit||pardon)g.safe++
  g.played.push({...m,text,ok:!!(hit||pardon)})
  g.b=b
  clear(g)
}
function rewind(g,n){
  const line=g.played.slice(0,n)
  g.played=[];g.safe=0;g.b=copy(g.base);Object.assign(g,g.begin)
  clear(g)
  for(const m of line)advance(g,m)
}
function read(b){
  return lanes.map(l=>boats[l]+(l===cur(b)?' sails':'')+' '+totals(b,l).join('–')+'  '+
    [0,1].map(s=>crew(b,l,s).map(tag).join(' · ')||'—').join(' / ')).join('\n')
}
export function voyageScene(g){
  const b=g.b,t=b.t
  if(g.panel==='rules')return [
    'Nine bells. Pick a pair, then a ferry for the face. The back goes to the indicated ferry in the cycle Oak → Ash → Elm → Oak. They board in the order shown, then the sailing ferry faces inspection. A change of departure by a card counts. Wakes happen after the inspection.',
    'Only safe crossings count towards this passage. Normal card scoring still awards brass and affects cards that read the score. A fare adds 2 power before that card takes effect. The first card can give or take the brass needed by the second. A cut exchanges two backs permanently, keeping the new pairings in hand.',
    'The ferry choices preview the exact result and the next departure. You can rewind even after bell nine until you sign for the voyage. The two hands and both brass purses are yours.',
    modes[b.mode].join(' · ')
  ].join('\n\n')
  if(g.panel==='log')return g.played.map((m,i)=>(i+1)+'. '+m.text).join('\n')+'\nArchives\n'+b.archive.map(a=>a.map(name).join(' · ')).join('\n')
  if(g.panel==='quit')return 'Scrap these nine bells? Existing rescues and records stay in your book.'
  const intro=g.parcels?g.letter:cases[g.key].title+' · '+g.safe+'/'+g.target+' safe'
  if(t===9)return intro+'\n'+g.played.map((x,i)=>(i+1)+'. '+x.text).join('\n')+'\n'+(g.parcels?'Register the route, rewind or scrap the run.':g.safe>=g.target?'Passage earned. Sign or rewind.':'Missed the passage. Rewind or sign to finish.')
  const pair=g.i===null?'':b.hand.map((h,i)=>{
    const id=h[i?g.j:g.i];return hands[i]+(g.pay[i]?' (+2)':'')+' · '+face(id)+' · '+desc(id)
  }).join('\n')+'\n'
  return intro+' · Bell '+(t+1)+'/9\n'+label(g,t)+' · '+twistName[g.twist[t]]+' · '+hands[g.turn]+' first'+
    '\n'+read(b)+'\n'+pair+'Brass '+b.brass.join('–')+' · score '+b.score.join('–')+' · cuts '+g.cuts+(g.stay?' · pardons '+g.stay:'')+' · '+modes[b.mode][0]+
    (t<8?'\nThen '+boats[b.route[t+1]]+' · '+label(g,t+1)+' · '+twistName[g.twist[t+1]]+'\nNext pair '+b.draw.map(d=>face(d[0])).join(' / '):'')
}
const choice=(g,l)=>({i:g.i,j:g.j,l,pay:g.pay.slice(),turn:g.turn})
export function voyageActions(c,add,g,finish,out){
  const b=g.b
  function button(id,text,fn,hint='',group='Passage'){
    add('rv'+id,text,{hours:0,hint,group},()=>{fn();c.log(text+'.')})
  }
  if(g.panel){
    button('return','Return to the crossing',()=>{g.panel=''})
    if(g.panel==='quit')button('scrap','Scrap this voyage',()=>{c.f.verso.game=null})
    return
  }
  if(b.t===9){
    if(!g.parcels)add('rvsign','Sign for the voyage',{hours:0,hint:'Close this game and take the result.'},finish)
  }
  else if(g.i===null){
    b.hand[0].forEach((id,i)=>{
      const back=b.hand[1][i]
      button('pair'+i,face(id)+' / '+face(back),()=>{g.i=i;g.j=i},desc(id)+' / '+desc(back),'Choose a pair')
    })
  }else{
    const payable=[false,false]
    for(const l of lanes){
      const m=choice(g,l),p=simulate(g,m)
      for(const side of [0,1])if(p.funds[side]>=toll(b))payable[side]=true
      const after=p.b?.t<9?' · next '+boats[cur(p.b)]+' '+totals(p.b).join('–'):''
      add('rvland'+l,boats[l]+' / '+boats[rear(g,b.t,l)],{hours:0,group:'Board face / back',
        disabled:p.blocked||'',hint:p.blocked?'':p.text+after+' · brass '+p.b.brass.join('–')},()=>{
        advance(g,m);c.log('Bell '+g.b.t+'. '+p.text+'.')
      })
    }
    button('hand','Reselect the pair',()=>clear(g))
    for(const side of [0,1])if(g.pay[side]||payable[side]){
      button('pay'+side,(g.pay[side]?'Cancel fare · ':'Pay '+toll(b)+' for +2 · ')+hands[side],()=>{g.pay[side]=!g.pay[side]},
        b.brass[side]<toll(b)&&payable[side]?'Funded by the first card.':'Spend only on boarding.')
    }
    if(g.free)button('turn','Let '+hands[1-g.turn].toLowerCase()+' board first',()=>{g.turn=1-g.turn})
    if(g.cuts)b.hand[1].forEach((id,j)=>{
      if(j!==g.j)button('cut'+j,(j===g.i?'Restore ':'Pair with ')+face(id),()=>{g.j=j},desc(id)+(j===g.i?'':' · One cut on boarding.'),'Change the back')
    })
  }
  if(b.t){
    button('undo','Undo last bell',()=>rewind(g,b.t-1))
    button('restart','Replay from the deal',()=>rewind(g,0),'Same cards, mate and order.')
    button('log','Read the log',()=>{g.panel='log'})
  }
  button('rules','Read passage rules',()=>{g.panel='rules'})
  button('quit','Scrap voyage…',()=>{g.panel='quit'})
  out()
}
