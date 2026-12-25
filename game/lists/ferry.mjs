export const rivals={
  rook:{
    name:'Tess Rook',style:'Boat hook and dirk',goal:3,start:1,
    pattern:'heave butt turn mill back dart arch rest',
    intro:'Tess sets a foot on each gunwale and waits for the boards to stop rocking. “I have a job on the ferry,” she says. “If I lose it, are you offering me another one?” She has wrapped her good hand in a wet rag for grip.',
  },
  reeve:{
    name:'The deputy reeve',style:'City method',goal:4,start:2,
    pattern:'cut turn arch toll heave thorn mill rest',
    intro:'He has an old cavalryman’s habit of leaning to one side as if to keep you clear of his horse. The stewards set down their slates. One of them takes out a clean handkerchief.',
  },
  hal:{
    name:'Hal at the hayrick',style:'Tenant’s flail',goal:4,start:0,
    pattern:'butt mill slip thorn heave turn arch rest',
    intro:'A man in his fifties with a jointed length of ash. “The old one lets me stack here. I pay him a groat every Candlemas. You show me where the lease says he can’t.”',
  },
  pyke:{
    name:'Corporal Pyke',style:'Cavalry reserve',goal:5,start:1,
    pattern:'short cut toll staff arch thorn coil rest',
    intro:'She tests the weight of your sword with the toe of her boot. “I’d offer you the left hand,” she says, “but I need it to pull a pension.”',
  },
}
export function stakes(c,d){
  if(!rivals[d.id]||!d.them) return ''
  const guard=Math.max(0,Math.min(5,Math.floor(c.trait('guard'))))
  const harm=Math.max(0,2*d.them-guard)
  return ' '+harm+' harm '+(d.result?'on leaving.':'owed so far.')+(harm>=c.hp?' Fatal at current health.':'')
}
export function finish(c,d){
  const a=c.f.ferry
  c.move('listsLanding')
  if(d.result==='win'){
    c.xp('blade',2)
    a.beaten.push(d.id)
    if(d.id==='hal'||d.id==='pyke') {
      resolveWatch(c,d.id,d.disarmed?'disarm':'force')
    } else {
      a.clear=true
      c.log(d.id==='rook'?'Tess spits river water into the mud. “Make your crossing, then. If anybody asks I’ll tell them how much trouble you were.”':'The deputy goes down hard. A steward runs out with a handkerchief while you turn the capstan. The chain disappears slowly into the water.')
    }
  } else {
    if(d.round>=3&&d.result!=='concede') c.xp('blade')
    c.log('You step back, your arms numb from the impacts. The crowd makes room. You can try again or settle matters another way.')
  }
  if(d.them>0){
    c.log('The bruise is already coming up. Two harm per touch conceded.')
    c.hurt(2*d.them)
  }
}

export const fresh=()=>({open:false,run:0,clear:false,debt:false,pass:false,tarred:false,oar:false,load:[[],[]],side:0,landed:[],beaten:[],closed:false,
  cost:0,judge:'',tests:[],watch:false,case:0,record:[],restored:false,retained:false})
