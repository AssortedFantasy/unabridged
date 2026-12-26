// Each row describes the two candidates, their third parent and their life after succession.
export const lives=[
  [['Fin','sound','Wants to see if every well opens into the same enormous room.','Fin spends a decade teaching frightened children to float. Each is allowed to hang on to a finger, even when they are bigger than Fin.'],
   ['Rose','wright','Keeps trying to build a table with one more place than you need.','Rose goes to the works with a mallet and comes back with a pension. No one quite believes the story until the payments start.'],
   'You and your oldest friend Brin have a room with two new babies in it. Brin has decided to sleep when they sleep. You ask when that is likely to be.'],
  [['Aster','scribe','Can listen through a door and come away with both sides of an argument.','Aster runs a court for people whose disputes are too small for the king. A great deal of it is about hens.'],
   ['Jakes','host','Says the whole point of living together is the chance to hear someone else sing in the bath.','Jakes puts a dining table on a chain of tubs. Half the courting in the basin is done over the soup.'],
   'Dun, the basin postman, calls twice a day now. The two of you have taken in the twins of a woman serving thirty years at the dam. She expects a letter every week.'],
  [['Ada','wright','Can find work for everyone who calls on the house, including the tax man.','Ada fits every house on the lake with a door in the roof. Three winters running the ice comes up to the eaves.'],
   ['Otter','sound','Always first down the landing steps. Sleeps with wet hair.','Otter hires on to clear the water gate. On payday there is usually a band waiting on the pier.'],
   'You marry the night ferryman on the night ferry. Its two youngest passengers are your children by morning, the last of the little boats auctioned off for the benefit of creditors. No one knew the boys were sleeping under the canvas.'],
  [['Low','host','Always has a cushion for a visitor with a sore back.','Low builds a bathhouse that admits people by the family. A family need only come together down the steps.'],
   ['Polly','scribe','Will not let a promise pass unrecorded.','Polly writes down the customs of the works. It comes to seven books, including one on the correct way to bury an animal.'],
   'Your sister asks for help with the new babies. At the end of the month she is strong enough to sit up. The three of you make an agreement to go on sharing the work. The third signature is her mother’s.'],
  [['Vetch','sound','Collects the stones that stick to people’s boots.','Vetch makes a museum of the flood. Everyone who goes in comes out certain there is one thing missing.'],
   ['Gran','wright','Believes in the future of the wheelbarrow.','Gran takes people over the old lake bed in a carriage with runners wide as the palm of a hand.'],
   'Two girls born on the same morning, on opposite sides of the first claim ever settled in the basin. Their parents choose you as referee. In your house they will be sisters.']
]
// Shared memories travel with the elected child.
const scenes=[
  ['Brin asks which room the babies should have. Your bed is too wide to go through either door.','Take down a wall','Fin learns to sleep through a hammer striking a nail, but wakes to the smallest splash.','Give them the galley','Rose’s first word is hot. She says it with respect.','Sleep in shifts','Brin gets very good at making breakfast in the dark.'],
  ['At eight the children find a well with no visible bottom. Rose wants to cap it. Fin has already tied the rope around a waist.','Hold the rope','After twenty feet there is an echo, then the sound of someone doing sums.','Build a cover','Rose leaves a round hole in the middle for the bucket and a small square one for frogs.','Charge for wishes','The children collect enough pennies for a length of good pine.'],
  ['Under the house lies a schoolroom. On a long slate the children of the dam works are calculating the area of your kitchen.','Send Fin to ask why','“We get to live there when we are old,” a boy tells Fin.','Make a model with Rose','It takes three tries to get the chimney to draw. The teacher buys the little house.','Take a contract for desks','For the next winter every chair in the house wears a pair of small trousers.'],
  ['Brin wants an answer before the children take charge. If strangers turn up one day with keys to this house, what will you do?','Offer a bed','Fin puts clean sheets in the locker and a flask of something medicinal.','Change the lock','Rose files the teeth herself. She hates the small, mean sound of the file.','Build another door','One opens in and one opens out. Brin teaches you to pass a cup of tea through both.'],

  ['The first letter from the works smells of hot stone. Their mother asks for the weight of each child to the nearest ounce.','Write a full account','Aster gets a whole book before the first tooth.','Send the first laugh','Dun has to imitate the noise at the gate. For years Jakes will make him do it again.','Offer a paid letter service','Several of the workers ask for lies. You charge double.'],
  ['A letter comes back with every fourth line cut out. The children lay it against the window and see the sky in the holes.','Teach Aster a cipher','The next letter begins MY DEAR POTATOES.','Walk there with Jakes','You get to wave through the bars while they change shifts.','Sell envelopes with two linings','A warder places a large private order.'],
  ['The works send a stranger in a new coat. She knows how much both children weighed at birth. She has never heard of the letters.','Show her Aster’s file','She sits up all night reading on the stairs.','Let Jakes give a party','She can still do the laugh. It ruins the dancing for a good five minutes.','Ask who wrote back','It was the foreman, on company time. You send him a bill for postage.'],
  ['Their mother has been offered the job of writing letters to the families of all the workers who cannot leave.','Have Aster negotiate pay','She buys a wrist rest, a brass nib and an afternoon off on Wednesdays.','Make a home here with Jakes','At breakfast there are four different answers to the word Mum.','Run a private post','Dun takes the heavy bag. You carry the replies.'],

  ['The boys will only sleep in the bottom of their boat. At dawn a merchant comes for it with a receipt in one hand.','Raise a cabin over the boat','Ada has a little round window through which the moon rolls from side to side.','Buy another hour afloat','Otter smiles for the first time when the oars go in.','Trade him the canvas','You keep the boat. He takes the sail, all the sheets and one of your good shirts.'],
  ['Two small uniforms arrive from the works. The merchant who bought the boat also bought two apprenticeships.','Cut them into flags with Ada','The flags spell OUT OF ORDER.','Escape under the pier','Otter shows you which piles have been eaten through below the surface.','Join the payroll','The boys do the books. You do the lifting. The pay goes straight into repairs.'],
  ['A cold winter. There is a man standing perfectly still under the ice. His lantern is burning.','Build a shelter on the spot','Ada’s stove thaws a neat round hole. The man hands a very wet notice up through it.','Go down with Otter','He is a lamplighter from the old streets. Nobody told him to stop.','Bring a crowd','At a penny a head you can afford to have him hauled out by a team of six horses.'],
  ['The boys are wanted on opposite shifts at the outlet gate. Neither will go without the other.','Make a double treadle','Ada stamps on it with both feet. The lake gives a little shudder.','Trace the current','Otter returns with a glass of salt water. The sea is a very long way away.','Lease the gatehouse','For a while you live above the noise that the whole world will make when the water goes.'],

  ['A little mud shows through the shallows. A woman with her shoes in her hand has been waiting on the rail all morning for somewhere to stand.','Put her up with Low','She keeps an eye on the cradle and one foot in the mud.','Take her deposition','Polly’s first drawing is on the back of a grant of land.','Let rooms by the tide','You discover a market for a room with a view of a particular tree.'],
  ['A line of chalk crosses the nursery floor. Surveyors have measured the children into two different counties.','Hold a border picnic','Low puts the cake across the line and asks two mayors to cut it.','Send Polly to appeal','The bench awards you a road between the beds.','Collect the toll','Most people pay in small change. One man leaves you an incredibly long ladder.'],
  ['The children are called as witnesses in a trial over the ownership of a mile of air where the old ferry ran.','Let Low bring the boatmen','Thirty pairs of hands go through the motion of pulling a rope through empty space.','Show Polly the old accounts','The last fare was paid by someone who had not yet been born. The judge asks for a recess.','Rent out binoculars','At the back of the hall they are putting bets on the colour of the judge’s ears.'],
  ['The ferry wins. A rope appears in the air above the town with a little brass bell at one end. No one has pulled it.','Ask Low to ring','On the first crossing a woman in dry shoes steps out onto your deck.','Cut a public right of way','Polly makes the schedule. At last you know where the ferry goes at night.','Auction the first seat','It goes to a dog that has been waiting at the landing for nineteen years.'],

  ['Silt coats the bottom of the cradle. When you lift the girls out, four tiny footprints remain.','Cast the prints in plaster','Vetch’s left heel has the same little nick as yours.','Give the cradle wheels','Gran is half a mile from home before you catch her.','Hire out a cleaning cart','You have never seen anything grow the way beans grow in nursery mud.'],
  ['The girls have uncovered the front steps of the first house on the lake bed. There are two keyholes.','Send Vetch down the well','A passage enters the parlour under a table laid for a meal.','Lift the door with Gran','An old white flag falls off the roof. It is a child’s shirt.','Sell guided tours','Everyone in the basin claims to have eaten at that table.'],
  ['There is a third place set at the table, with your name scratched into the spoon. The girls are certain they have been here before.','Stay until dark with Vetch','At midnight someone walks in from the Yearwood, puts a hand on your shoulder and walks out again.','Take the roof off with Gran','Looking down from the hill you can see the shape of a boat in the plan of the house.','Buy the property','The deed is made out to the bearer of the spoon. You have enough left for a fence.'],
  ['You are fifty-six. A visitor from the Yearwood is standing on the landing. For one impossible moment you look through their eyes and see yourself growing old.','Let Vetch show them the lake','They spend the day tracing the shoreline with a stick.','Let Gran show them the house','They spend the day counting doorways.','Send them back with a piece of wood','For an instant your hand closes over your own hand.']
]
export const life=f=>lives[Math.min(4,Math.floor(f.t/4))]
export const kid=(f,i)=>life(f)[i][0]
export const question=f=>(f.t%4===0?life(f)[2]+'\n\n':'')+scenes[f.t][0]
export function decisions(c,add){
  const f=c.f,s=scenes[f.t]
  for(let i=0;i<3;i++)add('answer'+i,s[1+2*i],{group:'At home',hours:0,hint:i<2?kid(f,i)+' +2 trust.':'+2 timber. Neither gains trust.'},()=>{
    f.incident=true
    if(i===2)f.wood+=2
    else f.trust[i]+=2
    f.story.push(i)
    c.log(s[2+2*i])
  })
}
export const memory=(t,i)=>scenes[t][1+2*i]+' · '+scenes[t][2+2*i]
