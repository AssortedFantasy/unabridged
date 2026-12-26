// Six indivisible objects. Nobody can be asked to bid against themselves.
// The second price and the protected last hour guarantee two lots each,
// even if a bidder interested in everything goes first.
const names=['Mardy','Doss','Linn']
const lots=['Front door','Box bed','Printing press','Window','Walking boots','Kettle']
const values=[[5,3,1,3,4,4],[4,1,5,3,2,4],[2,5,4,5,4,1]]
const rooms=['Bedroom','Print shop','Walking kitchen']
const arrivals=['still','vine','ink']
const claims=[
  [
    '“It opens inwards because we had snow then.” Mardy runs her hand over the little brass numerals with a house painter’s tenderness.',
    'Doss swings herself on the door all the way out over the lane. Linn follows her with one hand under the handle in case the old hinges give way.',
    'Linn unbolts the door from its frame. At the bottom, in her own hand at the age of six, in letters four inches high, KEEP OUT.'
  ],[
    'Mardy slides the boards out at the foot. There they are, all the old hot bricks, still wrapped in their winter socks.',
    'Doss goes straight to the join under the ledge and pulls out a letter. “This is yours. I didn’t know how to get it to you.” It is addressed to a bride on her wedding morning.',
    '“If I sleep close to the wall and you sleep close to the wall,” says Linn, “we can manage.” She catches herself. She was speaking to someone long dead.'
  ],[
    'Mardy lays her good hand on the plate, gives it a gentle squeeze and comes out with her whole palm printed in reverse.',
    'Doss has printed everything in the village before, except a newspaper. She has strong opinions on where the weather ought to go.',
    'Linn has been a compositor since she was fourteen. She has never been allowed to print her own name. The first sheet says LINN LINN LINN, right down to the very bottom of the page.'
  ],[
    'The blue glass darkens as Mardy goes by. A line of tiny shadows faintly salutes her. Her two wives in their different years, and a row of children that might have been.',
    'The old view won’t come off. Doss scrubs for a while with her cuff. “There’s the lime tree,” she says at last. “You remember the green caterpillars?”',
    'Linn makes a terrible discovery. From the other side of the little blue pane all the way across the lane it was possible to read every word she wrote at her desk.'
  ],[
    'The soles have been mended with sixpences. Mardy stamps a little jig on the flags. One of the coins goes clattering away into the dark.',
    'Doss puts them on. The boot leather knows the road to the town hall. There is a very sharp tug on the laces as she walks past the corner where it used to stand.',
    'Linn climbs into her mother’s boots. For a moment she is the tallest person in the room and everybody is gazing up at her. “I thought so,” she says.'
  ],[
    'Mardy whistles down the spout and a thin voice comes back to her, half a note higher. It’s the first time you’ve heard her young.',
    'Doss tilts the kettle. The drop of tea suspended above the old picnic lands in a saucer. Her mouth trembles. Then she drinks it.',
    'Linn knows a trick with a silver spoon. Rub it round the rim very fast and the little people reflected in the kettle will start to dance. You do it until your wrist aches.'
  ]
]
const endings=[
  ['Mardy opens a lodging for people waiting for someone to come home. The sheets are changed every night, even when a person has been waiting for most of her life.',
    'Doss takes the room for her own. She sleeps till noon in it on the very first day. When she wakes there is so much afternoon left over that she walks all the way to the Red Cantons.',
    'Linn stands the bed up on end and fits it with a sort of travelling harness. For the first time in history a house can move a person to a new address while she is asleep.'],
  ['Mardy inks a succession of very small rectangles on the glass. The afternoon light prints her letters directly on the road.',
    'Doss’s paper puts the weather on the back, where a person can look at it privately before deciding what to wear. The front is reserved for public apologies.',
    'Linn has cut a round window in the top of the press. Now the apprentice on the floor above can read a whole book before the first copy is sold.'],
  ['Mardy can walk the distance from her door to the market in exactly the time it takes the kettle to boil. She has measured it in every season.',
    'Doss goes after the old men who sit out in the marshes waiting to catch a fish. She comes back each time with a little money and the whole scandal of the neighbourhood.',
    'The kettle walks at Linn’s heel, yapping at every dog it meets. On cold mornings a procession of cats trails it all the way down the street.']
]
const split=[
  'They run a little lodging together. One of them owns the way in. The other owns the place to lie down. Each visitor pays for a bed in stories from the road.',
  'One of them sets the type in the morning. The other holds up a pane of blue glass to read it. Between them they manage to print a newspaper that is always one day ahead of the news.',
  'A kitchen in two halves. Along the lane comes a pair of empty boots. You drop in a penny. Five minutes later along comes the tea.'
]
const empty=first=>({hours:[7,7,7],got:[[],[],[]],seat:first})
const owner=(b,i)=>b.got.findIndex(a=>a.includes(i))
const left=b=>b.hours.reduce((x,y)=>x+y,0)
const match=(b,j)=>owner(b,2*j)===owner(b,2*j+1)
const title=(b,j)=>match(b,j)?names[owner(b,2*j)]:[names[owner(b,2*j)],names[owner(b,2*j+1)]].join(' and ')
const room=(b,j)=>rooms[j]+' · '+title(b,j)
const open=b=>lots.map((_,i)=>i).filter(i=>owner(b,i)<0)
export function offer(b,i){
  const bids=b.got.map((a,j)=>a.length===2?0:Math.min(values[j][i]+(a.includes(i^1)?3:0),b.hours[j]-Number(!a.length)))
  const [top,second]=[b.seat,(b.seat+1)%3,(b.seat+2)%3].sort((x,y)=>bids[y]-bids[x])
  const price=Math.min(bids[top],bids[second]+1)
  return {bids,top,price,after:{
    seat:(top+1)%3,hours:b.hours.map((v,j)=>v-(j===top?price:0)),
    got:b.got.map((a,j)=>j===top?[...a,i]:a)
  }}
}
function outcome(b){
  return rooms.map((_,j)=>room(b,j)+' · '+(match(b,j)?endings[j][owner(b,2*j)]:split[j])).join('\n\n')
}
const household=b=>names.map((n,j)=>n+' · '+b.hours[j]+'h · '+(b.got[j].map(i=>lots[i]).join(' + ')||'nothing yet')).join('\n')
const balance=(c,b)=>left(b)-(c.day===c.f.clockDay?c.f.debit:0)
const addresses=b=>[...new Set([owner(b,0),owner(b,1)])].map(i=>arrivals[i])
const sinks=b=>Math.min(left(b),match(b,1)?1:2)
export const saleInit=()=>({auction:null,estate:null,clockDay:0,debit:0,door:''})
export function saleText(c){
  const f=c.f
  if(f.panel==='auction'){
    const b=f.auction.at(-1),next=open(b)
    return next.length?'Sale of the old house · '+next.length+' lots left. Choose what goes next. Ties run clockwise from '+names[b.seat]+'.\n\n'+household(b)+'\n\nDoor with bed, press with window, boots with kettle. A bidder wants the matching piece 3 more. Unsold hours power the house each day. All turns reversible until signed.':
      household(b)+'\n\n'+outcome(b)+'\n\n'+amenities(c,b)
  }
  if(f.panel==='house')return household(f.estate)+'\n\n'+amenities(c,f.estate)+'\n\n'+balance(c,f.estate)+' usable hours left today.'
}
function amenities(c,b){
  const routes=addresses(b).map(id=>c.place(id).name).join(' and ')
  return left(b)+' hours daily · bedroom opens on '+routes+' (1h round trip) · print for '+sinks(b)+'h · '+(match(b,2)?'full recovery':'heal 8')+' for 1h.'
}
function sign(c,b){
  const f=c.f
  f.estate=b;f.auction=null;f.panel=''
  const shared=rooms.filter((_,i)=>!match(b,i)).length
  c.log('Mardy winds the old house with the hours they kept. Down on the floor a seam opens in the dusty boards and a narrow stair goes down into the kitchen. At the back of the kitchen someone is lighting a fire.\n\n'+(shared===3?'Nobody can do anything in this house without asking somebody else. Doss tears the tenancy agreement down the middle. On each half she draws a little square for the other party to sign.':
    shared===0?'Each of them takes a little patch of floor for herself. Once a week they move all the furniture to one side and hold a dance for the whole street.':
    'Two of the rooms still need two keys apiece. They cut a spare set and hang it round the neck of the cat.')+'\n\nLinn goes last. “You could have asked for Mother’s things,” she tells Doss. “Oh,” says Doss. “I did.” She reaches into a pocket and holds up a thimble. It fits.')
  c.mark('house','Divided a house in hours');c.xp('heart',3)
}
export function returnDoor(c,add){
  if(c.f.door&&c.at===c.f.door)add('return','Open the box bed to the Widow’s Acre',{group:'The old house',hours:0,hint:'Close the round trip.'},()=>{
    c.f.door='';c.move('parasiteAcre');c.log('You push up the lid. The three women are sitting up in bed with their reading lamps lit.')
  })
}
export function sale(c,add){
  const f=c.f,group='The old house'
  if(!f.picnic)return false
  if(!f.panel){
    if(f.estate)add('house','Visit the old house',{group,hours:0,hint:balance(c,f.estate)+' of '+left(f.estate)+' house hours left today.'},()=>{
      f.panel='house';c.log('The three women work here on different days. There is always somebody at home.')
    })
    else add('auction',f.auction?'Resume the household sale':'Put the old house up for sale',{group,hours:0,hint:'A family auction. Choose the order of the lots. Everyone pays in hours.'},()=>{
      f.panel='auction'
      if(f.auction){c.log('The cat has fallen asleep on the hammer.');return}
      f.auction=[empty(f.picnic==='wives'?0:1)]
      c.log('The third person at the table is Linn. Her mother, Mab, was the woman Mardy married after Doss went missing. She is buried under the pear tree at the back of the house. Nobody says whose house.\n\nLinn sets out a dish of seven little brass hours for each of them. “Two things each,” she says. “The rest of the time belongs to the house.”')
    })
    return false
  }
  if(!['auction','house'].includes(f.panel))return false
  if(f.panel==='auction'){
    const b=f.auction.at(-1),next=open(b)
    for(const i of next){
      const {bids,top,price,after}=offer(b,i)
      add('lot'+i,lots[i]+' · '+names[top]+' for '+price+'h',{group:'Next lot',hours:0,hint:names.map((n,j)=>n+' '+bids[j]).join(' · ')+' / goes with '+lots[i^1].toLowerCase()+'.'},()=>{
        f.auction.push(after);c.log(claims[i][top])
      })
    }
    if(!next.length)add('sign','Sign the household agreement',{group,hint:'Permanent. Keep these rooms, hours and routes.'},()=>sign(c,b))
    if(f.auction.length>1)add('object','Withdraw the last lot',{group,hours:0},()=>{
      f.auction.pop();c.log('They put everything back on the cloth.')
    })
    add('bids','Ask Linn about bidding',{group,hours:0},()=>{
      c.log('“Most hours gets it. If we bid the same, start at the chair after the last buyer and go round Mardy, Doss, Linn. Pay one more than the second bid, up to your own limit. You must keep one hour back if you have nothing yet.”\n\nEach lot shows who would win it now. If you own the other half of a pair, bid up to 3 more. Everyone takes two. A shared bedroom opens on two roads instead of one. A shared shop costs more time to run and a shared kitchen heals less.\n\n'+lots.map((lot,i)=>lot+' · '+values.map((v,j)=>names[j]+' '+v[i]).join(', ')).join('\n'))
    })
  }else{
    const b=f.estate,credit=balance(c,b)
    const work=(id,label,price,hint,fn)=>add(id,label,{group,hours:0,hint:price+' house hour'+(price>1?'s':'')+'. '+hint,disabled:credit<price?'The house needs another day.':''},()=>{
      if(c.day!==f.clockDay){f.clockDay=c.day;f.debit=0}
      f.debit+=price;fn()
    })
    for(const d of addresses(b))work('bed'+d,'Wake up at '+c.place(d).name,1,f.door?'Replace the open return at '+c.place(f.door).name+'.':'Open a return here from your destination.',()=>{
      f.door=d;f.panel='';c.move(d);c.log('The boards at the foot of the bed slide apart. You put your feet down on a different floor.')
    })
    work('print','Run off the evening paper',sinks(b),'Keep a pot of ink.',()=>{
      c.give('ink');c.log('There you are in the shipping news. Someone has set your name in type upside down so you look like a reflection of yourself moving across the water.')
    })
    work('tea','Put your feet up',1,match(b,2)?'Recover all health.':'Recover 8 health.',()=>{
      c.heal(match(b,2)?c.maxHp:8);c.log('A spoon makes one long circuit of the cup. That is all it takes.')
    })
    add('remember','Read the household agreement',{group,hours:0},()=>c.log(outcome(b)))
  }
  add('back','Step outside',{group,hours:0},()=>{f.panel='';c.log('The shadows of three women slide over the lawn.')})
  return true
}
