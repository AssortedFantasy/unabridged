// Each road is set in type. Numbering stays constant when a street is cut.
// Traits: + beam, o inn yard, ^ uphill, * brambles, % fire, ! customs,
// ~ ford, / sprint, # lock, ? proof. Passengers are unique across the roads.
export const signs={
 '+':'wheelwright','o':'supper','^':'ascent','*':'thorns','%':'fire','!':'customs','~':'ford','/':'gallop','#':'locked gate','?':'binding','-':'open'
}
// Passenger, seat units, gift, wants to share the crossing with, lines as
// you meet, offer a seat, and find the traveller again in the new world.
export const people={
 reed:['Reed',1,'axe','wren','A red captain up to his knees in long grass. “Pim?” he says. “Oh. I beg your pardon.”','He takes the outside seat so that his sword can hang straight.','He joins the town band as a bandsman. Every once in a while he will stand up and give an order, and for some reason everyone obeys.'],
 wren:['Wren',1,'lamp','reed','A green captain stands at the foot of a haystack with a smoking torch. She is evidently trying to remember which side the hay was on.','She tips the torch back to keep it out of the wind.','She lights the street lamps, starting at a different end each evening to be fair to all the people in love.'],
 lock:['The locksmith',2,'key','dora','A woman has got herself into a suit of iron bedframes. “Practically safe,” she says through the bars.','The key to every one of the frames is tied to her wrist.','People come to her with their mouths shut tight. There is a little white room at the back of her shop where the words come out.'],
 dora:['Dora Pike',1,'brake','lock','A child of eighty or thereabouts is rolling a hoop against the slope of the world.','She puts her feet straight through the floorboards and down on the road.','She grows two inches. The new two inches are quite young.'],
 veil:['Petal',1,'cloak','nun','A very young actor is taking his clothes off one set at a time. Several of the people he has been are still inside them.','He passes a whole weatherproof cottage through the window, folded very small.','He opens a little theatre for people in the bath. The great innovation is a second set of taps for tears.'],
 nun:['Mother Ash',2,'bread','veil','An old religious and her hive of honeybees. They speak for her. “We have taken a vow of silence,” they tell you.','An end of honeycomb comes through the hatch.','Every wall in the convent runs with honey. People come to stick their letters to it instead of going to the post office.'],
 saw:['The saw doctor',1,'saw','nell','A dark man is holding a row of teeth up against the light. There is one gap where the sun should be.','The doctor runs his thumb along a broken spoke.','He sets the teeth of the stone lions outside the bank. They can eat out of your hand now.'],
 nell:['Nell of the Pier',1,'sail','saw','A fisher in an immense yellow oilskin stands bailing out the sea. She has already made a small dent.','She takes off her boots. A lively small mackerel goes past your ear.','Nell can remember the position of every boat in the harbour when the storm broke. She steers a different one home in her sleep each night.'],
 bear:['The witness',3,'ox','tull','The bear is sitting in a witness box. There is a note to the effect that it is to go free when it has finished giving evidence.','It stands on its hind legs and takes the traces between its teeth.','The bear is elected to the bench. It listens very carefully to both sides and generally goes to sleep between them.'],
 tull:['Tull',1,'key','bear','A very tall court clerk with an address written in the palm of his hand. The last house at that address was a kennel.','He has kept all the exhibit keys. He hopes you will keep this to yourself.','He starts a school in the old courtroom. The children call him Your Worship and he calls them my learned friends.'],
 aunt:['Aunt Mercy',1,'bread','ape','Aunt Mercy, whose aunt you will never know, is kneading the last bed of clay into loaves.','They are quite good if you get them while they are hot.','She adopts three entire streets. You will always have cousins here.'],
 ape:['The pink ape',2,'axe','aunt','An ape the colour of raw salmon has taken a hatchet to the statue of a king. It is making a much better king.','He cuts the safety rope in a businesslike manner and takes his place.','His first successful piece is a life-size carving of the little hatchet, with an ivory handle. A great deal of the town has to come down to provide the stone.'],
 blue:['Blue Joan',1,'sail','iris','Someone has left a blue dress out on the line. A voice in the pockets invites you to put it on and go dancing.','It catches the breeze. All the hems are hand stitched.','The dress hangs on a peg outside the ballroom. Anyone can ask it for a dance.'],
 iris:['Iris',2,'lamp','blue','A very fat white moth, burdened with a clutch of glass bulbs. One at a time they are going out.','She takes the highest beam. Like a chandelier, only a little nervous.','Her daughters are earning good money on the night shift on the stage.'],
 tub:['The bath boys',2,'water','paper','Two brothers bobbing down the high road in a zinc tub. They have the solemn air of men on a long voyage.','A thin trail of suds follows you out of town.','They paddle a gondola up and down the same stretch of river all day. People who get in with them go home clean.'],
 paper:['Lady Paper',1,'cloak','tub','An old general from the wars between the alphabets. Her orders are tattooed on her forehead, backwards.','She tells you to look out for the wet.','She has a dozen variations on the same dream. In the one she likes best she surrenders to the letter Y.'],
 wit:['Tobit',1,'brake','goat','A little fellow has turned himself inside out to find out where the pain comes from. “There,” he says at last, pointing to the ground.','You help him get himself the right way round again. He is astonishingly handsome.','He decides to give laughter another try. For one day a week he puts on an apron and goes round the place telling knock-knock jokes.'],
 goat:['The bell goat',2,'ox','wit','The goat has made a good start on the last proclamation. All that remains of it is a mouthful of beautiful handwriting.','The proclamation is quite definite. The goat has right of way.','The very first census of the new country comes to an unsatisfactory end.'],
 page:['A lost page',1,'ink','queen','A person in a tunic white with flour is kneeling by the kitchen door, tracing a name in the dirt. There is room on the back of his hand for one more name.','He says you can put anything on him so long as it is the truth.','He takes work with the newspaper. The first thing he puts into print is the name of every bird he has ever heard.'],
 queen:['The last queen',3,'key','page','The last queen is pulling her own carriage. Inside, asleep on a big blue cushion, are the bones of her horse.','At your request she drops the jewels down a well. She keeps the horse.','She digs in the allotments from six until noon. For political reasons no one is allowed to speak to her while she works.'],
 south:['South',1,'water','north','A wet boy with a compass point through his coat. He has been travelling north all his life.','“If you know where we are, please do not tell me.”','He cuts a new path to the sea, a little farther each morning.'],
 north:['North',1,'saw','south','An old woman in a bearskin is mending a child’s coat with a darning needle as long as your arm.','She leaves the needle sticking out of the roof. You make good time in a storm.','The first maps she makes are for the blind. The mountains are done in chain stitch.'],
 bones:['Saint Orra',2,'ink','grass','At the entrance to the chapel they are giving out little finger bones. The saint is down to her last three. She touches your sleeve. “May I?”','“Forgive the smell of lilies. I have been doing my best.”','A gardener. It turns out she knows enough about the inside of a grave to be very good with tulips.'],
 grass:['A field of barley',2,'bread','bones','There is a green patch at the edge of the print where the last hundred years of the war are going on. Someone has stuck a white flag in it.','The field folds itself smaller and smaller until it fits across two benches.','A whole country comes up in the public park. The children have to be taught where to put their feet.']
}
// Each can board first, or be the one who comes back as a guide.
const meetings={
 reed:'Reed offers Wren his sword. Wren offers Reed the torch. After an anxious moment they put the two together and make toast.',
 lock:'Dora rolls her hoop up the aisle. Each of the iron frames gives a little click as it goes by. “That was the easy part,” says the locksmith.',
 veil:'The bees fly into Petal’s mouth. For the first time in thirty years Mother Ash hears her own voice. “Mind the step,” it says.',
 saw:'Nell takes the tooth out of her oilskin pocket. “There,” she says. “You can tell the harbourmaster I’m finished with the sea.”',
 bear:'Tull unbuttons the collar under the bear’s chin. Beneath it is a brass plate. He holds his thumb over the address until the bear gives him leave to read it.',
 aunt:'The ape cuts a portrait of Aunt Mercy into the end of a loaf. She gathers up all the little shavings to make him one too.',
 blue:'The moth climbs into the empty neck of the dress. The people at the next stop will see a young woman with a lighted window for a face.',
 tub:'Lady Paper leans down to sign the boys up. They ask her very politely to launch herself instead.',
 wit:'The goat eats the question off the end of Tobit’s tongue. He gets out a little slate. “Did that help?”',
 page:'The queen turns the page’s hand over. She knows the name that used to be there. She writes it again with one cold finger.',
 south:'South turns round for the first time in his life. “How long have you been there?” North takes the pins out of her mouth. “Hold still.”',
 bones:'The barley bends down. The saint bends down. The two spend a happy quarter of an hour comparing the things they have found in the earth.'
}
export function meeting(c,a,b){
 if((a==='reed'||b==='reed')&&c.done('key:ride'))return 'One of the captains puts an ear to your chest. “You were right,” she tells the other. “They did wait for us.”'
 if((a==='bones'||b==='bones')&&c.done('key:house'))return 'A little mouse emerges from the barley. The saint kneels down in the aisle. “How many of the houses have roofs now?” she asks. The mouse counts on its toes.'
 return meetings[a]||meetings[b]
}
export const gifts={axe:'Cut thorns for free',lamp:'See two more cuts and enter locked gates',key:'Open gates',brake:'Stay for free once per road',cloak:'Cross customs unseen',bread:'Two meals on boarding',saw:'Mend two spokes on boarding',sail:'Leap without spending a meal',ox:'All climbs free',water:'Pass through fire or water safely',ink:'One more use of your legend'}
export const roads=[
 ['The surrender of the hay','The armies are the size of thumbnail sketches again. They have drawn up in good order on either side of a line in the road, waiting for somebody to tell them which way to lose.',
  '1+Reed 2-Wren 3o 4*Lock 5-Dora 6?', [5,3,2,4,1,6],
  'Stubble Lane|Barley Cross|The white flag|Iron stile|The short mile|Threshing floor',
  'The last word on the page is HOME. The last sound is the creaking of a pair of boots on the hearth.'],
 ['A theatre in the rain','The wind carries away a piece of scenery. Behind it a streetful of people are changing their clothes for the next act.',
  '1-Veil 2! 3oNun 4~Nell 5+Saw 6% 7?', [6,1,2,5,3,7,4],
  'Box office|The ticket line|The interval|Rain on the stage|The trap room|Footlights|The little door',
  'The curtain falls behind you. Through the crack where the floor ought to be you can see the audience still waiting in the dark.'],
 ['The trial of a bear','A judge closes his snuffbox. “Call the creature before us.” A page turns somewhere to the right of the dock. There is a tremendous splashing.',
  '1!Tull 2^Bear 3* 4#Aunt 5-Ape 6^ 7+ 8?', [7,3,5,1,6,4,8,2],
  'Warrant Street|The stands|Holly cutting|The cells|Royal Park|The long steps|Gabriel’s forge|The empty bench',
  'The retiring room opens on a green hillside. The jurors file out slowly, looking at the sun.'],
 ['The wars of the alphabet','The generals have committed all twenty-six divisions. At the end of this street a crop of capitals is coming up through the snow.',
  '1oTub 2% 3-Iris 4# 5~Paper 6!Blue 7* 8? 9^', [4,8,1,2,6,7,9,3,5],
  'Soap Row|A burning vowel|The bulb field|The prison of O|A low tide|Dance licence|Hook Street|Breathing space|A tall letter',
  'Every letter takes one step to the left. All the words are new. It is the first morning in the history of this country on which the war is not mentioned.'],
 ['A queen on foot','A man in a gold apron is counting the people out of the palace. He takes a little money from every one of them, for having been in there.',
  '1^Goat 2! 3-Wit 4% 5#Page 6! 7oQueen 8~ 9? 10^', [8,6,4,2,1,5,9,10,7,3],
  'Hill of edicts|The counting gate|The pain shop|The hot kitchen|Flour market|The back stairs|Grey stable|Palace moat|Lead type|Law Hill',
  'The clerk has lost count. You go through the gold doors while he is looking for another man in a gold apron to start him again.'],
 ['The longest way round','In the land where the compass was born there are still four winds who eat from the same plate. Today they are all blowing away from the table.',
  '1~South 2* 3^ 4+ 5#North 6% 7! 8o 9^Bones 10?Grass 11~', [7,10,3,1,5,2,4,8,11,9,6],
  'Cape Wanting|The fish hooks|The white road|Nail house|North by northwest|The hot country|A toll bar|The last inn|Shrine of the little fingers|The parade ground|The blue line',
  'You reach the end of the road. The book is a good deal thinner than when you left. The man cutting the pages has got a long way ahead of you.']
].map(([title,prose,pattern,order,names,arrival])=>({
 title,prose,order,arrival,
 stops:pattern.split(' ').map((token,i)=>{
  const [,id,sign,who]=token.match(/^(\d+)(.)(.*)$/)
  return {id:+id,sign,who:who.toLowerCase(),name:names.split('|')[i]}
 })
}))
