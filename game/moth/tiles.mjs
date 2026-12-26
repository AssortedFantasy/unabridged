// The roof is a four by four grid. Ordinary moves and all their previews share
// the same transition. Time advances only inside the dream during an outing.
export const roofs=[
  ['Hatch','The little square of light on the tiles smells of laundry soap. Mo stands below it with an upturned apron.'],
  ['Pantry','The smell of cream so thick that little tongues of it run out under the slates. A dish sits exactly where a head might bump it.'],
  ['Clock','The minute hand passes between two narrow rails, conveniently to one side of the mechanism that opens the great shutter.'],
  ['Glass','Each skylight gives on to the same room. Bed, wardrobe, washstand and a long white cat, although you may have to wait for the cat.'],
  ['Wash','Blue water and a delicate knocking noise rise and fall behind the grating. There are coins in the drain.'],
  ['Well','Rainwater kept in a barrel bound with hoops of blue silk. It has worn a hole in the bottom just above Mo’s head.'],
  ['Sails','Great shirts turn here, stiff with starch. Beneath them is a little brass scale inscribed TWO POUNDS OF BUTTER.'],
  ['Lantern','In the weak light a big black fly turns on its back. A switch by the wick bears a picture of a ferry.'],
  ['Furnace','A child in a paper hat walks across the roof of the potbank, throwing clay figures into the fire and calling out their names.'],
  ['Wheel','Halfway through a revolution a worn wooden treadle projects out into the sunlight. It would take very little effort to stop it.'],
  ['Spire','A clock with two empty faces. Above the faces, a dark mouth big enough for a man to stand up inside.'],
  ['High','Terraces go up and up. There’s a small green box at the very top from which a woman used to fly her pigeons.'],
  ['Orchard','A pear tree in a pot tips towards you, groaning with the weight of a single pear. Its shadow covers the roof.'],
  ['Rail','A train smaller than your thumb comes shrieking out of a hole in the gutter. On the dining car table the salt cellar rocks on its little foot.'],
  ['Barge','The hull of a boat upturned in the long grass on the flat roof. Under the keel a dark shape moves against the current.'],
  ['Sea','The tiles give way to miles and miles of water. On the far side a long-haired woman walks on the seabed with her shoes in her hand.']
]
export const place=i=>roofs[i][0]
export const lives=[
  ['Milk tooth',1,'Take it to the Hatch.','At the bottom of the dish a tooth as small as a comma. The first life was lived in a kitchen. There were five of them, all of them white until they learned to play with the coals.',
    'The Well now drops straight to the Hatch.'],
  ['Ferryman’s penny',4,'Start the pickup on an even beat, at low water.','The second had a room on the landing stage and a penny for every rat she brought in. Lifelong savings, one penny. “The rats,” says Mo, “took to bringing her breakfast.”',
    'A second tin soldier to weigh down a switch.'],
  ['Glass tail',3,'Take it while White is here. Use cover before arriving.','Nothing shows in the glass until the cat turns sideways. The tail in the mirror is orange. The third life was a substitute, bought by the parents of a boy who was afraid of loss.',
    'One more use of cover.'],
  ['Coal heart',8,'Fill a cup at the Well or use a Rain runner.','Under a yard of grey ash the little heart still beats. This was the fourth life, lived on the lip of a kiln. At night she kept the fires warm for the new masters of the pottery.',
    'All runners start with a full cup.'],
  ['Little train',13,'Moves every beat. Weight on Wheel stops it.','The fifth kept the railway on time. Six times a day she threw herself under a train. Six times a day the children lifted her out and set her gently on the station roof.',
    'Ride the train between its stops for one beat.'],
  ['Great pear',12,'Heavy. Carrying it costs an extra beat per step unless you use a Tortoise.','Mo cuts the pear into nine slices. In the flesh a round depression precisely fits the shape of a sleeping cat. Each night of that one good summer she slept on the ripening fruit.',
    'Each outing lasts three beats longer.'],
  ['Green feather',11,'Weight on Clock opens the box. A Kite can get in unaided.','The whole of the seventh life was spent learning to come home. The pigeons would wait for her on every ridge, heads on one side in the rain. When she finally did it the keeper was gone.',
    'Keep the Clock shutter open.'],
  ['Tide collar',14,'Weight on Lantern or a Newt to swim under the hull.','The eighth life lived on the keel of the boat. The bell did not frighten the fish. It was a lure. The fisherwoman would sleep with a finger hooked through the leather loop.',
    'Newt waterways open to everyone.'],
  ['Walking shoes',15,'Hold down both Sails and Wheel. Tin soldiers count.','The ninth life went out for a walk. It was an ordinary soft morning. The woman called, then she whistled. For the rest of her life she took the long way round by the sea to look for her.',
    'Both sea switches stay weighted.']
]
export const cats=[
  [1,2,6,5,4,8,9,10,6,5],
  [3,7,11,15,14,13,12,8,9,10,6,5,6,7]
]
export const train=[13,9,10,14]
export const plates=[2,6,7,9]
export const special={2:'unlatch Green feather',6:'left sea switch',7:'lift Tide collar',9:'right sea switch and stop train'}
export const forms=[
  'Follow a cat directly to its current roof.',
  'Glide diagonally over corners.',
  'Carry heavy loads quickly. Always safe while standing on a switch.',
  'Use the mouse holes at Hatch, Glass, Orchard and Sea.',
  'Swim between Wash, Well, Furnace and Barge. Take the collar without light.',
  'Fly straight to a weighted switch.'
]
export const heartsCast=[
  'Stop both cats for three beats.',
  'Clear all strikes and fill everyone’s cups.',
  'Put roots through the switch here for the night.',
  'Send this runner and cargo straight home.',
  'Step to the opposite corner of the roof grid.',
  'Give the team four beats of cover.'
]
export const pressed=(n,i)=>n.weights.includes(i)||n.crew.some(x=>x.at===i)
export const where=(n,i)=>cats[i][n.paws[i]]
export const lead=n=>n.crew[n.eye]
export const spot=(n,i)=>i===4?train[n.rail]:i===9?n.cradle:i===10?5:lives[i][1]
export const due=(n,i)=>{
  const x=lead(n)
  switch(i){
    case 1:return n.t%2?'High water now. '+(n.t+1<n.limit?'Try on beat '+(n.t+1)+'.':'No low water before dawn.'):''
    case 2:return where(n,1)!==3?'White must be here. Take cover first.':''
    case 3:return x.water||x.h===1?'':'Need a cup from the Well or a Rain heart'
    case 6:return pressed(n,2)||x.f===1?'':'Weight on Clock or a Kite'
    case 7:return pressed(n,7)||x.f===4?'':'Weight on Lantern or a Newt'
    case 8:return pressed(n,6)&&pressed(n,9)?'':'Weight on Sails and Wheel'
    case 10:return where(n,0)===5&&where(n,1)===5?'':'Need both cats at Well. Use the brakes at Clock and Lantern.'
    default:return ''
  }
}
export function options(n,saved){
  const {at:i,f}=lead(n),paths={}
  function connect(id,via){if(id!==i&&!paths[id])paths[id]=via}
  function line(row,name){if(row.includes(i))for(const j of row)connect(j,name)}
  if(i>3)connect(i-4,'North')
  if(i<12)connect(i+4,'South')
  if(i%4)connect(i-1,'West')
  if(i%4!==3)connect(i+1,'East')
  if(i===5&&saved.includes(0))connect(0,'Drop through')
  if(saved.includes(4))line(train,'By train')
  if(f===0)for(let j=0;j<2;j++)connect(where(n,j),'On the scent')
  if(f===1)for(const j of [i-5,i-3,i+3,i+5])if(j>=0&&j<16&&Math.abs(j%4-i%4)===1)connect(j,'Glide')
  if(f===3)line([0,3,12,15],'Mouse hole')
  if(f===4||saved.includes(7))line([4,5,8,14],'Swim')
  if(f===5)for(const j of plates)if(pressed(n,j))connect(j,'Fly')
  return Object.entries(paths).map(([key,label])=>[Number(key),label])
}

