// One circuit is a replay of a single market day, played as a coin. A failed
// circuit keeps the player’s observations, never the signatures on the coin.
// Keep the rules of the purse independent of the present-day stable and race.
export const counter='mirrorMint'
export const people=['Viol','Job','Otter','Snap','Lace','Linn']
export const offices=['Veil','stables','Reed','gallows','Fig','Pike']
export const courts=['miBank','miStair','miBar','miStair','miFruit','miLodge']
const mouths=[
  ['The silver is warm against the silk of Viol’s waistcoat. Just above you the neat little machine of his heart stumbles once, collects itself and goes on counting.',
    'Pay the groom','Viol threads a penny through the tear in Job’s sleeve. “For what she’s going to do tomorrow,” he says.',
    'Buy pears on the quiet','Lady Lace opens the lid of a creel. Viol puts you in under two sleepy brown trout. “When he comes to ask, they were pears.”'],
  ['At Job’s hip a bundle of dried mint and a small curved knife. A warm muzzle goes through the pocket with considerable patience, working round you in search of the mint.',
    'Pay for the horse ferry','Job gets himself weighed with the saddle on his back. “Could you go round again?” says Mother Otter. “That’s a treat I’d usually have to pay for.”',
    'Bribe the guard to look away','Marshal Linn takes you on the tongue and holds you there until Job has led the mare under the chain.'],
  ['The folds of Mother Otter’s apron hold every kind of money in use on the river, and in a little buttoned pocket close to the skin a perfectly dry toad.',
    'Pay Snap for a knot','“I know who you’re buying it for,” says the little hangman. “You’ll have to tell me how much she weighs.”',
    'Return a false fare','A bank clerk takes you to Viol in a basin of water. “See, the throwing back of it,” says the clerk. “Like a little piece of sky.”'],
  ['Snap keeps a stub of pink chalk in his purse. The dust goes right into the lines around the king’s eyes. You look very well for your age.',
    'Buy an apple for the cart','Snap polishes the apple on his sleeve. He asks whether the price includes cutting it in quarters. Lady Lace has a knife waiting.',
    'Pay the groom to be late','Snap has only to hold out his hand and Job puts his own underneath. They must have practised it often.'],
  ['A slip of paper in Lady Lace’s pocket bears a list of the little ways you can go wrong with a pie. There are thirty-one. The first is to be afraid.',
    'Pay the road toll','You change hands through a hole in a timber gate. “She won’t take the jump,” says Linn. “Not if she can help it.”',
    'Hire an empty coffin','Lady Lace tells Mother Otter she needs the very biggest. “And no lilies, please, she’s inclined to have them.”'],
  ['The Marshal’s purse is an old powder flask lined with down. Through its spout you hear her make a small private noise of grief. Then she does up the buttons of her red coat and tells the men to fall in.',
    'Deposit the payroll','Viol turns the flask upside down over the tray. At the sound of the money the great animal lying under the bank opens an eye.',
    'Pay Snap off the books','They put you on a post between them. Neither touches you until they have settled which one of them it was that gave the order.']
]
export const writs={
  saddle:{
    name:'The rider',trail:[5,2,1],
    brief:'Identify the last person to ride the condemned mare. Recover her saddle and the order of march.',
    steps:[
      'Linn takes the saddle off a grey horse. The seat is warm and wet. She closes her fist over the place where the high pommel has been cut away.',
      'Mother Otter leans over to examine the buckle. “You see that little T? It’s made to be undone one-handed. He had to keep the other hand on the bird.”',
      'Job brings out a tiny saddle and sets it beside the great one. “I rode in this,” he says. “The man in that one never felt me there. But I felt him fall.”'],
    prize:'Job shows you a little fold under the cantle where a second rider can lie. One more place to hide in the market and a way past mounted guards.'},
  wages:{
    name:'The wages',trail:[0,3,4,0],
    brief:'Trace the gallows fee back to its owner. Earn a purse of wages and the blank side of a warrant.',
    steps:[
      'On the day of the hunt Viol draws out six pennies in a dead man’s name. Each is of a slightly different weight.',
      'Snap puts all six on a little scale. He takes the lightest for himself and spends the rest on five apple trees.',
      'Lace plants them in the shape of a hand. A little wooden tablet goes up between the trees. FOR THE MARE IF LIVING.',
      'All five deeds come back to Viol tied in a blade of grass. He opens a separate account. The name in the margin is written in hoofprints.'],
    prize:'The mare was drawing a wage. Collect her back pay and a blank warrant. The old clerk will take a warrant in lieu of a prisoner.'},
  funeral:{
    name:'The funeral',trail:[4,1,3,2],
    brief:'Find out who got buried. Bring a coffin with a road out of the bottom.',
    steps:[
      'Lace asks for six men to carry the coffin. The six men say it will take twelve. She asks whether any of them has knocked.',
      'Job slips his hand in under the boards and takes it out sticky with apple juice. “She’s eating her way through.”',
      'Snap cuts the painter. He is crying with laughter. Something in that box is singing the doxology back to front.',
      'Otter levers up the lid and a horse steps daintily over the gunwale onto a road half an inch below the water. She leaves her shadow in the box.'],
    prize:'You have the route under the water, a coffin with no bottom and a ferryman’s ear. You can call the hidden river during the ride.'}
}
const chase=[2,1,-1,2,-2,1,1,-1,2,-2,1,2]
const ring=(index,delta)=>(index+delta+6)%6
const crown=(p,skip=0)=>{
  let x=p.tax
  for(let j=0;j<=skip;j++)x=ring(x,chase[(p.hour+j)%chase.length])
  return x
}
export const mintInitial=()=>({
  ledgers:{},penny:null,pennyTalk:false,pennyTab:'',aliases:[],receipt:[],remembered:[]
})
const nicknames=['the king’s due','sixpence short','the little traveller','the mare’s share','last apple','the coin on edge']
const owner=f=>f.penny&&people[f.penny.at]
function makeup(c){
  const f=c.f, ruler=f.draft[2],land=c.state.flags.mirrorland
  const bell=c.has('miBell')
  const print=land?.law||''
  return {
    hours:9+Number(f.twist==='road'||!!f.draft[0])+Number(f.end==='free'||!!f.vows?.hand),
    hides:1+Number(!!f.ledgers.saddle)+Number(c.rank('guile')>=3||!!f.secrets.Veil),
    edges:1+Number(!!f.end&&ruler===2||f.solo.miBank===2)+Number(c.has('miSeal')),
    chime:bell||c.trait('luck')>0,
    doubles:print==='press'?2:print==='break'?1:print==='crew'?3:0,
    stamps:land?.council?.length||0
  }
}
export function stampScene(c){
  const f=c.f,p=f.penny
  if(!p)return
  const w=writs[p.writ],n=p.sign.length
  return w.name+' · '+p.serial+' · in the pocket of '+owner(f)+' · '+p.left+' payments left'+
    '\nGet the marks in order   '+w.trail.map((i,j)=>people[i]+(j<n?' ✓':'')).join(' → ')+
    '\nClockwise   '+people.join(' → ')+' → Viol'+
    '\nThe red penny   '+people[p.tax]+'   /   next '+people[crown(p)]+'   /   then '+people[crown(p,1)]+
    '\nHides '+p.hides+' · edge rolls '+p.edges+(p.chime?' · one bell':'')+(p.doubles?' · extra prints '+p.doubles:'')+
    '\n\n'+mouths[p.at][0]+'\n\nHeads pays one step clockwise. Tails pays two steps back. End in the same pocket as the red penny and you spend a hide or lose this run. Take a required mark before paying again.'
}
function begin(c,id,start=0){
  const f=c.f,m=makeup(c)
  f.penny={at:start,tax:ring(start,3),sign:[],writ:id,hour:0,left:m.hours,hides:m.hides,edges:m.edges,chime:m.chime,
    doubles:m.doubles,serial:nicknames[start],used:[],stamp:m.stamps>=3}
  f.pennyTab=''
  if(!f.remembered.includes(start))f.remembered.push(start)
  c.log('The mould closes over your ears. When it opens, the two halves of the room are turning round one another. You fall through a warm slit in the world into the pocket of '+people[start]+'.')
}
function finish(c,p){
  const f=c.f,id=p.writ
  f.ledgers[id]=true
  f.penny=null
  c.xp(id==='wages'?'guile':'lore',2)
  c.log(writs[id].prize)
  if(id==='wages')c.give('coin',6)
  if(id==='saddle')c.give('mirrorCantle')
  if(id==='funeral')c.give('mirrorBox')
  if(Object.keys(f.ledgers).length===2){
    c.mark('freight','Found out whose funeral went to the hunt')
    c.log('You hear a hoof rattle against the underside of the tray. A woman in a black coat scrapes back a little of the silver. There’s an eye looking up at you. “One of our older clients,” says Viol. You can visit her stall under the Antler Stair.')
  }
  if(Object.keys(f.ledgers).length===3){
    c.mark('farthing','Followed a mare through three accounts')
    c.log('The papers fit together like a soft leather glove. Read them all at once and the road to the mint is perfectly clear. You can start your ride with the king’s seal.')
  }
}
function returnToTray(c,busted){
  c.f.penny=null
  c.log(busted?'The collector taps you on the edge with a file. Three voices issue from the coin. Two too many. You come back to the tray with your face quite smooth. The payment order can be tried again.':
    'You fall through a hole in the lining and come back up through the tray. The marks on this coin are gone. Every other account is safe.')
}
function pay(c,p,delta,line,ghost=false){
  const f=c.f
  p.at=ring(p.at,delta)
  p.tax=crown(p);p.hour++;p.left--
  c.log(line)
  if(p.at===p.tax&&!ghost){
    if(p.hides){
      p.hides--
      c.log('A red line runs along the stitching of the pocket. You slip behind the small change before the collector feels you. One hide used.')
    }else return returnToTray(c,true)
  }
  if(!f.remembered.includes(p.at))f.remembered.push(p.at)
  if(!p.left&&writs[p.writ].trail[p.sign.length]!==p.at)return returnToTray(c,true)
}
function hint(p,delta){
  const to=ring(p.at,delta)
  return people[to]+(to===crown(p)?p.hides?' · spend a hide':' · caught!':' · clear')+(to===writs[p.writ].trail[p.sign.length]?' · next mark':'')
}
export function coinActions(c,add){
  const f=c.f,p=f.penny,w=writs[p.writ],n=p.sign.length,i=p.at
  const free={group:'A penny’s progress',hours:0}
  if(w.trail[n]===i)add('strike','Take '+people[i]+'’s mark',{...free,hint:n+1===w.trail.length?'Close the account.':'No payment or time.'},()=>{
    p.sign.push(i)
    c.log(w.steps[n])
    if(p.sign.length===w.trail.length)return finish(c,p)
    if(!p.left)return returnToTray(c,true)
  })
  if(p.left){
    const [,h,hi,t,ti]=mouths[i]
    add('head','Heads · '+h,{...free,hint:hint(p,1)},()=>pay(c,p,1,hi))
    add('tail','Tails · '+t,{...free,hint:hint(p,-2)},()=>pay(c,p,-2,ti))
    if(p.edges)add('edge','Roll back on the edge',{...free,hint:hint(p,-1)},()=>{
      p.edges--
      pay(c,p,-1,'You run along the very lip of the past and fall one purse short of where you started.')
    })
    if(p.stamp)add('under','Pay through the handglass',{...free,hint:'Once. Cross three places unseen to '+people[ring(i,3)]+'.'},()=>{
      p.stamp=false
      pay(c,p,3,'The towns of the little sea hold a market of their own. One of the buyers puts you into a different pocket.',true)
    })
    if(p.chime)add('jingle','Call the red penny back',{...free,hint:'Once. Delay the collector for one payment. He will go to '+people[p.tax]+'.'},()=>{
      p.chime=false
      p.tax=ring(p.tax,-chase[p.hour%chase.length])
      c.log('A bell rings. The collector turns back to see who has come.')
    })
    if(p.doubles)add('repeat','Leave a second impression',{...free,hint:'One print. The collector moves, you stay. No payment used.'},()=>{
      p.doubles--
      p.tax=crown(p);p.hour++
      c.log('Ida’s old steel takes the print. By the time the collector has checked the second coin the next hour is already striking.')
    })
    if(!p.used.includes(i)&&f.aliases.includes(i))add('receipt','Collect on a private promise',{...free,hint:'The pocket’s owner gives you one hide and one edge roll.'},()=>{
      p.used.push(i);p.hides++;p.edges++
      c.log('A finger feels your rim through the cloth. The owner of the purse puts you in the little watch pocket where the money man won’t look.')
    })
  }
  add('callBack','Fall through the lining',{...free,hint:'Abandon this attempt.'},()=>returnToTray(c,false))
}
export function officeScene(c){
  const f=c.f
  if(f.penny)return stampScene(c)
  const m=makeup(c)
  return 'Accounts   '+Object.entries(writs).map(([id,w])=>w.name+(f.ledgers[id]?' ✓':'')).join(' · ')+
    '\nPayments '+m.hours+' · hides '+m.hides+' · edge rolls '+m.edges+(m.chime?' · a bell':'')+(m.stamps>=3?' · handglass passage':'')+(m.doubles?' · extra prints '+m.doubles:'')+
    '\n\n'+(f.pennyTab?'Set off from Viol or any friend who’s made a private promise. Your first mark must be '+people[writs[f.pennyTab].trail[0]]+'.':
    Object.keys(f.ledgers).length===3?'The court has all three accounts. The stable lies under the Antler Stair.':
    'Follow a penny through the pockets of the hunt. Each day is a memory. You can try again as often as you like. Finish any two accounts to open the stable under the Antler Stair.')+
    (f.remembered.some(i=>!f.aliases.includes(i))?'\n\nAsk for private promises outside. '+f.remembered.filter(i=>!f.aliases.includes(i)).map(i=>people[i]+' at '+c.place(courts[i]).name).join(' · '):'')
}
export function officeActions(c,add){
  const f=c.f
  if(f.penny)coinActions(c,add)
  else if(f.pennyTab){
    for(const i of new Set([0,...f.aliases]))add('purse'+i,'Start in '+people[i]+'’s purse',{hint:'The red penny starts with '+people[ring(i,3)]+'.'},()=>begin(c,f.pennyTab,i))
    add('cancelWrit','Put the account back',{hours:0},()=>{f.pennyTab=''})
  }else{
    for(const [id,w] of Object.entries(writs))if(!f.ledgers[id])add('writ'+id,w.name,{hours:f.aliases.some(i=>i!==0)?0:1,hint:w.brief+' '+w.trail.map(i=>people[i]).join(' → ')},()=>{
      if(f.aliases.some(i=>i!==0))f.pennyTab=id
      else begin(c,id)
    })
  }
  add('drawer','Climb out at Veil House',{hours:0,hint:f.penny?'Pause this day in the mint.':''},()=>{
    c.move('miBank')
    c.log('Viol opens the till. You get out and put your ordinary clothes back on.')
  })
}
