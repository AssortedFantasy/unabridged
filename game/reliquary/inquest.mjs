// The judge owns both hands. Swap in a private box of fingers for the
// inquest, even on repeated visits. Return the player's box on every exit.
import {chain,fingers,name,spawn,title} from './hand.mjs'

const witnesses=[
  ['Sedge','the bath boy',
    '“At thirteen I was carrying basins. Beg pardon, that’s not quite right. At thirteen I was a basin.” He turns both palms up, makes them into a bowl. “None of our mothers could read.”',
    'Find every ordinary lane on every descent.'],
  ['Kit','the woman at the weighbridge',
    '“It was the weight of the lead seals that gave it away. They were putting a little lead in every coffin and sending back the arms.” Kit lays the tally on the table. It is very long. A clerk has to get under the bench to unroll it.',
    'Recover 3 extra shell with every patch.'],
  ['Cherry','the soldier’s husband',
    '“My wife and I had a private sign between us.” Cherry folds his ring finger in. “The field piece at the hurling ground made it all through the spring trials.”',
    'Save attendants as witnesses in the train. The first safe arrival of each escort pays a bonus.'],
  ['Nor','the registrar',
    '“I issued the certificates.” Nor has his little round spectacles on. In the window behind him pale hands press against the glass. “No. I made them up. That’s the word I was looking for.”',
    'Use the gestures of the last opposing hand on the ambulance train.'],
]
const hearings=[
  ['The wash house','Rows of basins up to the windows. In each one the same small boy is learning to hold his breath.'],
  ['The weighbridge','A hundredweight of black buttons. A sack of wet hair. The clerk signs for a load of old clothes.'],
  ['The hurling ground','There is a notice on the firing step. No family visits during exercises.'],
  ['The registry','The register is bound in red hide and tooled with a pattern of dancing hares. Every hare has human hands.'],
]
const program=[
  [['knuckle','cuff'],['hook','gust'],['cuff','rasp'],['knuckle','nail']],
  [['twin','eye'],['ink','joint'],['skip','thumb'],['hook','nail']],
  [['rasp','knuckle'],['nail','cuff'],['thumb','joint'],['lamb','eye']],
  [['ink','cuff'],['twin','coal'],['joint','kiss'],['writ','hook']],
]
const changes=[
  [['dog','jar'],['shoe','pot'],['jar','dart']],
  [['lead','pot'],['dart','jar'],['barb','jar']],
  [['long','pot'],['shoe','dart'],['helm','jar']],
  [['long','lead'],['gun','jar'],['copy','pot']],
]
export const trialItems={
  reliquaryPress:{name:'The penny press',desc:'Press the handle once to feel what someone felt a minute ago. A court tool for taking testimony from stone.',slot:'tool',traits:{lore:1,sight:2},tags:'tool brass'},
  reliquaryRight:{name:'Right of repetition',desc:'A freedom of the arm school. Fit the same finger twice in one grip at the Spare Arms.',tags:'paper art'},
}
const recount=f=>f.testimony.map(i=>witnesses[i][0]).join(', ')||'none'
export const hearingLabel=i=>hearings[i][0]
export function trialDesk(f){
  return 'The arm school sold miracles made from living people. Their families want the back pay. To prove whose hands they were, you must reconstruct each theft before a jury. The judge gives each side a Needle. Split the remaining fingers with the opposing counsel.\n\nWitnesses on record · '+recount(f)+'.'
}
export function court(c,add,start){
  const f=c.f
  const group='Pennypit jury'
  if(f.menu!=='court'){
    if(f.pin&&!f.menu)add('court','Read the families’ petition',{hours:0,hint:'Four hearings. Draft a grip against a rival and put living witnesses on the stand.',group},()=>{
      f.menu='court'
      c.log('Sewn into the binding is a pocket handkerchief with a little dog embroidered on it. Every family has sent a piece of linen with their mark.')
    })
    return
  }
  add('back','Close the petition',{group,hours:0},()=>{f.menu='';c.log('You tuck the handkerchief back in.')})
  add('trial','Enter the witness box',{group,hint:'Borrow a fresh hand. You get your regular fingers back on leaving. Kiln difficulty applies.'},()=>{
    start(c,'trial')
    const r=f.run
    r.box={hand:f.hand,known:f.known,molds:f.molds}
    f.hand=['needle'];f.known=['needle'];f.molds=[null,null,null]
    r.other=['needle'];r.signed=[]
    roll(c)
  })
  if(f.testimony.includes(3)&&f.lastRival.length&&chain(f.lastRival)!==chain(f.escort)){
    add('transcript','Teach the attendant the opposition’s grip',{group,hours:0,hint:chain(f.lastRival)+'.'},()=>{
      f.escort=f.lastRival.slice();c.log('Nor runs his finger down the transcript. Each time he stops, an iron joint shifts in the dark.')
    })
  }
  if(f.testimony.length===4&&!c.done('reliquary:pay')){
    add('wages','Call the roll of creditors',{group,hours:2,hint:'Return the families’ wages. Obtain the right to repeat a finger.'},()=>{
      c.give('reliquaryRight')
      c.mark('pay','Collected the back wages of the arm school')
      c.log('It takes most of the night. Kit sits up on the register to flatten it. Nor reads the names. In the little pauses between names you can hear the coins sliding over the table.\n\nAt dawn an old woman takes her money, goes out into the yard and fires a silver penny into the door of the school. A second report follows, almost on top of it. She shows you how she did it. You may fit one finger twice in each ordinary grip.')
    })
  }
  for(const [i,[who,job,words,gift]] of witnesses.entries()){
    add('evidence'+i,(f.testimony.includes(i)?'Read ':'Find ')+who+' · '+job,{group:'Statements',hours:0,hint:hearings[i][0]+' · '+gift},()=>{
      c.log(f.testimony.includes(i)?words:'You need the living impression from '+hearings[i][0]+'. Lower '+who+' to 3 shell or less and take a statement before the arm breaks. Bank by lift or finish all four hearings.')
    })
  }
}
export function roll(c){
  const r=c.f.run,i=r.stage
  const pair=c.pick(program[i])
  // Never issue a duplicate to either hand if an unused pair is left.
  const unused=program[i].filter(p=>p.every(k=>!c.f.known.includes(k)&&!r.other.includes(k)))
  r.offer=unused.length?c.pick(unused):pair
  r.opponents=c.pick(changes[i])
  r.left=c.rand(2)>0
  r.seal=c.pick([2,3,5,7,9,10])
  if(r.seal===10&&r.left)r.seal=4
}
function lane(f){
  const r=f.run,i=r.stage,at=x=>r.left?12-x:x
  const boosted=(k,x,extra={})=>{
    const a=spawn(k,at(x),extra)
    if(!['jar','pot'].includes(k))a.h=a.max+=r.hard*2
    return a
  }
  const life=[6,9,12,16][i]
  const a=[spawn('self',at(1),{h:r.hp,max:r.max}),
    boosted('sentry',9,{h:life,max:life,hand:r.other.slice(),witness:witnesses[i][0]}),
    boosted(r.opponents[0],6),boosted(r.opponents[1],4)]
  return {key:'trial',stage:i,seal:r.seal,a,turn:0,heat:0,mines:i%2?[at(7)]:[],vents:i?[at(3),at(8)]:[],events:[],lost:0,loot:0,limit:12}
}
export function draftText(f){
  const r=f.run
  return [hearings[r.stage][0]+' · '+witnesses[r.stage][0]+' will fire from '+(r.left?3:9)+'. Start at '+(r.left?11:1)+' facing '+(r.left?'left':'right')+'.',
    'Opposition · '+chain(r.other)+'. Also '+r.opponents.map(k=>title(spawn(k,1))).join(', ')+'.',
    'Take one finger. The opposing hand must append the other and fire its whole grip every even turn. You can refit your own loaned fingers. Aim to finish the lane with a witness alive.'].join('\n\n')
}
export function draft(c,add,cap){
  const f=c.f,r=f.run
  for(const [i,k] of r.offer.entries()){
    const other=r.offer[1-i]
    add('take'+i,'Take '+name(k)+' · concede '+name(other),{hint:fingers[k][1]+' They add '+name(other)+'. '+fingers[other][1],group:'Split the fingers'},()=>{
      r.other.push(other)
      f.known.push(k)
      if(f.hand.length<cap)f.hand.push(k)
      f.b=lane(f)
      c.log(hearings[r.stage][1]+' They fire '+chain(r.other)+'.')
    })
  }
}
export function returnBox(f,r){
  if(r?.box)Object.assign(f,r.box)
}
export function deposit(c,r){
  if(!r.box)return
  const f=c.f
  for(const i of r.signed)if(!f.testimony.includes(i)){
    f.testimony.push(i)
    const [who,,words,gift]=witnesses[i]
    c.log(who+' takes the oath. '+words+' '+gift)
    c.xp('heart')
  }
  if(r.stage===4){
    f.lastRival=r.other.slice()
    if(c.mark('jury','Faced the Pennypit jury')){
      c.give('reliquaryPress')
      c.log('The school is liable. The judge lends you her penny press to find the names on the list of creditors. Four living statements will release the money.')
    }else{
      c.give('coin',4+2*r.hard)
      c.log('The judge awards costs and hurries away to the next hill.')
    }
    if(r.signed.length===4)c.mark('sweep','Heard all four living witnesses in a single sitting')
    c.xp('guile',2)
  }
}
