import {names,moves,lines,visitor,details,play,over,survivors,preview} from './gauntlet.mjs'
import {suits,company} from './suits.mjs'
import {tandem,braid,solved} from './court.mjs'
import {wind,caption,trick} from './understudy.mjs'
// A loyal dinner guest can turn the queue without consuming their scare.
// Wick can erase a voting debt, but cannot restore a confidence.
const favours=[
  'Chop calls out that the pies are ready at the other end. Nobody asks what sort.',
  'Slit shows a penny. Six little scratches round the rim stand for six rooms. “It appears you’ve come in by the exit.”',
  'Grout sets his shoulder to the wall. The whole floor goes round on a nail.',
  'Widow takes your arm. “We always walk back the way we came, dear. Otherwise you bring them home with you.”',
  'Moth pulls up the curtain on an exact copy of the room, facing the other way. The audience turns as one.',
  'Kite gives a little cough. Every visitor who has ever served in the ranks does a smart about-face. The others follow.',
]
const off=(f,i)=>i>=suits.length?f.coaches[i-suits.length]:suits[i]
const guests=(f,suit)=>suit.party.map((row,i)=>{
  const v=visitor(row)
  if(f.winners[1]===2&&v.k==='cut')v.k=''
  if(f.winners[2]===1&&v.k==='shade')v.m=true
  if(!suit.wishes&&!i&&f.speech[2]===5)v.k='tin'
  return v
})
export const newCoaches=c=>[1,2,3].map(i=>company(c,i))
const firstSilver=f=>f.winners[1]===1?2:0
const pulls=c=>Math.min(5,2+Number(c.f.laws[0])+Number(c.rank('guile')+c.trait('focus')>=4)+Number(c.done('rat:train')||c.state.bag.ratKey>0)+Number(c.f.bait))
const rooms=['the outer lip','the gold tooth','the pink stairs','the bridge','the silk palate','the tongue']
function start(c){
  const f=c.f, q=guests(f,off(f,f.which)),seat=f.seat.slice()
  f.run={seat,q,links:seat.map((_,i)=>tandem(seat,i)),cash:firstSilver(f),pulls:pulls(c),song:f.winners[2],
    guest:'',acts:[],merits:Array(6).fill(false),fled:[],blind:f.laws[2],safe:'',free:f.speech[1]===4}
  wind(c,f.run)
  f.bait=false;f.page='';f.before=null;f.recess=f.laws[3]
  c.log('A horn sounds in the roof of the mouth. Six tails tighten. '+q[0].n+' leads the way.')
}
function settle(c,r){
  const f=c.f, rest=survivors(r),i=f.which,suit=off(f,i)
  const cash=r.cash*(f.laws[1]?2:1)
  f.cash+=cash; f.plays++
  const earned=[]
  for(let j=0;j<6;j++)if(!f.ready[j]&&r.merits[j]){f.ready[j]=true;earned.push(names[j])}
  const report=['You bank '+cash+' silver.']
  if(!rest.length){
    f.air++;c.mark('silence','Held a giant’s breath');c.xp('guile',1)
    report.unshift('Nobody speaks. The Low King catches the unused breath in a bladder for Parliament.')
  }else if(rest.length>1){
    if(f.decisions[0]===1){
      f.cash+=rest.length;report.push('The royal baby brings in another '+rest.length+' silver.')
    }
    report.unshift(rest.join(' and ')+' try to speak at once. The tongue gives a terrible shudder and sneezes them out. Try again.')
  }else{
    const who=rest[0], j=suit.party.findIndex(row=>row[0]===who)
    if(suit.wishes){
      const [,end,gifts]=suit.wishes[j]
      f.winners[i]=j
      for(const [id,count] of Object.entries(gifts))c.give(id,count)
      c.mark('wish'+i+'x'+j,'A wish for '+who)
      report.unshift(who+' speaks alone. '+end)
      if(solved(f)===2)report.push('There is a seventh voice. “You’ve had my tongue a very long time,” it says. “May I please have it back?”\n\nA little boat rises out of the well in the floor. There is room for you, and a place in the prow for the chair of the Low King.')
      c.xp('heart',2)
    }else{
      const tier=i-suits.length+1
      const coin=tier*(j===0?6:3)
      c.give('coin',coin);c.xp('guile',tier)
      if(!j){f.medals[tier-1]=true;c.mark('coach'+tier,'A private audience · '+suit.name)}
      if(f.medals.every(Boolean)&&!f.coat){
        f.coat=true;c.give('ratkingCoat')
        report.push('All three companies have heard of you. A very fine coat arrives, cut from three different liveries.')
      }
      report.unshift(who+' takes the whole wish. A moment later you find '+coin+' coin in your shoe.')
    }
  }
  if(!suit.wishes)f.coaches[i-suits.length]=company(c,i-suits.length+1)
  f.run=f.before=null;f.page='';f.which=-1;f.last=report.join(' ')
  if(earned.length)report.push('Dinner invitations from '+earned.join(', ')+'.')
  c.log(report.join('\n\n'))
}
const nextSeat=r=>r.seat.slice(r.acts.length).map((id,i)=>names[id]+(r.links[r.acts.length+i]?' ♥':'')).join(' › ')
export function hearingScene(c){
  const f=c.f,r=f.run
  if(r){
    const i=r.acts.length,suit=off(f,f.which)
    if(f.page==='claims')return [suit.story,...suit.wishes.map((row,j)=>{
      const who=suit.party[j][0]
      return row[0]+(r.fled.includes(who)?' Fled.':r.guest===who?' Safe at supper.':r.q.some(v=>v.n===who)?'':' Smuggled out.')
    })].join('\n\n')
    return ['Room '+(i+1)+'/'+r.seat.length+' · '+(i===5&&r.seat.length===7?'the old rat’s room':rooms[Math.min(i,5)])+' · '+nextSeat(r),
      details(r.q)+'\n'+r.cash+' silver · '+r.pulls+' pulls · '+r.fled.length+' fled'+(r.guest?' · '+r.guest+' safe at supper':'')+(r.safe?' · '+r.safe+' blindfolded':''),
      [caption(r),suit.wishes?'Only one speaks. A lone survivor gets their wish permanently. Drive all away for one royal breath.':'Get '+suit.party[0][0]+' through alone for full pay.'].filter(Boolean).join('\n'),
      (r.q.some(v=>v.m)?'* Mark adds 2 to the next scare. ':'')+(r.links[i]||r.free&&i?'A flight here restores a pull. ':'')+
      (f.page==='pull'?'Pull a visitor to the front or borrow the next rat. Each costs one pull.':f.page==='protect'?'Ignore direct scares this room. Broken glass and supper still work.':'Ties favour the front. At zero nerve a visitor flees and drops their purse.')
    ].join('\n\n')
  }
  if(f.page==='cases')return 'Which voice will the tongue hear? Send everyone running for a royal breath or admit just one visitor to make their wish come true. Hear a case as often as you like until one person gets through alone.\n\n'+braid(f)+' · '+pulls(c)+' pulls'
  if(f.page==='suit'){
    const s=off(f,f.which)
    return [s.story,details(guests(f,s)),s.wishes?.map(x=>x[0]).join('\n'),braid(f)+' · '+pulls(c)+' pulls. Each rat gets one room. Choose a scare, pass or pull a visitor to the front.'].filter(Boolean).join('\n\n')
  }
}
export function hearings(c,add,goto){
  const f=c.f,r=f.run,zero={hours:0}
  if(f.page==='cases'){
    const show=(s,i)=>add('case'+i,s.name,{...zero,group:i<suits.length?'Petitions':'Passing trade',hint:s.party.map(v=>v[0]+' '+v[1]).join(' › ')},()=>{
      f.which=i;f.page='suit';c.log(s.story)
    })
    suits.forEach((s,i)=>{if(f.winners[i]===-1&&(i<3||solved(f)>=2))show(s,i)})
    if(f.plays)f.coaches.forEach((s,i)=>show(s,i+suits.length))
  }
  if(f.page==='suit'){
    add('open','Lower the jaw',{hint:'Nothing moves while you are away.'},()=>start(c))
    goto('cases','Other petitions')
  }
  if(!r)return
  if(f.page==='claims'){goto('','Back to the room');return}
  if(f.page==='pull'||f.page==='protect'){
    const blind=f.page==='protect'
    r.q.forEach((v,j)=>{
      if(!j&&!blind)return
      add('pick'+j,(blind?'Blindfold ':'Bring forward ')+v.n,zero,()=>{
        if(blind){r.safe=v.n;r.blind=false;c.log(v.n+' takes your arm.')}
        else{r.q.unshift(...r.q.splice(j,1));r.pulls--;c.log(v.n+' gets ahead of the others.')}
        f.page=''
      })
    })
    if(!blind&&r.acts.length<r.seat.length-1)add('borrow','Swap the next two rats',zero,()=>{
      const i=r.acts.length,a=r.seat
      ;[a[i],a[i+1]]=[a[i+1],a[i]]
      r.links=a.map((_,j)=>tandem(a,j));r.pulls--;f.page=''
      c.log('The tails go taut. '+nextSeat(r))
    })
    goto('','Back to the room')
    return
  }
  const i=r.acts.length,rat=r.seat[i]
  if(f.decisions[1]===2&&!r.smuggled&&r.q.length>1)add('smuggle','Smuggle '+r.q.at(-1).n+' away',{...zero,hint:'Remove the last visitor. No silver, no flight. Once per audience.'},()=>{
    const v=r.q.pop()
    r.smuggled=true
    if(r.shadow)r.shadow.p%=r.q.length
    c.log(v.n+' gets into your coat pocket and goes very still.')
  })
  if(f.decisions[2]===1&&i&&!r.holiday&&r.seat[i-1]!==rat)add('holiday','Recall '+names[r.seat[i-1]],{...zero,hint:'Replace the current rat with the previous one, once per audience.'},()=>{
    r.seat[i]=r.seat[i-1];r.holiday=true;r.links=r.seat.map((_,j)=>tandem(r.seat,j))
    c.log(names[rat]+' takes the night off.')
  })
  if(f.page==='echo'){
    names.forEach((n,j)=>add('repeat'+j,'Call '+n,zero,()=>{
      r.seat.splice(5,0,j);r.links=r.seat.map((_,k)=>tandem(r.seat,k));f.page=''
      c.log('An extra room opens under the palate.')
    }))
    goto('','Keep the six rooms')
    return
  }
  if(i===5&&r.seat.length===6&&f.again===2)goto('echo','Summon the seventh rat')
  if(i===r.seat.length-1&&f.speech[0]===4&&rat!==f.seat[0])add('chair','Have the chair act instead',zero,()=>{
    r.seat[i]=f.seat[0];r.links[i]=tandem(r.seat,i);c.log('The procession returns.')
  })
  function offer(m){
    const after=play(r,m),title=m<0?'Stand aside':moves[rat][m]
    const invite=!f.ready[rat]&&!r.merits[rat]&&after.merits[rat]?' · Dinner with '+names[rat]:''
    add('act'+(m<0?'X':m),title,{group:names[rat],hint:preview(after)+invite},()=>{
      if(f.recess)f.before=r
      f.run=after
      const gone=after.fled.slice(r.fled.length)
      c.log((m<0?'The party moves on.':lines[rat][m])+(gone.length?' Fled · '+gone.join(', ')+'.':''))
      if(over(after))settle(c,after)
    })
  }
  offer(0);offer(1)
  if(f.deals[rat]&&(rat!==0||!r.guest))offer(2)
  offer(-1)
  if(f.deals[rat]===1&&!r.turned&&r.q.length>1)add('reverse','Have '+names[rat]+' reverse the line',{...zero,
    hint:'Free before acting. Once per audience across all allies. '+r.q.map(v=>v.n).reverse().join(' › ')},()=>{
    r.turned=true;r.q.reverse()
    c.log(favours[rat])
  })
  trick(c,add)
  if(off(f,f.which).wishes)goto('claims','Read the wishes again')
  if(r.pulls&&(r.q.length>1||i<r.seat.length-1))goto('pull','Pull a visitor or swap rats · '+r.pulls+' left')
  if(r.blind)goto('protect','Use the blindfold')
  if(f.before)add('undo','Undo the last room · once',zero,()=>{
    f.run=f.before;f.before=null;f.recess=false;c.log('The King calls a recess. Everybody back one room.')
  })
  if(f.page==='bail'){
    add('leave','Abandon the audience and its takings',zero,()=>{
      f.run=f.before=null;f.page='';f.which=-1;c.log('They go home to argue by their own fires.')
    })
    goto('','Keep playing')
  }else goto('bail','Call off this audience…')
}