export const items={
  listsPole:{name:'Tess’s ferrypole',tags:'wood pole weapon',slot:'hand',traits:{might:1,sail:2},value:10,desc:'Nine feet of seasoned ash. The ferryman put a notch in it for every person to go overboard.'},
  listsWatch:{name:'Watchman’s half cape',tags:'cloth waterproof',slot:'back',traits:{rain:2,guard:1,blade:1},value:14,desc:'One sleeve to keep the rain off the lantern. One hand free for the sword.'},
  listsWrit:{name:'Joint lease of the riverside',tags:'paper document',slot:'charm',traits:{speech:2,heart:1},value:16,desc:'Names in eight hands. Beside the name of the ninth, a thumbprint.'},
}
const cargo={
  mid:['Anet, midwife',1,'She has a patient across the water. Take her on the first crossing.','A small boy runs up with a lantern and points down a lane. Anet follows at a steady walk, never hurrying when she can help it.'],
  scull:['Tess and her mate',2,'Two strong oars. Once ashore they row back each trip to add two capacity.','Tess and her mate go straight back out with the empty boat. They do it without looking to see if you’re watching.'],
  family:['The Berrys',3,'Grandfather and three children. The first two are too young to walk.','Mr Berry sits on the quay and puts his grandchildren’s shoes in their proper pairs. The eldest has come over wearing one of his.'],
  ren:['Renn the printer',1,'He knows the old river law. Landing him before the third crossing can spare the toll.','Renn opens the packet he has kept tucked under his arm. Clean paper, no more than a quire. He could start again with less.'],
  cutters:['The reed cutters',3,'Five tenants in short coats. Must travel together to carry an injured man.','The men put their burden down on a pile of nets. A woman on the steps calls him a daft old bugger and sits with him until it is light.'],
  grain:['Winter oats',2,'Worth twelve rations to the tenants. Nets six coin and feeds the watch.','A little flour gets out between the stitches. Almost at once the river birds are there to clean it up.'],
  deeds:['Tithe chest',2,'Rent receipts inside can prove right of residence.','The first receipt comes away in flakes. Inside the second bag is a neat stack of stubs, tied up in a twist of yellow wool.'],
  press:['Hand press',3,'With Renn this can circulate a petition in a night.','The machine leaves deep dents in the oak steps. In the morning the boys will tell their friends a horse walked out of the river.'],
}
const people=['mid','scull','family','ren','cutters']
const tide=[0,1,-1,0]
const modes=['even','left bank pulling','right bank pulling','even']
const weight=ids=>ids.reduce((n,k)=>n+cargo[k][1],0)
const has=(a,k)=>a.landed.includes(k)
function trim(c){
  const a=c.f.ferry
  const l=weight(a.load[0]),r=weight(a.load[1]),total=l+r
  const cap=5+2*Number(has(a,'scull'))+Math.min(2,c.trait('haul'))+Number(a.tarred)
  const tolerance=1+Math.min(2,c.trait('sail'))+Number(a.oar)
  const diff=l-r+tide[a.run]+(a.ballast||0)
  const block=total>cap?'Lighten the boat.':Math.abs(diff)>tolerance?'Move weight to the '+(diff>0?'right':'left')+'.':''
  return {cap,l,r,total,tolerance,diff,block}
}
function blocked(a){return (a.run===0||a.run===2)&&!a.clear}
const roll=keys=>keys.map(k=>cargo[k][0]).join(', ')||'empty'
const allPeople=a=>people.every(k=>has(a,k))
const anyLeft=a=>Object.keys(cargo).some(k=>!has(a,k))
const campaigns=[
  ['The hayrick','The gentry who leased out the riverbank have fenced Hal out of the yard he has used for twenty years. They want you to stand by while they have his rick away. Hal is waiting there with a flail.'],
  ['The night carts','At one in the morning two wagons arrive loaded with flour. The driver has paid for a single crossing. The near wheel has left a furrow half a hand deep in the stones and the sacks smell of salt.'],
  ['The last pay packet','Corporal Pyke has come back with a company of seven and pay for six. The pension clerk says he can’t pay a man without a discharge. One of the seven was buried on the way home. His sister would like to know which one of them has his money.'],
]
export function scene(c){
  const a=c.f.ferry
  if(c.f.duel) return 'Finish the bout in the fencing yard before taking charge here.'
  if(!a.open) return 'The gates of the river settlement have been taken off their hinges. At dawn the sheriff takes the land. There is a boat and time for four crossings. The tenants want to save their homes. For the moment they’d settle for getting everyone across.'
  if(a.closed){
    const news=(allPeople(a)?'Everyone arrived.':'Those left behind took the long road to the workhouse.')+' Saved · '+roll(a.landed)+'.'
    if(!a.judge) return news+'\n\nThey are in temporary lodgings for three nights. Prove their tenancy, buy a lease or take a cash settlement. Each piece of evidence counts once. Evidence · '+(a.tests.join(', ')||'none')+'.'
    if(!a.watch) return news+'\n\nA paid vacancy on the river watch. Settle three disputes, by whatever means you can stand behind in court. Complete the crossing first and train with the yard or bring blade 2.'
    if(a.case<3) return campaigns[a.case].join('. ')+'\n\nReports filed · '+(a.record.join(', ')||'none')+'.'
    return 'The new watch board stands under a tiled roof. Your three reports read '+a.record.join(', ')+'. '+(a.restored?'There is a public stair down to the landing.':'One more job is posted. The new landing still needs steps.')
  }
  const {l,r,total,cap,tolerance,diff,block}=trim(c)
  return 'Crossing '+(a.run+1)+'/4 · '+modes[a.run]+'. Load '+total+'/'+cap+'. Balance '+(diff>0?'+':'')+diff+' (allow ±'+tolerance+'). '+(block||'Trim is good.')+
   '\nLeft '+l+' · '+roll(a.load[0])+'\nRight '+r+' · '+roll(a.load[1])+
   '\n\nLoading '+(a.side?'right':'left')+'. Balance is left minus right plus current ('+tide[a.run]+') and ballast ('+(a.ballast||0)+'). Haul adds capacity. Sail widens tolerance. Only a crossing uses a tide.'+
   (blocked(a)?' The barrier is down.':'')+'\nAshore · '+roll(a.landed)+'.'
}
function guard(c,add,enter,id){
  add('challenge'+id,'Fight '+rivals[id].name,{group:'Challenge',hours:0,hint:'Bruising blows. Take 2 harm per touch conceded at the end, even if you concede. You may retry.'},()=>enter(c,id))
}
function barriers(c,add,enter){
  const a=c.f.ferry,first=a.run===0
  guard(c,add,enter,first?'rook':'reeve')
  const price=first?3:6
  add('pay','Pay the crossing fee',{group:'Barrier',cost:{coin:price},hint:'Clear this crossing.'},()=>{
    a.clear=true
    a.cost+=price
    c.log(first?'Tess counts it twice. “I can lose my berth over this.”':'The deputy writes down three coins. The other three go in his purse.')
  })
  if(first){
    add('promise','Guarantee Tess a place',{group:'Barrier',hint:'Take Tess and her mate first. You must fit their two loads aboard.'},()=>{
      a.clear=a.debt=true
      c.log('Tess unties the first line. “Take us with you and I’ll put in for the night watch.”')
    })
  }else{
    const law=has(a,'ren')||c.rank('lore')>=3||c.done('host:compact')
    add('law','Read the exemption',{group:'Barrier',hint:'Renn ashore, lore 3 or the compact with the dead.',disabled:!law?'No one can recall the clause.':''},()=>{
      a.clear=a.pass=true
      c.log('“All tenants removed in the night shall have a crossing at the cost of the lord.” The deputy sends a man to look for the book. You will be a mile away before he finds it.')
    })
    add('ford','Use the drowned ford',{group:'Barrier',hint:'Wild 3, stealth 2 or blade 4. Find or cut a channel through the stakes.',disabled:c.rank('wild')<3&&c.rank('blade')<4&&c.trait('stealth')<2?'Need wild 3, blade 4 or stealth 2.':''},()=>{
      a.clear=true
      c.log('You slip beneath the tow rope and bring the boat through with the water one finger from the gunwale.')
    })
  }
}
function cross(c){
  const a=c.f.ferry
  const group=a.load.flat()
  for(const k of group){
    a.landed.push(k)
    c.log(cargo[k][3])
  }
  a.run++
  a.side=0
  a.ballast=0
  a.load=[[],[]]
  a.clear=false
  a.oar=false
  c.xp('wild',1)
  if(a.run===1&&has(a,'mid')){
    c.mark('midwife','Got Anet to the lying-in room before midnight')
    c.give('herb',3)
    c.log('By the time Tess puts out again a child has been born over the chandlery. His mother sends a parcel of the herbs she grows on the sill.')
  }
  if(a.run===4||!anyLeft(a)){
    a.closed=true
    if(allPeople(a)){
      c.mark('boats','Carried every tenant to safety')
      c.give('listsPole')
      c.log('The last boat noses up against the wall. Tess lays her pole in your hands. You let her do it even though you have no idea what to do with nine feet of ash.')
    } else c.log('Daybreak. The landlord’s groom takes the painter. Those still on the bank have to sign on at the workhouse for the remainder of the month.')
    if(has(a,'grain')) c.give('coin',6)
    if(has(a,'deeds')) a.tests.push('rent stubs')
    if(has(a,'press')&&has(a,'ren')) a.tests.push('petition')
    if(a.pass) a.tests.push('charter')
    c.log('The sheriff’s court sits on Friday. Three independent facts will prove a right of settlement.')
  }
}
function load(c,add){
  const a=c.f.ferry,t=trim(c),aboard=a.load.flat()
  for(const [k,[name,w,hint]] of Object.entries(cargo)) if(!has(a,k)&&!aboard.includes(k)){
    add('load'+k,name+' · '+w,{hours:0,group:'Load '+(a.side?'right':'left'),hint,disabled:t.total+w>t.cap?'Over capacity.':''},()=>{
      a.load[a.side].push(k)
      c.log(name+' on the '+(a.side?'right':'left')+'.')
    })
  }
  add('side','Load on the '+(a.side?'left':'right'),{hours:0,group:'Trim'},()=>{
    a.side=1-a.side
    c.log('You duck under the cross bench to take a turn at the other side.')
  })
  for(const i of [0,1]) if(a.load[i].length) add('unload'+i,'Unload '+cargo[a.load[i].at(-1)][0],{hours:0,group:'Trim'},()=>{
    c.log(cargo[a.load[i].pop()][0]+' back on the bank.')
  })
  if(t.total&&t.total<=3&&t.block&&!a.ballast) add('ballast','Shift the stone ballast',{group:'Trim',hint:'With a light load, centre the boat by hand.'},()=>{
    a.ballast=-t.diff
    c.log('You work the flat stones in the bilge to one side with your heels. The boat settles.')
  })
  if(a.ballast) add('reset','Even out the ballast',{group:'Trim',hours:0},()=>{
    a.ballast=0
    c.log('The stones go back in the middle.')
  })
  if(!a.tarred) add('patch','Patch the freeboard',{group:'Trim',cost:c.rank('craft')>=3?{}:{wood:1},hint:'One more capacity for all crossings. Free at craft 3.'},()=>{
    a.tarred=true
    c.log('An extra strake gives you a hand’s breadth more to play with.')
  })
  if(!a.oar) add('scull','Steer from the bow',{group:'Trim',hint:'One more balance tolerance this crossing. Blade 2, might 1 or a rope.',cost:c.rank('blade')>=2||c.trait('might')>=1?{}:{rope:1}},()=>{
    a.oar=true
    c.log('Tess shifts the long sweep to the bow. “You call the current. I’ll see we miss the piles.”')
  })
  add('cross','Cast off',{group:'Crossing',hours:2,hint:(a.run===3?'Last trip. ':'')+'Cannot recall this load once landed.',
    disabled:blocked(a)?'Clear the barrier.':!t.total?'Load a passenger or freight.':a.run===0&&a.debt&&!aboard.includes('scull')?'You promised to take Tess first.':t.block},()=>cross(c))
}
function court(c,add){
  const a=c.f.ferry
  for(const [k,label,fact,text,cost] of [
    ['oral','Take sworn statements','witnesses','Nine signatures. Mr Berry settles for writing a B and drawing the rest of his name as a stem with two berries on it.',c.rank('heart')>=2?{}:{bread:1}],
    ['trace','Trace the boundaries','survey','The pegs are gone. Their iron sleeves are still in the ground. You put the line back where it belongs.',c.rank('lore')>=2||c.rank('craft')>=2?{}:{coin:2}],
    ['books','Search the river books','levy','The clerk shows you a line for a roof tax the sheriff has collected on these same houses for nine years.',c.trait('speech')>=2||c.rank('guile')>=2?{}:{coin:3}],
  ]) if(!a.tests.includes(fact)) add(k,label,{group:'Court',cost,hours:2,hint:'Prove another fact.'},()=>{
    a.tests.push(fact)
    c.log(text)
  })
  for(const [k,label,text] of [
    ['deeds','Claim the riverside','The sheriff orders the doors put back. Mr Berry asks which of you is going to explain that to the new occupants.'],
    ['lease','Buy the old lease','The new lease has all the same words on it with a blank line for a name. You have Mr Berry fill it in.'],
    ['purse','Take the settlement','The new tenants can stay. Renn divides the money. You get eight coins. He gets a pair of shoes for the printer’s boy.'],
  ]) add('judge'+k,label,{group:'Settlement',hint:k==='purse'?'Eight coin. Give up the riverside.':'Restore joint ownership and receive the lease.',cost:k==='lease'?{coin:8}:{},disabled:k==='deeds'&&a.tests.length<3?'Need three facts.':''},()=>{
    a.judge=k
    c.log(text)
    if(k!=='purse') {c.give('listsWrit');c.mark('deeds','Restored the joint lease of the riverside')}
    else c.give('coin',8)
    c.xp('heart',2)
  })
}
function resolveWatch(c,id,mode){
  const a=c.f.ferry
  const texts={
    law:['Hal gets to keep the rick until Candlemas. He sets a ladder against it at once and begins to fork the hay into a neighbour’s cart.','The tax on salt comes to sixpence. The driver pays it out of the money somebody gave him to bribe you.','The sister gets the packet. The next time you see Pyke she touches the brim of her hat.'],
    force:['The flail comes down in the mud. A bailiff takes the rick to meet the cost of the eviction.','The driver gives up the carts. A week later you see the same sacks with the sheriff’s brand on them.','The sister gets an apology from the pension clerk. Pyke gets a scar. There is no money in the packet.'],
    disarm:['You hand Hal the flail and tell the bailiff to come and get it. They leave him his hay.','','The sword comes away with a brass tally on its guard. There is a name on the tally. Pyke turns the packet over to the sister without a word.'],
    mercy:['You pay for a new stackyard by the water. Hal brings the hay over himself.','The driver has a family in the workhouse. You pay the duty and take the sacks up the bank for him.','The seven names are read out at the barracks. Pyke and the pension clerk make up the pay between them.'],
  }
  c.log(texts[mode][a.case])
  a.record.push(mode)
  a.case++
  c.xp(mode==='law'?'lore':mode==='mercy'?'heart':'blade',1)
  if(a.case===3){
    c.give('coin',has(a,'grain')?12:8)
    c.give('listsWatch')
    c.mark('guard','Completed the night watch at Orchard Steps')
    if(!a.record.includes('force')) c.mark('restraint','Brought all three cases home without confiscation')
    c.log('You hand in the book. The sergeant supplies a dry half cape and a few words about looking after it. Her name is still stitched inside the collar.')
  }
}
function watch(c,add,enter){
  const a=c.f.ferry
  if(!a.watch){
    add('watch','Join the night watch',{group:'Service',hint:'Three cases. A clean disarm can win a better outcome than a conventional victory.',disabled:c.rank('blade')<2&&!Object.keys(c.f.won).length?'Win a yard bout or reach blade 2.':''},()=>{
      a.watch=true
      c.log('A woman in a dry half cape hands over the book of complaints and walks away barefoot to save her shoes.')
    })
    return
  }
  if(a.case===3){
    if(!a.restored) add('steps','Build public steps',{group:'Landing',cost:c.rank('craft')>=4?{wood:1}:{wood:2,iron:1},hint:'Open a footpath to the Cloth Market.'},()=>{
      a.restored=true
      c.give('coin',8)
      c.log('The steps have a rail low enough for the little ones to reach. It is worn to a shine within a week.')
    })
    else add('market','Take the steps to market',{group:'Landing'},()=>{
      c.move('market')
      c.log('Two turns and you are among the cloth stalls.')
    })
    return
  }
  const id=['hal','','pyke'][a.case]
  if(id) guard(c,add,enter,id)
  else add('seizeCart','Impound the wagons',{group:'Watch',hint:'The sheriff will claim the load.'},()=>resolveWatch(c,id,'force'))
  const proof=[c.rank('lore')>=3||c.wears('listsWrit'),c.rank('guile')>=3||c.trait('sight')>=2||c.rank('craft')>=3,c.rank('lore')>=4||c.done('host:peace')][a.case]
  add('investigate',['Read the lease','Weigh the axle','Find the discharge'][a.case],{group:'Watch',disabled:proof?'':['Wear the joint lease or reach lore 3.','Guile 3, craft 3 or sight 2.','Lore 4 or settle the war at court.'][a.case]},()=>resolveWatch(c,id,'law'))
  const pay=a.case===2
  add('settle',['Rent another yard','Pay the duty','Persuade Pyke'][a.case],{group:'Watch',cost:pay?{}:{coin:a.case===1?2:4},disabled:pay&&c.rank('heart')<3&&c.trait('speech')<2?'Heart 3 or speech 2.':''},()=>resolveWatch(c,id,'mercy'))
}
export function actions(c,add,enter){
  const a=c.f.ferry
  if(c.f.duel) return
  if(!a.open){
    add('ferry','Take the ferry for the night',{group:'Orchard Steps',hint:'Four load-outs. Leaving the landing pauses the night.'},()=>{
      a.open=true
      c.log('Tess puts a boot on the rope. “Three coins to clear the post or you take me and my mate.” Beyond her an old man is turning out a child’s coat for the lost match to a mitten.')
    })
  }else if(!a.closed){
    if(blocked(a)) barriers(c,add,enter)
    load(c,add)
  }else if(!a.judge) court(c,add)
  else watch(c,add,enter)
}
export function note(a){
  if(!a.open||a.restored) return ''
  if(!a.closed) return 'Orchard Steps by the ferry · crossing '+(a.run+1)+'/4.'
  if(!a.judge) return 'Orchard Steps · bring three facts to the hearing.'
  return a.case<3?'Orchard Steps · '+a.case+'/3 watch reports.':'Build public steps at the landing.'
}
