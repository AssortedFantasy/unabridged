// Public fame at the Red Boar. The permanent seat is local to this fair.
// It never overrides Character training or the Piece Yard declaration.
// Export core:mouth / core:kiss / core:tun when the seat is won.
// Read f.supper.bed ('stage' or 'rooms') for Tessa's and Dar's follow-ups.
import {room,pastLife,appearance,clubNames,welcome,nickname,streetScene,contactsAt,recognition,contactHint} from './street.mjs'
import {table,eating} from './contest.mjs'
import {ceremony,ceremonyScene,witnessScene,streetParty} from './divorce.mjs'
import {pipeScene,pipeJournal,runningScene,taproom,outside} from './taps.mjs'
export const boar={name:'The Red Boar',links:['inn'],
  desc:'The cellar of the Fox and Firkin is three times the size of the inn. Two hearths. A swinging door to the brewery. A hog turning over the coals with a dish of hot apples sewn up inside it.'}
export const rewards={
  coreBrown:{name:'Croft’s brown ale',tags:'drink ale luxury',value:7,
    desc:'A heavy, malty country ale. Drink it at the Red Boar or cook with it at the White Apron.'},
  coreBelt:{name:'Sib’s supper belt',tags:'leather garment',value:20,slot:'body',traits:{vigor:9,might:2},
    desc:'Copper buckle, eleven holes, eight more made with the tip of a carving knife.'},
  coreGarter:{name:'Divorce ribbon',tags:'silk garment luxury',value:22,slot:'charm',traits:{heart:1,speech:3},
    desc:'Half a red ribbon with a marriage contract in three pieces pinned to it.'},
  coreKey:{name:'Key of the beer main',tags:'tool brass',value:20,slot:'offhand',traits:{guile:1,luck:2},
    desc:'It takes two hands to turn the valve. The second hand is never hard to find.'},
}
export const initSupper=()=>({
  alias:'',seat:'',won:false,extra:0,offer:false,known:false,oven:false,nan:false,jobs:[],
  contest:null,process:null,night:'',date:'',bed:'',taps:null,tapped:0,round:0,
})
const roles={
  mouth:['Eat against the garrison','Beat Sib in five courses. Earn a belt, the feast head’s place and a daily share at the oven or stairs.','coreBelt',table,eating],
  kiss:['Break a marriage with a dance','Help Tessa and Dar get divorced. Earn the ribbon, decide the fate of their bed and take a daily share in spinning or mint.','coreGarter',ceremonyScene,ceremony],
  tun:['Back the brewer against the Crown','Run three taps on one barrel of beer. Earn the valve key and a daily share at the mill or salt pans.','coreKey',pipeScene,taproom],
}
function win(c) {
  const f=c.f.supper,id=f.seat
  f.won=true
  c.give(roles[id][2])
  c.give('coin',10)
  c.give('coreBrown')
  c.xp(({mouth:'wild',kiss:'heart',tun:'guile'})[id],3)
  c.mark(id,'Won the seat of '+clubNames[id]+' at the Red Boar')
  c.log('“Stand up, '+nickname(c)+'! Stand up, '+clubNames[id]+'!” Ten silver pieces and a bottle of brown ale come down the table with your prize, the '+c.item(roles[id][2]).name.toLowerCase()+'. The whole valley will hear about this.')
}
function cover(c,id) {
  if (c.f.supper.known||pastLife[c.past]?.expectation===id||appearance(c)==='known') return 'admitted'
  if (id==='kiss'&&['fine','rich'].includes(appearance(c))) return 'admitted'
  if (id==='tun'&&['hand','quiet'].includes(appearance(c))) return 'admitted'
  if (id==='mouth'&&appearance(c)==='hard') return 'admitted'
  return ''
}
function open(c,add) {
  const f=c.f.supper,group='The host’s book'
  add('boar:scout','Watch all three tables',{group,hours:0,hint:'See what each contest involves and where winning pays off before you commit.'},()=>{
    const seat=Object.keys(roles).filter(id=>cover(c,id)).map(id=>clubNames[id])
    c.log('At the head of the long board Sib is dismantling a goose with her bare hands. You can play the whole match here. Win to wear her belt and cook enormous meals at the White Apron.\n\nTessa and Dar want a divorce. Take their paper to two witnesses in town. The split decides whether you can hire a band or take short room bookings in the Red Cantons. You can keep it strictly business.\n\nCroft’s cask is piped to five pumps. Beat the Crown by selling beer from three. Win the right to run it again, and serve her beer to your guests.\n\n'+
      (seat.length?'On the strength of your looks and reputation you can sit straight down at '+seat.join(', ')+'.':'Nobody knows you yet. You can work the door for a seat or help Beck at the oven with a past chosen in Character.'))
  })
  if (!f.alias) add('boar:name','Put your name on the slate',{group,hours:0,
    hint:'Choose a name to use at supper. Your ordinary name stays the same.',
    input:{label:'What should they call you here?',limit:36,initial:c.name}},answer=>{
    f.alias=answer||c.name
    c.log('“Who’s asking?” says the man at the door. “'+f.alias+'.” He writes it in beer on the slate, puts the slate over the fire and watches the letters come up black.')
  })
  else for (const [k,[label,hint]] of Object.entries(roles)) {
    const free=cover(c,k)
    add('boar:seat'+k,label,{group:'One seat for life',hours:free?0:2,
      hint:hint+' '+(free?'They let you straight in.':'Work two hours at the door first.')+' Rules out the other two seats.'},()=>{
      f.seat=k
      c.log((free?'At a word from the long table the doorman waves you past.':'Two hours at the door. You catch a woman bringing her husband in on the back of a sack truck. He has a wooden leg, two good arms and no intention of paying for admission.')+
        ' The doorman puts a brass tack through your name at the foot of the slate. “One arse, one seat, as the king said to the bishop.”')
    })
  }
}
export function innScene(c) {
  if (c.at!==room) return witnessScene(c)||runningScene(c)||streetScene(c)
  const f=c.f.supper
  if (!f.seat) return welcome(c)+(f.alias?'\n\n'+f.alias+' · three tables are calling for you. Choose one for good.':'')
  return (f.won?clubNames[f.seat]+' · ':'')+nickname(c)+'\n'+roles[f.seat][3](c)
}
export function innJournal(c) {
  const f=c.f.supper
  if (f.taps) return pipeJournal(c)
  if (f.seat==='kiss'&&f.process&&!f.won) return 'Tessa and Dar · '+ceremonyScene(c)
  if (f.seat&&!f.won) return 'At the Red Boar below the Fox and Firkin, '+roles[f.seat][0].toLowerCase()+'.'
}
export function innActions(c,add) {
  const f=c.f.supper
  if (c.at!==room) {
    contactsAt(c,add)
    streetParty(c,add)
    outside(c,add)
    return
  }
  if (!f.seat) open(c,add)
  else roles[f.seat][4](c,add,win)
  if (c.has('coreBrown')&&c.hp<c.maxHp&&(!f.night||f.night==='friends')) add('boar:drinkbrown','Order a plate with your ale',{group:'Taproom',cost:{coreBrown:1},hint:'A meal and a bottle for 10 health.'},()=>{
    c.heal(10)
    c.log('Pork, apples, a dab of mustard that hurts all the way up behind your eyes. You finish the bottle and begin to feel equal to the world again.')
  })
  if (f.won&&f.round!==c.day) add('boar:round','Stand the room a round',{group:'Taproom',cost:{coin:6},hint:'Once a day. Take two sealed bottles away.'},()=>{
    f.round=c.day
    c.give('coreBrown',2)
    c.xp('heart')
    c.log('One swift movement from the girl at the tap, a row of cups full to the brim, a crash of approval. Two bottles for the road.')
  })
}
export {recognition,room,contactHint}
