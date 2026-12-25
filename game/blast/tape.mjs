// Three bounds wind the elastic. Four through six knots pays handsomely,
// seven breaks it. The tape decision is a separate fourth bound.
// Replays retain trophies and personal bests, never the wreck or its tips.
import {apply,cargo,lead,smash,body,status} from './physics.mjs'
import {jobs,old,clothes} from './cast.mjs'

export const bets=[
 ['Nose','Beat Rollo. The horse counts, the jockey doesn’t.',r=>r.margin>0,
  'A man with a silk scarf hands you two little rolls of money. “You bastard,” he says with feeling. “I was on the horse.”'],
 ['Total loss','Break off all five parts before the result.',r=>r.broken===5,
  'The man who took the bet squats over what remains of the vehicle. He picks up a nail, looks at the nail, looks up at you and puts it in his pocket. “There’s a small allowance for salvage.”'],
 ['Gross indecency','Reach 24 scandal. Any place will do.',r=>r.shame>=24,
  'The money comes in a box with a little slot. The young man at the gate has been charging people on the way out as well.'],
 ['The sporting double','Pass a silent lunch and hit Rollo at least twice. There is no sound limit after lunch.',r=>!r.hush&&r.hits>=2,
  '“We gave a hundred to one against,” says the bookie. “Yes,” you say. “It’s a funny thing about fractions of a penny,” he says.']
]
const purse=[13,15,14,22]
const scenery=[
  ['The far turn','Rollo has one arm through the rails, the other round the neck of the horse and both feet in your privy. The man waving the yellow flag opens his mouth and leaves it open.'],
  ['The last furlong','The spectators are leaning so far over the rail that they have become a sort of fringe. You run your fingers through it.'],
  ['The judge’s box','The man at the post has a long white beard parted down the middle for a better view of the line. His assistants have to hold the two halves out of the way.']
]
const trouble=[
  'The elastic parts with a very small click. Several miles off, a row of ducks stands up in surprise. The noise arrives. You and the horse go past the bandstand in opposite directions on the same side of the road.',
  'A white flash, followed by a sharp report and an entirely new view of the underside of the grandstand. You land facing the wrong way in somebody else’s trousers.'
]
const sling=s=>s>=4?s*2:s
function settle(c){
  const f=c.f,r=f.race
  f.best=Math.max(f.best,r.margin);f.worst=Math.max(f.worst,r.shame)
  f.runs++;f.wins+=Number(r.margin>0)
  if(!f.results)f.results=[]
  const won=bets[r.bet][2](r)
  if(won){
    f.wagers[r.bet]=true
    c.log(bets[r.bet][3]);c.mark('stake'+r.bet,'Collected on '+bets[r.bet][0])
    if(f.wagers.every(Boolean)&&c.mark('all','Took the bookies for every penny')){c.give('blastChain');c.log('A length of gold chain is pressed into your hand. At the other end is the handle you pulled at breakfast.')}
  }
  r.prize=Math.min(12,r.tip)+(won?purse[r.bet]:0)+(r.margin>0?6:1)
  if(r.margin===1&&c.mark('photo','Beat Business by a single length')){
    r.prize+=8
    c.log('Both of you fit on the plate. The photographer gives you eight pennies for the rights. In the picture the horse has one eye on you and the other on the money.')
  }
  f.results.unshift({runner:r.runner,bet:r.bet,margin:r.margin,hits:r.hits,hush:r.hush,shame:r.shame,broken:r.broken,prize:r.prize,won})
  f.results=f.results.slice(0,5)
  c.give('coin',r.prize)
  if(r.margin>0){
    if(c.mark('first','Won the Privy Stakes'))c.give('blastSeat')
    if(r.broken===5&&c.mark('bare','Won on a bare plank')){c.give('blastHorse');c.log('Business steps over the rail and comes up to you. On a long, long breath full of hot chaff she spits out Rollo’s racing colours. She’s changing riders.')}
  }
  if(r.shame>=24&&c.mark('disgrace','Got a standing ovation from the cheap seats'))c.give('blastDuck')
  if(r.trade)c.log(jobs[r.trade][4])
  if(r.recognised)c.log(old[r.memory]?.[4]||old.none[4])
  if(c.wears('blastHorse'))c.log('Business has been racing against herself all day. She gets up on the podium twice. Rollo tries to get in between and is bitten from two directions.')
  c.log((won?'Bet paid. ':'Bet lost. ')+r.prize+' coin including tips. In a distant field, one last small piece of privy drops with a dull wooden sound onto the back of a cow.')
  c.xp(r.margin>0?'wild':'heart',2)
  r.stage='result'
}
function finish(c,k,n,story){
  const r=c.f.race
  if(!r.shot&&r.stress){c.log('You have waited too long. The elastic drags you back two lengths by the seat of your trousers.');apply(c,{lead:-2})}
  if(k==='kiss')smash(c,2)
  c.log(story)
  r.margin=r.lead+n
  if(!r.margin){
    c.log('The judge parts his beard. “Dead heat,” he announces. “I shall have to see the whole thing again from the beginning.”\n\nAn enormous flat NO comes from somewhere underneath the horse.')
    c.mark('tie','Reached a dead heat with Business')
  }else if(r.margin>0){
    c.log('“By '+r.margin+(r.margin===1?' length':' lengths')+'!” The starter rises on tiptoe to read the name on the side of your entry. He looks at a woman with a flower in her hat. She nods at him to go on.\n\n“'+r.runner.toUpperCase()+'!”')
    if(r.broken>=3)c.log('Two red-faced men run on with the winner’s blanket and do their best to hold it up between you and the better seats.')
  }else{
    c.log('Business takes it by '+(-r.margin)+(r.margin===-1?' length.':' lengths.')+' She takes a second bow while Rollo, desperate to look as if he had something to do with it, is still trying to get a foot into a stirrup.')
    if(r.margin<=-8)c.log('The man with the beard gives you a second number. You have finished sixth in the next race as well.')
  }
  settle(c)
}
function stretch(c,move){
  const r=c.f.race,i=r.stretch
  c.log(scenery[i][1]);c.log(move.text)
  apply(c,move)
  if(move.slack){
    r.shot='out';apply(c,{lead:sling(r.stress)});r.stress=0
  }else if(!r.shot){
    r.stress+=move.wind||0
    if(r.stress>6){
      r.shot='snap';r.stress=0
      c.log(trouble[r.broken%2]);apply(c,{breaks:3,lead:-5,scandal:6});c.mark('snap','Snapped the finishing post')
    }
  }
  if(move.cheat){r.cheat=true;r.hits++}
  if(move.consume)r.bag.splice(r.bag.indexOf(move.consume),1)
  apply(c,{lead:r.speed-5})
  if(r.gas>=8){
    c.log('A dangerous little bit of lunch finds its way into the slipstream. Several small pennants change colour.')
    apply(c,{gas:-8,scandal:3,breaks:1,lead:1})
  }
  r.stretch++
}
export function stretchScene(c){
  const r=c.f.race
  const photo=c.done('blast:photo')?'':' The photographer pays 8 extra for your first win by exactly one length.'
  const stake=' Bet: '+bets[r.bet][0]+'.'+(r.bet===3?' Hits '+r.hits+'/2 · interruptions '+r.hush+'.':'')
  if(r.stretch===3)return 'The white tape is rushing at you. '+lead(r)+'. Still attached: '+body(r)+'. '+(!r.shot&&r.stress?'Trapped elastic will cost 2 lengths. ':'')+'Which bit of you shall they see first?'+stake+photo
  return scenery[r.stretch][0]+' · '+(3-r.stretch)+' moves to the tape. '+status(r)+'\n\n'+(r.shot?'The elastic is gone.':'Elastic '+r.stress+'/6. Release now for '+sling(r.stress)+'. Four to six pays double. Seven snaps it. Release before the tape.')+' Gain your pace less 5 each move.'+stake+photo
}
export function stretchActions(c,add){
  const r=c.f.race,q=clothes(c)
  const a=(id,label,hint,d)=>add(id,label,{group:'Last three bounds',hours:0,hint},()=>stretch(c,d))
  if(r.stretch===3){
    const tape=(k,label,n,story,hint='')=>add(k,label,{group:'At the tape',hours:1,hint:(n>=0?'+':'')+n+(Math.abs(n)===1?' length. ':' lengths. ')+hint},()=>finish(c,k,n,story))
    tape('nose','Lead with your nose',q.hat?2:1,q.hat?'Your '+q.hat+' arrives a little before your nose. The judge peers underneath it to make sure the nose is on its way.':'You put your head down and produce the longest face you have ever made. The tape catches under your nose and gives your upper lip a remarkably thorough polish.')
    tape('kiss','Dive straight through the plank',3,'The tape goes between your legs. For a brief, exquisite moment you and the two posts form a perfectly serviceable catapult. You are the stone.','Break two pieces.')
    tape('back','Reverse into the photograph',r.gas>=4?5:-1,r.gas>=4?'You brace both legs against what remains of the floor and give the operator a flash that makes his own little tray of powder seem a very second-rate affair.':'You go for a breeze and get an apologetic cough. It takes the operator the best part of a minute to get out from under the black cloth.')
    if(r.bag.includes('duck'))tape('bird','Present the duck’s bill',4,'It is indisputably a nose. The judge glances at his little printed card. “It does not say whose.” A woman drops her opera glasses into a bowl of tripe.')
    if(c.fame>7&&!c.state.identity?.anon)tape('pose','Turn to sign an autograph',-4,'A young man has a book out. You snatch the pencil, write '+c.name+' with a very fine flourish and return it. Only as he writes underneath do you see the heading: COMPLAINTS.')
    return
  }
  if(!r.shot){
    a('tug','Haul on the chain','Wind 2. Fall back 1.',{wind:2,lead:-1,text:'Hand over hand. The post bends double. The little man in the box at the top braces his hands against the ceiling.'})
    if(r.gas>=2)a('pump','Pump with both buttocks','Use 2 wind. Wind elastic 4. Scandal +2.',{wind:4,gas:-2,scandal:2,text:'The tension rises. Rollo’s mouth is pulled into a ghastly grin by the strap of his little cap.'})
    if(r.stress)a('let','Let fly','Cash in '+sling(r.stress)+' lengths and lose the elastic.',{slack:true,text:r.stress>=4?'The little man in the box goes into the air without the box. At the top he reads the numbers of the runners below him aloud out of sheer habit.':'There is a quiet little twang. Something quite a long way away goes boing.'})
  }
  a('drive','Paddle with both feet','Pace +1. Wind +1.',{speed:1,gas:1,text:q.boot?'A precise pair of blows on the road. Your '+q.name('feet')+' make a sound like an entire armoury falling off a cart.':'You run as fast as you can without getting up. It is a method you will bear in mind the next time you need to get away from a long dinner.'})
  a('wreck','Kick out a support','Break 2 pieces. Gain 2 lengths and 2 scandal.',{breaks:2,lead:2,scandal:2,text:r.broken<5?'You kick away a suspiciously load-bearing piece of wood. A wasp’s nest in the top of it makes the fastest start in the history of the sport.':'You kick out. The man getting up off the road is unfortunate enough to be precisely where the offending plank ought to be.'})
  if(!r.cheat&&r.bag.length){
    const k=r.bag.reduce((a,b)=>cargo[a][1]>=cargo[b][1]?a:b)
    a('cheat','Put the '+cargo[k][0]+' under Rollo','Once. One hit for the double. Gain '+cargo[k][1]+(cargo[k][1]===1?' length.':' lengths.'),{lead:cargo[k][1],cheat:true,consume:k,text:cargo[k][2]})
  }
}
export function resultScene(c){
  const f=c.f,r=f.race
  return 'The Privy Stakes · '+(r.margin>0?'Winner':r.margin<0?'Second':'Dead heat')+' · '+r.runner+' · '+r.prize+' coin.\n\n'+bets[r.bet][0]+(f.results[0].won?' paid':' lost')+' · scandal '+r.shame+' · broken '+r.broken+'/5 · hits '+r.hits+' · interruptions '+r.hush+'. Best margin '+f.best+', worst scandal '+f.worst+'. Bets won '+f.wagers.filter(Boolean).length+'/4.'
}
