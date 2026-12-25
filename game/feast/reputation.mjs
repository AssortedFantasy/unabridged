import {appearance,nickname} from '../core/street.mjs'

// Preferences are set at invitation. Changing equipment or occupations
// while a guest waits never changes their order. Once they have had their
// story meal they go on to their second and then their ordinary rotation.
const memories={
  siege:['elbow','coreSteel',
    'Nessa grips your wrist. Her thumb settles on the place the shield strap used to rub raw. “I made a hundred soup barrels for that siege. A man fell in the third one. Put so much pepper in it we all forgot. Give me the thick kind. The stuff that sticks to your elbows.”',
    '“That’s it. That’s the taste of twenty bastards blowing on a spoon.” Nessa gives you a strip of edge steel she has carried in her sleeve since the retreat.'],
  field:['scarf','coreHoney',
    '“You kept looking in the bottom of the bread basket,” says Nessa. “I still do it myself. Spare me a heel of the dark sort and stew it with as many figs as you think would make a respectable woman sick.”',
    'Nessa folds up the greasy cloth and wipes the bowl with it. “I’ve got a comb in the cart. Let’s see what happens when we put the two together.”'],
  mill:['tower','coreHead',
    'Nessa takes a pair of dividers from her skirt. “Tell me how you would make a good high ceiling without falling in on the customer. Do it with a mushroom. Hungry enough to piss vinegar here.”',
    'Nessa cuts the roof crosswise with her knife. The hot cheese holds all the way across. “There’s a fortnight’s work in that.” She pays the first instalment in iron.'],
  chart:['acre','coreMap',
    'Nessa has seen you follow a route along the coloured grain in the tabletop. “I’ve got a farm up the river you won’t find on any map. Show me what a person can grow in a patch the size of a glass.”',
    '“Here!” Nessa takes out a chart of the Orr and underlines an island with the nail of her thumb. “No rent. Fine soil. Floats to the next parish in flood. Keep it.”'],
  court:['ash','coreSheet',
    'Nessa turns the cup over. She strikes the bottom with a ring and holds it up for you to give the note back to her. “I was the one who put you up on the barrel at the wedding. I’ve come for the grapes they were serving when we all got off it.”',
    '“Out of that whole night I remember two things. Those hot salt grapes and a naked arse sliding down a mountain of white linen.” She produces a folded sheet. “Recognise it?”'],
  cell:['silk','coreWax',
    '“There was a clerk looked like you. I owed three months on the shop. They let me pay up in the froth off the top of the vat.” Nessa turns her palms up and shows you where the tax man made her sign. “I’d like to give you a hint about that froth.”',
    'Nessa puts a finger in what’s left and prints her name on the table in white. “And there’s the end of the arrears.” She puts a cake of unused sealing wax into your hands.'],
}
// Keyed by the guest's index. Their favourite and trade depend on the
// person they think they're talking to, not on a generic fame multiplier.
const bargains=[
  [['join','clock','waste'],['boot','coreBoard','“I like to know what a tradesperson does with a worn-out thing,” says Nessa. “Give me something that’s come in from the street. Something with a sole.”','Nessa levers the heel off the boot for a second helping of the gravy. You have made yourself a customer and gained a clear board.']],
  [['wolf','ford','salt'],['net','coreNet','Orris takes you for a fellow pilot. “I’ll tell you the best place on the river for a cast if you can make me a better net than the one I lost last night.”','“Right at the tail of the bend. Go early.” He puts the spare net on your arm like a priest handing out cuffs.']],
  [['ward','edge','bear'],['elbow','coreHare','Alix takes up half the bench. “We could have a nice civilised dinner. Or you and me could put our elbows out and give the two nitwits behind us something to think about.”','The moment the cloth comes off the bowl Alix shovels in a spoonful and leans back hard. There are two grunts behind her. She buys you a hare loaf.']],
  [['hand','glass','oracle'],['ash','corePearl','Mim leans close enough that you can see each freckle on her nose. “Give me a taste strong enough I can feel it in the last tooth on the left. You know how exact I have to be.”','Mim rings a glass against each tooth. Pure music. A piece of milk glass falls out of her purse when she pays. “Take it. It’s the wrong white.”']],
  [['barter','palm','folio'],['button','coreLamp','Tove looks at your cuffs. “Lady came through yesterday in the same trade. Paid for a pony in silver buttons. How many can you set on a plate?”','“I’ll call that a week’s tolls.” The keeper undoes a button and makes you a present of a flask of good lamp oil.']],
  [['house','oath','field'],['scarf','coreMalt','Jules has mistaken you for the person who divided the last harvest pudding. “Give me another slice of that bread and fig thing and I’ll tell you who got the ring.”','“Me!” A gold tooth winks at you every time Jules laughs. You get the malt from the cake tin.']],
  [[],['float','coreFlake','Sar has spotted the shine of your jewellery. “A rich dish, completely wasted on me. I want one black fig all to myself in a glass of sour grape juice.”','Sar brings out a blue box on a fine chain. Inside it sits a handful of new salt. “For your glass next time.”']],
  [[],['slippers','coreWax','Bette stands up to receive you. It is the first time she has done it in thirty years. “We’re neither of us going to get five minutes alone in here. What I’d like is to walk out. Give me some slippers.”','The retired queen bolts both slippers, takes the back way out through the scullery and leaves her purse on the table. Empty, except for a stick of royal wax.']],
]
export function expectation(c,i) {
  if (c.f.calls[i]) return null
  if (!i&&memories[c.past]) return memories[c.past]
  const [jobs,deal]=bargains[i]
  if (jobs.includes(c.job)||i===6&&appearance(c)==='fine'||i===7&&c.fame>=30) return deal
  return null
}
export function payStory(c,r) {
  c.give(r[1])
  c.log(r[3]+' You receive '+c.item(r[1]).name.toLowerCase()+'.')
}
export function arrival(c) {
  const f=c.state.flags.core.supper
  if (!f.won) return ''
  return {
    mouth:'“'+nickname(c)+'! Come here to eat us out of the business?” Wick turns to a man in a corner. “Put another side on the fire.”',
    tun:'Wick holds out a cup. “Before you go any farther, I want to know what you’ve done to my water. If that’s Croft’s beer, you are going to be a very rich innkeeper.”',
    kiss:f.bed==='stage'?'Tessa Pike has chalked the date of her next ball across the door. Wick looks at you with the expression of a woman about to sell every bottle in the cellar.':'Every nail by the door holds a hat. A fine bed has been dragged up the stairs. “Dar said you knew all about it,” says Wick.',
  }[f.seat]
}
export function titleScene(c) {
  const f=c.f,s=c.state.flags.core.supper
  if (c.done('core:mouth')) return 'The Great Mouth can work with three ingredients, even without a smoke cupboard. A perfect three-part supper earns an extra 6 coin.'
  if (c.done('core:tun')) return 'Croft’s counter · '+f.cups+' measures of brown ale. Each supper with a drink earns 4 extra coin.'
  if (c.done('core:kiss')) return s.bed==='stage'?
    (f.band?'Tessa’s set · '+f.band+' suppers left at double the bill.':'Tessa will play a set for the dining room.'):'Dar can let a spare room by the hour.'
  return ''
}
export function richService(c,add) {
  const f=c.f,s=c.state.flags.core.supper,group='From the Red Boar'
  if (c.done('core:tun')&&f.cups===0) add('broach','Broach a bottle at the bar',{group,hours:0,cost:{coreBrown:1},
    hint:'Four drinks. Serve one with each supper for an extra 4 coin.'},()=>{
    f.cups=4
    c.log('Four small pewters come up from under the counter. Croft puts a line on each with a fingernail. “Any more and they’ll be in here all night.”')
  })
  if (c.done('core:kiss')&&s.bed==='stage'&&!f.band) add('dance','Engage Tessa and the fiddlers',{group,cost:{coin:15},
    hint:'The next three guests pay double. No one asks for a bed while the band is playing.'},()=>{
    f.band=3
    c.log((s.date==='Tessa'?'Tessa makes a great business of tuning on the landing where you kissed. ':'Tessa sticks two fingers under her tongue and whistles for the boys. ')+'The dancers go through the kitchen in pairs and come out the other side in threes. Everyone with a foot on the floor is paying for it.')
  })
  if (c.done('core:kiss')&&s.bed==='rooms') {
    const j=f.beds.findIndex(b=>!b)
    if (j>=0) add('short','Take a short booking from Dar',{group,hours:2,
      hint:'Earn '+(f.sheeted>j?9:6)+' coin. The room needs cleaning unless you employ the washer twins.'},()=>{
      const pay=(f.sheeted>j?9:6)-Number(f.laundry)
      c.give('coin',pay)
      if (!f.laundry) f.beds[j]={dirty:true}
      c.log((s.date==='Dar'?'Dar turns up and assures you he has personally tested the floor joists. ':'Dar comes in by the back stair, followed by two beefy women in matching hunting coats. ')+'The booking lasts until the sand runs out of the glass. You receive '+pay+' coin after expenses.')
    })
  }
}
