import {move,friend,bond,stable,work,social,site} from './town.mjs'

// These six changes happen on their own after the player's first meeting.
// Each has a new workplace, new neighbours and a second scene after the move.
// Both outcomes give someone a life. Leaving the city never freezes the clock.
const lives={
  jem:{
    days:5,pair:'darm',side:'hand',
    first:'Jem’s indentures run out in five days. He has a place offered in the rope works and a promise to make his mother a chest before he goes.',
    choice:'Help Jem make the linen chest',cost:{wood:2},skill:'craft',job:'join',
    work:'You lay the pieces out on the floor and he pencils her height on the long board. A deep chest is a large invitation to tip forward into it.',
    alone:['Mill Lane Mill Lane','Jem took a permanent job at the walk. He has asked the landlord to double the hooks above the stove so his mother can hang her linen out of the way.'],
    with:['House House Market Kitchen','The neighbours saw the chest going up the stair. Jem has six orders for wedding furniture and sleeps in the room behind the workshop.'],
    end:['“She laughed. She looked at me and she laughed. She’d had her eye on a great big red thing in the market for six months.”','The joint on the left front leg is far too good for the rest of it. Jem has made a little game of bringing prospective clients to see it. He has never charged his mother.'],
    reward:'wood'
  },
  lise:{
    days:4,pair:'ad',side:'hand',
    first:'The market is redrawing its stall lines in four days. Lise can take a regular place or work from a cart. She has never owned a cart.',
    choice:'Show Lise the ferry carts',cost:{rope:1},skill:'wild',job:'ford',
    work:'Rope round the wheel to stop it running downhill, a twist in the handle to keep a tub level. You try the short steep stretch with two tubs full of stones.',
    alone:['House Market Market Gate','Lise took the stall by the east wall. She has let the little hollow under it to a boy who mends pots.'],
    with:['House Hill Lane Gate','Lise now walks the streets in front of a salt fish cart with a bell on the rail. The tenants of Kingside buy their own fish again.'],
    end:['“He has a hammer the length of your finger. He can drive a nail you could barely see. I showed my nephew. For a minute he was all for leaving the books and going into pots.”','You can tell you are hearing the cart from the next street because of the peculiar hesitation on the hill. Lise waits halfway up in case old people have seen her coming.'],
    reward:'fish'
  },
  quin:{
    days:6,pair:'una',side:'table',
    first:'In six days they break up the old forms in the Song House. Quin will get a column of his own if he can find enough people to read it.',
    choice:'Gather six readers in the lane',cost:{ink:1},skill:'lore',job:'folio',
    work:'The first to turn up is a man who wants news of the salt. The second wants to know when his son is coming out. In the end it is Una’s idea to let them write the questions down themselves.',
    alone:['Press Hill Press Press','The last page of the new paper is a table of shipping costs. Quin writes a little anonymous verse in the space left at the bottom.'],
    with:['Lane Press Stairs Kitchen','Quin and Una have a column in the paper. In the evenings he gets his news sitting by the door in the kitchen.'],
    end:['He shows you a box full of tiny printed verses of exactly seven lines. If he lives another twenty years he thinks he will have enough to fill a book.','One line of type is set larger than the rest. “A boat came in on Tuesday.” You look up. “We’re beginning at the very beginning with our readers.”'],
    reward:'portPaper'
  },
  sil:{
    days:3,pair:'tui',side:'lamp',
    first:'The choir has given Sil three days to choose between the church and the public stage. She wants someone to listen to the piece she has written for the night bakers.',
    choice:'Hear the song of the night bakers',cost:{bread:1},skill:'heart',job:'house',
    work:'In the middle of the piece there is a whole measure when nobody sings. Across the room the baker leans carefully into the oven and comes out with two trays at once.',
    alone:['Chapel Chapel Press Chapel','Sil chose the church. She has negotiated one afternoon a week away from the choir to look after her own affairs.'],
    with:['Kitchen Lane Stairs Market','Sil now sings for a living with a little troupe of apprentices. Between performances she helps the night baker roll the dough.'],
    end:['She asks you to listen for the silence at the end of every piece. “The good part is just before the cough.”','They give you a playbill. The place where the song of the bakers should be is empty. “Whoever’s working the oven gets to choose the last verse.”'],
    reward:'portBun'
  },
  ova:{
    days:5,pair:'pete',side:'keel',
    first:'The night constable is taking a second job to pay for a bed for her father. There are five days left to agree shifts with the lamplighter.',
    choice:'Walk the round with the lamp',cost:{oil:1},skill:'blade',job:'ward',
    work:'It takes a full watch to cover the stairs and find all the little places where a body could get hurt, particularly a body that had been drinking.',
    alone:['Lane Gate Hill Hill','Ova is watching an empty house on Kingside after her morning shift. She sleeps on the floor by the bed her father has at last consented to occupy.'],
    with:['House Stairs Gate Mill','The night rounds now go all the way round the works. Ova can hire a bed for her father at the Eight Doors and sleep in her own.'],
    end:['“When he goes I’ll have to ask for a house with somebody in it. An empty one makes you listen all night.”','She has inherited a lamp with a light the colour of the moon. The little blue flame of the old one still comes on the round in the lamplighter’s hand.'],
    reward:'oil'
  },
  tea:{
    days:4,pair:'ko',side:'table',
    first:'Tea Blue’s pepper comes in four days from now. Unless she finds somebody to share the risk of a wet crossing, this is the last year she can afford to sell here.',
    choice:'Stand surety for one sack',cost:{coin:5},skill:'guile',job:'barter',
    work:'The spice is weighed out into a waistcoat pocket. That is your share of the risk, enough to make a man sneeze right across a room.',
    alone:['Hearth Jetty Palm Hearth','Tea Blue has given up the coast trade and taken a job in the Mothers’ House making sweet food for mourners.'],
    with:['Palm Light Light Banker','Tea Blue has bought a share in a stall at the foot of the harbour steps. A painted hand with bright yellow nails points out to the loading slips.'],
    end:['The little brush between her teeth is for colouring the ends of the cakes. Green for the very old and gold for those who did not have long enough.','From a small cupboard she takes a little box with your name on the bottom. There is nothing inside it, not even a grain of pepper. It is there every day on the scales to remind her what it weighs.'],
    reward:'portSpice'
  }
}
export const lifeAddress=(f,k)=>{
  const q=f.lives[k]
  return q?.closed?lives[k][q.help?'with':'alone'][0].split(' '):null
}
const newTrades={
  jem:['works hand','furniture maker'],
  lise:['stall keeper','fish hawker'],
  quin:['verse writer','news printer'],
  sil:['choir singer','street performer'],
  ova:['night guard','works constable'],
  tea:['kitchen worker','pepper merchant']
}
export function occupation(f,p){
  const q=f.lives[p.id]
  return q?.closed?newTrades[p.id][Number(q.help)]:p.job
}
export function checkLives(c){
  const f=c.f
  if(c.hour<f.nextChange)return
  f.nextChange=Number.MAX_SAFE_INTEGER
  for(const [k,v]of Object.entries(f.lives)){
    if(v.closed)continue
    if(v.due>c.hour){
      f.nextChange=Math.min(f.nextChange,v.due)
      continue
    }
    v.closed=true
    const a=lives[k],text=a[v.help?'with':'alone'][1]
    f.news.push(text)
    if(v.help){
      bond(f,a.pair)
      move(f,a.side)
    }
    c.log('News from the quay. '+text)
  }
}
export function introduction(c,p){
  const f=c.f,l=lives[p.id]
  if(l){
    f.lives[p.id]={due:c.hour+l.days*24,closed:false,help:false,visited:false}
    f.nextChange=Math.min(f.nextChange,f.lives[p.id].due)
    c.log(l.first)
  }
  const extra=recognition[p.id]?.[c.past]
  if(extra){
    const [text,n]=extra
    c.log(text)
    bond(f,p.id,n)
  }
}
const recognition={
  ova:{
    siege:['Ova salutes out of habit. Halfway down the hand turns into an offer to shake. “The year of the siege?” There is a little brass square where the rank should be.',2],
    cell:['An old description is tacked to the back of the watch house door. Ova puts herself between you and the men reading it. “You and I are going to talk, clerk.”',-1]
  },
  fox:{
    cell:['He remembers your old office well enough to greet you by your former title. You notice he has told his man to take the ledger out of the room.',1],
    field:['He has forgotten your face. You have not forgotten the lettering on the cart that came to collect the seed loan.',-1]
  },
  lio:{
    field:['The two of you kneel without being asked. A knob of earth, the firm pressure that ought to make it crumble. He sees what you have lost in the way you put it back.',2],
    mill:['He counts the teeth on the little iron wheel for you and asks if you can hear the knock. You can. It is the same knock in every mill.',1]
  },
  mis:{court:['“A wedding singer?” She asks you to stand at the far end of the room and give her a single note. The two voices find each other exactly halfway.',2]},
  vez:{cell:['Vez addresses you very formally. There is a fellow feeling between people who have been ordered to sign what they cannot defend.',2]},
  ia:{court:['Ia says she thinks you sang at the wedding of a cousin, a night when everything cost twice what they had. It is possible. She remembers your hands.',2]},
  east:{mill:['The first thing he does is lay out the small pieces of a windlass in the order you would have done it yourself. It saves a good deal of talk.',2]},
  ko:{chart:['She sees you measuring the height of the step in the length of your own thumb. “You’d be surprised how far you can go on a bad measurement.”',2]},
  oro:{siege:['He has a tax receipt for the army that came by his house. Something in your bearing makes him take it out without a word.',-1]},
  ben:{chart:['He has seen your annotations in the margins of a secondhand atlas. “You got the rain right. How did you get the rain right?”',2]}
}
export function followup(c,add,p){
  const f=c.f,v=f.lives[p.id],a=lives[p.id]
  if(!v)return
  if(!v.closed&&!v.help){
    const known=a.job===c.job||c.rank(a.skill)>=4
    add('neighbour',a.choice,{group:'Neighbour',cost:known?{}:a.cost,hours:known?1:3,
      hint:'Decided in '+(v.due-c.hour)+'h. Helping changes the job and address. '+a.skill+' 4 or the right trade covers the cost.'},()=>{
      v.help=true
      c.log(a.work)
      bond(f,p.id,2)
      c.xp(a.skill,2)
    })
  }else if(v.closed&&!v.visited){
    add('return','See how things turned out',{group:'Neighbour'},()=>{
      v.visited=true
      bond(f,p.id,2)
      c.log(a.end[Number(v.help)])
      c.give(a.reward,v.help?2:1)
      if(Object.values(f.lives).filter(q=>q.visited).length===6)c.mark('round','Came back to six changed addresses')
    })
  }
}

