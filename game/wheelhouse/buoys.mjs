// Odd berths are persistent rescues. Guests ride in the manifest until the
// sixth bell or a voluntary docking at zero. A failed crossing rewinds them.
export const ports=['Steps','Marra','Windlass','Twins','Reef','Ginger','Prize','Piper','Mail','Cal','Eatery','Articles']
export const missing=[1,3,5,7,9,11]
export const cargo=n=>n.hold.reduce((s,r)=>s+r.space,0)
export const loaded=(f,i)=>f.saved.includes(i)||f.night?.hold.some(x=>x.id===i)
export const list=a=>a.length?a.map(i=>ports[i]).join(', '):'none'
export function spot(f,i){
  return i+' '+(loaded(f,i)?'Lamp':ports[i])
}
const home={
  1:'Marra comes up through the carpet right beside the pianist. “Don’t you stop on my account.” She spends her first hour of daylight hanging a second steering rope.',
  3:'A boy and a girl in the same enormous coat. Both are seven. Their baby sister comes to collect them in a sailor’s collar, a hand taller than either. The three begin an intense comparison of shoes.',
  5:'Ginger invents a new method of drying off which involves precisely one clean customer per turn. The whole first row buys him a meat pie.',
  7:'The piper is the clapper of a bell. Once it warms up it sings in chords. The words are the things people were about to say to one another just before the Prize went down.',
  9:'A woman in a salt-stiff uniform steps down onto the boards. Vale stares at her. “You’d be young enough to be my daughter now,” he says. Cal catches him by the ears and kisses him.',
  11:'A proposition signed by the owners. “If our vessel passes this room under its own sail before six bells she is to be quit of all debts and liens.” The paper is dry. The signature at the bottom is still wet.'
}
export const benefits={
  1:'One more steering rope per shift.',
  3:'See the first card of every shift.',
  5:'Ginger brings 1 shell after the first losing hand.',
  7:'Once per shift, put the current card at the bottom.',
  9:'A third berth for every shift.',
  11:'With two other rescues, call in the original wager at 6.'
}
const shore={
  1:'A woman wearing a hammer on a string beats a slow tattoo underneath a sealed hatch. “Quarter turn on the square pin,” she calls. “Or lift it straight off if you fancy yourself.”',
  3:'Two children occupy the high seat of a drowned cart. They refuse to get in separately. The girl points at your spare oilskins. “That would make a tent.”',
  5:'A wet dog sits on a floating front door under a brass plate marked MASTER CAL. He won’t leave the door unguarded.',
  7:'Something whistles from a split buoy. The last winner could hear it too. A silver tongue sticks out through the crack. It seems to want the sound of applause.',
  9:'“They paid me to go down with her,” the captain says. “My dog, on the other hand, I think would be within his rights to leave.” She can hear the tables above you.',
  11:'The articles of wager lie under a foot of clear water inside an iron strongbox. You could take the whole thing or make a rubbing through the glass.'
}
export function welcome(c,n){
  const f=c.f
  for(const {id} of n.hold){
    f.saved.push(id)
    c.log(home[id]+' '+benefits[id])
    c.mark('save'+id,'Brought '+ports[id]+' out of the wake of the Prize')
    c.xp(id===11||id===7?'lore':'heart',2)
    if(id===1)c.give('wheelhouseLead')
    if(id===7)c.give('wheelhousePipe')
    if(id===9)c.give('wheelhouseSeal')
  }
  if(f.saved.length===6&&c.mark('safe','Cleared every odd buoy of the Prize')){
    c.give('wheelhouseBell')
    c.log('At the change of the watch, the rescued stand on the steps and call the names of their companions. Even the dog gets a turn. A bronze bell comes up in your palm.')
  }
}
export function landing(c,i){
  const f=c.f,n=f.night
  n.at=i
  n.phase='sail'
  n.reverse=false;n.guard=false;n.peek=false;n.rotates=0
  if(loaded(f,i)){
    n.bank++
    c.log('A little shore lamp burns where you found '+ports[i]+'. The keeper tips you a shell.')
  }else if(missing.includes(i)){
    n.phase='rescue'
    c.log(shore[i])
    return
  }else if(i===0){
    c.log('The carpet stirs just above you. You can moor early with your passengers.')
  }else if(i===2){
    n.ropes++
    c.log('A windlass coughs out a spare steering rope.')
  }else if(i===4){
    n.bank-=2
    c.log('Two shells to the wreckers or they’ll have the bottom out of you.')
  }else if(i===6){
    if(f.saved.includes(11)&&f.saved.length>=3&&!f.claim&&!n.bond){
      n.phase='claim'
      c.log('The Prize. Every man at the rail is holding a betting slip against the ship’s arrival. Even the owner.')
      return
    }
    n.bank+=2
    c.log(f.claim?'The quartermaster of the Prize empties two shells into your cap.':'The Prize heels away from the oars. Two shells spin through the spray. Find the articles at 11 and save two others to board her.')
  }else if(i===8){
    n.mail+=2
    c.log('The mail is dry inside its pigskin sleeve. Worth 2 coin on safe return.')
  }else if(i===10){
    n.guardLeft++
    c.log('Brick has a plate of eels and can stand one more loss.')
  }
}
export function rescueText(f){
  const n=f.night
  if(n.phase==='rescue')return shore[n.at]+'\n\nIf brought home · '+benefits[n.at]
  return 'The owner shouts, “She won’t make it. Look at her!”\n\nYou have the articles. Stand surety for her now to open the original wager at the counting room. It will cost four shells from the float. You must still get home solvent.'
}
export function rescue(c,add){
  const f=c.f,n=f.night,i=n.at,room=n.cap-cargo(n)
  const accept=(id,text,space,opts={})=>add(id,text,{hours:0,hint:space+' berth'+(space===1?'':'s')+'. '+(opts.fee?'Costs '+opts.fee+' shells. ':'')+benefits[i],cost:opts.cost,
    disabled:space>room?'Need '+space+' open berths.':opts.fee>=n.bank?'Keep at least one shell.':''},()=>{
    n.hold.push({id:i,space})
    n.bank-=opts.fee||0
    n.phase='sail'
    c.log(ports[i]+' aboard. Keep a positive float to bring them home.')
  })
  if(n.phase==='claim'){
    add('surety','Stand surety · 4 shells',{hours:0,disabled:n.bank<=4?'Keep one shell.':''},()=>{
      n.bank-=4;n.bond=true;n.phase='sail'
      c.log('The men turn their slips over and write your name on the back.')
    })
  }else if(i===1){
    accept('pin','Borrow the square spanner',1,{fee:2})
    if(c.rank('craft')>=3||c.trait('might')>=2||c.state.bag.wheelRatchet)accept('pry','Pry the hatch open',1)
  }else if(i===3){
    accept('pair','Give up both bunks',2)
    accept('tent','Sew a tent over the bow',1,{cost:{cloth:1}})
  }else if(i===5){
    if(loaded(f,9)||c.rank('wild')>=3)accept('whistle','Whistle the change of guard',0)
    accept('lure','Offer a crust',0,{cost:{bread:1}})
    accept('pie','Order a galley pie',0,{fee:2})
  }else if(i===7){
    if(!n.won||c.rank('heart')>=3)accept('cheer','Echo the cheers of the crowd',1)
    else accept('bravo','Pay the gallery to applaud',1,{fee:3})
  }else if(i===9){
    if(loaded(f,5)||loaded(f,11))accept('callCal','Relieve the captain of duty',1)
    else accept('bondCal','Buy out the captain’s bond',1,{fee:5})
  }else if(i===11){
    accept('chest','Haul up the box',2)
    accept('copy','Take a rubbing',0,{cost:{ink:1}})
  }
  add('passBy','Move on without stopping',{hours:0,hint:'You can try again on another visit.'},()=>{
    n.phase='sail'
    c.log('Your oars catch the light for a moment.')
  })
}

