// One die per crew member per round. Ordinary strokes use face value.
// Each current gives one additional way of spending that sailor's die.
import {mouths} from './oceans.mjs'
import {river,rules,currentNames,voyages} from './rapids.mjs'
import {opt} from './common.mjs'
import {boarding,signalHelp} from './guests.mjs'
const names=id=>id===-1?'Pilot':mouths[id][0]
const power=id=>id===-1?'pool':mouths[id][4]
const aboard=(s,id)=>s.crew.includes(id)
// Fey rides any fresh shield, including a visitor's. Carrying spare
// protection between rounds doesn't count as raising it again.
function shield(s,n){
  s.block+=n
  if(aboard(s,6))s.miles++
}
const restored=(c,id)=>c.f.brine.remember.includes(id)
const powers=[
  'Catch one hull after each crossing.',
  'The first row of each round gains one.',
  'Turn the dice twice per round.',
  'Row two further below half hull.',
  'Keep two unused shield between rounds.',
  'Soften the first blow by three.',
  'Any shield also moves one.',
  'Start each encounter one knock ahead.',
  'Rust and heat have no effect.',
  'Start with four extra hull.',
  'Ignore tariffs and odd or even limits.',
  'A matching knock also answers the next.'
]
const roles={
  pool:'Mend 2 hull and move 2.',
  jet:'Move 6, even through restrictions.',
  mist:'Answer any one knock and gain 1 shield.',
  reef:'Gain 6 shield and move 1.'
}
export function crewHint(c,i){
  return currentNames[power(i)]+' · '+roles[power(i)]+' '+powers[i]+(restored(c,i)?' Memory improves current.':'')
}
const current=s=>river[s.enemy]
const is=(s,rule)=>current(s)[4]===rule
function roll(c,s){
  s.still=false
  s.dice=s.crew.map(()=>c.rand(6)+1);s.slot=-1;s.first=true;s.talked=false
  s.flips=aboard(s,2)?2:1
}
function arrival(c,s){
  s.miles=0;s.heard=aboard(s,7)?1:0;s.block=0;s.round=0
  roll(c,s);c.log(current(s)[5])
}
export function sail(c,leg){
  const z=c.f.brine,crew=z.crew.slice()
  if(crew.length===2)crew.push(-1)
  const max=16+(aboard({crew},9)?4:0)+(c.f.houses[0]?2:0)+(c.f.treaty==='escort'?2:0)
  z.boat={max,hull:max,crew,leg,enemy:-1,stage:0,rescues:[],help:c.done('signal:life'),guests:boarding(c),used:[],bread:false}
  c.log('A boat appears on the surface of the cup. '+crew.map(names).join(', ')+'. You get in last. The banks go up on either side of you.')
}
function row(s,d){
  const base=(!aboard(s,10)&&(is(s,'odd')&&d%2===1||is(s,'even')&&d%2===0))?1:d
  return Math.max(0,base+Number(s.first&&aboard(s,1))+(aboard(s,3)&&s.hull*2<s.max?2:0)-(is(s,'tariff')&&s.first&&!aboard(s,10)?2:0))
}
function damage(s){
  const incoming=Math.max(0,+current(s)[3][s.round]-(s.round===0&&aboard(s,5)?3:0))
  const stopped=Math.max(0,s.block-(is(s,'rust')&&!aboard(s,8)?2:0))
  const heat=is(s,'heat')&&!aboard(s,8)&&!s.still?2:0
  return {incoming,net:Math.max(0,incoming-stopped)+heat,spare:Math.max(0,stopped-incoming)}
}
const next=s=>+current(s)[2][s.heard]
function heal(s,n){s.hull=Math.min(s.max,s.hull+n)}
function land(c,s,peace){
  const z=c.f.brine,d=current(s)
  if(peace){
    s.rescues.push(s.enemy)
    c.log(d[6])
    if(!z.friends.includes(s.enemy)){
      z.friends.push(s.enemy);c.give('coin',3);c.xp('heart')
      if(z.friends.length===6){
        c.mark('understood','Made six friends in the mouth of a sea')
        c.give('orbitKnocker')
      }
      if(z.friends.length===river.length)c.mark('conversations','Answered every knock on the swallowed river')
    }
  }else c.log('You skim past '+d[0]+'. The next bend folds over behind the boat.')
  s.stage++;s.enemy=-1
  if(s.stage<3){heal(s,2+Number(aboard(s,0)));return}
  if(!z.routes.includes(s.leg)){
    z.routes.push(s.leg);c.xp('wild',2);c.give('coin',7)
    c.mark('river'+s.leg,['Passed the gate behind the tongue','Reached the Green Linnet','Brought the Green Linnet up the river'][s.leg])
    c.log([
      'The pilot spits over the side to see which way the water is going. Up. At the top of the long slope is a little hill covered in sleeping people. It is the overturned hull of a ship.',
      'The ship holds four hundred people and a little town chartered under the laws of Oar. You find the old charter hung over the captain’s shaving glass. He has outlived his own signature.',
      'Somewhere a spoon hits the side of a cup. An entire ship sits in the shallow water between your hands. The people on deck are very small and very much alive. You hear them calling for the gangway.'
    ][s.leg])
  }
  if(s.rescues.length===3&&!z.songs.includes(s.leg)){
    z.songs.push(s.leg);c.give('voidPearl')
    c.log('All along the route you can hear people knocking your name. A little hour pearl rolls along the keel.')
  }
  z.boat=null
}
function spend(c,s,line){
  if(s.slot>=0)s.dice[s.slot]=0
  s.slot=-1
  c.log(line)
  if(s.heard>=current(s)[2].length||s.miles>=current(s)[1])return land(c,s,s.heard>=current(s)[2].length)
  if(s.dice.some(Boolean))return
  const {net,spare}=damage(s)
  s.hull-=net;s.round++
  if(s.hull<=0||s.round===4){
    c.f.brine.boat=null
    c.log(s.hull<=0?'The boat fills. Ven turns the cup over in the basin and shakes you out. Your friends remember you.':'The fourth swell carries you right back to the spoon. Friends and completed routes stay with you.')
    return
  }
  c.log('The blow takes '+net+' hull. The boat holds.')
  s.block=aboard(s,4)?Math.min(2,spare):0
  if(is(s,'pulse')&&!s.talked)s.miles=Math.max(0,s.miles-2)
  roll(c,s)
}
function knock(s,n=1){
  s.heard=Math.min(current(s)[2].length,s.heard+n);s.talked=true
}
function special(c,s){
  const id=s.crew[s.slot],a=restored(c,id)?1:0
  switch(power(id)){
    case 'pool':heal(s,2+a);s.miles+=2;break
    case 'jet':s.miles+=6+a;break
    case 'mist':knock(s);shield(s,1+a);break
    case 'reef':shield(s,6+a);s.miles++
  }
}
function openChoices(s){
  const from=s.leg*6+s.stage*2
  return [from,from+1]
}
function knockList(d,i=0){return d[4]==='fog'?d[2][i]+' ('+(d[2].length-i)+' left)':d[2].slice(i).split('').join(' ')}
export function boatScene(c){
  const s=c.f.brine.boat
  const lead=voyages[s.leg]+' · reach '+(s.stage+1)+'/3 · hull '+s.hull+'/'+s.max+' · '+s.rescues.length+' answered'
  if(s.enemy<0)return lead+'\n\nChoose a channel. Row the distance OR answer the knocks in order. Each reach lasts at most four rounds. Recover two hull between reaches. A clean passage by knocking all three times earns an hour pearl.'
  const d=current(s),hit=damage(s)
  return [lead,d[0]+' · '+s.miles+'/'+d[1]+' rowed OR answer '+knockList(d,s.heard)+'. '+(rules[d[4]]||''),
    'Round '+(s.round+1)+'/4 · blow '+hit.incoming+' after all dice · shield '+s.block+' · hull at risk '+hit.net+'.',
    s.crew.map((id,i)=>names(id)+' '+(s.dice[i]||'spent')).join(' · '),
    s.slot>=0?names(s.crew[s.slot])+' · '+(s.crew[s.slot]===-1?roles.pool:crewHint(c,s.crew[s.slot])):'Spend one die per crew member. End the reach before the blow by finishing either goal.'].join('\n\n')
}
export function helm(c,add){
  const z=c.f.brine,s=z.boat,group='Riverboat'
  if(s.enemy<0){
    for(const i of openChoices(s)){
      const d=river[i]
      add('reach'+i,d[0]+(z.friends.includes(i)?' · friend':''),{group,hint:'Row '+d[1]+' or answer '+knockList(d)+'. Blows '+d[3].split('').join(' ')+'. '+(rules[d[4]]||'')},()=>{
        s.enemy=i;arrival(c,s)
      })
    }
    if(s.hull<s.max&&!s.bread)add('picnic','Share bread · repair 5',{group,hours:0,cost:{bread:1},hint:'Once per voyage.'},()=>{
      s.bread=true;heal(s,5);c.log('You plug a hole with crust and eat the rest.')
    })
  }else{
    const j=s.slot
    if(j<0){
      signalHelp(c,s,add,(calm=true)=>land(c,s,calm),shield)
      for(const [i,d] of s.dice.entries())if(d)opt(c,add,'die'+i,names(s.crew[i])+' · '+d,()=>{
        s.slot=i;c.log('The die is still wet.')
      },{group,hint:'Row '+row(s,d)+' · shield '+(d+1)+' · '+currentNames[power(s.crew[i])]+(d===next(s)?' · exact knock':'')})
      if(s.dice.includes(next(s)))opt(c,add,'match','Answer '+next(s)+' with a matching die',()=>{
        s.slot=s.dice.indexOf(next(s));knock(s,aboard(s,11)?2:1);shield(s,2);spend(c,s,'Something taps back against the hull.')
      },{group,hint:'Uses the first matching die. Also gain 2 shield.'})
      if(s.flips)opt(c,add,'turnDice','Turn remaining dice over',()=>{
        s.dice=s.dice.map(d=>d?7-d:0);s.flips--;c.log('A little shower of spray.')
      },{group,hint:'One becomes six, two five, three four and vice versa. '+s.flips+' left this round.'})
      if(s.help)opt(c,add,'radio','Let Sleet Four answer',()=>{
        s.help=false;knock(s);spend(c,s,'A knock on a microphone, light years away.')
      },{group,hint:'Answer one knock without a die. Once this voyage.'})
      const trial={...s}
      for(const val of s.dice)if(val){trial.miles+=row(trial,val);trial.first=false}
      opt(c,add,'pullAll','Row with all remaining dice · '+(trial.miles-s.miles),()=>{
        for(const val of s.dice)if(val){s.miles+=row(s,val);s.first=false}
        s.dice.fill(0);spend(c,s,'All hands to the oars.')
      },{group,hint:trial.miles>=current(s)[1]?'Pass before the blow.':'End the round. Lose '+damage(s).net+' hull.'})
    }else{
      const d=s.dice[j],n=s.crew[j],role=power(n)
      opt(c,add,'paddle','Row '+row(s,d),()=>{s.miles+=row(s,d);s.first=false;spend(c,s,'The oar bites.')},{group})
      opt(c,add,'guardBoat','Brace · '+(d+1)+' shield',()=>{shield(s,d+1);spend(c,s,'You lean into the swell.')},{group})
      opt(c,add,'answerBoat','Answer '+next(s),()=>{knock(s,aboard(s,11)?2:1);shield(s,2);spend(c,s,'The water is listening.')},{group,disabled:d===next(s)?'':'Need a '+next(s)+'.',hint:'Also gain 2 shield.'})
      opt(c,add,'current',currentNames[role],()=>{special(c,s);spend(c,s,names(n)+' takes the boat in hand.')},{group,hint:roles[role]+(restored(c,n)?' Memory adds one '+({pool:'repair',jet:'mile',mist:'shield',reef:'shield'})[role]+'.':'')})
      opt(c,add,'releaseDie','Choose again',()=>{s.slot=-1;c.log('You put it back.')},{group})
    }
  }
  opt(c,add,'spill','Abandon this voyage',()=>{z.boat=null;c.log('You lean over until the whole boat turns inside out. The pilot hands you a towel.')},{group:'Back',hint:'Keep friends and finished routes.'})
}
