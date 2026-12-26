// The three votes persist as strings in f.laws. Never revoke a law
// through a replay. Echo, undelivered testimony and appeals are local to
// the current hearing. The opposition does exactly what it advertises.
const names=['Pella','Hearn','Gell','Timber','Winnie','Crump']
const wards=['kitchens','heirs','lamp shop','porters','school','mutual']
const letters='ABCDEF'
const at=i=>letters[i]+' '+names[i]
const signed=n=>n>0?'+'+n:String(n)
const count=a=>a.filter(x=>x>0).length
const wheel=(i,d)=>(i+d+6)%6
const bills={
  list:{
    name:'Publish the roll',must:1,base:[1,-1,0,1,1,-1],attack:'BFEA',
    offer:'Every survivor can reclaim a name and a birth date. Hearn must agree to write to the heirs. Free travel papers grant a speech charm.',
    retort:['“And what do I say to my two sisters? Mother requires her bed back?”','“We have paid the death benefit once. There won’t be another.”','“Some children have given themselves perfectly good names.”','“I know a man on that roll who would rather drown.”'],
    outcome:'They post the list in the district of the paper mills. By noon there are already additions in the margins. Somebody has drawn an arrow to Gell and written MOTHER OF FIVE NOW.'
  },
  masks:{
    name:'Register by household signs',must:0,base:[0,1,-1,0,1,0],attack:'ACDB',
    offer:'Accept new identities by a show of hands. Pella holds the secret register. Get a signet that hides a traveller.',
    retort:['“And the next keeper? How long can one honest person live?”','“I have promised to find a man by his name.”','“Try collecting back pay under the sign of the cow.”','“I would like to know who expects me to share my bed.”'],
    outcome:'One by one people take a block from the pattern box. The old married couple from the bakery choose the same sign and then sit on the step in the sunshine looking at the prints of it on their wrists.'
  },
  shares:{
    name:'Divide the works into shares',must:3,base:[0,0,1,-1,1,-1],attack:'DFBD',
    offer:'Every worker gets a saleable share. Timber must find the first buyers. Future runs pay a dividend per three charges delivered.',
    retort:['“I won’t send a boy to the Exchange with a house in his pocket.”','“The money will go on supper.”','“Does a plaintiff count as a worker? Mother always said I had a job for life.”','“Six of us are already in debt to the same man.”'],
    outcome:'The first transaction is between two sisters. One wants a house. The other has a house and wants a lathe. By the end of the day a man of twenty owns most of the works and a street full of people own their own beds.'
  },
  pension:{
    name:'Pay into the burial mutual',must:5,base:[1,-1,0,0,1,-1],attack:'FBCE',
    offer:'Give an income to both households, above and below. Crump has to sign. Draw a ration of iron per four letters delivered hereafter.',
    retort:['“I set the figures myself. If you all live I am ruined.”','“A penny on the pound? We could sell the roof for more.”','“The stamp costs half a penny. Better to take turns being hungry.”','“I want a school desk now, not an armchair in fifty years.”'],
    outcome:'Crump invents a new kind of death on paper. It falls on the day the family’s last child starts work and triggers a small perpetual pension. The first to die this way are invited to a party.'
  },
  stairs:{
    name:'Cut a public stair',must:4,base:[0,1,-1,1,-1,0],attack:'EAEC',
    offer:'Open Neverday to everyone. Winnie must bring the children out first. The surface gets a brass riding pony.',
    retort:['“Will you promise me there is a top?”','“One pick through the pear roots and we lose the crop.”','“And when we are up there, where do we all sleep?”','“I have seen the plans. We should buy coffins by the hundred.”'],
    outcome:'The children emerge in a snow of white stone. Halfway up the stairs the mountain begins giving back the sound of their feet, and the noise of a hundred children becomes the noise of an army.'
  },
  doors:{
    name:'Keep the town under its own key',must:2,base:[1,0,-1,0,0,1],attack:'CDAC',
    offer:'Guarantee the town’s independence. Gell keeps the gates. The cage can put you through to the Lantern Sea.',
    retort:['“How long before we start charging one another to go out?”','“A door for everybody is a door through which anybody might come in.”','“And under whose key do we keep the fruit?”','“I remember what it was like to lose the first key.”'],
    outcome:'Gell has keys cut for the whole town. The last is put on a very long cord and pushed through the hole in the kitchen roof. Anyone who knows what to pull can let themselves in.'
  }
}
const phases=[['list','masks'],['shares','pension'],['stairs','doors']]
const tools={
  plead:['Plead','+3 here',1],
  spread:['Open the fan','+1 here and both neighbours',2],
  echo:['Sound both horns','+2 here and opposite',1],
  seal:['Call a recorded vote','+1 here and protect from objections',1]
}
export const civic=()=>({laws:[],vote:null,witness:[],talk:[],dividend:0,relief:0,supper:false})
function benches(f,b){
  const scores=[...b.base]
  for(const i of f.witness)scores[i]++
  scores[{Nim:0,registrar:1,alone:4}[f.delegate]]++
  if(f.laws.includes('list'))scores[2]++
  if(f.laws.includes('masks'))scores[0]++
  if(f.laws.includes('shares'))scores[3]++
  if(f.laws.includes('pension'))scores[5]++
  return scores
}
function seats(a,must){return a.map((x,i)=>at(i)+(i===must?'*':'')+' '+signed(x)).join(' · ')}
function win(a,b){return count(a)>=4&&a[b.must]>0}
function oppose(v,b){return letters.indexOf(b.attack[v.turn])}
function preview(v,b,i,move){
  const a=[...v.s],enemy=oppose(v,b)
  a[i]+=move==='plead'?3:move==='echo'?2:1
  if(move==='spread'){a[wheel(i,-1)]++;a[wheel(i,1)]++}
  if(move==='echo')a[wheel(i,3)]+=2
  const seal=move==='seal'?i:v.seal
  if(seal!==enemy)a[enemy]-=2
  return {a,seal}
}
const record=f=>f.laws.map(k=>bills[k].name).join(' · ')
export function chamber(c){
  const f=c.f,v=f.vote
  if(!v)return f.laws.length===3?'Charter · '+record(f)+'. The square is full of people arguing over the spelling. Visit Bright Square for the reckoning.':
    'Article '+(f.laws.length+1)+' of 3. Each successful vote settles one article for good. Hear the neighbours in Bright Square to win allies.\n\n'+phases[f.laws.length].map(k=>bills[k].name+' · '+seats(benches(f,bills[k]),bills[k].must)).join('\n')+'\n\nFour positive seats including the signer (*) after four speeches. The table wraps F to A. Each objection takes 2 after your speech.'
  const b=bills[v.k],o=oppose(v,b)
  return b.name+' · speech '+(v.turn+1)+'/4. Need four positive seats including '+at(b.must)+'*. Now '+count(v.s)+'.\n\n'+seats(v.s,b.must)+(v.seal>=0?' · protected '+letters[v.seal]:'')+'\n\n'+at(o)+' · '+b.retort[v.turn]+' '+(v.seal===o?'Protected.':'−2 after your speech.')+' Objections left · '+b.attack.slice(v.turn).split('').join(' → ')+'.\n\n'+(v.move?tools[v.move][1]+'. Hints include the objection.':'Choose a pipe, then a seat. F touches A.')
}
function ratify(c,b,k){
  const f=c.f
  f.laws.push(k);c.xp('heart',2);c.mark(k,b.name+' in Neverday')
  if(k==='list')c.give('foundryPass')
  if(k==='masks')c.give('foundrySeal')
  if(k==='stairs')c.give('foundryCob')
  c.log(b.outcome)
  if(f.laws.length===3)c.mark('charter','Gave Neverday a charter of its own')
}
export function session(c,add){
  const f=c.f,v=f.vote
  if(!v){
    if(f.laws.length===3)return
    for(const k of phases[f.laws.length]){
      const b=bills[k]
      add(k,b.name,{hint:b.offer+' Objections · '+b.attack+'.'},()=>{
        f.vote={k,s:benches(f,b),turn:0,seal:-1,used:{},move:''}
        c.log('A brass flower opens in the centre of the table. Six flared pipes point to the seats. “Try not to shout,” says Winnie. “It tickles.”')
      })
    }
    return
  }
  const b=bills[v.k]
  if(!v.move){
    for(const [id,[name,hint,max]] of Object.entries(tools)){
      const n=max-(v.used[id]||0)
      if(n)add(id,name+' · '+n+' left',{hours:0,hint},()=>{v.move=id;c.log(hint+'. Aim the pipe.')})
    }
  }else{
    for(let i=0;i<(v.move==='echo'?3:6);i++){
      const {a,seal}=preview(v,b,i,v.move)
      add('seat'+i,at(i)+(v.move==='echo'?' and '+at(i+3):''),{hours:0,hint:seats(a,b.must)+' · '+count(a)+' yes'+(v.turn===3?(win(a,b)?' · passes permanently':' · fails'):'')},()=>{
        v.s=a;v.seal=seal;v.used[v.move]=(v.used[v.move]||0)+1;v.move='';v.turn++
        c.log(seats(a,b.must)+' · '+count(a)+' in favour.')
        if(v.turn===4){
          f.vote=null
          if(win(a,b))ratify(c,b,v.k)
          else c.log('The resolution falls. The next sitting can hear either proposal again. Witnesses in Bright Square each help one seat.')
        }
      })
    }
    add('change','Change pipes',{hours:0},()=>{v.move='';c.log('A curl of breath comes back out of the pipe.')})
  }
  add('withdraw','Withdraw this proposal',{hours:0,hint:'Start this article again. Keep settled articles.'},()=>{f.vote=null;c.log('The flower folds. Someone under the table puts a little more water in the vase.')})
}

