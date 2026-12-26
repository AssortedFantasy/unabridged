// The bridge model has two paper drives. Keep only the chosen half-roll
// on disk. Each rewind starts from a fresh position, even after a goal.
import {orders,kick,caption,resolve,who,reflect,ids} from './pitch.mjs'
import {chart,call,outcome,playText} from './live.mjs'
import {sides} from './club.mjs'
const hands=['pike','crab','gull','pike','crab','gull']
const cases=[
  {name:'The long knock',field:'pen',spots:[6,4,5,11,13,9],
    slips:'2p1 1u2 3p2 1r1',reel:'Xd1 Yd1 Xu1 Wd1',
    target:'Make two passes. Score on beat 4.',
    clue:'The runner in the Pike got his hands on the ball only once, in the middle square. Hen passed first.',
    intro:'Siro shows you a terrible likeness of a woman in a green cap. “That’s Hen, in 3. Look at her. Half the lads in Lorn had that cap in the year of the Penny Draw. Wind it up.”',
    end:'The crowd in the little stand whips off its green caps. A tin band flails at the same cymbal. Siro listens for a note. It comes, very high. “That was my cue.” He shows you the handle under a trapdoor. “Yes, I was in a boat. Who d’you think worked this thing during the game?”'},
  {name:'The equaliser',field:'wash',offset:1,spots:[3,1,8,11,10,9],
    slips:'2d1 3u1 2u1 3d1 2b1',reel:'Xe1 Wl1 Xe1 Wd1 Xd1',
    target:'Bump twice. Let Siro (X) score on beat 5.',
    clue:'Number 2 goes up and right, then takes two straight strokes, up and down. Hen has to get out of the way.',
    intro:'“At half time they sluiced the baths,” says Hen. “People went sliding off their seats. So did we.” Under every paper slip there is a number in pencil. The numbers are in her hand.',
    end:'The little stand turns its back. Round the far side now, red hats. “Second audience,” says Siro. “We played down by candlelight. Nobody at street level could see the water. Nobody on the water could see up here. That’s why we got away with it.”'},
  {name:'The open goal',field:'lock',offset:2,spots:[6,4,14,7,13,9],
    slips:'3r1 2l1 1r1 2r1 1d1 3l1 2d1',reel:'Xr1 Wr1 Yl1 Wd1 Xc1 Wr1',
    target:'One slip is spare. Finish beat 6 with Hen at C5 holding the ball, or have her score on that beat.',
    clue:'Two go down, 2 then 1. Two go wide, 2 then 3. Bring 1 back in. The last punch is yours.',
    intro:'The last two holes on the strip have been spliced together with a hair from a horse’s tail. “You’ll have to leave one out,” says Hen. She’s fetched a chair for this part.',
    end:'Hen sets a lead penny on the platform. Its weight uncouples the two drives. One crowd sees Hen score. The other sees her throw away a certainty. Below them the water is empty. “It was a draw down there,” she says. “We’d gone for soup.”'}
]
function table(k){
  const b=cases[k]
  return {...kick(b.field,hands,0,b.offset||0),spots:b.spots.slice(),ball:2}
}
function job(f){
  const j=f.job,k=j.k,b=cases[k],deck=b.slips.split(' ').filter(id=>!j.path.includes(id)),reel=b.reel.split(' ')
  let p=table(k),bumps=0,passes=0,last
  for(const id of j.path){
    const m=orders(p,0).find(o=>o.id===id),r=orders(p,1).find(o=>o.id===reel[p.beat])
    if(m.pass!=null)passes++
    if(m.target>=0)bumps++
    last=resolve(p,m,r)
    p=last.q
  }
  const r=orders(p,1).find(o=>o.id===reel[p.beat])
  return {p,r,reel,deck,b,bumps,passes,last}
}
function proven(j,t){
  const {k}=j,{p,reel,bumps,passes,last}=t
  if(p.beat!==reel.length)return false
  if(k===0)return passes===2&&last.ring===0
  if(k===1)return bumps>=2&&last.ring===1
  return last.ring===0&&last.finish.startsWith('3 ')||last.ring<0&&who(p)==='3 at C5'
}
function finish(c){
  const f=c.f,j=f.job,{b,last}=job(f)
  f.job=null
  c.log(b.end)
  if(j.k===2){
    const ending=last.ring===0?'green':'red'
    if(!f.endings.includes(ending)){
      f.endings.push(ending)
      c.xp('lore',2)
      c.log(ending==='green'?'From the green seats you can just see the keeper’s puppet lift his oar in salute. It’s a beautiful goal.':'From the red seats Hen seems to raise a hand as though to apologise. That was the gesture they put on all the penny prints.')
    }
    if(f.endings.length===2&&!c.done('regatta:both')){
      c.mark('both','Showed both endings of the Penny Draw')
      c.give('regattaPuppet')
      c.log('“We tried to collect two gates after a washout. None of us got our wages that month. Except the little ones.” Six small, heavy purses fall out of the base of the model. Five for the other players. Hen gives you hers, puppet and all. “For writing us a better show.”')
      c.give('coin',10)
    }
  }
  if(f.reels===j.k){
    f.reels++
    c.xp('craft',2)
    if(f.reels===3){
      c.mark('play','Learned how to play two houses at once')
      c.give('regattaReel')
      c.log('Siro gives you the spare paper drive. “We were the first professionals. I’ll thank you to put us on the bill as such.” Hen takes a pencil to their names. She puts herself first. The clockwork packets aboard the Magpie take a drive just this size.')
    }
  }
}
export function roomText(f){
  if(f.echo){
    const {p,r}=mirror(f)
    return 'Against your last winning strip · '+p.score.join('–')+' · beat '+(p.beat+1)+'/12 · ball '+who(p)+'\n'+chart(p)+'\n'+call(p,r)+' Paper orders that no longer fit fall silent.'
  }
  if(!f.job){
    const story=f.reels<2?'Rebuild the Penny Draw. The red orders are whole. Fit the green slips in the gaps.':f.reels===2?'The last roll hangs by a hair.'+(f.won.includes(4)?' Siro has the key.':' Win the cup to get Siro’s key.'):f.endings.length===1?'The '+(f.endings[0]==='red'?'green':'red')+' seats haven’t seen their ending.':'The two houses are open.'
    return 'Above the baths, below the street. Six little boats turn at the ends of wires. When Hen lifts her hand a puppet in a green cap does the same.\n'+story
  }
  const {p,b,reel,r,passes,bumps}=job(f)
  return b.target+' No missed red orders or early goals.\n'+chart(p)+'\nBall '+who(p)+' · '+passes+' passes · '+bumps+' bumps.\n'+
    (p.beat===reel.length?'End of the roll.':!r?'Red order jammed. Wind back.':call(p,r)+' Later reds · '+(reel.slice(p.beat+1).map(caption).join(', ')||'none')+'.')+
    '\nGreen so far · '+(f.job.path.map(caption).join(', ')||'blank')+'.'
}
function cutting(c,add){
  const f=c.f,j=f.job,t=job(f),{p,b,r,deck}=t
  const group='Punch table'
  if(proven(j,t))add('print','Run the model for the crowd',{group},()=>finish(c))
  if(r)for(const id of deck){
    const m=orders(p,0).find(o=>o.id===id)
    const res=m&&resolve(p,m,r)
    const why=!m?'Blocked, resting or no pass.':!res.reply?'Cuts the red order.':res.ring>=0&&res.q.beat<t.reel.length?'Too early a goal.':''
    add('punch'+id,caption(id)+(why?'':' · '+outcome(res)),{group,hours:0,disabled:why},()=>{
      j.path.push(id)
      c.log(playText(p,m,r,res))
      if(j.path.length===t.reel.length&&!proven(j,job(f)))c.log('The story doesn’t fit. You can back up as far as you like.')
    })
  }
  if(j.path.length)add('undo','Wind back one beat',{group:'Splicer',hours:0},()=>c.log('Out comes '+caption(j.path.pop())+'.'))
  add('clue','Read the pencil marks',{group:'Splicer',hours:0},()=>c.log(b.clue))
  add('stop','Unthread this roll',{group:'Splicer',hours:0},()=>{f.job=null;c.log('The paper strips hang in order of length.')})
}

