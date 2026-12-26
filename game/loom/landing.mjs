import {stores,notice} from './engine.mjs'

// Six watches make a circular rota. Two of four houses stand still at each
// bell. A posted rota stays active during edits until the new one is rung in.
const people=['Nin','Barley','Midge','Emery']
const titles=['Barber','Kitchen','School','Wheelwright']
const hours=['00','04','08','12','16','20']
const keys=['soap','broth','class','ring']
const recipes=[
  ['01','Suppers with a shave',[0,4,2,0],'Two hearty meals. Restore 8 health and take two bread.',
    'Nin used to eat her dinner at midnight, standing up, long after the pots had gone cold. Barley has a small stove fitted under her worktop. All the old men of the quarter develop a need to be shaved three times a day.',
    c=>{c.heal(8);c.give('bread',2)}],
  ['02','The school of surgery',[4,3,0,0],'One herb and a school bandage. Medics can treat you here.',
    'The marks on the wall are children’s heights. With gravity back, everyone in the school has shrunk a finger’s breadth. Nin measures the one exception twice, gets a ladder and discovers he is hanging on to a nail in the ceiling.',
    c=>{c.give('herb');c.give('loomLint')}],
  ['03','The travelling chair',[0,0,3,6],'A portable barber’s chair for road travel.',
    'Nin comes down the steps in a chair that can walk. Her first house call is to a man who has worn his beard in a binding since the Reversal. He rises after his shave and wobbles on his feet like a newborn calf.',
    c=>c.give('loomChair')],
  ['12','The breakfast club',[4,0,0,2],'Two portions of fish and a pot of oil.',
    'The breakfast club will feed any child who brings one story, true or invented. On the third day a boy in a very good coat asks if it has to be in words. For five minutes the story of a beating passes over his face and through his hands. No one eats until he is finished.',
    c=>{c.give('fish',2);c.give('oil')}],
  ['13','The winter wagon',[3,0,4,3],'A roll of waterproof cloth and one iron.',
    'Emery runs a belt off the spit in the kitchen. As it turns it winds out a great sheet of hot, waxy cloth. The wagon that goes down the Low Street that winter sheds rain like a goose. Barley takes it to the oldest houses first.',
    c=>{c.give('loomSkin');c.give('iron')}],
  ['23','Up school',[5,0,2,2],'A practice kite for the Draper’s Yard. Opens the flying school cable.',
    'Emery drives the school children up the inside wall of the Drop House, along the ceiling and down the other side. Two girls get off on the ceiling. Midge has to slide them a note on a pole. It says “May I come up?”',
    c=>c.give('loomKite')]
]
const who=k=>[...recipes[k][0]].map(x=>people[x]).join(' + ')
const bell=c=>Math.floor(c.time/4)
const due=(c,j)=>(4*j+24-c.time)%24
const dial=r=>hours.map((h,i)=>h+'h '+(i<r.length?who(r[i]):'—')).join('\n')
const road=f=>keys.every(key=>f.routes[key])&&f.routes.bell
function conflict(seq){
  for(let i=2;i<seq.length;i++){
    const three=seq.slice(i-2,i+1)
    for(let j=0;j<4;j++)if(three.every(n=>recipes[n][0].includes(String(j))))return people[j]+' would work three bells in a row.'
  }
  return ''
}
function clash(seq){return conflict(seq.length===6?seq.concat(seq.slice(0,2)):seq)}
function canPay(f,needed){return f.stock.every((n,i)=>n>=needed[i])}
function take(f,needed){f.stock=f.stock.map((n,i)=>n-needed[i])}
function bill(a){
  return a.flatMap((n,i)=>n?[n+' '+['flax','salt','wax','copper'][i]]:[]).join(', ')
}
export const town=()=>({name:'Gull Lane',rota:[],trial:null,pairs:[],popup:''})
export function landingScene(c) {
  const {f}=c
  if(f.trial)return 'Make each pair once. Two houses stand on the ground for four hours, then the next two. No one works three bells in a row, even across midnight.\n\n'+dial(f.trial)+(f.trial.length===6?'\nReady to ring.':'')
  const top=stores(f.stock)+(notice(c)?' · '+notice(c):'')
  if(f.popup==='trade')return top+'\n\nFlorin keeps a little black book open beside the money box. Every porter has a page. Almost all the entries are for weddings.'
  if(f.rota.length){
    const n=f.rota[bell(c)]
    return f.name+' · '+top+'\n\n'+dial(f.rota)+'\n\nOn the ground now · '+recipes[n][1]+' · '+f.pairs.length+'/6 partnerships in business.'
  }
  return top+'\n'+keys.map((k,i)=>titles[i]+' · '+(f.routes[k]?people[i]:'still falling')).join('\n')+'\n\n'+
    (road(f)?'All four houses have agreed to try a shared landing. Two on the ground, two in the air. “All we need now,” says Daude, “is a timetable.”':
      'Catch Number Fourteen and all four trades to build a street that can stand on its feet. In the meantime run the street engine to reclaim goods from the rain.')
}
function slate(c,add){
  const {f}=c,a=f.trial,z={hours:0}
  if(a.length===6)add('post','Ring in the new street',{input:{label:'Street name',initial:f.name,limit:30},hint:'Replace the whole timetable. This can be changed later.'},text=>{
    f.name=text||'Gull Lane';f.rota=a;f.trial=null
    if(c.mark('road','Gave Gull Lane a footing in Twelve Towers')){
      c.give('loomDoor');c.xp('heart',4)
      c.log('At the first stroke of the bell a pair of houses settles a little way into the mud. You hear cutlery raining down, a perfectly ordinary crash and a baby screaming with laughter. The city of Twelve Towers is one street bigger. The first address goes to you.')
    }else c.log('The children race ahead with a pot of glue and the new hours under their arms.')
  })
  for(let j=0;j<6;j++){
    if(a.includes(j))continue
    add('pair'+j,hours[a.length]+'h · '+who(j),{...z,disabled:clash([...a,j]),hint:recipes[j][1]+' · '+recipes[j][3]},()=>{
      a.push(j);c.log('Daude hangs '+who(j)+' below the bell.')
    })
  }
  if(a.length)add('erase','Rub out the last pair',z,()=>{a.pop();c.log('The last two names come down.')})
  add('model','Copy Daude’s timetable',{...z,hint:'Replace the draft with a working arrangement.'},()=>{
    f.trial=[0,5,1,4,2,3];c.log('“Start with the barber and the cook,” says Daude. “We’ll want all the kettles hot.”')
  })
  add('stop','Leave the slate',{...z,hint:'Discard the draft.'},()=>{f.trial=null;c.log('The names go into the box.')})
}
function exchange(c,add){
  const f=c.f
  for(const [k,[id,n,cost]] of [
    ['cloth',1,[5,0,0,0]],['salt',2,[0,5,0,0]],['oil',1,[0,0,5,0]],['ore',1,[0,0,0,5]],
    ['loomScreen',1,[8,3,4,2]],['loomBall',1,[5,0,0,4]],['coin',6,[4,4,4,4]]
  ].entries()){
    add('sell'+k,'Take '+n+' '+c.item(id).name,{group:'Florin’s shop',hint:bill(cost)+(id.startsWith('loom')?' · '+c.item(id).desc:''),disabled:canPay(f,cost)?'':'Short of stock.'},()=>{
      take(f,cost);c.give(id,n);c.log('You tick off '+bill(cost)+' in the ledger. Florin ties up your order with a double twist of the string.')
    })
  }
  add('done','Close the ledger',{hours:0},()=>{f.popup='';c.log('Florin draws a line across the page.')})
}
export function landing(c,add) {
  const {f}=c
  if(f.trial)return slate(c,add)
  if(f.popup==='trade')return exchange(c,add)
  add('ledger','Trade with Florin',{hours:0,hint:'Turn engine stock into travelling supplies or a wall hanging.'},()=>{
    f.popup='trade';c.log('The shop boy licks his pencil.')
  })
  if(road(f))add('slate',f.rota.length?'Change the timetable':'Lay out the new street',{hours:0,hint:'Arrange the six working pairs. The old timetable serves until you ring in the new one.'},()=>{
    f.trial=[];c.log('Daude unhooks the slate from the ceiling.')
  })
  if(!f.rota.length)return
  const n=f.rota[bell(c)],[,title,cost,goods,story,effect]=recipes[n],made=f.pairs.includes(n)
  add('team','Commission '+title,{hint:bill(cost)+' · '+goods,disabled:canPay(f,cost)?'':'Order a shift at the street engine.'},()=>{
    take(f,cost);effect(c)
    if(!made){
      c.log(story);f.pairs.push(n)
      if(n===5)c.mark('up','Started an upside-down school')
      if(f.pairs.length===6){
        c.mark('kin','Made a living for six partnerships on Gull Lane')
        c.give('loomRoof');c.log('Florin’s sister makes a new entry in the little book. All four houses have put in for a present. The roof of Number Fourteen, folded very small, with the cat still asleep on it.')
      }
    }else c.log(who(n)+' put another order through before the bell.')
  })
  for(const [i,j] of f.rota.entries()){
    if(j===n)continue
    add('bell'+i,'Wait for '+who(j),{hours:due(c,i),group:'Later bells',hint:(f.pairs.includes(j)?'Repeat · ':'First visit · ')+recipes[j][1]+' · '+bill(recipes[j][2])+' · '+recipes[j][3]},()=>{
      c.log('At the bell two chimneys sink into the smoke over the city. Two houses touch down in the lane.')
    })
  }
}