// The only committed effects of a shift are deliveries. Save and replay store
// only the current crew, clock and relevant switches, never a whole second loft.
export function simulate(old,id,param){
  const n={...old,paws:[...old.paws],stops:[...old.stops],crew:old.crew.map(x=>({...x})),weights:[...old.weights]}
  const x=lead(n),bumps=[],delivery=[]
  let ticks=1
  if(id==='go'){
    x.at=param
    if((x.carry===5||x.carry===10)&&x.f!==2)ticks++
  }
  if(id==='take')x.carry=param
  if(id==='give'){n.crew[param].carry=x.carry;x.carry=-1}
  if(id==='water')x.water=true
  if(id==='weight'){n.weights.push(x.at);n.tin--}
  if(id==='blanket'){n.covers--;n.safe+=3;ticks=0}
  if(id==='hold'){n.stops[param]=!n.stops[param];ticks=0}
  if(id==='magic'){
    x.spells--;ticks=0
    if(x.h===0)n.freeze+=3
    if(x.h===1){n.alarm=0;for(const a of n.crew)a.water=true}
    if(x.h===2)n.weights.push(x.at)
    if(x.h===3)x.at=0
    if(x.h===4)x.at=15-x.at
    if(x.h===5)n.safe+=4
  }
  const bank=()=>{
    for(const a of n.crew)if(a.at===0&&a.carry>=0){
      delivery.push([a.carry,a.id]);a.carry=-1
    }
  }
  bank()
  for(let h=0;h<ticks&&n.t<n.limit;h++){
    n.t++
    if(n.freeze)n.freeze--
    else for(let i=0;i<2;i++)if(!n.stops[i])n.paws[i]=(n.paws[i]+1)%cats[i].length
    if(!pressed(n,9))n.rail=(n.rail+1)%train.length
    if(!n.safe)for(const a of n.crew){
      if(a.f===2&&plates.includes(a.at))continue
      if(a.at!==where(n,0)&&a.at!==where(n,1))continue
      bumps.push(a.name);n.alarm++;a.at=0;a.carry=-1
    }
    if(n.safe)n.safe--
  }
  return {n,bumps,delivery}
}
