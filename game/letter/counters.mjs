import {list,gift,award} from './pairs.mjs'

// A mainland circuit works in any order. The clock starts only when the
// player takes up the round and never affects the year of an island letter.
export const stops=[
  ['spire','Twelve Towers','Jem Low','A maid has been taking letters up in a basket on a string. Inside the lid she has a neat scale of fees. “You’re welcome to the bottom half of the basket.”',{rope:1},'library:reader',
    'My brother in the tower opposite is the only person who can tell when I am coming down the stairs. I watch him get the kettle on as I come. On the day I bring his letter there’s a cake too.'],
  ['still','Stillwater','Moss Hart','Two windows in the same wall look out on different banks. The man who has charge of the little house will let you have both if you pay the same rent for each.',{coin:4},'after:runner',
    'We used to write care of the boatman. It was all very well until the boatman’s mother died and he went over to be with her. Now we put which side on the outside.'],
  ['quay','Orr Ferry','Mab','She will keep a bag dry between the boards where the tiller goes in. She wants a proper waxed cover before the outside office gets wind of it.',{oil:1},'atlas:finish',
    'They’re nearly always looking the wrong way when you hand them the letter. Expecting somebody to step off the boat. I’ve had them stand there for an hour with the letter still in their hand.'],
  ['green','Brackenford Green','Joby','A little table on trestles, just out of range of the game round the well. Joby will make change out of the baker’s tin if you start him with a float.',{coin:3},'core:post',
    'One of those children was practising my name on a stick. I said why don’t you do your own. She said she didn’t need to learn that one.'],
  ['pass',"High Drovers' Road",'Aster','A woman in the cheese trade has an empty pannier on the uphill trip. She will trust your post if you will let her wrap each packet in plain linen.',{cloth:1},'road:courier',
    'The first woman who sent me out had me bring a stone from the highest part. I passed it to my next girl and she to hers. We’ve more miles in that pannier than there are roads.'],
  ['clock','The Meridian','Lew','The platform attendant can give you a rack by the firebox. Nobody has kept up the ledger since the day it got used to raise the steam.',{ink:1},'loop:reunion',
    'The ledger is well enough but one sheet is folded in half the long way and the edge hasn’t been cut. There could be a whole train in there nobody ever saw.'],
  ['vine','The Red Cantons','Perry','From the wine shed a swift pair of ponies can take a note to any one of six borders. The officer asks for something to keep the little horses in their stall.',{wood:2},'key:house',
    'There’s a trick to getting a horse on a raft, turn the head till you’re standing between him and the water. I’ve seen little girls do it, no more than the length of a skirt from the floor.'],
  ['woods','Hartwood','Tern','The keeper of the near wood can cut a pigeonhole at head height above the reach of the wet. For that he will have to have his own knife back from the smith.',{knife:1},'core:home',
    'If a man posts me something from the other end of this wood I get it in a week. If he lights his fire with it I can tell you what he’s been about in five minutes.']
]

export function local(c,add) {
  const f=c.f
  if(!f.live)return
  const k=stops.findIndex(([at])=>at===c.at)
  if(k<0)return
  const [,name,who,text,cost,deed,note]=stops[k]
  const group='Post of the Banks'
  if(c.at==='spire'&&c.has('letterSeal')&&f.paper!==c.day)add('paper','Draw on the school account',{hours:0,group,hint:'Two ink, once a day.'},()=>{
    f.paper=c.day;c.give('ink',2)
    c.log('Jem lifts two ink horns out of a box marked for the children of Whites.')
  })
  if(!f.posts.includes(k)){
    const old=c.done(deed)
    add('post','Open a counter with '+who,{group,hint:text+' '+(old?'Your name is known. No charge.':'')+' Earn 5 stamps.',hours:1,cost:old?{}:cost},()=>{
      f.posts.push(k)
      f.cash+=5
      c.log(who+' takes the key of the bag.\n\n“'+note+'”')
      if(f.posts.length===4){f.runners++;c.log('Four counters can pay a runner between them. Post another runner on the islands.')}
      if(f.posts.length===8)c.mark('counters','Opened every counter on the mainland round')
    })
    return
  }
  if(f.round>=0&&!f.calls.includes(k))add('stamp','Take the mark of '+name,{group,hours:0,hint:'Stamp the travelling sheet. '+f.calls.length+'/8.'},()=>{
    f.calls.push(k)
    c.log('On the back of the sheet a new line in the hand of '+who+'.\n\n“'+note+'”')
  })
  add('cart','Ride the letter cart to the Coast',{group,hours:c.has('letterDial')?0:2,hint:'To the Lettered Coast. '+(c.has('letterDial')?'Free by the carrier’s dial.':'1 stamp.'),
    disabled:!f.cash&&!c.has('letterDial')?'Need 1 stamp':''},()=>{
    if(!c.has('letterDial'))f.cash--
    c.move('ink')
    c.log('When the wheels stop turning you can still feel them in your back. The pier is open.')
  })
  if(c.has('letterBook')&&f.fullRun!==f.run)add('order','Order six gifts by route book',{group,hours:2,disabled:f.cash<6?'Need 6 stamps':'',hint:'Collect parcels from all six friends for 6 stamps. Once per island dispatch.'},()=>{
    f.fullRun=f.run;f.cash-=6
    for(let i=0;i<6;i++)award(c,gift(f,i))
    c.log('Six parcels form a pyramid on the boards. One hand recognisable even from a distance.')
  })
}