// Rotate the previous winners by half a turn. Their script can be broken
// by a bump or a change of formation, and never adjusts to what you play.
function mirror(f){
  const p=f.echo
  const id=reflect(f.last.tape[p.beat]||'-')
  return {p,r:orders(p,1).find(o=>o.id===id)}
}
function playEcho(c,add){
  const f=c.f,{p,r}=mirror(f)
  const choices=orders(p,0)
  for(const m of choices.length?choices:[null]){
    const res=resolve(p,m,r)
    add('copy'+(m?.id||'hold'),(m?caption(m.id):'Hold')+' · '+outcome(res),{hours:0,group:m?'Boat '+ids[m.i]:'Echo'},()=>{
      c.log(playText(p,m,r,res))
      f.echo=res.q
      const [a,b]=f.echo.score
      if(f.echo.beat===12||Math.max(a,b)===2){
        f.echo=null
        if(a>b){
          c.log('The little puppets wave to the house. The one in your shirt waves the longest. The crowd tips two coin.')
          c.give('coin',2)
          if(!c.done('regatta:echo')){
            c.mark('echo','Outplayed the clockwork Bath House')
            c.give('regattaReel')
            c.log('Keep the duplicate paper drive for a clockwork packet on the Pear Sea.')
          }
        }else c.log('The little green arms go up. The human half of the house has failed to improve on the machine.')
      }
    })
  }
  add('break','Take the model apart',{hours:0},()=>{f.echo=null;c.log('Siro gathers up the boats in his apron.')})
}
export function fly(c,add){
  const f=c.f,group='Fly room'
  if(f.job)return cutting(c,add)
  if(f.echo)return playEcho(c,add)
  cases.forEach((b,k)=>{
    if(k>f.reels)return
    add('reel'+k,(f.reels>k?'Revisit ':'Thread ')+b.name,{hours:0,group,disabled:k===2&&!f.won.includes(4)?'Win the cup for the key.':'',hint:b.target},()=>{
      f.job={k,path:[]};c.log(b.intro)
    })
  })
  if(f.last)add('echo','Play against your last winners',{hours:1,group,hint:'Face a model of your winning side against '+sides[f.last.i].name+'. Its orders run out after '+f.last.tape.length+' beats.'},()=>{
    const s=sides[f.last.i]
    f.echo=kick(f.last.field||s.pitch,[...f.line,...f.last.boats.slice(0,3)],1-s.first,f.last.offset)
    c.log('Last game’s orders flipped end to end in the red drive. You have the green boats.')
  })
  add('down','Back to the slip',{hours:0,group},()=>{f.fly=false;c.log('The bath children have been jumping off the bridge again.')})
}
