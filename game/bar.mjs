import {probateTests} from './bar/estateTests.mjs'
import {probateInit,tribunalPlaces,tribunalItems,tribunalScene,tribunal,estateLead,citeConstitution} from './bar/probate.mjs'
import {chamber,payInit,chamberText,civilLead,wages,practice} from './bar/wages.mjs'
import {influence,ally,grudge,study,fingers,tools,hasItem} from './heist/ledger.mjs'
// Last Court → barHall. Exports bar:admitted, :silk, :counsel, :charter,
// :law0…7 (weight, death, passage, body, echo, notice, work, review),
// :won0…7 for outright acquittals, and barRibbon (counsel’s ribbon).
// Rows of testimony belong to the three judges in order. Each exhibit has
// the index of the statement it impeaches. The last exhibit is confidential.
const bench = ['Eel','Spoon','Kit']
const objections = ['Secondhand report','Threat or coercion','Assumes guilt','Let it stand']
const line = (claim,press,answer)=>({claim,press,answer})
const find = (where,label,title,refutes,text)=>({where,label,title,refutes,text})
const cases = [
{
  title:'The penny loaf', name:'Mab Turn', charge:'Short weight',
  brief:'Mab sold the workhouse a hundred penny loaves at a pound apiece. The court found only ninety pounds of bread. She faces the pillory with a mouthful of hot dough.',
  client:'“Do you know what a hundred loaves smell like coming out at once? My man came all the way back from the wars for it. He never reported back. Please keep him out of the minutes.”',
  witness:'Overseer Pott',
  opening:'“A boy from the ovens told my man he’d seen Mab picking dough off the scale.”', objection:0,
  rebuff:'“Fetch the boy.” There are fourteen boys. Pott’s man couldn’t tell you which one. The report comes out.',
  lines:[
    line('“By charter each loaf must still weigh a pound on delivery.”','“The charter hangs over the kneading trough. I make a point of reading it from the street.”','Eel reads the words very slowly. “As it goes IN. Perhaps you have the oven turned the wrong way round.”'),
    line('“Only a cheat could lose ten pounds in one firing.”','“I tried a pound of clay myself. It came out nearly the same. You could hardly call a pie wetter than clay.”','The clerk tears open the test loaf. Steam covers the bench in beads. Spoon wipes his spectacles on Pott’s sleeve.'),
    line('“She keeps no night staff. She took the second wage as well.”','“The porter saw a man in her shift. A husband would count, I suppose, if she could produce one.”','A man in a floury shift steps into the light. Mab mouths an apology. He bows to the gallery as if he has just finished a turn.')
  ],
  finds:[
    find('green','Fire a marked pound of dough','Test loaf',1,'The baker weighs a pound of raw dough against a lead ring. After firing it takes a tenth of a pound of butter to make up the difference.'),
    find('court','Unroll the bakers’ charter','Oven clause',0,'“A pound of good dough put to the fire for every penny taken.” A miniature shows the oven boy carrying a pair of scales.'),
    find('inn','Track the midnight delivery','Deserter’s tally',2,'The former pikeman at the Fox has a night porter’s stick, notched two hundred times. He has been baking for a year. His wife knows him as Ned.')
  ],
  exposed:'A sergeant waits for Ned at the back gate. He gets leave to finish the week’s baking before they take him away.',
  bargain:'Mab provides an extra loaf for every ten. The children eat well. By winter she has sold the second oven.',
  win:'Mab opens the shutters in time for supper. A queue of little people stands very straight outside, each with one copper penny.',
  loss:'The reeve cools the dough first. No one can say afterwards whether this was an act of mercy or economy.',
  reversed:'The reeve comes to the shop to apologise. Mab makes him say it to the queue, one customer at a time.',
  law:'Weight at the oven', rule:'Public bread must be weighed before firing. Compare the original measure in later cases.',
  aftermath:'The workhouse throws open its scales to the public. A line of women arrive with their own weights in their aprons.',
  applies:[2,4,6,7], judge:1,
  remedy:['green','Check the parish scales',{bread:3},'A little brass fish has been living under one pan. The children let you keep your share of the correction.']
},{
  title:'The third widow', name:'Alba Fish', charge:'Bigamy',
  brief:'Alba married a cooper last week. Her first husband has objected from Stillwater. If the marriage stands she keeps the herring boats. Otherwise he gets the boats and she gets seven years in a dry house.',
  client:'“If a man dies, you cry. If he comes home to borrow your good knife, you lend it. What exactly are you to do when he comes home to borrow your new husband?”',
  witness:'Oris Fish, deceased',
  opening:'“I gave my first deposition with the verger’s boot on my windpipe. It’s the one I mean to stick to.”', objection:1,
  rebuff:'The verger takes a guilty step back. A ghost has no breath to lose but he knows exactly what it felt like to lose it.',
  lines:[
    line('“A wedding binds until our last quarrel. We’ve several good years of those left.”','“I spoke the old words into the marriage cup. Whatever the priest wrote down afterwards is his affair.”','The cup repeats the vow in a much younger voice. Oris has the grace to look pleased at the sound of it.'),
    line('“I was alive at her second wedding. I stood on the west bank in the rain.”','“The bells struck two. My feet got wet. I always said I’d know when I died and I felt nothing.”','The ferryman sets a silver coin on the tongue of the witness. It fits the dent like a pea in a pod. Oris sits down.'),
    line('“I never consented. I’d sooner break every hoop in town than let her marry him.”','“I sent the cooper a note on the eve of the ceremony. A challenge, you might say.”','The cooper reads the last line twice. “I’ll be glad for both of you.” The gallery waits for the rest of the letter. Alba nods.')
  ],
  finds:[
    find('still','Find the west bank sexton','Tongue cast',1,'The sexton keeps casts of the coins he laid out that week. Oris took a clipped sixpence on Monday. The wedding was Friday. The dead cross the bridge freely at low water.'),
    find('quay','Drink from the shipboard wedding cup','Repeating cup',0,'Warm it with small beer and it gives back the vows. “Until the first of us dies,” says Oris. The word “dies” sticks a little.'),
    find('free','Read the cooper’s billet','Private billet',2,'“Say yes to Alba. We can still meet on Thursdays, my love. I’ll be glad for both of you.” The cooper asks if his aged mother really has to hear this.')
  ],
  exposed:'The cooper’s mother puts on her good bonnet and goes over the bridge to have a word with Oris about Thursdays.',
  bargain:'The three of them agree to share the fleet and the cooper’s best room. The sleeping arrangements go unrecorded.',
  win:'Alba takes the tiller. The cooper has made the boats a fine set of new barrels, big enough for the catch of two lifetimes.',
  loss:'Alba hangs her wet clothes in a cupboard without windows. Oris spends the first week trying to remember how to reef sail.',
  reversed:'When they open the dry house there is just time to catch the tide. Alba goes down the quay in her stockings.',
  law:'One marriage on each bank',rule:'Death ends a civil bond. The dead may testify in person about the living.',
  aftermath:'The register acquires a second column. The first couple to use it have a combined age of eleven hundred years.',
  applies:[3,4,7],judge:0,
  remedy:['still','Witness a second wedding',{coin:5,cloth:1},'The brides have had centuries to plan the quilting. Your fee includes a square of the sky over the orchard where they met.']
},{
  title:'The orchard at large', name:'Three Hills Parish', charge:'Trespass by orchard',
  brief:'Three hundred plum trees have trampled the duke’s new maze. The parish is charged as their keeper. The duke demands the common pasture in satisfaction.',
  client:'“We’ve had the trees since the queen’s flood,” says the beadle. “The oldest one remembers when we were a pond. It’s the children I’m afraid for. They’ve been out with the billhooks.”',
  witness:'Moss, the duke’s gardener',
  opening:'“How long had the beadle been planning this trespass when he first bought the ladders?”',objection:2,
  rebuff:'“We are still on whether he did it,” says Eel. “You may reserve how often he beats his wife for later.”',
  lines:[
    line('“His Grace bought the right to close the plum road.”','“The deed says ALL TRAFFIC. There’s a little picture of a goose on it.”','Eel puts a pin through the goose. “This is a wayleave for poultry. Show me a tree with feathers.”'),
    line('“The trees walked east, away from the church and into the maze.”','“The furrows were fresh. A trail of little stones ran right back to the church door.”','Spoon tips out a bowl of chalk. “Loose stones collect at the heel, where a root comes out. You’ve read the tracks backwards.”'),
    line('“The children called the trees into the crop to steal plums.”','“I heard a horn, then a crack like a big bone going. One boy had a hook in his hand.”','The boy can hardly breathe for trying to blow the whistle. At the first thin note, roots lift out of the court garden and point away.')
  ],
  finds:[
    find('court','Examine the painted deed','Goose licence',0,'The duke may bar “all traffic in geese and ganders on the lesser way”. A rider reserves the great fruit road to all comers.'),
    find('fell','Cast a tree print in chalk','Root mould',1,'A hill on the move passes beneath you. The walking roots leave smooth crescents to the west and a heap of kicked-up chalk on the east. They’re heading west towards the church.'),
    find('woods','Follow the children after school','Poacher’s whistle',2,'A child saws through the fence to free a yearling plum, then blows a retreat. The trees shy away from the whistle. Cutting the duke’s fence carries a fine of a pound a foot.')
  ],
  exposed:'The beadle has to sell the school clock to pay for the fence. For a full term the children come and go by the sun.',
  bargain:'The parish plants the orchard along the paths of the maze. At harvest the paths rearrange themselves in order of ripeness.',
  win:'The duke discovers the maze was built across the annual homecoming of the plums. A little boy is elected to the parish council on the strength of his pruning.',
  loss:'The duke puts a wall round the pasture. The cows line up on the other side, chewing the cud and looking in.',
  reversed:'Each family takes home its share of the wall. By noon half the village has a new front step.',
  law:'The right of rooted passage',rule:'Seasonal passage predates a private boundary. Public need may excuse trespass.',
  aftermath:'Every wall in Houndfell acquires a gate as wide as a hill. Toll keepers take to farming.',
  applies:[0,5,6,7],judge:2,
  remedy:['fell','Walk the first trees home',{wood:3,herb:2},'You guide a row of saplings through the open gates. They leave their winter deadwood on the stile for you.']
},{
  title:'The queen’s left hand', name:'Wren Bucket', charge:'Theft from the crown',
  brief:'Wren, a former pickpocket, walked out of the palace with the hand that signs the queen’s orders. It was stitched to Wren’s wrist. Royal surgeons want it back by noon.',
  client:'“They took my hand in a fine and trained it to write. I saw it tapping against the glass. That little tune I used to play on my mother’s ribs. She’s alive, by the way. On paper she died six years ago.”',
  witness:'Keeper of the royal sleeves',
  opening:'“I weighed the hand when I took it and weighed it again on Monday. Here is my book.”',objection:3,
  rebuff:'The weighing book goes in. The hand turns its own pages while the keeper is looking the other way.',
  lines:[
    line('“The fine conveys title forever, even if paid.”','“An order in six parts. I’ve only seen the first five. The sixth was used to wrap a finger.”','The clerk unwraps the digit. Eel reads the order of redemption aloud. Several jurors look thoughtfully at their noses.'),
    line('“Wren broke the case with a hammer from the corridor.”','“The hinge was whole. The panel lay all over the red runner. I swept it up.”','A pane is struck in demonstration. Shards rain out over the runner. The keeper looks at the hand. It makes a small fist.'),
    line('“No one offered a penny to redeem the hand.”','“An elderly woman came in with a bag of coppers. A dead taxpayer can’t pay a fine, surely.”','The keeper counts the coppers a second time while Wren’s mother watches. “Exact change,” he says in a small voice.')
  ],
  finds:[
    find('ruin','Ask a reliquary mason about impact','Broken pane',1,'All the shards landed on the corridor runner outside a sealed cabinet. The mason taps a spare pane. “Glass flies away from a blow.”'),
    find('market','Trace the paper round the spare thumb','Sixth article',0,'A thumb wrapped in greasy parchment is offered as security for a loan. The last line gives back all rights when the full fine is tendered.'),
    find('free','Ask for the dead woman’s receipt','Widow’s receipt',2,'The keeper has signed for sixty copper pennies in full. The signature is still wet. Producing this means admitting a living woman has drawn a death pension for six years.')
  ],
  exposed:'Wren’s mother loses her pension. She finds better work counting fingers for the opposition.',
  bargain:'The hand signs decrees on Mondays and Wednesdays. The rest of the time it earns an honest living turning pockets inside out for a tailor.',
  win:'Wren rubs the numb fingers until a little warmth comes back. The queen has to learn her letters at last.',
  loss:'The hand resumes its duties. Occasionally it writes a swearword between two perfectly good clauses.',
  reversed:'The order goes up to the palace to be signed. The hand takes it down the back stairs in person.',
  law:'A person in every part',rule:'Bodily claims expire on tender of payment. A severed part may act on its own behalf.',
  aftermath:'A hundred ears arrive in pairs at the Office of Remission. They settle on the rail to hear their names called.',
  applies:[1,2,6,7],judge:2,
  remedy:['heistDen','Write a petition for a missing part',{coin:6},'You set up shop under the wedding dress. The first petition, pressed flat in a book, is for a woman who has lost her third dimension.']
},
{
  title:'The sixth note', name:'Master Bero', charge:'Murder by music',
  brief:'A pearl diver in the Lantern Sea burst like a ripe fruit on the sixth note of a horn call. Bero, his rival in love, had the horn. The widow wants him sunk in the same place.',
  client:'“I loved him, if that counts. I got him on that boat. When the searchers pulled up the line it was just his boots and the note still ringing between them. My sister can tell you about the line. Best you leave her out. She’s working under my ticket.”',
  witness:'Captain Coil',
  opening:'“My sister says the ship’s parrot heard Bero swear revenge. A parrot’s no liar.”',objection:0,
  rebuff:'The parrot is sworn in. It gives the name and address of the late cardinal of Lorn and demands a small beer.',
  lines:[
    line('“The master of music is responsible for every sound on board.”','“The copy I have says ‘for the sounding of all’. There’s a bit off the bottom.”','“Leads,” supplies Eel. “Sounding leads. The article is about measuring depth. I take it the composer was never a plumb weight.”'),
    line('“I saw Bero blow. Six beats later the fatal call reached the diver.”','“Six beats on the ship’s drum. Every man in the boat heard it at the same time as the diver.”','The court waits while the lamp goes down on its line. Nine long beats. Spoon looks back at Bero. “Someone played the tune before you.”'),
    line('“The diver pulled the cord to warn us of Bero’s threat.”','“Three tugs. I gave the order for the horn myself, in answer.”','Coil cannot bring himself to look at the little girl on the rail. “I thought you were your brother.” “Everyone does,” says the child.')
  ],
  finds:[
    find('coast','Piece together a salt-stained article','Mariner’s code',0,'The only mention of “sounding” governs lead weights thrown on a line. The master of music is responsible only for dance engagements.'),
    find('under','Time an echo on the black beach','Nine-beat lamp',1,'The guild lamp lights the instant a new sound reaches it. Even in a straight drop to the pearl beds it takes nine beats for the lamp to light.'),
    find('mine','Follow the line girl off shift','Child’s gloves',2,'The little girl in her brother’s gloves demonstrates the three-tug signal. It means the air hose has caught in the drum. She gave it herself, on deck. Children below thirteen are banned from dive crews.')
  ],
  exposed:'The child loses her ticket. The captain keeps his. On the next trip there is no one small enough to get inside the drum.',
  bargain:'The widow takes the horn as a blood payment. Every year at low water she plays five notes and listens for an answer.',
  win:'They lift the drum and find a second horn, a safety whistle that sounds when a hose kinks. The widow cuts it loose with a bread knife.',
  loss:'A ballast stone drags Bero down. Nine beats later the sound of his own scream catches him.',
  reversed:'They send the pardon down on a line. It comes up with a dozen names scratched into the wax. The kings call for the register of the drowned.',
  law:'Time allowed for echoes',rule:'A delay must be measured before a distant witness can fix the time of an act.',
  aftermath:'All along the black beach, families waiting on a signal learn to count to nine before they start to grieve.',
  applies:[0,1,5,7],judge:1,
  remedy:['under','Calibrate the diving lamps',{gem:1},'A long wait with your wrist in the cold black water. The divers pay by slipping a pearl into your palm from below.']
},{
  title:'The war on Mrs Teal', name:'Mrs Teal', charge:'High treason',
  brief:'A line on the king’s new map passes straight through a farmhouse. Mrs Teal took a basket of eggs from the east pantry to the west parlour. The quartermaster calls it provisioning the enemy.',
  client:'“Would you like an egg? The hens go about as they please. If I tell the court whose trousers were drying in my parlour, do you suppose they’d hang him too?”',
  witness:'Quartermaster Usher',
  opening:'“I promised her I’d put the hens to the sword unless she signed. Here’s her mark.”',objection:1,
  rebuff:'The confession is withdrawn. The hens, released from sequestration, immediately make a deposit of their own.',
  lines:[
    line('“The order took effect the moment His Grace put his name to it.”','“The crier was half a day behind the advance party. He suffers terribly from blisters.”','Eel points to the empty space for the crier’s seal. “The law here is what comes out of his mouth, sore feet or no.”'),
    line('“Her pantry stands east of the frontier oak.”','“I paced it out from the trunk myself. The map puts the boundary through the mark on the bark.”','Spoon clips the survey tracing over the map. “That oak has made two feet of new bark since this was drawn. The pantry has stayed put.”'),
    line('“The eggs were breakfast for six enemy officers.”','“An orderly came out with six pairs of blue trousers. What else could I suppose?”','A little man with a tape round his neck identifies the buttonholes. All six pairs are for one groom. He looks desperately at the girl in the public seats.')
  ],
  finds:[
    find('woods','Bore a core through the old oak','Tree rings',1,'The boundary is fixed at the original mark two feet inside the trunk. The pantry is one foot west of that mark, in the same country as the parlour.'),
    find('market','Collect the tailor’s ticket','Six alterations',2,'Six blue trousers for one man, Mrs Teal’s nephew, a bridegroom bound for the other side against his colonel’s orders. He ate two eggs. The cat got the rest.'),
    find('pass','Trace the limping crier','Secret order',0,'The order binds only from public proclamation. The crier was still in bed with a married innkeeper when breakfast went across. They beg you to spare a thought for the husband.')
  ],
  exposed:'The innkeeper gets the house. Her husband gets the crier’s fine pair of boots. The crier goes barefoot to the next war.',
  bargain:'For the duration of hostilities Mrs Teal undertakes to keep all the eggs under one hen, on the hearth. The hen is accorded neutral status.',
  win:'Mrs Teal eats breakfast in two countries as often as she likes. Usher has to requisition a map with a little turn in it.',
  loss:'The farmhouse is declared a conquered territory. Usher sets up his headquarters in the parlour. The cat takes to guerrilla warfare.',
  reversed:'Under the terms of surrender the officers put back the furniture. The cat keeps a tassel from a dress uniform.',
  law:'Notice before force',rule:'A secret order cannot bind a subject. A public reading is required.',
  aftermath:'At every crossroads a man on a stool is reading out the tax code. For a month travellers find the long way round.',
  applies:[0,2,3,6,7],judge:0,
  remedy:['pass','Read the latest frontier changes',{coin:4,bread:1},'The words carry well in the pass. An elderly man asks you to do the part about his hedge again.']
},{
  title:'A day without hands', name:'Jory Crick', charge:'Sabotage',
  brief:'All two hundred pit hands laid down their tools at noon. A minute later the main pump failed and the lower levels flooded. The mine owner seeks the value of the copper, down to the last nail, from the strike leader.',
  client:'“I hit him once,” says Jory. “Before we went out. He offered me a place on the board. It’s a matter of some embarrassment that I wanted it.”',
  witness:'Lady Flint, proprietor',
  opening:'“Why did Crick choose to wreck the pump before walking off the job instead of afterwards?”',objection:2,
  rebuff:'“First the wrecking,” says Eel. “Then the choosing.” Lady Flint scratches one question off a long list.',
  lines:[
    line('“Everyone on the pay list has a duty to tend the pumps.”','“There’s an annex. I had it read to the men on the first day of the new contract.”','Eel gives the contract to a miner. He runs his thumb down the line of signatures. No one from the pump house has signed.'),
    line('“A dry pump cracks like this in a minute flat.”','“A bright fresh crack, the length of my little finger. My engineer told me so.”','Spoon prises out a tiny fern and plants it in his snuffbox. “This one has lived through at least one winter.”'),
    line('“He wanted the water high enough to drown me.”','“He came to my office that morning and struck me in the face. That is the last I saw of him.”','Lady Flint produces a handkerchief with one brown spot on it. Jory turns it over. On the other side her own hand has signed the evacuation order.')
  ],
  finds:[
    find('mine','Take a rubbing from the broken pump','Fern in the crack',1,'Winter spores in the deepest part of the fracture. A line of orange rust right to the edge. This crack was old before the men went out.'),
    find('free','Read the company annex','Specialist clause',0,'“Only pump men shall tend a pump. All others do so at their peril.” The two specialists rented from the city have never missed a day.'),
    find('court','Find the stained evacuation order','Bloody linen',2,'Jory got Lady Flint to sign everyone out, herself first, before noon. The order on her handkerchief is also evidence of an assault. He asks if he can tell his little girl himself.')
  ],
  exposed:'Jory pays a month’s wages for the blow. When he tells his daughter she asks whether it hurt his hand.',
  bargain:'The men agree to drain the pit in return for a seat on the board. They send Jory’s daughter to sit in it on Sundays.',
  win:'Lady Flint pays for a new pump. The first thing up in the bucket is a drowned rat wearing one of her earrings.',
  loss:'The debt takes two hundred lifetimes to pay. Jory signs away his next two hundred. They give him a silver watch.',
  reversed:'One by one the signatures vanish from the book. At the very last Jory feels a small hand in his. Then it too lets go.',
  law:'A right to down tools',rule:'A worker may leave without inheriting a master’s obligations.',
  aftermath:'A working day in Copper Delve ends with the first man to say he has had enough. For a week the men compete to be last.',
  applies:[0,3,4,5,7],judge:2,
  remedy:['mine','Audit the pit’s wage basket',{ore:2,coin:3},'The men put a thumbprint beside every bag. Each mark contains a perfect print of the grain of a shovel handle.']
},{
  title:'The case of the little door', name:'Sella Quill', charge:'Usurping the throne',
  brief:'Sella, your clerk, is accused of bringing the dead kings back to work. Every writ she copied for you is said to be a separate act of treason. The present king has come to prosecute in person.',
  client:'“Before you say a word, I did open the little door. I used a nail. You’ve seen how the dead queue outside in the rain. I thought they might sign a few of their own death certificates and go home.”',
  witness:'His Majesty the present king',
  opening:'“I watched her turn the nail with my own eyes. It is an excellent nail and I have it here.”',objection:3,
  rebuff:'The king lays the nail across a cushion of state. Sella declares it to be worth a farthing in its present condition.',
  lines:[
    line('“Any man who enters by the little door is at once king.”','“My mother carried me through it ten minutes after I was born. I have been king every minute since.”','Eel shuts the book. “You were born on a Tuesday, sir. At the earliest, you have been king since Wednesday.”'),
    line('“My fathers walked in through that door the minute it opened.”','“A wave of wet feet. The draught blew out every candle. Judge Spoon was still in his nightshirt.”','The tracks are going the other way. Spoon looks down at his shoes, wet still. “We were trying to get out.”'),
    line('“She wanted a kingdom where she could pick her own king.”','“She even wrote up a list. There was a little cross beside the names of the ones she liked best.”','Sella reads out the crosses. “No known relatives. No address. Too frail to travel alone.” Kit recognises his own name at the bottom.')
  ],
  finds:[
    find('still','Compare the rolls of the unclaimed','Sexton’s list',2,'A cross is the sexton’s mark for the unclaimed. Sella has been finding beds for the dead. One of the strongest has offered to push the chair of an old rival.'),
    find('court','Take up the carpet at the little door','Salt prints',1,'Footprints in the salt get fainter as they approach the outside steps. Wet heel marks inside the court. Dry toes on the road beyond.'),
    find('ruin','Read the nursery register','Midwife’s oath',0,'A king must be acclaimed at dawn following entry. A note in the margin says the present king was never acclaimed. On that particular morning everyone overslept. Sella knows what will happen if the palace finds out who showed you this.')
  ],
  exposed:'The old midwife goes into exile. For her journey Sella packs a loaf, a little salt and a golden rattle engraved with the wrong date.',
  bargain:'Sella takes the key and the title Keeper of the Little Door. She has to lock it every night, even when the old people ask to go home.',
  win:'The king withdraws with his nail. Sella lifts the latch. For a long while the sound of many feet on the steps is like the rain that brought them in.',
  loss:'Sella is set to copy her own sentence until the day she dies. Several old kings wait outside her cell every evening to walk her home.',
  reversed:'Sella turns in her quill. The jailer shows her how to work the lock from inside, in case she ever has to come back.',
  law:'A door that opens out',rule:'Any subject may demand review by a bench of the dead. No crown may withhold the key.',
  aftermath:'The colonnade fills up with chairs. At the far end, wearing an old man’s hat against the sun, a little boy is patiently hearing his grandfather’s appeal.',
  applies:[0,1,2,3,4,5,6],judge:0,
  remedy:['court','Sit in review for the dead',{coin:8},'A morning of disputes between old kings about the ownership of sundry pets. By lunch they have agreed to share the tortoise.']
}
]