export function windowText(c) {
  const f=c.f
  return 'Counter book · '+f.cash+' stamps. Visit a stop in person to set up shop. Some past deeds make openings free. All counter carts home to the Lettered Coast.\n\n'+
    stops.map(([at,name,who,,cost,deed],i)=>name+' · '+who+' · '+(f.calls.includes(i)?'stamped':f.posts.includes(i)?'open':c.done(deed)?'free':list(cost))).join('\n')+
    (f.round>=0?'\n\nRound · '+f.calls.length+'/8 · '+(c.hour-f.round)+' hours. Bring the sheet back to this counter with at least four names. Allow twenty hours for the gold sheet.':'')
}
export function windowPage(c,add) {
  const f=c.f
  if(f.page!=='counter')return
  const group='Stamps'
  if(c.state.bag.msgWafer)add('gum','Sell a sealing wafer for 5 stamps',{group,hours:0,cost:{msgWafer:1}},()=>{
    f.cash+=5
    c.log('The gum takes well even on a letter still wet from the crossing.')
  })
  for(const n of [1,5]) {
    add('more'+n,'Buy '+n*2+' stamps',{group,hours:0,cost:{coin:n}},()=>{
      f.cash+=n*2;c.log('Orla wets her thumb to count them out.')
    })
  }
  add('cash','Sell 6 stamps for 2 coin',{group,hours:0,disabled:f.cash<6?'Need 6 stamps':''},()=>{
    f.cash-=6;c.give('coin',2);c.log('A pair of pennies and wet gum on your sleeve.')
  })
  add('pen','Address letters for customers',{group,hours:2,hint:'Earn 5 stamps. No supplies required.'},()=>{
    f.cash+=5;c.xp('lore')
    c.log(c.pick(['Today there is an apprentice who wants THE TALLEST MAN IN THE VILLAGE written in letters to match.','You take down a list of names. “Only the one letter,” says the man. “They’re all on the same ship.”','A woman comes in with the exact words for a missing husband. She pays for the writing and leaves the envelope open while she thinks.']))
  })
  if(f.round<0)add('round','Take the travelling sheet',{group:'Mainland round',hours:0,hint:'Visit four to eight counters in any order, including newly opened ones. Return here for pay. Gold sheet for all eight in 20 hours.'},()=>{
    f.round=c.hour;f.calls=[]
    c.log('One line for each of the carriers. It folds up small enough for a pocket.')
  })
  else{
    const gold=f.calls.length===8&&c.hour-f.round<=20
    add('pay','Hand in the travelling sheet',{group:'Mainland round',disabled:f.calls.length<4?'Need four marks':'',hint:'Earn '+f.calls.length*2+' coin and as many stamps.'+(gold?' Gold sheet.':''),hours:1},()=>{
      c.give('coin',2*f.calls.length)
      f.cash+=2*f.calls.length
      c.xp('wild',3)
      c.log('Orla turns the pages back, tracing the names in order from '+stops[f.calls[0]][2]+' to '+stops[f.calls.at(-1)][2]+'. “You’ve seen more of this country than I ever will.”')
      if(gold&&c.mark('gold','Took eight counter marks in twenty hours')){
        f.runners++
        c.log('They gild all eight little ink names and put up the sheet for the young carriers to see. Another runner volunteers for the Banks.')
      }
      f.round=-1;f.calls=[]
    })
    add('fold','Abandon the current round',{group:'Mainland round',hours:0},()=>{
      f.round=-1;f.calls=[];c.log('You put the sheet away. Every counter stays open.')
    })
  }
  for(const i of f.posts){
    const [at,name]=stops[i],free=c.has('letterDial')
    add('cart'+i,'Take the cart to '+name,{group:'Outbound',hours:free?0:2,disabled:!f.cash&&!free?'Need 1 stamp':'',hint:free?'Free express by dial.':'1 stamp.'},()=>{
      if(!free)f.cash--
      c.move(at);f.page='desk'
      c.log('You step out at '+name+'.')
    })
  }
}
