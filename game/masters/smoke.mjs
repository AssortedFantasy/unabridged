import {people,clubs} from './people.mjs'
import {boards,name,rack,bulbs} from './ring.mjs'
import {seat,beginTurn,shift} from './match.mjs'
import {doublesScene,doublesActions,startDouble,pairs} from './double.mjs'
import {trialScene,trialActions,openTrial} from './listening.mjs'
import {choirScene,choirActions,finishDuet} from './choir.mjs'

const prize=['mastersSpoon','mastersBoat','mastersMoth']
// No type imports across games. A saved route takes priority over the
// latest shift when mounted. Reversals and short loops are copied too.
function wheel(c){
  const l=c.state.flags.arena?.lift
  const d=l?.[l.source]||l?.record
  if(!c.done('arena:driver')||!d?.steps?.length)return null
  let steps=d.steps.slice()
  if(l.face===1)steps=steps.reverse().map(n=>-n)
  if(l.face===2)steps=steps.map(n=>-n)
  if(l.face===3)steps=steps.slice(-4)
  return {title:d.title,steps}
}
function fairDrum(c){
  const drum=wheel(c)
  const steps=drum?.steps||[1,2,-1,-2,3]
  return Array.from({length:5},(_,i)=>steps[(i+c.f.offset)%steps.length])
}
export const rank=(f,i)=>f.results[i][0]?'beaten':f.results[i][1]?'met':'new'
const cupPoints=cup=>cup.results.reduce((x,y)=>x+y,0)
export function cupText(f){
  const cup=f.cup
  if(!cup)return ''
  return clubs[cup.club].short+' cup run · '+cupPoints(cup)+' points. '+cup.draw.map((id,i)=>
    people[id].name+(cup.results[i]!=null?' ('+cup.results[i]+')':i===cup.results.length?' next':'')).join(' · ')+'. Six to qualify. Win the final outright.'
}
export const tableDesc=(p)=>boards[p.board].title+' · '+rack(p.rack)+'. '+p.style
export function challenge(c,id,cup=false,custom=null){
  const f=c.f,p=people[id]
  const team=cup?f.cup.club:-1
  const m=seat(p,f.rack,custom||boards[p.board],team===0?7:5)
  m.cup=cup;m.home=c.at;m.friendly=!!custom
  if(id>8&&!custom)m.drum=fairDrum(c)
  f.abort=false
  if(team===1)m.swaps++
  if(c.wears('mastersFork'))m.swaps++
  if(team===2)for(const j of m.t.men.slice(0,3))m.t.w[j]=1
  beginTurn(m,p)
  f.match=m
  f.reading=false
  c.move('mastersTable')
  c.log(p.meet)
}
const featTexts=[
  'Chef Noon inspects the uncut spool. “We’ll be taking that back, if you don’t mind.” He gives you a marble wrapped in the leaf they put on birthday pies.',
  '“A double!” Beat stamps hard enough to empty a shelf. She fits a thread of red copper into a fault in one of the marbles and twists it in place with her teeth.',
  'The moths applaud with the backs of their hands. Linnet gets a little soot out of the chimney for your new ball.'
]
function cupResult(c,m,p,points){
  const f=c.f, cup=f.cup
  if(!m.cup)return
  if(cup.results.length<3){
    cup.results.push(points)
    const n=cupPoints(cup)
    if(cup.results.length===3){
      if(n<6){
        c.log('The scorer scrubs your name off the slate at '+n+' points. A few very drunk supporters follow you to the next room, still singing. You can enter a new cup.')
        f.cup=null
      }else c.log('The Sunday final. You have to win outright, against the woman they named the day for. She tells you this herself.')
    }else c.log(cupText(f))
    return
  }
  f.cup=null
  if(points<3){
    c.log('The silver cup goes back to its seat in the window, where a shop cat is waiting to get inside. Take another run whenever you like.')
    return
  }
  c.give('coin',12);f.titles[cup.club]++
  c.mark('champion','Took Old Sunday’s cup in Lorn')
  c.log('Sunday pushes the cup across to you. “Don’t mind the hair.” No one dares drink out of it until Illi takes a slug from one ear. A purse of twelve coin falls into your lap.')
  if(f.titles[cup.club]===1){
    const item=prize[cup.club]
    c.give(item)
    c.log([
      'Two ginger heads come up through the kitchen hatch. “Here. We made this on our own time. And out of our own tin, if anyone asks.”',
      'All the way down to the water the boats are lit on the wrong side. Bell sets his good glove in your hand and closes your fingers on it.',
      'The choir have made you a hood of lamp shades. There are traces of paint inside. Look towards the sun and you can see all the faces in the gallery.'
    ][cup.club]+' You receive '+c.item(item).name+'.')
    if(f.titles.every(Boolean)){
      c.mark('treble','Won the Sunday Cup for all three clubs')
      if(!f.stock.includes('dawn'))f.stock.push('dawn')
      c.log('Old Sunday tips out the false bottom of the silver cup. In it, a ball the colour of a fine morning. Fit Morning in the grinding room.')
    }
  }
}
export function finish(c,m,p,score){
  const f=c.f
  c.move(m.home);f.match=null;f.reading=false
  const points=!score||score[1]>score[0]?0:score[0]===score[1]?1:3
  c.log((score?'Amber '+score[0]+', blue '+score[1]+'. ':'You concede. ')+(points===1?'A draw. Two opposing blots of chalk meet on the rail.':points===3?p.beaten:p.won))
  if(m.ghost){finishDuet(c,m,points);return}
  if(m.friendly){
    c.log('A house game. The scorer leaves your record alone.')
    return
  }
  if(score){
    const first=!f.results[p.id][0]
    f.results[p.id][1]++;f.games++
    f.last={opponent:p.id,score,types:m.t.types,runs:m.record.filter((x,i)=>i%2),shooters:m.shooters}
    if(points===3){
      f.results[p.id][0]++
      const money=first?5:2
      c.give('coin',money);c.xp('guile',first?2:1)
      c.log('You take '+money+' coin from the saucer.')
      if(p.id===7&&!f.stock.includes('dye')){
        f.stock.push('dye')
        c.log('Sunday drops a Blue John into your pocket. “There. Never could get the colour to come out of anything.”')
      }
      if(p.id===8)c.mark('polly','Beat Polly Eight at her own game')
      if(m.drum&&!f.procession.includes(p.id)){
        f.procession.push(p.id)
        c.log('You can invite '+p.name+' to play on a house board now.')
        if(f.procession.length===2){
          c.mark('rail','Beat both hands of the travelling fair')
          c.give('mastersPulley')
          c.log('Dolly slips the pulley off the underside of the table. “Take it to the Wheel,” she says. “We’ll fit the whole rail with these.”')
        }
      }
    }else c.xp('heart',1)
    const feats=[m.soft===6,m.chain>=2,m.shut>0]
    feats.forEach((yes,i)=>{
      const k=clubs[i].ball
      if(!yes||f.stock.includes(k))return
      f.stock.push(k)
      c.log(featTexts[i]+' Fit '+name(k)+' in the grinding room.')
    })
    if(f.games===1){
      c.mark('played','Rolled a full game of lamp bowls')
      c.log('The last ball stops. Someone behind the painted window of the lodging house gets up and carefully undoes the catch.\n\nIlli claps a hand over your eyes. “They don’t do that in front of strangers. Come round to the back of the model.”')
    }
  }
  cupResult(c,m,p,points)
}
export function enterCup(c,team){
  const f=c.f
  const a=(team+1)%3,b=(team+2)%3
  const draw=[a*2+1,b*2+1,2+2*(f.titles[team]+team+c.rand(2))%6,7]
  if(c.rand(2))[draw[0],draw[1]]=[draw[1],draw[0]]
  f.cup={club:team,draw,results:[]}
  c.log(clubs[team].sign+' '+cupText(f))
}
export function smokeScene(f){
  if(!f.games)return '“Lamp bowls,” says the woman with no teeth. “The whole of Lorn on a saucer. Your job is to turn more windows amber than I turn blue.” Your first game is free. So is your second.'
  return [
    'Your rack · '+rack(f.rack)+'. '+f.games+' games, '+f.results.reduce((n,x)=>n+x[0],0)+' wins. Change your glass in the grinding room.',
    f.cup?cupText(f):'Find captains and kitchen hands at the Club Stairs. Enter the Sunday Cup after finishing a game with either member of a club.',
    !f.cellar?'Illi waits behind the model with a sewing glass.':''
  ].filter(Boolean).join('\n\n')
}
export function smokeActions(c,add){
  const f=c.f
  if(f.fair){
    const drum=wheel(c)
    if(!f.match){
      for(const i of [9,10])add('wagon'+i,'Face '+people[i].name+(f.procession.includes(i)?' · beaten':''),{hint:tableDesc(people[i])},()=>challenge(c,i))
      add('turn','Advance the drum one notch',{hours:0,hint:'Start a different section. The mounted drum in the Wheel stays as it was.'},()=>{
        f.offset=(f.offset+1)%(drum?.steps.length||5);c.log('A square hole snaps into place over the pin.')
      })
    }
    add('unhook','Put the travelling fair away',{hours:0},()=>{f.fair=false;c.log('Illi unhooks the string.')})
    return
  }
  if(!f.match){
    add('lesson',f.games?'Play Illi again':'Learn lamp bowls with Illi',{hint:'Six shots. Preview every roll. First win pays five coin.'},()=>challenge(c,0))
    if(f.results.slice(1,7).some(x=>x[0])||f.titles.some(Boolean))add('sunday','Challenge Old Sunday',{hint:tableDesc(people[7])},()=>challenge(c,7))
    if(f.polly)add('polly','Give Polly Eight the table',{hint:tableDesc(people[8])},()=>challenge(c,8))
    if(wheel(c)||f.day)add('parade','Set up the travelling fair',{hours:0,hint:'Use a winch drum to move the six balls between exchanges.'},()=>{
      f.fair=true;f.offset=0;c.log('Two pairs of hands reach out of the carriage window. A pattern drum goes under the saucer. Someone has had the foresight to bolt the piano to the floor.')
    })
  }
  if(f.games&&!f.cellar)add('back','Look behind the model',{hint:'Follow Illi. You can come straight back.'},()=>{
    f.cellar=true
    c.move('mastersTank')
    c.log('Illi lifts the model by the handles. Below the city, a tank of seawater. A pinprick of light crosses the bottom and a little voice comes up the overflow.\n\n“Sunday yet?”\n\n“Not for hours,” says Illi, winding the hands of a clock back to twelve. “We’ve got all the time there is.”')
  })
  if(f.cellar)add('down','Climb behind the model',{hours:0},()=>{c.move('mastersTank');c.log('The smell of salt gets through the tobacco.')})
}
export function fairScene(c){
  const drum=wheel(c)
  return (drum?'Under the Wheel · '+drum.title:'Polly’s hand drum')+'. After each reply except the last, the whole rack rides the rail. Lights and fair marks stay still. Five shifts · '+fairDrum(c).map(shift).join(' ')+'.\n\nMount a different route under the Wheel on the Sorrel Sea to change the pattern here. Beat both crew to take the pulley back.'
}
export function stairScene(f){
  if(f.singing)return choirScene(f)
  if(f.double)return doublesScene(f.double)
  if(f.trial)return trialScene(f.trial)
  if(f.club<0)return [
    'The steps rise in three short flights to three identical doors. No subscription. Play a full game with any member for the right to wear their colours in the cup.',
    f.cup?cupText(f):'Cup · three heats, win 3 points, draw 1. Reach six for a shot at the holder. Each club gives you different help and a different trophy.',
    f.titles.some(Boolean)?'Cups · '+clubs.map((a,i)=>a.short+' '+f.titles[i]).join(' / ')+'.':''
  ].filter(Boolean).join('\n\n')
  const club=clubs[f.club]
  return club.name+'. '+club.sign+'\n\nClub trick · '+club.feat+' Any official game, even a loss. '+(f.stock.includes(club.ball)?name(club.ball)+' earned.':'Prize · '+name(club.ball)+'. '+bulbs[club.ball][1])+'\n\n'+(f.cup?cupText(f):'Cup colours · '+club.gift)
}
export function stairActions(c,add){
  const f=c.f
  if(f.singing)return choirActions(c,add)
  if(f.double)return doublesActions(c,add,f.double)
  if(f.trial)return trialActions(c,add,f.trial)
  if(f.cup&&!f.match){
    const p=people[f.cup.draw[f.cup.results.length]]
    add('fixture',(p.id===7?'Cup final':'Cup heat '+(f.cup.results.length+1))+' · '+p.name,{hint:tableDesc(p)},()=>challenge(c,p.id,true))
    if(!f.abort)add('withdraw','Leave cup…',{hours:0},()=>{f.abort=true;c.log('The steward holds the eraser over your name.')})
    else {
      add('out','Withdraw and lose this run',{hours:0},()=>{f.cup=null;f.abort=false;c.log('The club takes off its ribbons.')})
      add('keep','Keep my place',{hours:0},()=>{f.abort=false;c.log('Your name stays on the slate.')})
    }
  }
  if(f.club<0)clubs.forEach((a,i)=>add('club'+i,'Visit '+a.name,{hours:0,hint:[
    'Play two tables with one spoon.','Identify covered marbles by ear.','Play the other side of your own recorded match.'
  ][i]+' '+a.feat+' Win '+name(a.ball)+'.'},()=>{f.club=i;c.log('You push the door with your elbow.')}))
  else{
    const i=f.club
    if(!f.match){
      if(i===0)pairs.forEach((q,n)=>{
        if(n&&!f.pairs.includes(0)||n===3&&!f.polly)return
        add('pair'+n,q.title+(f.pairs.includes(n)?' · won':''),{group:'One spoon, two tables',hint:q.ask},()=>startDouble(c,n))
      })
      if(i===1)add('sound',f.heard>=3?'Try another covered marble':'Beat’s listening test '+(f.heard+1),{hint:'Identify a wrapped ball from its play. Three trials earn an ear trumpet.'},()=>openTrial(c))
      if(i===2)add('echo','Sing back your last game',{hours:0,hint:'Take the opposite seats and play against a recording of yourself.',
        disabled:!f.last?.shooters?'Finish an official game first.':''},()=>{
        f.singing=true;c.log('Linnet has the thread ready. It’s just the colour of the light outside.')
      })
      for(const p of people.filter(p=>p.club===i)){
        add('play'+p.id,'Play '+p.name+' · '+rank(f,p.id),{hint:tableDesc(p)},()=>challenge(c,p.id))
      }
      if(!f.cup)add('cup'+i,'Enter for '+clubs[i].short,{
        hours:0,hint:clubs[i].gift+' Prize · '+c.item(prize[i]).name+'.',
        disabled:!f.results[1+i*2][1]&&!f.results[2+i*2][1]?'Play either member through to the end first.':''
      },()=>enterCup(c,i))
    }
    add('stairs','Return to the landing',{hours:0},()=>{f.club=-1;c.log('The landing shakes with the applause upstairs.')})
  }
}
