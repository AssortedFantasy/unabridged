import {near,names,chart,keys} from './plan.mjs'
// Visitors borrow @. Each stop is a specific wall to sleep by. The player
// chooses a plan after the first night and can host again for the other one.
// A completed plan teaches one reusable practice. One practice runs at a time.
export const visitInit=()=>({guest:'',intent:'',stay:0,lessons:[],rule:'',hosts:0})
const guests={
  h:['Patience','Hall’s daughter has a half-built door on her cart. She sleeps in the cart on the drive over. “Easier than discussing what I ought to call him.”',
    'h','Hall leaves the door wide open all night. In the dark he tells her about a girl he once had who was a beautiful carver. “Not yet,” she whispers. “But I will be.”',
    ['Take on a journeyman','Ht','A boy in a clean shirt comes over the hill. He brings a box of nails sorted by length. “We have no idea how long he’ll last,” says Patience. She has made him a new door.',
      'An extra hand','Hall works anywhere if Tob is present.'],
    ['Make a relief map','Wn','They make it out of wet paper over the hills of the bed. Patience inks the high places. When she peels the map away she is looking down on her father asleep at the bottom of the sea.',
      'High ground','Rooms on the back row count as next to their own work.']],
  n:['Miss Glory','She was the one who signed Nance away when she was twelve. She brings her own chair. “It’s only proper I should provide the means for the entertainment.”',
    'n','“I was twelve,” says Nance. “You were forty. I have reached forty and I still can’t see how you did it.” Miss Glory sits down very carefully.',
    ['Let her listen to the play','Nf','All through the second act she grips Fair’s arm. When the lights come up he has a little row of red marks. She stands up at last. “I have made a great mistake.”',
      'Second bill','Nance prints two inks when she works.'],
    ['Give her the first word','Km','Her voice carries a long way. The dog, who has never cared for public speaking, brings her something to hold in her hand. A very old bone with the teeth marks still in it. She never quite gets to the second word.',
      'House seats','A working printer lets everyone rest beside the Press.']],
  t:['Sapper Bird','A woman in a soldier’s coat has climbed into bed without taking her boots off. “I thought I’d lie down for a minute before he sees me.”',
    't','Two veterans turning a clean bandage over and over between them. “You know I never got to the end of your letter?” says Bird. Tob nods. “I know. I was holding it.”',
    ['Unroll the rest of the bandage','Tc','Tob reads all the way to the last line. “Write again.” That is all it said. “Write again.” The reply is a long time coming, even now.',
      'Field hospital','Each working day at home heals you fully.'],
    ['Ask about the horse','HW','“You had to wash her on the left before the right.” Bird takes an old brush from her pack. “I could never work out who had taught her to count.”',
      'Stable hours','Tob keeps the scent on your wrists fresh for another eight hours each day.']],
  c:['Young Dick','A boy from the sawmill has been standing in the lane all morning with his hands behind his back. He says he has a splinter. A pretty bad one.',
    'c','Cherry gets the splinter out. When she looks up the boy is in tears. “I don’t want to go back.” On his way to work the next morning he gets as far as your door.',
    ['Take him on in the nursery','CW','He learns the Latin for a single blossom and, from it, how to spell his name. You find it on all the tall labels, just at the height of his eyes.',
      'Thinning out','Cherry grows two herbs when she works.'],
    ['Build a model saw','Mh','The little guard is as big as an egg cup. Hall runs his finger over the top of it. “Now I should like to see someone put a hand in there. Go on, try.”',
      'Guards','Workshops no longer disturb Cherry.']],
  m:['The dog warden','A very large gentleman with a small bag of sweets. He asks if there is any official distinction in this house between a good dog and a bad one.',
    'm','By midnight the warden is on the floor on all fours showing Midge exactly what he would like the dog to do. The dog watches the demonstration with his head on one side.',
    ['Arrange a parade','NK','The old man goes before carrying a flag. A line of little dogs follows, each with a basket of eggs for a different house. Most of them arrive.',
      'Early post','The day at home takes six hours.'],
    ['Let the dog choose the lesson','Ft','They spend three days on how to roll in an interesting smell. Tob thinks the warden has the best chance of becoming a dog of anyone he has met.',
      'Warm baskets','Sleeping beside any bedroom, even an empty one, keeps Hall warm.']],
  f:['The Ear','A large envelope. Two train tickets. A man in the rain with his ear held tidily against his head by a length of black ribbon. “I think I may have been the one who asked him first.”',
    'f','They were going to run away. It was arranged, down to the minute. Then the promoter came to the bakehouse and made the two boys an offer they could not refuse.',
    ['Give them a dance','KW','Fair has the slowest feet of any man in the valley. His partner has always known exactly where to stand when they come down.',
      'Bread club','Fair bakes two loaves when he works.'],
    ['Take the train','Mn','The train is a stack of kitchen chairs. The smoke is real. On the far side of the table, in a country they have never seen, two very happy men get off.',
      'A long visit','Friendship grows twice as fast.']],
  p:['Hop','The woman you brought out of Sump Street has come to see the hill. In an oilskin bag under her coat she keeps a very small scale model of a room on a raft.',
    'W','She puts the room in a tub. Even the little weights on the pull cords have been copied. At the first touch it goes right over. “That was what happened to ours.”',
    ['Build a better hull','HM','The floor goes on last. Hop sets it down in the bath. The room rests on the water with the lightness of a closed book.',
      'Double hull','Bo’s rafts carry one more passenger and get one extra stroke.'],
    ['Move the street uphill','KC','She plants a little row of new houses on the slope. Each is just large enough to shelter a young pear tree. Where she found the tiny blue doors you cannot imagine.',
      'Little doors','A bedroom on the front row gives its resident rest anywhere.']]
}
export const visitAvailable=c=>c.f.inn.length>2||c.done('deeds:pilot')
const ready=(c,k)=>k==='p'?c.done('deeds:pilot'):c.f.inn.includes(k)&&c.f.trust[k]>=3
const need=(f,k)=>f.stay===0?guests[k][2]:f.intent?guests[k][+f.intent+4][1][f.stay-1]:''
const findRule=id=>guests[id[0]][+id[1]+4]
export const lesson=f=>f.rule?findRule(f.rule)[3]:'Ordinary hours'
export function guestStatus(f){
  if(!f.guest)return ''
  const k=need(f,f.guest)
  return guests[f.guest][0]+' · '+(k?'your bed beside '+names[k]+(near(f.map,'@',k)?' · ready':''):'choose a visit under Guests')
}
export function visitText(c){
  const f=c.f,k=f.guest
  const n=need(f,k||'p')
  return (k?guestStatus(f)+'\n'+(f.stay===0?guests[k][1]:guests[k][3])+
    (n?'\n\nSpend a day with your room beside '+names[n]+'. You keep the normal benefits of your bed.':'\n\nChoose the next two visits. You can invite them again for the other route.')+'\n\n'+chart(f.map):
    'At trust 3, friends and family come to stay. Lend them your room for three days. Each day put it beside a particular room. There is no rush. When they leave they teach a house rule.')+
    '\n\nRule · '+lesson(f)+(f.rule?' · '+findRule(f.rule)[4]:'')+'. One rule at a time.'
}
export function visitDay(c,lines){
  const f=c.f,k=f.guest
  if(!k)return
  const d=guests[k],n=need(f,k)
  if(!n||!near(f.map,'@',n))return
  if(!f.stay){f.stay=1;lines.push(d[3]+' Choose their next two visits under Guests.');return}
  const track=d[+f.intent+4]
  if(f.stay===1){f.stay=2;lines.push(d[0]+' has been to '+names[n]+'. Next · '+names[need(f,k)]+'.');return}
  const id=k+f.intent
  if(!f.lessons.includes(id)){f.lessons.push(id);c.xp('heart',2)}
  else c.give('coin',3)
  lines.push(track[2]+' House rule learned · '+track[3]+'. Turn it on under Guests.')
  f.hosts++;f.guest='';f.stay=0;f.intent=''
  if(keys.every(v=>f.lessons.some(s=>s[0]===v)))c.mark('host','A guest for every bed at the Crooked End')
  if(f.lessons.includes('p0'))c.mark('hull','Built a better boat with Hop')
}
export function visit(c,add){
  const f=c.f,k=f.guest
  if(!k){
    for(const id of Object.keys(guests)){
      if(id==='p'&&!c.done('deeds:pilot')||id!=='p'&&!f.inn.includes(id))continue
      const d=guests[id],n=f.lessons.filter(s=>s[0]===id).length
      add('guest'+id,'Invite '+d[0]+' · '+n+'/2',{group:'Guest book',hint:d[1],disabled:ready(c,id)?'':names[id]+' trust 3'},()=>{
        f.guest=id;c.log(d[1])
      })
    }
  }else{
    if(f.stay===1&&!f.intent)for(const i of ['0','1']){
      const d=guests[k][+i+4]
      add('intent'+i,d[0],{hours:0,hint:[...d[1]].map(v=>names[v]).join(' then ')+' · '+(f.lessons.includes(k+i)?'repeat for 3 coins':d[4])},()=>{
        f.intent=i;c.log(d[0]+'. Start by '+names[d[1][0]]+'.')
      })
    }
    add('outGuest','End the visit early',{hours:0,hint:'Lose progress on this visit only.'},()=>{
      f.guest='';f.intent='';f.stay=0;c.log('You keep the spare key in the usual place.')
    })
  }
  for(const id of f.lessons)if(id!==f.rule){
    const d=findRule(id)
    add('rule'+id,d[3],{hours:0,group:+id[1]?'House rules · second visits':'House rules · first visits',hint:d[4]},()=>{
      f.rule=id;c.log(d[4])
    })
  }
  if(f.rule)add('noRule','Return to ordinary hours',{hours:0},()=>{f.rule='';c.log('The house settles into its old ways.')})
}
