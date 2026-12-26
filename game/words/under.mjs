// The gate is under the snow, after the council. f.pit is initialized on entry
// for old saves. Pieces available through another campaign are copied permanently
// into the box as soon as chosen. words:matchbell sends teachers to Qes.
// words:exchange, :quiet or :third settle the two villages. Old Stint votes stand.
import {cast,side,nick} from './figures.mjs'
import {bouts,wards,projects} from './wards.mjs'
import {fieldActions,fieldScene,openBout} from './battle.mjs'
export {exports as pitItems} from './wards.mjs'
export const pitPlaces={
  wordsUnder:{name:'The Stint that might have been',links:[],desc:'In bright summer daylight the snowfield is a well above your head. Below, the outline of a familiar village in utterly unfamiliar colours. The corn is standing right through the middle of a street.'},
  wordsField:{name:'The field of If',links:[],desc:'Three lanes of packed earth on a folding table. To either side the city sits around on borrowed chairs.'}
}
const fresh=()=>({
  party:['fox','hen','egg'],extra:[],wins:[],aid:[],bout:null,page:'',seat:-1,opponents:[],
  won:0,streak:0,record:0,choice:'',shown:false,tutor:false
})
const grades=['heat','weight','voice']
const helped=(p,id)=>p.aid.includes(id)||p.wins.includes(id)
const ready=p=>wards.filter(v=>helped(p,v)).length>=2
const need=(p)=>p.choice?'The school of If can train challengers and weave standing orders.':p.wins.includes('trial')?'Decide where the two schools will meet.':p.wins.includes('pate')?'Play out the collision of two summers.':ready(p)?'Wait for Pate at his table.':p.wins.includes('gate')?'Help two wards by casting or playing.':'Beat the three children under the gate.'
function roster(c){
  const f=c.f,p=f.pit
  return [...new Set([
    'fox','hen','egg',...p.wins.map(id=>bouts[id].reward),...p.aid.map(id=>projects[id].friend),
    ...(f.choir?['mole']:[]),...(f.grade===3?['word']:[]),...(f.lark?['goose']:[]),
    ...(f.end?[{freehold:'folk',flight:'goose',disperse:'sled'}[f.end]]:[]),
    ...(c.done('djinn:smoke')?['lamp']:[]),...(c.done('djinn:calf')?['calf']:[]),
    ...(c.done('djinn:academy')?['rook']:[]),...(c.done('djinn:freed')?['ember']:[]),...p.extra
  ])]
}
function anyone(c,add){
  const f=c.f,p=f.pit
  const returning=!!p
  add('below',returning?'Go down to the other Stint':'Follow the third echo',{group:'Schoolyard',hint:returning?need(p):'Climb into a summer that might have happened. Play with living pieces.'},()=>{
    if(!returning){
      f.pit=fresh();c.mark('thirdEcho','Heard a summer under the school')
      c.log('After the bell stops you can hear one more echo. Under the snow, far below the well, children are bawling an argument about a fox. Lark knots a clothes line around the ploughshare. “If we start to get warm,” she says, “don’t let go.”\n\nIn the fields below the school everything that might have happened if Sallow hadn’t saved Stint is still going on.')
    }else c.log('The rope is warm where it goes through the snow.')
    c.move('wordsUnder')
  })
}
function seating(c,add){
  const p=c.f.pit
  if(p.seat===-1){
    for(const [i,id] of p.party.entries())add('seat'+i,side(i)+' · '+nick(id),{group:'Choose a lane',hours:0,hint:cast[id][1].split('').join('/')+'. '+cast[id][3]},()=>{
      p.seat=i;c.log('For the '+side(i).toLowerCase()+' lane. Choose a figure or swap with an occupied lane.')
    })
    return
  }
  const pool=roster(c)
  for(const [n,id] of pool.entries()){
    if(p.party[p.seat]===id)continue
    const old=p.party.indexOf(id)
    add('hire'+id,(old>=0?'Swap with ':'Choose ')+nick(id)+' · '+cast[id][1].split('').join('/'),{hours:0,group:'Box '+(1+Math.floor(n/7)),hint:cast[id][3]},()=>{
      if(old!==-1)p.party[old]=p.party[p.seat]
      p.party[p.seat]=id
      if(!p.extra.includes(id))p.extra.push(id)
      p.seat=-1;c.log(cast[id][4])
    })
  }
}
function deal(c,add,key){
  const p=c.f.pit,{label,needs,friend,line,effect}=projects[key],bank=c.f.bank
  const cost=needs.map(([id,i,n])=>id+' '+grades[i]+' '+bank[id][i]+'/'+n).join(' · ')
  add('save'+key,label,{group:'Work in the schoolyard',hint:'Spend '+cost+'. Recruit '+nick(friend)+'. '+effect,disabled:needs.some(([id,i,n])=>bank[id][i]<n)?'Arrange '+cost+' at school.':''},()=>{
    needs.forEach(([id,i,n])=>bank[id][i]-=n);p.aid.push(key)
    c.xp('heart',2);c.log(line+' '+effect+' '+nick(friend)+' joins your box.')
    if(key==='tax')c.give('coin',6)
    if(p.aid.length===3){c.mark('wards','Set three little wards to rights');c.give('wordsFuture')}
    p.page=''
  })
}
function table(c,add,key){
  const p=c.f.pit,b=bouts[key]
  if(!p.wins.includes(key))add('game'+key,b.label,{group:'Play a match',hint:b.enemy.map(nick).join(' · ')+'. Win '+nick(b.reward)+'.'},()=>{
    openBout(c,key)
  })
}
function summer(c,add){
  const f=c.f,p=f.pit
  for(const [k,label,hint,scene,disabled] of [
    ['exchange','Put a school on the boundary','Every crossing is public. Teach in summer and earn fuel and ink for conditional spells.','The two schools agree on a single building, half of it in each season. One morning Pate arrives with a new leg for the chair. Sallow takes it from him, puts it under his bad knee and sits down on the floor to listen.',''],
    ['quiet','Meet on the one day it snows','The two will meet in private. Take the cup between two summers to the school.','Lark buys a calendar and circles one day, the same day, on both sides. In the summer village, when they see a flake of snow, they know where not to go. In the winter village the teacher gets a day off.',''],
    ['third','Look down one more well together','Open the buttercup fields for a third set of challengers and an extra figure.','The two lean over the stone parapet. “Oh,” says Sallow. “Oh, we had a whole houseful.” Pate waves like a man drowning. Beneath them, first one and then a dozen hands wave back.','Help all three wards and survey the old fields, graduate or open the school in Qes.']
  ]){
    const open=wards.every(w=>helped(p,w))&&(f.map||f.grade===3||c.done('djinn:academy'))
    add('choose'+k,label,{group:'Two summers',hint:'Permanent. '+hint,disabled:open?'':disabled},()=>{
      p.choice=k;c.mark(k,'Made room for the other summer');c.log(scene);c.xp('heart',3)
      if(k==='quiet')c.give('wordsCup')
      if(k==='third')p.extra.push('word')
    })
  }
}
const pools=[
  ['hen','sallow','hound','goose','fox','egg','mole','pike','thorn','sled','folk'],
  ['book','doctor','mill','sword','bell','mirror','lamp','rook','calf','ember','boy','word']
]
function contest(c,add){
  const p=c.f.pit
  if(!p.opponents.length)add('draw','Draw three challengers',{hours:0,hint:'Persistent until you win. Three wins in a row earn Future imperfect.'},()=>{
    const bag=[...pools[0],...pools[1]]
    while(p.opponents.length<3)p.opponents.push(...bag.splice(c.rand(bag.length),1))
    c.log('A spoon taps the rim of a glass. '+p.opponents.map(nick).join(', ')+'.')
  })
  else{
    add('ringmatch','Face the challengers',{hint:p.opponents.map(nick).join(' · ')+'. Earn coin and ink.'},()=>openBout(c,'ring',p.opponents,'The summer ring'))
    add('freshdraw','Release the challengers',{hours:0,hint:'Reset your streak and draw again.'},()=>{
      p.opponents=[];p.streak=0;c.log('The chairs scrape back. A troop of challengers heads for the river.')
    })
    if(p.choice==='third')add('twins','Play your own pieces in the buttercups',{hint:'Match the reflection of your own three. Win for a new draw, ink and coin.'},()=>openBout(c,'twins',p.party.slice().reverse(),'Down in the buttercups'))
  }
  if(p.choice==='exchange')add('summerclass','Teach the summer class',{hours:3,hint:'Earn 2 ink of the conditional. Fill the school stove.'},()=>{
    c.give('wordsInk',2);c.f.bank.stove[0]=6;c.log('The children on the cold side of the room hold up their mittens. The children on the hot side make a long mirror of their slates.')
  })
  if(c.state.bag.djinnReader&&!p.tutor)add('reader','Read the primer aloud',{hint:'Invite the two children of Qes to play. Recruit the lamp and the calf. Keep the book.'},()=>{
    p.tutor=true;p.extra.push('lamp','calf');c.mark('primer','Taught the primer of Qes in summer')
    c.log('The characters break ranks to run down the page. Nard and her brother, running from one side of the well to the other on a line of wet ink. They leave you two pieces before they go.')
  })
  if(c.done('djinn:academy')&&c.has('djinnSand'))add('visitors','Stand a glass on end',{cost:{djinnSand:1},hint:'Use moon sand for a visiting player. Keep the first of the current challengers or fill your quill if no one has been drawn.'},()=>{
    const v=p.opponents[0]
    if(v&&!roster(c).includes(v)){p.extra.push(v);c.log('On the first stroke of the hour '+nick(v)+' drops into your box.')}
    else {c.f.bank.quill=[6,6,6];c.log('The sand seems to hold the whole school in it. Your quill is full to the brim.')}
  })
}
function notes(c){
  const p=c.f.pit
  if(p.page==='seat')return 'Heat / weight / voice. Heat adds to damage. Two weight stop one point. Voice acts first. Unlock pieces with the school’s lessons, the vote at Stint, the lamp of Qes and the wards below.'
  if(p.page==='wards')return wards.map(k=>bouts[k].label+' · '+(p.wins.includes(k)?'match won':'match open')+(p.aid.includes(k)?' · helped':'. '+bouts[k].ask)).join('\n\n')
  if(p.page==='ring')return 'Streak '+p.streak+' · best '+p.record+'. '+p.opponents.map(id=>nick(id)+' '+cast[id][1]+' · '+cast[id][3]).join(' ')
  return need(p)
}
export function pitScene(c){
  if(c.at==='wordsField')return fieldScene(c)
  if(c.at!=='wordsUnder')return
  const p=c.f.pit
  return 'Left to right · '+p.party.map(nick).join(' · ')+'. '+p.won+' won.\n\n'+notes(c)
}
export function pitNote(c){
  const p=c.f.pit
  if(p)return 'Under Stint · '+need(p)
  if(c.f.vote)return 'Follow the third echo at school or in Stint.'
}
export function pitActions(c,add,delta){
  const f=c.f,p=f.pit
  if(['wdSchool','wdFlake'].includes(c.at)&&f.vote)anyone(c,add)
  if(c.at==='wordsField'){fieldActions(c,add,delta);return}
  if(c.at!=='wordsUnder')return
  add('surface','Climb back to school',{hours:0},()=>{
    p.page='';p.seat=-1;c.move('wdSchool');c.log('In the yard the bell is still very gently turning.')
  })
  if(p.page){
    add('hall','Return to the well',{hours:0},()=>{p.page='';p.seat=-1;c.log('The light of the other sky falls in a long white column on the ground.')})
    if(p.page==='seat')seating(c,add)
    if(p.page==='wards')for(const id of wards){
      table(c,add,id);if(!p.aid.includes(id))deal(c,add,id)
    }
    if(p.page==='ring')contest(c,add)
    return
  }
  const page=(id,label,tip)=>add('page'+id,label,{hours:0,hint:tip},()=>{p.page=id;c.log(tip)})
  page('seat','Choose your three','Examine, recruit and position the pieces.')
  if(!p.wins.includes('gate')){table(c,add,'gate');return}
  page('wards','Visit the three wards','A match or a spell at school will help. Do both for different allies.')
  if(ready(p)){
    if(!p.wins.includes('pate'))table(c,add,'pate')
    else if(!p.wins.includes('trial'))table(c,add,'trial')
    else if(!p.choice)summer(c,add)
  }
  if(f.letter)table(c,add,'letter')
  if(c.done('djinn:smoke'))table(c,add,'bell')
  page('ring','Enter the summer ring','Draw a challenger for a prize fight.')
}
