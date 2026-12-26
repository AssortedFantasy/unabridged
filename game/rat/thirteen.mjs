// Thirteen is a second, deterministic drum. No world tick moves a rat.
// All action hints are calculated by the actual step, including spills,
// plate checks and the direction change at the school.
import {around,dial} from './wash.mjs'
import {step} from './duets.mjs'
export const plays=[
  {
    name:'The teacup',
    story:'Twelve years ago at the last big flood they sent a girl to wake the people in the cellars. There was a cup on the sideboard when she left. It has been sitting there ever since, with the milk still going round.',
    aim:'Stand on Three and Nine at the same time to open the cupboard. Fetch the cup from Six and bring it to Twelve.',
    end:'She is no taller than the cup. There is milk in her eyelashes. She tips the rest down the sink and asks what year it is.\n\nAt the sight of her the washerwoman gets up from the bench and goes into the house. After a long time she comes back with some clothes.',
    prize:'The missing girl, Posy, can mend a coat before each paired run. Gain 1 wax with an understudy.',
  },
  {
    name:'The last payday',
    story:'The money for the washerwomen went down in two sacks. The gentlemen of the laundry went down in a boat. Their sons are now suggesting, very gently, that there is no living person left to claim.',
    aim:'Carry both pay sacks through Six, then deliver at Twelve. A lone rat caught by the collector drops its sack and returns to Twelve. Two rats are safe together.',
    end:'A wet hand comes up after the money. Then a second hand. The claimants are brought up, one at a time, in order of seniority. They have been standing all this time on each other’s shoulders.',
    prize:'Take 12 coin in back pay. Gain a laundry pass. Move through a side pipe to earn a chip once per paired run.',
  },
  {
    name:'Printing the river',
    story:'The next morning the paper carried a map of the city with the drowned streets already gone from it. Posy wants to print a correction. There is an old press still running under the bridge.',
    aim:'Ink ten distinct streets at once. Every rat stamps the street where it lands. Before each beat a roller wipes the next two numbers.',
    end:'It is difficult to deliver a paper to a street that is no longer there. Nevertheless every copy goes. Posy saves a page of advertisements. “This was our old shop. That must have been the last time we put the rent up.”',
    prize:'You can borrow printer’s ink at the winding bench for free.',
  },
  {
    name:'Dismissal',
    story:'A school in the old cellar, desks still full. The bell went under before it could ring them out. For years they have been sitting still in their places while teachers, fish, old friends drift by.',
    aim:'Ring four different bells. On each even beat stand at the number shown. Any rat can do it. Each success reverses both reels’ right and left steps. Missed bells come round again.',
    end:'A terrible racket in the stairwell. Posy leans on the railing while half a hundred schoolchildren go tearing past her, satchels and hats flying in all directions. “That was the class below us,” she says. “That was my little brother.”',
    prize:'Take the teacher’s tuning fork. With an understudy, reverse the wash once per outing.',
  },
  {
    name:'The rising water',
    story:'The flood has reached the upstairs bedrooms. The washerwoman goes from bed to bed, picking up the sleeping babies. There are three. She has two hands. Every night in her dreams the choice comes out differently.',
    aim:'Carry all three beds to Twelve. Each rat holds one. Unclaimed beds float one street clockwise on each wash. The boatman sends lone rats back empty. Two together are safe.',
    end:'The three little beds bob up on the surface of the trough. One of the babies has a small red birthmark over her heart. Posy takes the one with the mark in her arms and laughs until you think she is going to break. “Oh, she’s so cross. I never knew I was such a cross little thing.”',
    prize:'You can now fit a return spring, or leave a bed in the Yard. Speak to Posy.',
  },
  {
    name:'The clock thief',
    story:'A ticket in the pocket of the little dress. Number thirteen, return. Somebody has been going back into the flood every day and bringing something out. By now they must have a very large collection.',
    aim:'Catch the thief at Six by standing on Four and Eight together. Bring the long and short hands back through Six to Twelve. The dial turns on every wash. Nobody is safe alone under the collector.',
    end:'She has a room in the heel of a boot. There are more than four thousand small red dresses hanging up, in order of the dates she wore them. You ask her which one is real. “The first one and the last one,” Posy says, and stands on tiptoe to put the last one on.',
    prize:'Take the long hand and the short hand, and unlock a new passage for the clockwork rats.',
  },
]
const bells=[2,8,6,10,4,10,6,8]
const parcel=(at,name)=>({at,name,held:-1,via:false,home:false})
const stamps=n=>Array.from({length:12},(_,i)=>i).filter(i=>n&(1<<i))
export const patrol=s=>[1,4,5].includes(s.id)?around(7-s.beat%12):-1
const bell=s=>bells[(Math.floor(s.beat/2))%bells.length]
const ink=s=>[around((s.beat*2+1)%12),around((s.beat*2+2)%12)]
const pay=s=>s.id===1||s.id===5
const body=['You','A','B']
export function opening(f,id){
  const s={id,beat:0,limit:id===5?22:16,pos:[0,0,0],plates:false,dir:1,done:false,deliver:[],print:1,bells:[],
    tapes:f.tapes.slice(0,2),heads:[0,0],stop:0,logs:[],leaps:2+Number(f.ending==='roof'||f.ending==='both'),brakes:3+Number(f.sofia==='post')}
  if(id===1)s.deliver=[parcel(2,'Gold'),parcel(10,'Silver')]
  if(id===4)s.deliver=[parcel(4,'Red'),parcel(6,'Blue'),parcel(8,'Yellow')]
  return s
}
const show=n=>body[n]+' at '+dial(n)
export const positions=s=>s.pos.map((p,i)=>body[i]+' '+dial(p)).join(' · ')
function script(s,i,order){
  if(s.stop===i+1)return 0
  const t=s.tapes[i],v=t[s.heads[i]]
  s.heads[i]=(s.heads[i]+1)%t.length
  if(v==='P')return 6
  return step(v,order,1)*('RLFBW'.includes(v)?s.dir:1)
}
export function tick(prev,order){
  const s={...prev,logs:[],heads:prev.heads.slice(),deliver:prev.deliver.map(p=>({...p})),bells:prev.bells.slice()}
  const move=[order,script(s,0,order),script(s,1,order)]
  if(Math.abs(order)===2)s.leaps--
  s.pos=prev.pos.map((p,i)=>around(p+move[i]))
  s.stop=0
  const watch=patrol(prev)
  if(watch!==0&&s.pos.filter(p=>p===watch).length===1){
    const caught=s.pos.indexOf(watch)
    s.pos[caught]=0
    for(const a of s.deliver)if(a.held===caught){a.held=-1;a.at=watch}
    s.logs.push(body[caught]+' caught at '+dial(watch)+'.')
  }
  s.beat++
  if(s.id===2){
    for(const i of ink(prev))s.print&=~(1<<i)
    for(const i of s.pos)s.print|=1<<i
    s.done=stamps(s.print).length>=10
  }
  if(s.id===3&&s.beat%2===0&&s.pos.includes(bell(prev))&&!s.bells.includes(bell(prev))){
    s.bells.push(bell(prev));s.dir*=-1
    s.logs.push('Bell '+bell(prev)+' rings. Reels reverse.')
    s.done=s.bells.length>=4
  }
  if((s.id===0||s.id===5)&&!s.plates){
    const offset=s.id===0?3:4
    if(s.pos.includes(offset)&&s.pos.includes(12-offset)){
      s.plates=true
      s.deliver=s.id===0?[parcel(6,'Cup')]:[parcel(3,'Long hand'),parcel(9,'Short hand')]
      s.logs.push(s.id===0?'Cupboard open.':'Both hands are loose.')
    }
  }
  for(const a of s.deliver){
    if(a.home)continue
    if(a.held<0){
      const who=s.pos.findIndex((p,i)=>p===a.at&&!s.deliver.some(b=>b.held===i))
      if(who>=0){a.held=who;s.logs.push(body[who]+' took '+a.name+'.')}
    }
    if(a.held>=0){
      a.at=s.pos[a.held]
      if(a.at===6)a.via=true
      if(!a.at&&(!pay(s)||a.via)){a.home=true;a.held=-1;s.logs.push(a.name+' home.')}
    }
  }
  if(s.deliver.length)s.done=s.deliver.every(a=>a.home)
  if(s.beat%4===0){
    if(s.id===4)for(const a of s.deliver)if(!a.home&&a.held<0)a.at=around(a.at+1)
    if(s.id===5)s.pos=s.pos.map(v=>around(v+1))
  }
  return s
}
const cargo=s=>s.deliver.map(a=>a.name+' · '+(a.home?'home':(a.held<0?'at '+dial(a.at):body[a.held])+(pay(s)&&!a.via?' via Six':''))).join(' / ')
export function progress(s){
  if(s.id===2)return 'Ink '+stamps(s.print).length+'/10 · '+stamps(s.print).map(dial).join(', ')+'. Roller next '+ink(s).map(dial).join(' and ')+'.'
  if(s.id===3)return 'Heard '+s.bells.length+'/4 ('+(s.bells.join(', ')||'none')+'). Reels '+(s.dir===1?'normal':'reversed')+'. Next calls · '+Array.from({length:4},(_,i)=>bells[(Math.floor(s.beat/2)+i)%bells.length]).join(', ')+'.'
  return (cargo(s)||'Plates unset.')+(patrol(s)<0?'':' Watch at '+dial(patrol(s))+' next beat. Twelve is safe.')
}
export function scene(s){
  return ['Beat '+s.beat+'/'+s.limit+' · '+positions(s)+' · '+s.leaps+' leaps · '+s.brakes+' brakes.',
    s.tapes.map((t,i)=>body[i+1]+' · '+(s.stop===i+1?'braked':t.slice(0,s.heads[i])+'['+t[s.heads[i]]+']'+t.slice(s.heads[i]+1))).join('   '),
    plays[s.id].aim,progress(s)].join('\n\n')
}
export const hint=s=>s.done?'Everyone home.':positions(s)+' · '+(s.id===2?'Ink '+stamps(s.print).length+'/10. ':s.beat===s.limit?'Out of time. ':'')+s.logs.join(' ')