const witnesses=[
  ['Mend the pepper mill','Pella grinds a little pepper onto the back of her hand. “Nim’s taken to sitting with her back to the door now, I suppose?” You ask how she knows. “Because I have.”','Pella scatters pepper on the floor and waits. Nim sneezes from the other end of the street. They had a signal once for getting out of church.',c=>c.f.delegate==='Nim'||c.f.stock.R,'Nim or one spring in the bins, kept.'],
  ['Hear the heirs','“When I was nine I got a silver whistle for the death of my father. You can have it back. I blew all the notes out of it.” Hearn takes you round the yard where they were measured for black suits.','Hearn places two ledgers together. The names of the bereaved are in larger type than the names of the deceased. He works out how much it will cost to reverse that.',c=>c.f.delegate==='registrar'||c.f.orders.length||c.rank('heart')>=3,'Registrar, one outside order or heart 3.'],
  ['Count the lamps','Gell has kept the wick ends on a thread since the first night. There is enough here to reach the surface, with a little left over for a bow.','You take the other end and walk with her. Twice on the way up she stops to put a broken knot back together.',c=>c.f.lit>=6,'Deliver six lit windows to E.'],
  ['Walk the platform','Timber is so called because of the noise he makes when he falls. He shows you a bruise on the back of his thigh in the shape of a tram ticket.','You demonstrate a joined arrival. Timber steps through the gate between the wagons without a scratch. He puts the ticket away for good.',c=>c.f.meet,'Deliver returns and letters on the same pulse.'],
  ['Teach Beam a trick','Winnie teaches a correspondence course in geography. Her six children have been across the world so many times that they know all the names of the rivers and none of the sounds.','Beam draws a perfect circle in chalk. Winnie labels it “The World”. Then an impatient little girl pulls at the chalk to put in the river Orr.',c=>c.f.delegate==='alone'||c.f.mail>=6,'Come alone or deliver six letters.'],
  ['Audit the funeral fund','Crump shows you the place where he has scraped the names off the memorial to make room for more. One of them was his own. “At least I won’t owe the band another penny.”','You cast a neat little relief of the old name. A private resurrection. He makes you promise to come to the next funeral.',c=>c.f.trials.length||c.rank('lore')>=4,'Pass any masters’ proof or reach lore 4.']
]
export function visit(c,add){
  const f=c.f
  for(const [i,[label,text,end,can,hint]] of witnesses.entries()){
    if(f.witness.includes(i))continue
    const seen=f.talk.includes(i)
    add('call'+i,at(i)+' · '+(seen?label:wards[i]),{group:'Neighbours',hours:seen?1:0,hint:(seen?'':label+' on a second visit. ')+'+1 on future votes. '+hint,disabled:seen&&!can(c)?hint:''},()=>{
      if(!seen){f.talk.push(i);c.log(text)}
      else {f.witness.push(i);c.xp('heart');c.log(end+' '+names[i]+' will back you at the table.')}
    })
  }
  // Beam's two circular walks. The dog on the live ring runs after the
  // brass team. A basket belongs to a room, even if the tenant changes.
  if(f.supper&&!f.dog&&f.house.basket==null){
    const ready=f.delegate==='alone'||f.witness.includes(4)
    const disabled=ready?'':'Teach Beam a trick with Winnie first.'
    add('postdog','Use Beam’s ticket for the brass stable',{group:'A home for Beam',disabled,hint:'Permanent. Walk one stop per pulse, carrying one spare letter from E to A. Only on the live ring.'},()=>{
      f.dog={name:'Beam',at:'A',dir:1,route:'E',gear:'F',load:'',n:0}
      c.mark('kennel','Found Beam a home with the brass ponies')
      c.log('Pella ties the ticket to his collar. At the stable the old man throws him a floating stick. Eight miles later a wet dog drops it on his foot, along with three invitations to dinner. They go to all three.')
    })
    add('housedog','Give Beam the run of the Crooked Rooms',{group:'A home for Beam',disabled,hint:'Permanent. Move his basket for warmth and one neighbour in its room. Collect a loaf with each period of rent.'},()=>{
      f.house.basket=0
      c.mark('kennel','Found Beam a home in the Crooked Rooms')
      c.log('He goes from door to door in order and returns to the first just as the toast is coming up. By the second round everyone has a hand dangling out of bed at the proper height.')
    })
  }
  if(f.laws.includes('doors'))add('sea','Take Gell’s gate to the Lantern Sea',{hint:'One way. Return through the Ninth Borough.'},()=>{c.move('under');c.log('You come out between two dripping roots. Your shadow trails off into deep water.')})
  if(f.laws.length===3&&!c.done('foundry:supper'))add('supper','Share the first charter supper',{hint:'Find out what became of the two households.'},()=>{
    const has=k=>f.laws.includes(k)
    c.mark('supper','Sat between Nim and Pella at the charter supper')
    f.supper=true;c.give('coin',15)
    c.log((f.delegate==='Nim'?'Nim has given up pretending to have taken a lover. Pella, who did, has introduced her. The three of them take a long time over the chairs.':
      f.delegate==='alone'?'Nim comes to the door after dark. Beam, who recognises the sound of her feet, ruins the surprise by running headlong into a wall.':
      'The registrar has married Nim and Pella again for a fee of one pear. He says the first marriage is still good; they can take their pick of anniversaries.')+
      '\n\n'+(has('list')?'The post brings a sack of family photographs from above. They go round the table, face up.':'The post comes by household signs. Beam follows the envelope with the cat on it round the room.')+' '+
      (has('shares')?'The new owner of the works has sent an enormous silver pie dish and nothing to go in it.':'Crump walks around collecting everyone’s bar bills to put through the mutual as funeral expenses.')+
      '\n\n'+(has('stairs')?'In the morning Pella and Nim go back up to the foundry for a week. “There are things,” Pella says, “that I would like you to show me twice.”':'In the morning Nim goes home to fetch her things. Pella sits in the kitchen with her feet on the roof of the cage until she feels it move.')+' You find your last fifteen coin of back pay under the plate.\n\nBeside it lies a ticket and a square of blanket. “For Beam,” says Winnie. “I know two places where he could walk in circles all day.”')
  })
}
