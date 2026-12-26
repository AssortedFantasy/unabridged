// Bout spell parts address slots 0..5. source, destination move with the lane,
// even if the sledge exchanges the pieces there. School delta is used unmodified.
import {cast,make,nick,chosen,side,forecast,end} from './figures.mjs'
import {bouts} from './wards.mjs'
const qs=['heat','weight','voice'],roots=['Ash','Dun','I']
const who=(b,i)=>(i<3?'Our ':'Their ')+chosen(b[i].id)+' ('+side(i)+')'
const ends={one:'Et · move one',pour:'Um · pour',trade:'Or · exchange',half:'Is · half',turn:'Ek · twist',choir:'La · of each',unwind:'Ur · reverse',pierce:'Pin · sparrow'}
const cadence={always:'Each round',odd:'Odd rounds',even:'Even rounds',hurt:'When the source is hurt',empty:'When destination has 0 or 1'}
function say(b,[q,a,t,v]){
  return roots[q]+' · '+who(b,a)+' → '+who(b,t)+' · '+ends[v]
}
const isOpen=(c,k)=>k==='pierce'?c.f.pierce&&c.state.flags.djinn?.table:!['half','turn','choir','unwind'].includes(k)||k==='unwind'&&c.f.turn&&(c.wears('wordsCup')||c.done('study:star')||c.rank('lore')>=5&&c.trait('spirit')>0)||c.f[k]
function move(delta,b,[q,a,t,v]){
  if(!b[a].hp||!b[t].hp)return null
  return delta(q,b[a].q,b[t].q,v)
}
const stats=u=>u.hp?u.hp+' life · '+u.q.join('/'):'out'
const state=(b,i)=>who(b,i)+' · '+stats(b[i])
const score=(b,n)=>b.slice(n,n+3).reduce((s,p)=>s+p.hp,0)
function apply(b,parts,result){
  b[parts[1]].q=result[0];b[parts[2]].q=result[1]
}
const bylaws={
  tax:'While the tax roll has voice, each enemy takes one heat from its opposite before the blows.',
  river:'A surge washes two weight off every figure before even rounds.',
  feast:'The heaviest figure on each side gains two heat before blows. Ties go left.',
  pate:'Before blows Pate exchanges his heat with your hottest piece if higher. Silence him to stop it.',
  trial:'Before blows the quieter side surrenders up to two heat in each lane to the louder. Ties are safe.',
  bell:'If the bell has any voice it rings the lamp and calf up to its voice before blows.'
}
export function resolve(g){
  const b=g.b.map(u=>({...u,q:[...u.q]}))
  const give=(a,t,n)=>{
    if(!a.hp||!t.hp)return
    const x=Math.min(a.q[0],6-t.q[0],n)
    a.q[0]-=x;t.q[0]+=x
  }
  if(g.id==='tax'&&b[3].hp&&b[3].q[2])for(let i=0;i<3;i++)give(b[i],b[i+3],1)
  if(g.id==='river'&&g.round%2===0)for(const u of b)u.q[1]=Math.max(0,u.q[1]-2)
  if(g.id==='feast')for(const j of [0,3]){
    const u=b.slice(j,j+3).filter(h=>h.hp).sort((a,t)=>t.q[1]-a.q[1])[0]
    if(u)u.q[0]=Math.min(6,u.q[0]+2)
  }
  if(g.id==='pate'&&b[4].hp&&b[4].q[2]){
    const u=b.slice(0,3).filter(h=>h.hp).sort((a,t)=>t.q[0]-a.q[0])[0]
    if(u&&u.q[0]>b[4].q[0])[u.q[0],b[4].q[0]]=[b[4].q[0],u.q[0]]
  }
  if(g.id==='trial'){
    const voices=j=>b.slice(j,j+3).reduce((n,u)=>n+(u.hp?u.q[2]:0),0)
    const d=voices(0)-voices(3)
    if(d)for(let i=0;i<3;i++)give(b[i+(d>0?3:0)],b[i+(d>0?0:3)],2)
  }
  if(g.id==='bell'&&b[3].hp)for(const j of [4,5])b[j].q[2]=Math.max(b[j].q[2],b[3].q[2])
  const w=forecast(b,g.round)
  if(g.aid.includes('feast')&&w.next[1].hp)w.next[1].hp=Math.min(10,w.next[1].hp+2)
  return w
}
export function fieldScene(c){
  const {bout:g}=c.f.pit,b=g.b
  const lines=[g.title+' · round '+g.round+'/10 · '+(g.played?'spell spent':'one spell or shift')+' · '+(g.round%2?'your':'their')+' side wins voice ties. Heat / weight / voice.']
  if(bylaws[g.id])lines.push(bylaws[g.id])
  lines.push([0,1,2].map(i=>state(b,i)+'  |  '+state(b,i+3)).join('\n'))
  if(g.panel==='rules')lines.push(b.map((u,i)=>who(b,i)+' · '+cast[u.id][3]).join('\n'))
  else {
    const result=resolve(g)
    lines.push('If you advance now · your life '+result.next.slice(0,3).map(x=>x.hp).join('/')+' · theirs '+result.next.slice(3).map(x=>x.hp).join('/')+'. '+result.text+'.')
  }
  if(g.echo)lines.push('Standing order · '+cadence[g.echo.when]+' · '+say(b,g.echo.parts)+'.')
  if(g.panel==='spell')lines.push('Say '+(g.draft.length?roots[g.draft[0]]:'a root')+(g.draft.length>1?' from '+who(b,g.draft[1]):'')+(g.draft.length>2?' to '+who(b,g.draft[2]):'')+' …')
  return lines.join('\n\n')
}
export function openBout(c,id,enemy=bouts[id].enemy,title=bouts[id].label){
  const p=c.f.pit,b=[...p.party,...enemy].map(make)
  if(p.aid.includes('river'))b[0].q[1]=Math.min(6,b[0].q[1]+2)
  if(p.aid.includes('tax'))b[2].q[0]=Math.min(6,b[2].q[0]+2)
  p.bout={b,aid:[...p.aid],id,title,round:1,panel:'',draft:[],played:false,last:null,echo:null,prior:null,
    recalls:1+Number(c.has('wordsFuture'))+Number(c.done('djinn:six')),repeatable:c.f.lark||c.done('djinn:smoke')||p.wins.includes('gate')}
  c.move('wordsField');c.log((bouts[id]?.ask||'The weather turns once as you step into the ring.')+'\n\nThe little figures bow to you and to one another. You can lend their qualities across the lines. Try stealing heat from an enemy.')
}
function done(c,won){
  const p=c.f.pit,g=p.bout,v=bouts[g.id]
  c.move('wordsUnder');p.bout=null;p.page=''
  if(!won){
    p.streak=0
    c.log('The pieces tumble back into the box. A child in a paper helmet comes up and explains, at length, exactly what you ought to have done. No winnings lost. Change your three or try again.')
    return
  }
  p.won++;c.xp('lore',2);c.give('wordsInk')
  if(!v){
    p.streak++;p.record=Math.max(p.record,p.streak);c.give('coin',Math.min(10,4+p.streak))
    c.log('Your captain goes the length of the table holding the little black bottle aloft. '+p.streak+' in a row. The next three are ready for you.')
    if(p.streak===3){c.mark('ring','Held the little field against three challengers');if(!c.has('wordsFuture'))c.give('wordsFuture')}
    p.opponents=[];return
  }
  if(!p.wins.includes(g.id)){
    p.wins.push(g.id);c.mark('match'+g.id,'Won '+v.label.toLowerCase());c.log(v.win)
    if(g.id==='gate')c.give('wordsChess')
    if(g.id==='bell')c.give('wordsCharter')
    c.log(nick(v.reward)+' joins your box. '+cast[v.reward][4])
  }
}
function nextRound(c,delta){
  const p=c.f.pit,g=p.bout,{next,text}=resolve(g)
  g.prior={b:g.b,round:g.round,last:g.last,echo:g.echo}
  g.b=next;c.log(text+'.')
  const result=end(g.b)
  if(result||g.round===10){done(c,result?result==='win':score(g.b,0)>score(g.b,3));return}
  g.round++;g.played=false;g.panel=''
  if(g.echo){
    const {parts,when}=g.echo,[q,a,t]=parts
    const valid={always:true,odd:g.round%2,even:g.round%2===0,hurt:g.b[a].hp<10,empty:g.b[t].q[q]<=1}
    if(valid[when]){
      const change=move(delta,g.b,parts)
      if(change){apply(g.b,parts,change);c.log('Standing order. '+say(g.b,parts)+'.')}
      else c.log('Your standing order cannot act this round.')
    }
  }
}
function offer(c,add,delta,id,parts,label,group){
  const g=c.f.pit.bout,b=g.b,[q,a,t,v]=parts,result=move(delta,b,parts)
  if(!isOpen(c,v)||!result&&group!=='Endings')return
  const hint=result?who(b,a)+' '+result[0].join('/')+' · '+who(b,t)+' '+result[1].join('/')+'.':''
  add(id,label,{group,hours:0,hint,disabled:result?'':'No change or outside 0–6.'},()=>{
    apply(b,parts,result);g.last=parts;g.draft=[];g.played=true;g.panel=''
    c.log(say(b,parts)+'. '+hint)
  })
}
function spelling(c,add,delta){
  const g=c.f.pit.bout,b=g.b,d=g.draft
  if(d.length)add('rub','Erase a word',{hours:0,group:'Orders'},()=>{d.pop();c.log('One more mark on your cuff.')})
  if(!d.length){
    qs.forEach((q,i)=>add('case'+i,roots[i]+' · '+q,{hours:0,group:'Root'},()=>{d.push(i);c.log(roots[i]+'. Name the donor.')}))
    return
  }
  if(d.length<3){
    b.forEach((x,i)=>{
      if(!x.hp||d[1]===i)return
      add('piece'+i,(d.length===1?'From ':'To ')+who(b,i),{hours:0,hint:state(b,i),group:i<3?'Home':'Away'},()=>{
        d.push(i);c.log(state(b,i)+'. '+(d.length===2?'Name the recipient.':'Give the spell an ending.'))
      })
    })
    return
  }
  for(const [v,label] of Object.entries(ends))offer(c,add,delta,'end'+v,[...d,v],label,'Endings')
}
export function fieldActions(c,add,delta){
  const f=c.f,p=f.pit,g=p.bout,b=g.b
  const menu=(id,label,fn,hint='')=>add(id,label,{hours:0,group:'Orders',hint},fn)
  if(g.panel){
    menu('close','Back to the table',()=>{g.panel='';g.draft=[];c.log('You let go of the edge.')})
    if(g.panel==='spell')spelling(c,add,delta)
    if(g.panel==='echo'){
      for(const [k,v] of Object.entries(cadence))menu('if'+k,v,()=>{
        g.echo={when:k,parts:[...g.last]};g.panel='';c.log(v+', before your own spell. '+say(b,g.last)+'.')
      },say(b,g.last)+'. Replaces any earlier order.')
    }
    if(g.panel==='shift'){
      for(const [i,j] of [[0,1],[1,2],[0,2]])if(b[i].hp||b[j].hp){
        menu('swap'+i+j,'Swap '+side(i)+' and '+side(j),()=>{
          ;[b[j],b[i]]=[b[i],b[j]];g.played=true;g.panel='';c.log('The line opens for an instant, then shuts again.')
        },state(b,i)+' and '+state(b,j)+'.')
      }
    }
    return
  }
  if(!g.played){
    menu('recite','Spell across the lines',()=>{g.panel='spell';c.log('From either side to either side. The little wooden mouths open.')},'Use the school grammar on any two living figures.')
    menu('shift','Change places',()=>{g.panel='shift';c.log('You hold out two hands.')},'Instead of a spell, exchange two of your lanes.')
    if(g.last)offer(c,add,delta,'again',g.last,'Repeat '+say(b,g.last),'Common lines')
    for(let i=0;i<3;i++){
      if(!b[i].hp||!b[i+3].hp)continue
      const from=i+3,x=b[from].q[0],y=b[i].q[0]
      const spell=x>y&&x-y>=Math.min(x,6-y)?'trade':'pour'
      offer(c,add,delta,'borrow'+i,[0,from,i,spell],side(i)+' · take their heat','Common lines')
    }
  }
  if(g.repeatable&&g.last)menu('stand','Make the last line a standing order',()=>{
    g.panel='echo';c.log('A condition and a line. The order will act on these two lanes at the beginning of a round.')
  },'Recast in these lanes for free before later rounds, when possible.')
  if(g.echo)menu('still','Cancel the standing order',()=>{g.echo=null;c.log('The row of little mouths closes.')})
  add('beat','Advance round '+g.round,{group:'Orders',hint:'At round ten, win on total life. Ties go to the other side.'},()=>nextRound(c,delta))
  menu('read','Read the pieces',()=>{g.panel='rules';c.log('A living piece acts once, in order of voice from high to low. Opposite lane first, then the next living enemy to its right, wrapping around. Power is one plus heat. Subtract half weight rounded down for armour. Every ordinary blow deals at least one.')})
  if(g.prior&&g.recalls)menu('recall','Rewind the last round · '+g.recalls+' left',()=>{
    Object.assign(g,g.prior);g.recalls--;g.prior=null;g.played=false;g.draft=[]
    c.log('The hourglass runs up. You have one extra spell before the replay.')
  },'Return to the moment after your last spell. Keep the spell and play one more.')
  menu('yield','Concede the field',()=>done(c,false),'No loss of pieces or money. Breaks a winning streak.')
}
