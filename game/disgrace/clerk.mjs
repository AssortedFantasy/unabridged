import {folk,owner,taste,rank,hand,alias,clerk,job,award,steal,act,menu,page,target,prop,tongue,score,seen} from './common.mjs'

// Different people see different opportunities in the very same action.
// Only an opening and a line of prose until the player takes advantage.
// Stable references are action IDs in the first column, not text matches.
const hooks={
  'key:ask':['Read Sir Pim’s book upside down','One hand writes the seven a dozen different ways. One of those is yours. The whole cost of the forty suppers can still be charged to the room.','bread'],
  'key:turn':['Read the burr on the brass key','Somebody has used a pencil to rub the shape of the teeth. The dust is the violet kind your old office issued to the men who priced a seizure.','ink'],
  bake:['Hide a fortune in the second hare','Every respectable baker works a private seam just beneath the crust. Beck has left a book of black-market prices open on the dough bin.','bread'],
  spin:['Sell the slack from a spindle','A full turn on the right-hand spindle counts for less than a turn on the left. The difference winds away in a sleeve.','cloth'],
  'buy:cloth':['Invoice the cost of the wrapping','Your thumb finds a second selvage. Two lengths of the cheapest cloth laced together so as to pass for one piece of foreign stuff.','cloth'],
  'buy:ink':['Sell the watered half back','The finger that stops the flow from one tap starts the next one going. A little dingy water goes down at the back of the cupboard.','ink'],
  'buy:rope':['Give a demonstration of shrinkage','You know the trick of measuring a yard with the shoulders square, then selling one with one shoulder tucked.','rope'],
  fish:['Sell the same catch upriver','The Orr turns very sharply here. One live fish put in beside the steps will show up across the river with the scales rubbed off just where your thumb was.','fish'],
  wood:['Charge for the hollow in the log','Royal hardwood is valued by the girth. In a cottager’s stack a hollow butt is worth a quarter of the money.','wood'],
  herb:['Supply the funeral party','Before they use it for the fever they put a twist of bog mint in the mouth of a corpse. The apothecary buys it again in the morning, cheaper.','herb'],
  salt:['Sell fake pink salt','The little pink shrimp go white on top. At the bottom of the heap somebody’s been touching up the colour with brick dust.','salt'],
  oil:['Go shares with a well fed sheep','The tally for each sheep at the press is the amount of seed it couldn’t possibly get down if you held its head back and used a funnel.','oil'],
  ore:['Hide the rich face of the seam','One of the copper buckets has a double bottom. The man who put it there left no way of getting it out except in the melting.','ore'],
  forge:['Charge for a third handle','A knife goes into store counted by the point, comes out sold by the handle. A fine loophole if you have a fork.','iron'],
  'key:saint':['Open a subscription for repairs','Some of those empty cottages have been occupied on paper for a very long time. The bailiff must be quite a marksman to put a notice on the door.','iron'],
  'gaol:work':['Sell the same two hours over again','The foreman writes all the figures on the hard part of the slate. There is a second purse under the board for the time that goes down in chalk.','ink'],
  'heist:case':['Rent the patrol to another thief','You have been inside a man’s confidence for all of five minutes and already you could make a comfortable living subletting it.','oil'],
  'spy:bell':['Sell a private copy of the guest list','The list is in the steam for less than a second. Backwards, but you have spent years behind glass partitions learning to read that way.','ink'],
  'gaol:print':['Charge for an impossible door','The key has been made in two halves. A different man must sign for each. Both have cashed their wages already.','iron'],
  'inn:bones':['Offer to certify a pair of honest dice','One corner of the counter has been built up with slices of card. The dice roll a great deal longer when they go away from you.','bread']
}
function match(a){
  return hooks[a.id]||(a.id.startsWith('atlas:map')?['Resell an inch of the survey','One more inch on a pole costs a great many acres at the far end of a piece of string.','ink']:null)
}
export function reaction(c,a,prev){
  const f=c.f,k=prev.at
  if(!folk[k]||a.id.startsWith('disgrace:'))return
  if(a.id==='path:use'){
    if(c.job==='palm'&&c.hp>=prev.hp){
      f.training.palm=(f.training.palm||0)+1
      c.log('For one more lift everyone is still looking the wrong way. Use the opening on a personal possession.')
    }
    if(c.job==='barter'){
      f.training.barter=(f.training.barter||0)+1
      c.log('You keep the second impression of the seal. It buys one willing subscriber to a sham company.')
    }
    if(c.job==='salt')c.log('Warm against your back. With a sealed parcel, any live contraband grows twice as fast.')
  }
  if(job(c)==='salt'&&a.id==='path:drop'&&!f.used.cradle){
    f.used.cradle=true
    c.log('You recognise the cry through the door. That is a tin octopus imitating the last thing it heard. You know a man who paid for a wet nurse for one of those for six months.')
    f.angle[k]=true
  }
  if(c.at!==k||f.used['hook'+k]||f.angle[k])return
  const trick=match(a)
  if(!trick)return
  f.angle[k]=true;f.used['hook'+k]=trick
  const view={palm:'Your hand knows where the private money goes.',barter:'You could raise the price twice over with this.',salt:'A little padding here and the smallest beast will pass.',cell:'You remember how you used to enter this in the day book.'}
  c.log(trick[1]+' '+view[job(c)]+' '+trick[0]+' under Good company.')
}
export function tricks(c,add){
  const f=c.f,k=c.at,angle=f.used['hook'+k],r=job(c)
  if(!angle)return
  const [label,,item]=angle
  const notes={
    cell:'Take an extra copy. Two ink and an opening for your own private schemes.',
    palm:'Scoop the discrepancy into your hand. A free lift at any mark and four coin.',
    barter:'Gain two subscribers’ seals and keep the merchandise.',
    salt:'Hide the proceeds in plain sight. Grow all live cargo by one and receive double goods.'
  }
  act(c,add,'Second income')('trick',label,notes[r],()=>{
    delete f.used['hook'+k]
    c.give(item,r==='salt'?2:1)
    if(r==='cell'){c.give('ink',2);f.secrets.push(k)}
    if(r==='palm'){c.give('coin',4);f.training.palm=(f.training.palm||0)+1}
    if(r==='barter')f.training.barter=(f.training.barter||0)+2
    if(r==='salt')for(const egg of f.cargo)egg.size=Math.min(5,egg.size+1)
    c.xp('guile')
    c.log('A long, intensely pleasurable moment as the other fellow says thank you. '+notes[r])
  },{hours:0})
}
const history=[
 ['horse','You invented a cavalry regiment.','Three years in billets at your old house and only one horse among them. There was a perfectly good reason for the horse. Your landlord liked to have something warm on either side of the kitchen wall.','The absent regiment pays for everyone who travels under your name. Extra coin on clerical work.'],
 ['widow','You buried your employer every Thursday.','On Fridays you made up the widow’s allowance, on Saturdays you shaved him, on Sundays the two of you went coursing. A fine arrangement until he married.','You can sell an inheritance in any room without ink.'],
 ['church','You blackmailed a saint.','She came into your office for a love letter recovered from the pocket of a monk. The moment you saw her feet hovering a little way off the carpet you knew the value of the thing. It was you who wrote the reply.','Claim a miracle from the faithful in place of a sales pitch.']
]
export function remember(c,add){
  const f=c.f
  if(f.disgrace||!clerk(c))return
  for(const [key,label,line,hint] of history){
    act(c,add,'What got you whipped?')('past'+key,label,hint,()=>{
      f.disgrace=key;c.log(line+' '+hint);c.xp('lore',2)
      c.mark('past','Remembered a very profitable sin')
    },{hours:0})
  }
}
const pitches={
  vanity:['Sell an illustrious ancestor','A long descent from a conqueror, through three kings, a nun and a post boy. The branches you draw for the younger sons form the rude outline of a hand.'],
  fear:['Sell cover against a dreadful accident','You spend half an hour describing the accident and an equally enjoyable half hour listing the circumstances under which it would be impossible to pay.'],
  greed:['Read a magnificent bequest','The dead uncle left everything to his favourite. The difficulty, you explain, will be establishing exactly which of two vast estates the dead man meant by “my little place”.'],
  spite:['Arrange a society wedding','Their worst enemy is to marry into the family. A few alterations to a table of prohibited degrees and you can put them on the same branch, absurdly close together.']
}
export function papers(c,add){
  const f=c.f,k=c.at
  if(!clerk(c)||f.taken[k]||!f.disgrace)return
  const action=act(c,add,'The old office')
  const [label,line]=pitches[taste(k)]
  const discount=f.disgrace==='widow'||f.angle[k]||f.secrets.length||penmanship(c)
  const gain=rank(k)+(f.disgrace==='horse'?4:1)
  action('scribe',f.disgrace==='widow'?'Make '+owner(k)+' your sole legatee':label,'One prize, '+gain+' coin. A local opening, Lore 3 or the widow trick saves ink.',()=>{
    if(!f.angle[k]&&f.disgrace!=='widow'&&!penmanship(c)&&f.secrets.length)f.secrets.pop()
    c.log(f.disgrace==='widow'?'Your last wish is a sum for your funeral, to be transferred in advance. From the glint in the eye of your beneficiary you are very glad of a second exit.':line)
    c.give('coin',gain);steal(c,k,'cell');c.xp('lore')
    if(score(c,'cell')===4)award(c,'paper','Made four fortunes with a pen','disTail')
  },{cost:discount?{}:{ink:1},hours:1})
  if(f.disgrace==='church')action('miracle','Perform a small miracle','Use an ordinary loaf. Take the prize and the money laid out for the next miracle.',()=>{
    c.log('You push your thumbs into the loaf and begin to sweat. When you open your mouth it is full of gold. Nobody thinks to ask whose purse it came from.')
    c.give('coin',7);steal(c,k,'cell')
    if(score(c,'cell')===4)award(c,'paper','Made four fortunes with a pen','disTail')
  },{cost:{bread:1}})
}
const penmanship=c=>c.rank('lore')+c.trait('focus')>=3