const freshRecord=()=>({clues:[],result:'',exposed:false,visits:0,due:0})
const file=f=>f.files[f.current]
const current=f=>cases[f.current]
const closed=f=>f.files.filter(x=>x.result).length
const wins=f=>f.files.filter(x=>x.result==='law'||x.result==='win').length
const votes=h=>h.points.filter(p=>p>=4).length
const examined=h=>h.broken.length+h.conceded.length===3
const rolls=f=>f.files.filter(x=>x.result==='law').length
const group='Counsel’s table'
const hall='barHall'
const charged='A narrow win brings 12 coin. A unanimous court can also make law for 5 coin. Free briefs waive both fees.'
const tally=h=>bench.map((judge,i)=>judge+' '+h.points[i]+'/4').join(' · ')
const tag=(a,k)=>a.finds[k].title+(k===2?' (private)':'')
const exhibits=(f)=>file(f).clues.map(k=>tag(current(f),k)+' — '+current(f).finds[k].text)
const journalCase=(c)=>current(c.f).name+' · '+current(c.f).charge+'.'
const lead=(c,x)=>x.label+' at '+c.place(x.where).name
const bump=(h,i,n)=>{h.points[i]=Math.max(0,h.points[i]+n)}
const speak=(c,text)=>{
  const h=c.f.hearing
  h.sand--
  h.focus=-1
  c.log(text+' '+tally(h)+'. '+h.sand+' turns left.')
}
function end(c,result) {
  const f=c.f,i=f.current,a=current(f),r=file(f)
  const money=f.hearing?.free?0:({win:12,law:5,bargain:4,loss:0})[result]
  const appeal=r.appealing
  // A split conviction leaves one opinion on file. Only the most recent
  // panel counts. Shelving an appeal or changing panels keeps the original.
  delete r.dissent
  if(result==='loss'&&votes(f.hearing)===1){
    r.dissent={judge:f.hearing.points.findIndex(n=>n>=4),conceded:f.hearing.conceded.slice()}
  }
  r.result=result
  delete r.appealing
  f.current=-1
  f.hearing=null
  if(result==='win'||result==='law'){
    if(appeal)c.log(a.reversed)
    c.log(a.win)
    c.mark('won'+i,'Cleared '+a.name)
    c.xp('heart',2)
    if(result==='law'){
      c.mark('law'+i,a.law)
      c.log(a.aftermath+' '+a.rule+' New work at '+c.place(a.remedy[0]).name+'.')
      c.xp('lore')
    }
    if(wins(f)>=3&&c.mark('silk','Took silk at the Last Court')){
      c.give('barRibbon')
      c.log('A little length of black silk is tied to your sleeve. You have the right to sum up last.')
    }
  }else{
    c.log(appeal&&result==='loss'?'The conviction stands. The clerk puts the old sentence back in its envelope.':a[result])
    if(r.dissent)c.log(bench[r.dissent.judge]+' writes a dissent on the back. On appeal you can keep that vote if you stand by your concessions.')
    if(result==='loss')c.log('The roll stays open for appeal. Your evidence is safe with the clerk.')
    else c.xp('guile')
  }
  if(money){
    c.give('coin',money)
    c.log('The usher counts out your fee of '+money+' coin.')
  }
  if(closed(f)>=5&&c.mark('counsel','Earned the confidence of the bench')) c.log('A royal courier brings a summons. Sella’s name is written in the space usually reserved for the prisoner.')
  if(closed(f)===cases.length&&c.mark('practice','Heard eight cases at the Last Court')) c.log('The clerk places a clean sheet on the desk. For the first time since you came here nobody is waiting on the bench outside.')
}
const turns=(c,free)=>(free?6:5-Number(grudge(c,2)))+Number(influence(c)>=6||c.done('wanted:acquitted'))
const posting=c=>ally(c,2)?4:Math.max(5,12-Math.floor(study(c)/2))
const sealed=c=>ally(c,2)||c.done('press:immunity')||c.f.charter==='private'||c.f.hearing?.private
function open(c,free){
  const f=c.f
  f.hearing={free,sand:turns(c,free),points:[0,0,0],focus:-1,opening:true,
    pressed:[],broken:[],conceded:[],cited:[],silk:false,seal:false}
  c.log(current(f).witness+' takes the stand. '+current(f).opening)
}
function getClue(c,k){
  const f=c.f, x=current(f).finds[k]
  file(f).clues.push(k)
  c.log(tag(current(f),k)+'. '+x.text)
  c.xp('lore')
}
function hear(c,add){
  const f=c.f,h=f.hearing,r=file(f),a=current(f),n=h.focus
  const count=votes(h)
  citeConstitution(c,add,bench)
  if(h.opening){
    if(r.dissent){
      const {judge,conceded}=r.dissent
      const terms=conceded.length?' Prior concessions stay closed without scoring again · '+conceded.map(i=>i+1).join(', ')+'.':' No prior concessions.'
      add('dissent','Stand on '+bench[judge]+'’s dissent',{hours:0,group:'On appeal',hint:'Skip the objection. Start with 4 for '+bench[judge]+' and 0 for the others.'+terms},()=>{
        h.opening=false;h.points[judge]=4;h.conceded=conceded.slice()
        c.log([
          'Eel turns his book round. The first letter of each paragraph spells out your client’s name.',
          'Spoon has drawn the whole case in the margin. You can even see the little place where the clerk cut a fresh point on his pencil.',
          'Kit reads aloud from a letter he wrote to the family. He has kept the answer folded inside it.'
        ][judge]+' '+tally(h)+'.')
      })
    }
    objections.forEach((title,k)=>add('object'+k,title,{group:'Opening objection',hint:'One turn. Correct call +1 all.'},()=>{
      const yes=k===a.objection
      h.opening=false
      // With zero support a mistaken objection costs time, never negative votes.
      if(yes)h.points.fill(1)
      speak(c,yes?a.rebuff:'“Read the rule again, counsel.” The chief folds the docket shut until you apologise.')
    }))
    add('waive','Go straight to cross-examination',{hours:0,group,hint:'Skip the objection and save a turn.'},()=>{
      h.opening=false
      c.log('The deposition is read into the record.')
    })
    return
  }
  if(n!==-1){
    const l=a.lines[n], next=(n+1)%3
    if(!h.prepared){
      if(n===1&&(tools(c)>=4||c.wears('barGlass')))add('model','Demonstrate with a working model',{group,hours:0,hint:'Craft + focus 4 or a measuring glass. Once per hearing, +2 Spoon without taking a turn.'},()=>{
        h.prepared=true
        bump(h,1,2)
        c.log('You move the little brass figures across the table. Spoon gets down on the floor to see the matter at eye level. “That’s very different.”')
      })
      if(n===0&&study(c)>=5)add('binding','Read the original endorsement',{group,hours:0,hint:'Lore + focus 5. Once per hearing, +2 Eel without taking a turn.'},()=>{
        h.prepared=true
        bump(h,0,2)
        c.log('You open the book from the back. A note on the free endpaper in Eel’s own hand limits the scope of the law.')
      })
      if(n===2&&influence(c)>=4)add('client','Ask the family to stand',{group,hours:0,hint:'Heart + speech 4. Once per hearing, +2 Kit without taking a turn.'},()=>{
        h.prepared=true
        bump(h,2,2)
        c.log('For the first time the witness faces the whole gallery. A child scrambles up onto a bench to be included.')
      })
    }
    if(!h.ambush&&(fingers(c)>=4||hasItem(c,'stageMask'))&&!h.pressed.includes(n))add('echo','Repeat the deposition from memory',{group,hours:0,hint:'Guile + stealth 4 or a speaking likeness. Gain the detail and point of a press without spending a turn. Once per hearing.'},()=>{
      h.ambush=true
      h.pressed.push(n)
      bump(h,n,1)
      c.log('You reproduce the voice down to the last hesitation. The witness corrects you. '+l.press)
    })
    if(!h.pressed.includes(n))add('press','Press for detail',{group,hint:'+1 '+bench[n]+'. Reveal the witness’s explanation.'},()=>{
      h.pressed.push(n)
      bump(h,n,1)
      speak(c,l.press)
    })
    for(const k of r.clues){
      const x=a.finds[k]
      if(h.broken.includes(x.refutes))continue
      add('show'+k,'Put '+tag(a,k),{group:'Contradict the witness',hint:x.text+' Match +2 '+bench[n]+', +1 '+bench[next]+'. Miss −1 '+bench[n]+'.'+(k===2&&!r.exposed?(sealed(c)?' Evidence sealed.':' Discloses the confidence even on a miss.'):'')},()=>{
        if(k===2&&!r.exposed&&!sealed(c)){
          r.exposed=true
          c.log(a.exposed)
        }
        if(x.refutes===n){
          h.broken.push(n)
          bump(h,n,2)
          bump(h,next,1)
          speak(c,l.answer)
        }else{
          bump(h,n,-1)
          speak(c,'“Happy to accept that as well,” says '+a.witness+'. “What has it to do with what I just said?”')
        }
      })
    }
    add('concede','Stipulate to the claim',{group,hint:'Abandon this line. −1 '+bench[n]+', +2 '+bench[next]+'.'},()=>{
      h.conceded.push(n)
      bump(h,n,-1)
      bump(h,next,2)
      speak(c,'You permit the other side to keep that point. '+bench[next]+' rewards your candour with a small nod.')
    })
    add('back','Return to the deposition',{hours:0,group},()=>{
      h.focus=-1
      c.log('You set a finger between the leaves and turn back.')
    })
    return
  }
  if(h.sand){
    if(r.clues.includes(2)&&!r.exposed&&!sealed(c)&&(hasItem(c,'heistWax')||c.has('ink')&&study(c)>=3||hasItem(c,'silkDeed')))add('privilege','File under seal',{group,hours:0,cost:hasItem(c,'silkDeed')?{}:hasItem(c,'heistWax')?{heistWax:1}:{ink:1},hint:'Use wax, a Ninth ward deed, or lore + focus 3 and ink. Keep the private exhibit off the public record this hearing.'},()=>{
      h.private=true
      c.log('The usher pulls the wooden screen across the witness box. Three sheets of paper pass from one end of the bench to the other, face down.')
    })
    a.lines.forEach((l,i)=>{
      if(h.broken.includes(i)||h.conceded.includes(i))return
      add('line'+i,'Question '+(i+1)+' · '+bench[i],{group:'Cross-examination',hours:0,hint:l.claim},()=>{
        h.focus=i
        c.log(a.witness+' repeats the claim. '+l.claim)
      })
    })
    cases.forEach((law,i)=>{
      if(f.files[i].result!=='law'||!law.applies.includes(f.current)||h.cited.includes(i))return
      add('cite'+i,'Cite '+law.law,{group:'Precedent',hint:law.rule+' +2 '+bench[law.judge]+'.'},()=>{
        h.cited.push(i)
        bump(h,law.judge,2)
        speak(c,'Your own words come back in the clerk’s voice. '+law.rule)
      })
    })
    if(f.current===3&&!h.seal&&(c.done('heist:trial')||c.done('heist:returned0')||c.done('heist:returned1')||c.done('heist:returned2'))){
      add('forfeit','Call the Left Glove',{group,hint:'Your evidence of bodily forfeitures. +2 Eel and +1 Kit.'},()=>{
        h.seal=true
        bump(h,0,2);bump(h,2,1)
        speak(c,c.done('heist:trial')?'The king’s inquiry has already marked this form of order suspect. The keeper pulls his sleeves down low.':'A witness from the Left Glove shows the seam left by the fine. In the gallery someone begins to cry.')
      })
    }
  }
  if(c.has('barRibbon')&&!h.silk)bench.forEach((judge,k)=>add('silk'+k,'Sum up for '+judge,{group:'Right of reply',hint:'Once per hearing. +1 to one judge, even after the last turn.',hours:0},()=>{
    h.silk=true
    bump(h,k,1)
    c.log('A movement of your black sleeve. The usher closes the doors while you explain one last point to '+judge+'.')
  }))
  if(count===3&&h.broken.length>=2)add('publish','Move for a binding ruling',{group,hint:a.law+'. '+a.rule+' '+a.aftermath},()=>end(c,'law'))
  if(count>=2)add('narrow','Seek a personal acquittal',{group,hint:'No precedent. '+(h.free?'No fee.':'12 coin.')},()=>end(c,'win'))
  else add('submit','Submit to conviction',{group,hint:count?'A dissent lets you keep one vote on appeal if you keep your concessions.':'No dissent. You may appeal later.'},()=>end(c,'loss'))
  add('deal','Accept the crown’s terms',{group,hint:a.bargain+(h.free?' No fee.':' 4 coin.')+' Final. No appeal.'},()=>end(c,'bargain'))
  if((!h.sand||examined(h))&&count<2)add('mistrial','Move for a fresh panel',{group,hours:12,cost:{ink:1},hint:'Reset the hearing. Keep your evidence. Secrets disclosed remain public.'},()=>{
    f.hearing=null
    c.log('You find an ancestral judge who remembers being related to the witness. Back to the start.')
  })
}

