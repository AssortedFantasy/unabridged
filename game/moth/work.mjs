import {frames,hearts} from './book.mjs'
import {party,learn,note,row,fatigue,option,show} from './life.mjs'

// Hire out together. Riding the day cart is deliberately opt-in. The original
// Brackenford work stays available at its normal time and rate when off duty.
const daily={bake:[4,3],spin:[5,2],wood:[0,2],herb:[3,1],salt:[2,0],oil:[1,4],ore:[3,5]}
const dispatch={
  inn:['Walk the long landing',0,5,'bread','heart',
    'New guests sometimes take the door on the left after midnight and find themselves in a much older inn. Your runner waits for them at the far end and shows them back.',
    'Someone knocks from the wrong side of a door marked THIRTEEN. “Would it be possible to have the boots back before morning?” There is no room thirteen on this floor.'],
  market:['Price the morning dew',3,4,'ink','guile',
    'You tell the dew merchants how many drops to a penny. Your runner catches the drops on a whisker and tells you, with a shake of the head, how many will last till noon.',
    'The linen buyer has thirteen invoices from the Fox and Firkin, all for one pair of sheets. “They send the same money back. Watch.” A bent penny runs along the table and jumps into the till.'],
  quay:['Find a passenger’s nerve',2,1,'fish','heart',
    'There is always somebody on the landing trying for the fourth time to get on a boat. You take a hand. A familiar steps boldly across the gap. Another pair of feet follows.',
    'A girl sits on the landing with a carpet bag. She has been taking the night boat home to an inn for as long as she can remember. “The one with my boots outside. The one with the long landing.”'],
  ruin:['Dust the old banners',1,3,'cloth','lore',
    'You hold the ladder and count the shields as the dust comes down. When the wind lifts the banners there is a moment of confusion over which side actually won.',
    'The crest of the vanished company shows a bed with a girl asleep in it. At the foot a fox and a little firkin. The captain has written the girl’s name on the hem. Linn.'],
  free:['Count the city lights',1,0,'oil','lore',
    'One runner to each staircase. On the last landing you turn and take down the numbers as the lamplighters call them out. The sky over the wharf is getting very pale.',
    'An entire floor lights up on the old hotel opposite. Look again. There is only one light, in a narrow window on the right. Somebody is combing out very long hair.'],
  spire:['Fold the city washing',5,1,'cloth','craft',
    'The sheets come over the parapet from three directions at once. You have to fold them in the air to keep them off the ground. A small helper on the far end makes all the difference.',
    'A pillowcase goes round a second time. Embroidered on it with great care are the words “Please let me wake in the right bed.”'],
  ink:['Read the high water line',4,4,'ink','lore',
    'The tide leaves messages too small for the human eye. You learn to read from the way your runner inclines its head, syllable by syllable, to the sand.',
    'A message left by a girl with a carpet bag. “My own room has forgotten where it belongs. If you find me first, ask the desk to send it on.”'],
  veil:['Turn down the curtains',5,5,'mothDust','heart',
    'Half the shopkeepers want the street to themselves by nightfall. You take a hem each. The sound of thirty bolts sliding home goes up the street like a horse at a gallop.',
    'Right at the back of a curtain a door opens on a clean little room, bare of guests. The boots in the hall are still wet from the river. Then the curtain folds.'],
  high:['Shake out the weather',4,0,'salt','wild',
    'The porters bring frozen tents to a circle of stones. The two of you beat them gently till the snow comes off in one whole roof and melts into little silver coins.',
    'A door stands alone on the ice, one tall brass figure and one short one screwed to it. 13. A streak of greasy red, the smell of a landing lamp.'],
  clock:['Thread the station watches',3,3,'ore','craft',
    'You sort the long hands. A little foot keeps the short ones from slipping away. By the time you finish, all the watches are telling different, locally correct times.',
    'Somebody has been buying a ticket every evening for a room. “Single or return?” asks the guard. The great blank in the queue would like a single.']
}
const score=(p,a,b)=>Number(row(p)===a)+Number(note(p)===b)
function best(c,needs){
  const ps=party(c.f).filter(p=>!fatigue(c,p))
  return ps.sort((a,b)=>score(b,...needs)-score(a,...needs)||b.rank-a.rank)[0]
}
export function modify(c){
  if(!c.f.work||c.f.ring)return
  return a=>{
    if(!Object.hasOwn(daily,a.id))return
    const pair=daily[a.id],p=best(c,pair)
    if(!p||!score(p,...pair))return
    a.hours=Math.max(1,a.hours-1)
    a.hint+=' '+p.name+' helps for 2 extra coin, then sleeps for 3h.'
  }
}
export function after(c,a){
  if(!c.f.work||c.f.ring||!Object.hasOwn(daily,a.id))return
  // Use the start of the job. A sleeping runner may have woken in the meantime.
  const pair=daily[a.id],p=party(c.f).filter(p=>p.sleep<=c.hour-a.hours).sort((a,b)=>score(b,...pair)-score(a,...pair)||b.rank-a.rank)[0]
  if(!p||!score(p,...pair))return
  p.sleep=c.hour+3;c.give('coin',2);learn(c,p,1);c.f.labours++
  c.log(p.name+' takes half the load. The foreman pays your runner two extra coin.')
}
export const count=f=>Object.keys(f.visits).length
const qualifies=f=>count(f)>=4&&f.visits.quay&&f.visits.inn
export function dispatchLead(f){
  if(!f.work||f.guest)return ''
  if(qualifies(f))return 'Tell Mo what you know about room thirteen at the Velvet Border.'
  return 'Day cart · '+count(f)+'/4 addresses. Include the Fox and Firkin and Orr Ferry. The routes are at Moth House.'
}
export function street(c,add){
  const f=c.f
  // Linn keeps her home after the day cart is parked. Old room choices
  // unlock the same services without playing the appointments again.
  if(f.guest==='inn'&&c.at==='inn'&&f.roomDay!==c.day&&party(f).some(p=>fatigue(c,p))){
    add('keys','Borrow Linn’s key to room thirteen',{hours:0,group:'Moth House',hint:'Wake your whole travelling team immediately. Once a day.'},()=>{
      f.roomDay=c.day
      for(const p of party(f))p.sleep=c.hour
      c.log('You hardly have time to close the door. Someone is rattling the handle from the inside. The bed has been slept in right down to the ticking and every one of them wants breakfast.')
    })
  }
  if(f.guest==='boat'&&['quay','veil'].includes(c.at)){
    const dest=c.at==='quay'?'veil':'quay'
    add('berth','Take Linn’s ferry to '+c.place(dest).name,{group:'Travel',hours:1,hint:'A bunk in room thirteen. Free passage in either direction.'},()=>{
      c.move(dest)
      c.log(dest==='veil'?'Linn pulls the counterpane up to your chin. When she turns it down again the far edge of the blanket is hanging in Mo’s window.':'Water runs down the wallpaper in small, quick waves. By the time the room draws up at the steps the pattern is swimming with perch.')
    })
  }
  if(!f.work||f.ring)return
  const d=dispatch[c.at]
  if(!d)return
  const [label,a,b,item,skill,work,tip]=d
  const p=best(c,[a,b]),n=p?score(p,a,b):0
  add('shift',label,{hours:3-n,group:'Moth House',disabled:p?'':'All team members asleep',
    hint:(p?p.name+' · ':'')+(n+1)+' '+c.item(item).name+', 3 coin. Faster with '+frames[a]+' or '+hearts[b]+'. Runner rests 4h.'},()=>{
    f.labours++;p.sleep=c.hour+3-n+4;learn(c,p,1+n)
    c.give('coin',3);c.give(item,n+1);c.xp(skill,2);c.log(work)
    if(!f.visits[c.at]){
      f.visits[c.at]=true;c.log(tip)
      if(qualifies(f)&&!f.guest)c.log('It is time to ask Mo about room thirteen.')
      if(count(f)===10){c.give('mothHour');c.mark('round','Made every stop on the day cart')}
    }
  })
}
export function cartScene(c){
  const f=c.f
  if(f.page==='guest')return '“Linn was the first child in the lodging house,” says Mo. “Parents slept by day after working on the ferry. She used to come here with their boots for me to mend. When the Reversal came she and the room were on different sides of the curtain.”\n\nThere’s room for a little door under the stairs. There’s also a narrow berth on the ferry if somebody will stand surety for the new passenger.'
  return (f.work?'On duty. ':'Off duty. ')+'Put your team on the day cart to help with Brackenford day work and take special jobs on the road. The best awake runner goes first. Matching a frame or heart speeds the job.\n\n'+
    'Baking (Newt / Coal), spinning (Moth / Moss), wood (Hound / Moss), bog mint (Mouse / Rain), salt (Tortoise / Sun), oil (Kite / Glass), ore (Mouse / Night). Each match saves an hour and earns 2 coin.\n\n'+
    (f.guest?f.guest==='inn'?'Linn can wake your team once a day at the Fox and Firkin.':'Linn ferries you between Orr Ferry and the Velvet Border.':count(f)+' special stops visited. Visit four, including the inn and ferry, to follow the missing room.')
}
export function cart(c,add) {
  const f=c.f
  if(f.page==='guest'){
    for(const [id,label,cost,text]of [
      ['inn','Build the door under the stairs',{wood:1},'The handle turns under your hand. A little room comes running over the hills on four straight bed legs. You help it fold itself into the space under the stairs. By morning Linn is taking bookings in ink at a desk not much bigger than a box of matches.'],
      ['boat','Buy Linn a berth',{coin:6},'The room floats beautifully. In the beginning Linn has to lean far out of the window to steer it, but a boy from the boatyard makes her a wheel that turns at the foot of the bed. The night ferry gets a sleeping compartment.']
    ])add('guest'+id,label,{hours:3,cost,hint:'Permanent. Take a folded hour. '+(id==='inn'?'Wake your whole team instantly at the Fox once a day.':'Free one-hour crossing between Orr Ferry and the Velvet Border.')},()=>{
      f.guest=id;show(f,'cart');c.give('mothHour');c.mark('room','Found a home for room thirteen');c.log(text)
    })
    return
  }
  add('duty',f.work?'Get off the day cart':'Ride the day cart',{hours:0,hint:'Toggle help on the roads. Return here to switch it off.'},()=>{
    f.work=!f.work;c.log(f.work?'The driver hooks a little seat over the rail for each of your runners.':'You leave the wicker seats stacked by the door.')
  })
  if(qualifies(f)&&!f.guest)option(c,add,'guest','Ask after the girl on the ferry','guest')
  Object.entries(dispatch).forEach(([id,[label,a,b,, , ,tip]],j)=>{
    add('job'+id,c.place(id).name+(f.visits[id]?' · visited':''),{hours:0,group:j<5?'Town calls':'Road calls',hint:label+' · '+frames[a]+' / '+hearts[b]},()=>{
      c.log(f.visits[id]?tip:label+'. Go to '+c.place(id).name+' on duty with an awake familiar. '+frames[a]+' and '+hearts[b]+' suit the work.')
    })
  })
}

