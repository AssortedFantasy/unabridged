import {job,keys,title} from './goods.mjs'
import {working,known} from './bench.mjs'

// A decision is local. Its consequences surface at the next shop in the
// chain even if that household has never met the player. The two schemes
// differ in who owns stock and who carries a bad week at the Piece Yard.
const lives={
  bake:{
    heading:'The night bread',after:'ore',
    story:'At two in the morning a woman in a pit jacket comes for the first loaves. Beck has already put them in a bag. The woman hands him a stiff piece of paper. There are thirty of them in the flour drawer.\n\n“Susa’s crew gets paid when the ore goes downriver. These are promises. If I give them to the miller I lose a third. If I give them back to Susa she’ll go without.” He looks out through the arch at the next shift coming up the street. “I’m not shutting the door on anybody. I just need flour.”',
    left:['Back the night oven','You take a shift in the dark hours. The miller wants a man on his wheel and is willing to be paid in work. Beck puts a chalk mark across the drawer. Everything below the line is paid for.','Susa has her old pit jacket on. From it she takes the corner of a paper promise and wipes a little grease off the joint of the tongs. She sees you looking. “Good for nothing now,” she says, with immense satisfaction.'],
    right:['Take a biscuit contract','The harbour will pay in advance for biscuit if you can put up a sample. Beck buys enough flour on the first payment to cover the whole drawer. Every second night the oven must now be kept hot until dawn.','“He paid for the paper himself,” says Susa. “I’m glad of it. Only my eldest is doing the nights at the oven now. We leave each other notes in the toes of our boots.”'],
  },
  spin:{
    heading:'The window seat',after:'salt',
    story:'Ada has the seat under the window. Thirty years ago she paid six silver pieces for the right to the daylight there. She intends her daughter to have the seat after her.\n\nAcross the room the newest hand, Ibb, holds a thread at arm’s length, brings it up to her eye, shifts it a little to the right. “When the light goes I can’t see which side of the reed it comes out. They dock me for every hole.” Ada stops her shuttle. “I know what that’s like. That’s why I paid.”',
    left:['Pay Ada out in shifts','You put your own name on the rota for the far wall. Ada gets a day off with pay each week until the debt is clear. Her daughter can take a turn at the good seat like everyone else. Nobody is pleased with this at first.','Ibb has brought a length of fine cloth to the pans. There is a single neat opening in one corner. “For the cord,” she says. “That’s the first hole I ever put in on purpose.”'],
    right:['Hang a wall of reflectors','You string taut cloth over a frame and whitewash it. It takes the light from the window and lays it down in a long stripe across the floor. There is still one bad seat. Ada’s daughter offers to take it on a trial.','Ada has come down for salt to mix with whitewash. Her daughter has begun to make the panels in the evenings. An order has come in for six at the new school.'],
  },
  wood:{
    heading:'The narrow bed',after:'fish',
    story:'There is a mark on the inside of the pit at the height of a man’s shoulder. “How far the water got,” says Linn, the boy with the shovel. He was down there when the bank came in. “I had a little room to turn my head, here.”\n\nThe yard can move up the bank, out of the wet. That would leave a hill to climb with every log. Or the boatbuilders will take the pit on, shore it properly and have the first pick of all the knees. Linn wants to keep his job. He wants very much to do it on top of the ground.',
    left:['Move the works uphill','You take the first turn on the windlass. It is hard slow work. From the top of the hill Linn signs to the cutters where to bring their next log. There is room up here to take the long lengths.','At the stairs an old woman is waiting with a clean shirt folded up under her arm. “He comes home dry now,” she says. “I keep bringing it in case.”'],
    right:['Let the boatyard buy in','You fit the first cross brace yourself. Linn goes down to the river to learn the names of the angles on a boat. There is a new gate at the yard and a man with a book sitting just inside.','Linn is standing in a boat with a crooked piece of wood held against his chest. A month ago he would have told you what it weighed. Now he tells you exactly where it will go.'],
  },
  herb:{
    heading:'The register of cuts',after:'bake',
    story:'Half the people who work the fen hold their patches by a mark on a wooden post. The posts rot out. The reeve has offered to pay for a map, with a line in violet for every holding.\n\nThe old colour maker, Oriel, sits very still while the reeve talks. After he goes she opens a cupboard. “This is the last map they drew of this place.” It shows a village of fifteen houses. The present house count is thirty-two. “Where will he put the others?”',
    left:['Copy every mark in the shed','For three evenings you take rubbings from the posts. On the last, two brothers arrive with the same post between them and a look of such determination that Oriel makes a sheet wide enough for both their hands.','A woman at the oven unfolds a paper with her mother’s mark on it. The baker takes it as security. On her way out she keeps one hand on the pocket where it lies.'],
    right:['Take the reeve on the water','You give him half a sheet to write on and pole him past all thirty-two houses. By the last one he is writing very small. He commissions three new charts and a register with a separate line for each working boat.','An apprentice clerk is at the bakery with a sample of the new register. Each house is charged a penny for the entry. She has come to ask whether it might be paid in bread.'],
  },
  fish:{
    heading:'The best hour',after:'oil',
    story:'For years the ferry has stood still at the change of tide. It gives the small boats a quiet hour to fish. Now the drivers on the high road are under orders to meet a southbound convoy. A missed crossing means sleeping on the road with their loads.\n\nMoss, the woman who owns the skiff, runs a hand down the old line of corks. “It’s the only hour my father can still bring a boat across on his own. I’d hate for him to have to ask.”',
    left:['Work a quiet channel','You lay a light line of buoys well above the chain. A horse can draw the boat along it without working the great paddles. The drivers take turns at the traces. Moss’s father complains that the quiet is making him sleepy.','Two drivers at the mill have drawn the short straw for the channel. One has brought an apple for the horse. The other has brought a piece of string to see if the fishing is as good as they say.'],
    right:['Give the convoy the early boat','The drivers pay a fixed sum for the crossing. It will keep a hand on the stairs to help the small boats. Moss’s father puts in for the job. “I know which of them need help,” he says. “You needn’t tell them I do.”','On a post outside the mill is a notice in a large uncertain hand. BOATS MET. LOADS WATCHED. OLD MEN TAKEN OUT FISHING. Underneath it a little row of names has begun to grow.'],
  },
  salt:{
    heading:'The sweepings',after:'wood',
    story:'What sticks under the gate of a pan belongs to the rakers. Their children come down at dusk with small bags to collect it. In a good summer the sweepings pay for the winter coal.\n\nA new sluice gate has arrived from the works in Lorn. The fit is exact. Dalla, who tends the middle pan, puts a finger to the joint and looks up at you. “Try getting a grain through there.”',
    left:['Measure out the old share','You work a rake beside Dalla and weigh everything that comes off the gate. By the end of the shift the children are arguing for a second weighing. A level scoop from each finished pan is more than they ever got before.','The first coal has come up from the shore. It was paid for outright and the carriers have been sent back with full bellies. Dalla’s eldest is learning the saw.'],
    right:['Order a second settling pan','The new gate holds so well you can keep a pan of your own behind it. The rakers own the water together. They will need good timber and someone to keep the books. Dalla says she will do one if you find her the other.','For once a cart has come from the shore to buy wood instead of selling salt. On top of it rides Dalla with a little rule, measuring the bed of the cart over and over.'],
  },
  oil:{
    heading:'The small measure',after:'spin',
    story:'The miller keeps the lightest weight in a little leather pouch. You can see where a curl of metal has been filed off the bottom. It comes out when a poor carrier needs seed on credit. “I let them have a little more,” he tells you.\n\nEb has kept every bill for ten years. “Some weeks he uses it when I sell and some when I buy. I don’t mind a kindness but I’d like to know whose it was.”',
    left:['Cast one public set of weights','You put the new weights on a chain at the door. Anyone crossing the pass can check their load. The first is the miller, who finds that he has been buying his mules’ feed short for years.','Eb’s eldest has taken a loom. Her father has brought the first month’s rent in three bags, all of them the same size. He sets them down very gently under her seat.'],
    right:['Set up a carriers’ counter','The carriers rent a bench in the lightest part of the mill and weigh every sack themselves. They pay the miller a fixed fee for each turn. In a good month he will do better than before. In a bad month the mule must still be fed.','The first dividend from the counter has arrived. A woman on the high bench pulls a little square of comb from her lunch and offers you half. “All the way from the hill,” she says.'],
  },
  ore:{
    heading:'The boy on the scale',after:'herb',
    story:'The forge boy and his brother carry the bars up from the stamping floor. At the end of the day a man adds up the weight of all the pieces still on the rack. The boys are paid on that weight. No one counts the pieces that go down the chute for another heat.\n\n“Once I carried the very same bit of iron up the stairs six times,” says the smaller boy. “I know because I put my mark on it with a file.”',
    left:['Count the loads at the foot','You sit on the bottom step for a shift and put a cut in a stick for every load. The smiths come down at the end to see the tally. They agree to pay on the stick if the boys will sort the good cold ends out for them.','The two brothers are teaching Oriel how to make a tally that cannot be altered. She gives them a little cake of wax to try on the other end of the stick.'],
    right:['Build a returning hoist','A basket travels down under the weight of the spoiled work and pulls up the next load in exchange. The smaller boy looks at it without much pleasure until the smith asks who he thinks ought to take charge of the brake.','The boy with the brake has ordered a chart of the coast. He wants to find a boat with a winch like the one he runs. His brother is going to write home for him.'],
  },
}
const pledges={
  bake:['Give the ovens a night shift.','Provide a loaf for the shipper.',{coreHare:1}],
  spin:['Cover Ada’s turn.','Supply a close web.',{coreCanvas:1}],
  wood:['Haul the tackle up the hill.','Fit a clear board.',{coreBoard:1}],
  herb:['Copy the marks by hand.','Provide a sheet for the map.',{corePaper:1}],
  fish:['Set the line and haul the boat.','Provide a length of line.',{rope:1}],
  salt:['Work through one tide.','Supply the pan frame.',{wood:2}],
  oil:['Watch a day of weighing.','Provide the counter’s lamp.',{oil:1}],
  ore:['Count a whole shift.','Supply the hoist.',{iron:1}],
}
const local={
  bake:'Bake an extra biscuit on each good ship’s batch.',
  spin:'Saved drafts also give flax tow.',
  wood:'Get two extra feet per bole.',
  herb:'First quality also yields ink.',
  fish:'Shoals return in three hours.',
  salt:'Perfect pans give flower salt even after skimming.',
  oil:'Comb with every ordinary pressing.',
  ore:'Get iron back on a job with no reheats.',
}
const favours={bake:'right',spin:'left',wood:'left',herb:'right',fish:'left',salt:'left',oil:'right',ore:'left'}
const premium=id=>favours[id]==='left'?'right':'left'
export function units(c,id) {return Number(known(c,id)===premium(id))}
export function lead(c,id) {
  const b=working(c,id)
  if (b.tab==='talk') return lives[id].story
  if (b.choice) return 'Terms · '+lives[id][b.choice][0]+'. '+(units(c,id)?'A further 2 coin per unit shipped in the Piece Yard.':local[id])
  if (!b.runs) return 'Finish a batch on your own account to meet the people behind the work.'
  return 'Talk about '+lives[id].heading.toLowerCase()+' to take a part in the business.'
}
export function livesActions(c,add,id) {
  const f=c.f,b=working(c,id),t=lives[id],group=t.heading
  if (!b.runs) return false
  if (b.tab==='talk') {
    for (const [index,k] of ['left','right'].entries()) add('job:'+k,t[k][0],{group,
      hours:index?2:4,cost:index?pledges[id][2]:{},
      hint:pledges[id][index]+' '+(premium(id)===k?'Add 2 coin per unit shipped from this workshop.':local[id])+' Permanent.'},()=>{
      b.choice=k
      b.tab=''
      c.xp(index?'guile':'heart',2)
      c.log(t[k][1]+'\n\nWord of this will reach '+title(t.after)+'. Your work can now be sent out on commission from the Piece Yard.')
    })
    add('job:later','Return to the bench',{group,hours:0},()=>{
      b.tab=''
      c.log('There is work enough here to keep you busy while you think about the proposal.')
    })
    return true
  }
  if (!b.choice) add('job:talk','Ask about '+t.heading.toLowerCase(),{group:'Terms of work',hours:0,
    hint:'Negotiate a share in this workshop. Both arrangements open a route to declaring your trade.'},()=>{
    b.tab='talk'
    c.log(t.story)
  })
  return false
}
export const pending=c=>keys.filter(k=>known(c,k)&&!working(c,k).proof)
export function later(c,add,id) {
  for (const k of pending(c).filter(k=>lives[k].after===id)) {
    add('job:news'+k,'News from '+title(k),{group:'Word along the road',hours:0,hint:'See what became of your agreement. Learn from the people who depend on this work.'},()=>{
      working(c,k).proof=true
      c.log(lives[k][known(c,k)][2])
      c.xp('heart',2)
      c.mark('link'+k,'Followed the work of a '+job(k).toLowerCase()+' to '+title(id))
    })
  }
}
export const news=c=>pending(c).map(k=>title(k)+' → '+title(lives[k].after))