// Four 14-day seasons. Honour time served on older circuits that recorded
// a 365-day threshold, using the hour of the player's original election.
const circuitYear=56*24
function firstFee(c){
  const start=c.state.marks['bar:charter']?.hour
  return start==null?c.f.paidAfter:Math.min(c.f.paidAfter,start+circuitYear)
}
function docket(c,add){
  const f=c.f
  cases.forEach((a,i)=>{
    const r=f.files[i]
    if(r.result&&r.result!=='loss')return
    const appeal=r.result==='loss'
    add('case'+i,(r.appealing?'Resume appeal · ':appeal?'Appeal · ':'')+a.title,{hours:appeal&&!r.appealing?8:0,group:'Docket',
      disabled:i===7&&closed(f)<5?'Resolve five cases.':undefined,hint:a.brief},()=>{
      f.current=i
      if(appeal)r.appealing=true
      c.log((appeal?'From the first hearing · ':'')+a.brief+' '+a.client)
      if(i===3&&[0,1,2].some(n=>c.done('heist:sold'+n)))c.log('Wren studies you. “I’ve seen you putting a price on things before. Try to remember which side of the glass I’m on.”')
    })
  })
  if(rolls(f))add('read','Read your reported decisions',{group,hours:0,hint:'Review the law, where to put it to work and when to cite it.'},()=>{
    cases.forEach((a,i)=>{
      if(f.files[i].result!=='law')return
      c.log(a.law+'. '+a.rule+' Cite for '+bench[a.judge]+' in '+a.applies.map(k=>cases[k].title).join(', ')+'. '+a.remedy[1]+' at '+c.place(a.remedy[0]).name+'.')
    })
  })
  if(closed(f)===8&&!f.charter){
    const faithful=f.files.filter(r=>!r.exposed).length
    if(faithful<5&&rolls(f)<3)add('circuit','Take the paupers’ circuit',{group,hours:24,hint:'Permanent. Work for bread for 56 days from today. After that, each petition pays 7 coins.'},()=>{
      f.charter='circuit'
      c.mark('charter','Took the paupers’ circuit')
      c.log('A day on foot takes you to your first client, a carter with a cart but no horse. He asks whether you can pull. The road is long. When your year is out, there will be room on the cart for a desk.')
      f.paidAfter=c.hour+circuitYear
    })
    add('public','Open the reporters’ gallery',{group,disabled:rolls(f)<3?'Requires three binding rulings.':undefined,hint:'Publish all the depositions. Double fees for enforcing your precedents. Permanent.'},()=>{
      f.charter='public'
      c.mark('charter','Founded the public law reports')
      c.log('Every county orders copies. The first volume goes to a woman who plans to sue the sea. You sell enough subscriptions to pay a second fee to everyone who works under your rulings.')
    })
    add('private','Found the closed chambers',{group,disabled:faithful<5?'Five clients’ confidences must remain intact.':undefined,hint:'Keep the files under seal. Train a clerk to take over duties at the court. Permanent.'},()=>{
      f.charter='private'
      c.mark('charter','Founded the closed chambers')
      c.log('The clerk drops the keys into a pipe that goes down to the foundations. Some years later a student hurries to tell you about a small tree there with a key at the end of each twig.')
    })
  }
  if(f.charter==='circuit'){
    const left=firstFee(c)-c.hour
    if(left>0)add('round','Ride out the rest of your circuit year',{group,hours:left,hint:'Time passes everywhere. Work for your keep until paid petitions begin.'},()=>{
      c.log('In spring you are to ask for the woman at the toll. In summer the red house. Come the fruit, under the tree where the road divides. The carter knows them all. By the time the route comes round again he can put his feet up and let you drive.')
    })
    add('poor','Hear petitions from the cart',{group,hours:3,hint:left<=0?'Your year is up. Earn 7 coin.':'Earn two loaves. Paid work in '+Math.ceil(left/24)+' days.'},()=>{
      c.give(left<=0?'coin':'bread',left<=0?7:2)
      c.xp('heart',2)
      c.log('You leave the court by the servants’ gate. A woman in a cart across the lane tips her hat to you. There is room on the running board for two.')
    })
  }
  if(f.charter==='private')add('teach','Teach a pupil in chambers',{group,hours:4},()=>{
    c.give('ink');c.give('coin',6);c.xp('heart')
    c.log(c.pick(['The pupil brings a case against a shadow and loses on the question of service.','You get as far as the rule against hearsay before the parrot walks in.','A little chalk dust in a white wig. You hear yourself saying the very words you once laughed at.'])+' You collect 6 coin and a bottle of ink.')
  })
}
const route='go:green go:market go:pass go:ruin go:court go:barHall bar:join'.split(' ')
const play=s=>s.split(' ').map(k=>'bar:'+k)
const investigate=i=>play('case'+i+' send0 send1 send2')
const prove=(i,k)=>play('line'+cases[i].finds[k].refutes+' show'+k)
const hearing=i=>[investigate(i),play('paid object'+cases[i].objection),[0,1,2].map(k=>prove(i,k))]
const report=i=>[hearing(i),'bar:publish']
const all=cases.map((a,i)=>report(i))
const civil=[route,'go:barPay','bar:petition','go:barHall','go:court','go:free','bar:visitbank','go:quay','bar:visitport','go:free','go:court','go:still','bar:visitcold','go:ink','bar:visitrunner','go:still','go:court','go:barHall','go:barPay','bar:draft']
export default {
  id:'bar',needs:['heist'],title:'The little door',
  guide:{at:'court',text:'Defend the accused, take on the lodging houses or sit in judgment over four heirs and a rising river.'},
  after:practice,
  places:{...tribunalPlaces,barPay:{name:'Wages Office',links:['barHall'],desc:'The clerks have put a black board over the entrance with the words CLAIMS AGAINST PERSONS OF SUBSTANCE in tall white capitals. There is a pitcher of water on the step.'},barHall:{name:'Court of Three Kings',links:['court'],desc:'Three old kings in a draughty room. Eel has a book of statutes open on his lap. Spoon keeps a carpenter’s rule in his crown. Kit sits facing the families in the gallery.'}},
  items:{
    ...tribunalItems,
    barCard:{name:'Wage committee card',tags:'paper badge',slot:'charm',traits:{speech:1},value:10,desc:'Wear to draw 2 extra coin from public day work baking, spinning, cutting wood, picking mint, raking salt, pressing oil or sorting ore.'},
    barKit:{name:'Anise’s medical bag',tags:'cloth medicine',slot:'back',traits:{vigor:4,heart:1},value:18,desc:'A clean dressing rolled up in a square of linen. A great help in the travellers’ kitchen.'},
    barOrder:{name:'Travel warrant',tags:'paper pass',value:6,desc:'Court authority to move a witness past a checkpoint. Present at the travellers’ kitchen.'},
    barGown:{name:'Black travelling gown',slot:'body',traits:{speech:2,warmth:1},tags:'cloth work',value:16,desc:'Tucked at the elbows so you can write in it. Useful wherever a hearing turns on a good address.'},
    barGlass:{name:'Measuring glass',slot:'offhand',traits:{focus:1,sight:1},tags:'glass tool',value:12,desc:'A marked lens in a folding frame. Demonstrate a point to Spoon without spending a turn.'},
    barRibbon:{slot:'charm',traits:{speech:1,heart:1},tags:'cloth badge',value:12,name:'Counsel’s black silk',desc:'At the Last Court sum up for a free point with one judge, even after the last turn.'}},
  init:()=>({probate:probateInit(),civil:payInit(),joined:false,current:-1,hearing:null,files:cases.map(freshRecord),charter:''}),
  scene(c){
    if(Object.hasOwn(tribunalPlaces,c.at))return tribunalScene(c)
    if(c.at===chamber)return chamberText(c)
    const f=c.f
    if(c.at!==hall)return
    if(!f.joined)return '“Anyone may speak for a friend,” says Sella Quill, the clerk. “I can introduce you to eight perfect strangers.”'
    if(f.current<0)return [closed(f)+' of 8 decided · '+wins(f)+' acquittals · '+rolls(f)+' precedents · '+f.files.filter(x=>x.exposed).length+' confidences disclosed.',
      'Three acquittals earn black silk and the last word. A conviction can be appealed. A negotiated settlement is final.',
      closed(f)===8&&!f.charter?'Found a practice with three precedents or five confidences kept.':''
    ].filter(Boolean).join('\n')
    const h=f.hearing,a=current(f),r=file(f)
    if(!h)return [journalCase(c)+' '+(r.appealing?'From the first hearing · ':'')+a.brief,a.client,'Gather exhibits yourself or send a clerk. Each contradicts one claim. A private exhibit stays secret until you use it. '+charged,
      a.witness+' · '+a.lines.map(l=>l.claim).join(' '),...exhibits(f)].join('\n\n')
    const parts=[journalCase(c)+' '+h.sand+' turns · '+tally(h)+'. Two judges at 4 win. Three plus two contradictions can change the law.']
    if(h.opening)return [...parts,a.witness+' opens. '+a.opening,'Object to a repeated report, a forced statement or a question that presumes guilt. Otherwise let it stand. A correct call earns 1 point with each judge.'].join('\n\n')
    if(h.focus!==-1){
      const i=h.focus
      return [...parts,a.witness+' · '+a.lines[i].claim,h.pressed.includes(i)?a.lines[i].press:'',...exhibits(f)].filter(Boolean).join('\n\n')
    }
    return [...parts,'Contradictions '+h.broken.length+'. Each matched exhibit gives 2 to its judge and 1 to the next, cycling back to Eel.',
      ...a.lines.map((l,i)=>(i+1)+'. '+bench[i]+' · '+(h.broken.includes(i)?'Contradicted':h.conceded.includes(i)?'Conceded':l.claim+(h.pressed.includes(i)?' '+l.press:''))),
      r.exposed?'Client confidence disclosed.':r.clues.includes(2)?(sealed(c)?'Private exhibit sealed for this hearing.':'Private exhibit unused. Presenting it will disclose a confidence.'):'',
      !h.sand?(c.has('barRibbon')&&!h.silk?'Time is up. You can still sum up for one judge.':'Time is up. Choose a disposition.'):examined(h)?'All three claims are closed. You can still cite any applicable precedent.':''].filter(Boolean).join('\n')
  },
  actions(c,add){ 
    tribunal(c,add)
    wages(c,add)
    const f=c.f
    if(!f.joined){
      if(c.at===hall)add('join','Swear in as counsel',{group},()=>{
        f.joined=true
        c.mark('admitted','Called to the bar of the Three Kings')
        c.log('“Do you swear to tell no lies except those of your clients?” The kings start to chuckle. Sella prods you in the ribs. “Say no. Every year they try this.” You sign the roll.')
      })
      return
    }
    if(c.at===hall&&f.current<0){
      if(!c.has('barGown'))add('gown','Have a travelling gown made',{group:'Robing room',hours:3,cost:{cloth:2,coin:tools(c)>=3?1:5},hint:'Wear for +2 speech and +1 warmth. Craft + focus 3 saves 4 coin.'},()=>{
        c.give('barGown')
        c.log('You stand on a box with your arms straight out. The tailor pins up one cuff a little higher than the other for the hand that takes the oath.')
      })
      if(!c.has('barGlass'))add('lens','Order a measuring glass',{group:'Robing room',hours:2,cost:{coin:7},hint:'Equip for focus and sight, plus a free demonstration at trial.'},()=>{
        c.give('barGlass')
        c.log('At the optician’s request you read the bottom line of the contract through the glass. It says that he will pay you the cost of repairs if you can read it.')
      })
    }
    cases.forEach((a,i)=>{
      const r=f.files[i],[where,label,pay,text]=a.remedy
      if(c.at!==where||r.result!=='law'||c.hour<r.due)return
      const multiplier=f.charter==='public'?2:1
      add('duty'+i,label,{group:'Enforce the law',hours:3,hint:a.law+'. Once per 24 hours. Earn '+Object.entries(pay).map(([k,n])=>n*multiplier+' '+c.item(k).name).join(', ')+'.'},()=>{
        r.due=c.hour+24
        r.visits++
        for(const [k,n] of Object.entries(pay))c.give(k,n*multiplier)
        c.log(text)
        c.xp(i%2?'heart':'lore')
      })
    })
    if(f.current<0){
      if(c.at===hall)docket(c,add)
      return
    }
    const r=file(f),a=current(f)
    if(!f.hearing||f.hearing.sand) a.finds.forEach((x,k)=>{
      if(r.clues.includes(k))return
      if(c.at===x.where)add('find'+k,x.label,{group:a.title,hours:2,hint:'Investigate for '+a.name+'.'},()=>getClue(c,k))
      if(c.at===hall&&!f.hearing)add('send'+k,'Send a clerk · '+x.title,{group:'Commission evidence',hours:posting(c),hint:lead(c,x)+'. Visit personally to save time.'},()=>getClue(c,k))
    })
    if(c.at!==hall)return
    if(f.hearing)return hear(c,add)
    add('paid','Open a paid brief',{group,hint:turns(c,false)+' turns. '+charged},()=>open(c,false))
    add('free','Plead without a fee',{group,hint:turns(c,true)+' turns. Waive all fees.'},()=>open(c,true))
    add('deal','Negotiate a settlement',{group,hint:a.bargain+' 4 coin. Final.'},()=>end(c,'bargain'))
    add('shelf','Put the file aside',{group,hours:0,hint:'Keep your evidence. Return to the docket.'},()=>{
      f.current=-1
      c.log('You secure the file with a red tape and tuck it back in its pigeonhole.')
    })
  },
  journal(c){
    if(c.f.current<0&&estateLead(c))return estateLead(c)
    if(c.f.current<0&&civilLead(c))return civilLead(c)
    const f=c.f
    if(!f.joined)return
    if(f.current<0){
      const appeals=cases.filter((_,i)=>f.files[i].result==='loss').map(a=>a.name)
      if(f.charter&&!appeals.length)return
      return 'Three Kings at the Last Court · '+closed(f)+'/8 decided. '+rolls(f)+' binding rulings.'+(appeals.length?' Can appeal for '+appeals.join(', ')+'.':'')
    }
    const missing=current(f).finds.filter((_,k)=>!file(f).clues.includes(k)).map(x=>lead(c,x))
    return journalCase(c)+' '+(f.hearing?'Hearing in progress. ':'')+'Return to the Three Kings at the Last Court. '+missing.join('. ')
  },
  tests:[
    ...probateTests,
    {name:'housing and sick pay',steps:[civil,play('clause1 clause4 clause2 sign remand fund0 fund0 fund0 fund1 fund1 distribute'),'wear:barKit'],check:c=>c.done('bar:custody')&&c.done('bar:seal')&&c.has('barCard')&&c.wears('barKit')},
    {name:'the bank walks away',steps:[civil,play('clause0 clause2 clause5 sign fund2 fund2 fund0 fund0 fund0 distribute')],check:c=>c.done('bar:register')&&c.has('barOrder',2)&&c.f.civil.warrant==='immune'},
    {name:'the working model',steps:[route,'bar:lens','wear:barGlass',play('case0 paid object0 line1 model back line1 press submit')],check:c=>c.f.files[0].result==='loss'},
    {name:'the eight reports',steps:[route,all,'bar:public','go:court','bar:duty7'],check:c=>rolls(c.f)===8&&c.f.files[7].visits===1&&c.has('barRibbon')&&c.done('bar:charter')},
    {name:'eat what you earn',steps:[route,cases.map((_,i)=>play('case'+i+' send2 free waive line0 show2 deal')),play('circuit poor')],check:c=>c.f.charter==='circuit'&&c.has('bread',4)},
    {name:'a year on circuit',steps:[route,cases.map((_,i)=>play('case'+i+' send2 free waive line0 show2 deal')),play('circuit round poor')],check:c=>c.count('coin')===19&&c.hour-c.state.marks['bar:charter'].hour===56*24+3},
    {name:'shelving an appeal preserves the conviction',steps:[route,play('case0 free waive submit case0 shelf')],check:c=>closed(c.f)===1&&c.f.files[0].result==='loss'&&c.f.files[0].appealing},
    {name:'the confidential practice',steps:[route,cases.map((_,i)=>play('case'+i+' deal')),play('private teach')],check:c=>c.has('ink')&&c.f.charter==='private'},
    {name:'a costly appeal',steps:[route,play('case0 paid waive line1 concede submit'),hearing(0),'bar:narrow'],check:c=>c.done('bar:won0')&&!rolls(c.f)},
    {name:'the hand brings its own pardon',steps:[route,play('case3 send1 paid object3 line0 press line0 show1 line2 concede submit case3 shelf case3 send0 paid dissent line1 press line1 show0 line0 show1 narrow')],check:c=>c.done('bar:won3')&&!c.f.files[3].exposed&&!c.f.files[3].dissent},
    {name:'a dissent carries the stipulation',steps:[route,play('case3 send1 paid object3 line0 press line0 show1 line2 concede submit case3 free dissent')],check:c=>c.f.hearing.conceded.includes(2)&&c.f.hearing.points.join()==='4,0,0'&&c.f.hearing.sand===6},
    {name:'silk speaks after the last grain falls',steps:[route,all.slice(0,3),play('case3 send0 send1 paid object3 line0 press line0 show1 line2 press line1 show0 silk2 publish')],check:c=>c.done('bar:law3')&&!c.f.files[3].exposed},
    {name:'No claims left to question with three turns to spare',steps:[route.slice(0,2),'buy:ink',route.slice(2),
      play('case0 send2 free waive line2 show2 line0 concede line1 concede mistrial')],
      check:c=>!c.f.hearing&&c.f.current===0&&file(c.f).exposed&&file(c.f).clues.includes(2)&&!c.has('ink')},
    {name:'walk to the charter',steps:[route,'bar:case0','go:court','bar:find1','go:barHall',play('send0 free object0 line0 press line0 show1 line1 show0 narrow')],check:c=>c.done('bar:won0')&&!c.f.files[0].exposed},
    {name:'an eyewitness from the Left Glove',steps:[
      'go:green','go:market','go:heistDen',
      'hire1 case enter to1 take to3 turn0 to4 take to3 to2 to0 out free'.split(' ').map(x=>'heist:'+x),
      'go:market',route.slice(2),
      play('case3 send0 send1 paid object3 forfeit line2 press line0 show1 line1 show0 publish'),
      'go:court','go:ruin','go:pass','go:market','go:heistDen','bar:duty3'
    ],check:c=>c.done('bar:law3')&&!c.f.files[3].exposed&&c.f.files[3].visits===1},
    {name:'the old measure',steps:[route,report(0),report(1),report(2),play('case6 send0 send1 paid object2 line0 press line0 show1 line1 show0 silk2 cite2 publish')],check:c=>c.done('bar:law6')&&!c.f.files[6].exposed},
    {name:'a change of heart',steps:[route,play('case4 send2 shelf case4 free object2 line0 back line1 show2 deal')],check:c=>c.f.files[4].exposed&&c.f.files[4].result==='bargain'}
  ]
}
