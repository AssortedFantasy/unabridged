import {spawn,bodies,chain} from './hand.mjs'
import {hearingLabel} from './inquest.mjs'

// First door of each stage is a fixed route. Alternative wards are drawn
// without replacement within a descent. Each room comes with its own mould.
const rooms={
  stair:['The practice stair','The church dogs have learnt to bite the working hand first. A boy carved on the rail points to the powder jar.','dog5 jar8 dog9','','','cuff'],
  shoe:['Concert room','Two brass shoes on the parquet. The band have had time to put their instruments away but somebody has left a little heap of tips.','shoe5 pot7 shoe9','3','8','hook'],
  bowl:['Eye ward','Patients wear blue glass bowls on their heads. The orderly takes aim at the fruit painted on the side of yours.','dart5 jar6 lead8 bed11','6 9','','eye'],
  laundry:['The public mangles','An interminable sheet passes through the wringer. It has a family crest embroidered on it every six feet. A spiny ball of needles rolls out. Each finger that strikes it costs 2 shell. Try collision or punching.','barb5 pot8 dart10','1 5 9','4','nail'],
  asylum:['Soft floor','On a mattress stuffed with hair a woman is practising the alphabet. She gets as far as her maiden name.','dog4 lead7 bed10','','6','joint'],
  cork:['The cork forest','A walled garden of very old trees, their bark stripped in spirals for the soles of wooden feet. Something rides above the canopy.','shoe4 pot7 long10','4','6 9','skip'],
  tower:['The arm school','The children of the furnacemen used to put pennies in the bell here. Ten pennies and the great arm would throw you into the lake. There is someone sleeping under the bell.','fist8 bed10 long11','4 6 8','5','ink'],
  public:['Ninepenny gallery','Here you could pay to see the miracles dispute with one another. With the old school shut, the collection box goes round of its own accord.','dog4 pot6 gun10','4 7','9','twin'],
  map:['The blue watershed','A model of the north fills a drainage ditch. Tin riders ford the watershed on soft little hooves of lead.','salt6 maid8 pot9 long11','5 7','','salt'],
  mill:['Wrist mill','At each tick of the wheel the arm in the mill race draws another black line under the date of the Reversal.','lead5 copy8 jar10 dart11','3 6 9','','thumb'],
  dove:['House of doves','A child sleeps inside the beak of an enormous clay bird. You can hear from here how badly she needs her adenoids out. Behind its visor the guard can shrug off all finger blows directed right.','dart4 helm6 dart9 bed11','5 8','7','lamb'],
  quarry:['Fire seam','Old hands grow out of the wall in a solid seam the colour of dark honey. The newest ones are warm.','shoe4 salt6 jar8 copy10','1 4 7 10','','rasp'],
  splice:['Implant clinic','Watch how the hands move here. In the hallway one takes the other by the wrist, testing its pulse.','lead5 maid7 bed8 copy11','3 6 9','4','kiss'],
  drum:['Wheel of St Isbel','The saint rides her wheel down into the undercroft. Her six brass arms revolve past your face. Only one still has the strength to hold on.','fist6 gun11','2 5 8','4 9','coal'],
  ward:['Ward for women who work with fire','A thousand coloured wickets laid out like a fairground. Behind each a hand has been working away for years at the last thing its owner did.','sentry4 bed6 sentry8 copy11','3 7 10','','writ'],
  loft:['Fumigation loft','Bread and fruit hoisted high on wires. Every so often a little door opens in the limewash and a grappling iron comes flying out.','sentry5 jar6 fist9 bed11','1 3 7','4','gust'],
  marrow:['The dry marrow','Here the tunnels narrow to the width of a coffin. Ahead someone has cut a hatch through the bone and set a field piece in it.','shoe3 barb5 pot7 gun9 maid11','4 8','6','spark'],
  sleep:['Night visit','The kettle still boils on the little enamel hob. Behind the screen is a pair of slippers that Nell has put wooden soles on every winter for nineteen years.','copy4 gun7 copy10','3 6 9','','joint'],
  tow:['The line of stretchers','You can see the stars through the crack under the door. Somebody up there is singing the song that marks the end of a shift.','cart1 dog6 dart9','5','','kiss'],
  train:['Railway of the sick','The tracks are still covered in wet clay. The escort unit has three arrows left and will shoot them over and over.','cart1 ally4 lead7 long10','3 8','6','eye'],
  road:['The last mile','A moving curtain of fire between you and a table set for three dozen people. At the head, a woman with her hair still in papers waves a blue dishcloth.','cart1 ally4 sentry7 gun10','4 8','','spark'],
}
export const routes={
  arm:[['stair','shoe','bowl'],['laundry','asylum','cork'],['tower','public']],
  root:[['mill','quarry','map'],['dove','splice','loft'],['drum','marrow','ward'],['sleep']],
  convoy:[['tow'],['train'],['road']],
}
export const room=k=>rooms[k]
const coords=s=>s?s.split(' ').map(Number):[]
export function board(key,r){
  const [,,enemies,v,m]=rooms[key]
  const self=spawn('self',r.mode==='convoy'?2:1,{h:r.hp,max:r.max})
  const a=[self]
  let index=0
  for(const piece of enemies.split(' ')){
    const [,k,n]=piece.match(/^([a-z]+)(\d+)$/)
    const extra={}
    if(k==='sentry')extra.hand=(index++%2?['eye','knuckle','cuff']:['needle','nail','needle'])
    if(k==='ally')extra.hand=r.escort
    if(k==='cart')extra.h=extra.max=r.cart
    if(r.hard&&bodies[k][2]<0)extra.h=extra.max=bodies[k][1]+r.hard*2
    a.push(spawn(k,+n,extra))
  }
  const b={key,a,turn:0,heat:0,mines:coords(m),vents:coords(v),events:[],lost:0,loot:0,limit:r.mode==='convoy'?15:10}
  if(r.paws){
    b.dogs=[{x:11,d:-1},{x:1,d:1}].slice(0,r.paws)
    b.aim=-1;b.hinge=r.hinge;b.trained=r.trained;b.saved=0
  }
  return b
}
export function doors(c){
  const r=c.f.run,[first,...others]=routes[r.mode][r.stage]
  r.doors=[first]
  if(others.length)r.doors.push(c.pick(others))
  if(c.f.testimony.includes(0))r.doors=[first,...others]
}
export function sceneBoard(b){
  const info=b.a.filter(a=>a.hand).map(a=>bodies[a.k][0]+' at '+a.x+' fires '+chain(a.hand)+'.')
  const heading=b.key==='trial'?hearingLabel(b.stage):rooms[b.key][0]
  return [heading+' · Turn '+(b.turn+1)+' · '+(b.turn<b.limit?'Kiln closes after '+b.limit:'Kiln costs 4 shell each turn')+'.',...info].join(' ')
}
