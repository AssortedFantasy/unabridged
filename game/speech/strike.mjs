// The stoppage advances only when the player sends a boat or turns the tide.
// Arrivals: first tide, last tide, places, fare, exceptional load or case.
import {names,seats} from './voice.mjs'
import {standing} from './council.mjs'
const queue=[
  [1,1,2,0,'A mother in labour','A cobbler holds a piece of old sheet up as a screen for his wife. The midwife sent word an hour ago. There’s a bad turn coming and she’ll need the surgeon.',
    'The cobbler comes back with the empty basket. Two little red smears on the inside. “They think she’ll live. Both of them.”',
    'The cobbler carries her back to the house. The child is born there and dies before the boatman can get the surgeon across.'],
  [1,2,3,6,'Four casks of wine','The merchant has already bought the space from Rook. He’s offering to pay twice for it. The men have their hands on the ropes.',
    'At the other side a porter taps one of the casks. The wine comes out white and very cold.',
    'A man in an embroidered cap comes down to the steps and copies the names of the gang onto the back of a bill.'],
  [1,3,2,1,'Three seekers of work','A gang from the far bank want to go home. The hire sign was up in the morning, but they weren’t chosen and nobody has paid them for waiting.',
    'All three sit facing the stern. As the boat goes off, one picks a splinter out of the thumb of another.',
    'They agree to go and work for the lessee. By dark two of them are standing at the upper landing under guard.'],
  [2,2,1,0,'A bailiff with a paper','A clerk with a small bag over his shoulder. “Service of an order under the lease.” If he gets across, two hands will be put off the slip.',
    'A thin line of men comes down behind the clerk. Each is carrying a small staff with a white handle. Two of your people sit down hard in the mud.',
    'The clerk goes upstream with a sack of straw over his shoulders. You’ve bought the gang a day.'],
  [2,4,3,5,'A flour wagon','The sacks have got wet round the edges. The miller has already had to borrow on this load. He’ll take his chances with the approach on the other bank.',
    'A little puff of white dust rises out of the wagon when it takes the lip of the slip. The miller pulls his hat off and waves it.',
    'A hole in a wet sack. The miller holds out his two hands under the stream until the flour rises over the tops of his fingers.'],
  [3,4,1,1,'The girl from the post','She has a message from the hands in Lorn. “I’ve got a meeting with your lot on the other side. If I can get back tonight I’ll bring a purse.”',
    'She rides up the road on the back of a cart and returns with the money tucked into her bodice. Bread for three turns.',
    'She’ll be missed at the meeting. The hands in Lorn will hear you refused to take her.'],
  [3,5,2,0,'Two remand prisoners','They are to be released at four. The escort wants a signature at the other side of the water before then or he’s taking them back to the lockup.',
    'By the time you turn the boat round one of them is standing ankle deep in the river, scrubbing the skin on his wrists.',
    'A few yards up the road one of them makes a break for it. There’s a noise like a stick hitting a sack. They put the two back in irons.'],
  [4,5,3,7,'The factor’s gig','The factor has sent a carriage for his sister. A small woman lets the window down an inch to speak through it. “I have no wish to go back to that house.”',
    'On the other side the driver puts the whip away and walks the horses up the hill. The small woman looks steadily ahead.',
    'At last she lets the window all the way down. “Thank you,” she says, and climbs out.'],
  [5,5,2,0,'A search party','There’s a coat caught in the piles below the mill. Mary Harrow wants two men taken across with hooks before the water covers it.',
    'One holds on to the back of the other’s belt while he reaches. There’s a halfpenny and a pencil sewn into the lining. Mary can take the watch down now.',
    'The coat goes out from under the piles as the water rises. Mary walks along the bank after it for a long time.'],
  [5,6,2,4,'Horses for a funeral','Two tired grey horses, led by a boy in a hat too large for him. He has to be back before the burial.',
    'The horses balk at the water. The boy goes down on his knees on the boards and blows gently into the nostrils of the first one.',
    'The bearers take the coffin on their shoulders up the steep way. Someone has made up a coil of woollen cloth to go under the rope.'],
  [6,6,3,3,'The last night gang','Half a dozen women turn up each carrying a small pot of something hot. One has a child buttoned into the front of her coat. They’ve come to relieve you.',
    'The women on the bank clap their hands for warmth as the last boat comes in. Marn puts a hand on your arm. “That’ll do for us.”',
    'They make a fire on the bank. Already there are men going up the road with the first offers of work from the lessee.']
]
const votes=[1,3,2,0,1,0,2,3,1,3,0]
const stage='On the slip'
const work='Strike fund'
const freight='Board the boat'
const waiting=(s,i)=>!s.done.includes(i)&&queue[i][0]<=s.tide&&queue[i][1]>=s.tide
const size=s=>s.loaded.reduce((n,i)=>n+queue[i][2],0)
const limit=s=>s.boat+(s.over?1:0)
const dues=s=>s.loaded.reduce((n,i)=>n+queue[i][3],0)
const expectation=(f,s)=>s.people>=4&&s.good>=5&&s.sent>=6?'partners':s.people<=1||s.good<=0?'lockout':'paid'
const outcomes={
  partners:['Elected crews run the slip','For three mornings Rook sends the same letter asking for terms. On the fourth he comes down himself, in a pair of borrowed rubber boots. Marn brings him a chair from the office. “You can be here when we count,” she says.','Hands +2. The elected crews save you a minute at the inquest.'],
  paid:['A wage for the relief shift','A paper circulates. Each hand will be paid for six hours the night boat never ran. The gang is to vacate the office by noon and put the lessee’s property back in the proper drawers.','Bench +2. Receive 8 coin for the six tides.'],
  lockout:['Locked off the ferry','A line of white staves all the way down the slip. The new men wait uncomfortably on the other side of it. A few have pulled their caps down almost to the chin. One calls out to Marn as they take her up the hill. “I’ve got my boy to think of.”','Hands −2. A finding against you at the inquest.']
}
function finish(c,s) {
  const f=c.f,k=f.finding=expectation(f,s)
  f.stoppage=null
  f.shiftLog=s.done
  c.mark(k,outcomes[k][0])
  c.xp('heart',2)
  c.log(outcomes[k].join('\n\n'))
  if(k==='paid')c.give('coin',8)
  else if(k==='partners')c.give('speechBadge')
  f.pact=k==='partners'?0:k==='paid'?3:null
  standing(c,k==='partners'?[2,0,0,0]:k==='paid'?[0,0,0,2]:[-2,0,0,0])
}
function dispatch(c,s){
  const f=c.f,load=size(s),fare=dues(s)
  s.purse+=fare
  if(load>s.boat){
    s.people--
    c.log('The bottom plank rides under all the way across. A hand in wet clothes tells you to find somebody else for the next tide.')
  }
  if(load)s.sent++
  for(const [i,q] of queue.entries()) {
    if(!waiting(s,i))continue
    const pass=s.loaded.includes(i)
    if(!pass&&s.tide<q[1])continue
    const help=[3,7].includes(i)?!pass:pass
    s.good+=help?1:-1
    if(i===3&&pass)s.people-=2
    if(i===2&&!pass)s.people--
    if(i===5&&pass)s.purse+=3
    if(i===10&&pass)s.people++
    if(pass)s.done.push(i)
    c.log(q[4]+'. '+q[pass?6:7]+' Public support '+(help?'+1.':'−1.'))
    if(!help)standing(c,seats.map(j=>j===votes[i]?-1:0))
  }
  if(s.purse>=2) s.purse-=2
  else {
    s.people--
    s.purse=0
    c.log('The food runs out. One of the gang goes off to find paying work.')
  }
  s.tide++
  s.loaded=[]
  s.fed=false
  s.over=false
  if(s.people<=0||s.tide===7)finish(c,s)
  else c.log('Tide '+s.tide+'. '+s.people+' hands at the slip, '+s.purse+' in hand. The relief boat costs two a tide.')
}
export function shiftScene(c){
  const f=c.f,s=f.stoppage
  if(!s)return
  return 'Tide '+s.tide+'/6 · '+s.people+' hands · '+s.purse+' in the fund · '+s.good+' public support · '+s.sent+' crossings.\n\n'+
    size(s)+'/'+limit(s)+' places · '+dues(s)+' fare. '+(s.loaded.map(i=>queue[i][4]).join(', ')||'Boat empty.')+
    '\n\nSpend 2 from the fund each tide or lose a hand. Win control with 6 crossings, 4 hands and 5 support. At 1 hand or 0 support after the sixth tide you lose the slip. No hands ends it at once.'
}
export function shift(c,add){
  const f=c.f,s=f.stoppage
  if(f.results[0]===null||f.finding||f.called)return
  if(!s){
    add('strike','Help run the relief boat',{group:stage,hours:1,hint:'Manage a stoppage over unpaid nights. Six tides, no outside clock. People may die. Finish before the valley election.'},()=>{
      const extra=c.done('silk:union')||c.done('song:home2')
      f.stoppage={people:5+Number(extra),tide:1,purse:4,good:3,boat:3,done:[],loaded:[],sent:0}
      c.log('“Two weeks now and he hasn’t paid the night gang.” Marn has taken the key to the office. “I told them we’d keep the sick moving and take people across for food money. You may want to have a look at what’s out there.”\n\nCrowds at the head of the slip. On the wall is an order to clear the place within six tides.'+(extra?' Your old friends have sent another hand.':''))
    })
    return
  }
  queue.forEach((q,i)=>{
    if(!waiting(s,i))return
    const on=s.loaded.includes(i)
    add('board'+i,(on?'Put ashore · ':'')+q[4]+' · '+q[2]+' places, '+q[3]+' fare',{group:freight,hours:0,
      hint:'Last tide '+q[1]+'. '+q[5]+' '+([3,7].includes(i)?'Helping the passengers means keeping this boatload here.':'Missing the deadline costs public support.')+(i===0?' The child will die if left behind.':i===8?' Mary will testify about this crossing at the inquest.':''),
      disabled:!on&&size(s)+q[2]>limit(s)?'Not enough places.':''},()=>{
      if(on)s.loaded.splice(s.loaded.indexOf(i),1)
      else s.loaded.push(i)
      c.log(on?'The rope goes back across. '+q[4]+' must wait.':q[5])
    })
  })
  add('cross',s.loaded.length?'Make the crossing':'Let the tide turn',{group:stage,hours:2,hint:'End tide '+s.tide+'. Finalise the load and pay for food.'},()=>dispatch(c,s))
  if(!s.over) add('over','Put a hand in the water',{group:stage,hours:0,hint:'Allow one extra place. Lose a hand if you use it.'},()=>{
    s.over=true
    c.log('An old hand comes down and takes his boots off. It’s a low freeboard and cold water.')
  })
  if(s.boat===3) add('lash','Lash a float alongside',{group:stage,cost:c.rank('craft')>=3||c.trait('sail')>0?{wood:1}:{wood:1,rope:1},hint:'One extra place for the rest of the stoppage. Craft 3 or Sail saves the rope.'},()=>{
    s.boat=4
    c.log('Two crosspieces and a float of seasoned wood make a narrow deck about the width of a man across the shoulders. The gang try it out with the smallest boy standing at the end.')
  })
  if(!s.fed)for(const item of ['coin','bread','fish'])add('feed'+item,'Put in '+(item==='coin'?'3 coin':item),{group:work,cost:{[item]:item==='coin'?3:1},hint:'Add 3 to the fund. One gift per tide.'},()=>{
    s.fed=true
    s.purse+=3
    c.log('The women with the pot put a little extra aside for the last tide.')
  })
}
