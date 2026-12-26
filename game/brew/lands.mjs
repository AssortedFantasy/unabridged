// The first six are normal commissions. A seventh patient comes from the
// Goose Witches, the last from the kiln itself. Route 1 always needs the
// sign at (commission index % 6) to finish cool. Products are actual doses.
export const lands=[
  {
    title:'The family wood',at:'woods',speaker:'Adela, coppicer',
    intro:'“The trees have found out about us.” Under the handle of Adela’s billhook you can see the small features of a sleeping child. “My boy Henry. Living and well, thank you. There’s another one of him on every stump I cut. What do I do when I need a fire?”',
    turn:'Roots coil on the lip of the basin. They have little dirty fingernails. “I could teach them somebody else,” says Adela. “I have a photograph of my mother.”',
    ways:[
      ['Give the trees their own faces','The next boy to come out of Adela’s coppice has a face like a bat, flat and very old, and smells distinctly of garlic. Henry rather likes him.','Adela hands you a cup of sap, warm as the inside of a cheek.','brewClover','wood'],
      ['Plant a family album','All the way up the hill the north wind moves through the faces of women. Henry goes into the wood in the middle of the night and hears stories nobody had thought to tell his mother.','You take down the names of three more women and a grey cat.','brewRye','herb']
    ]
  },{
    title:'The white jaws',at:'coast',speaker:'Old Pal, keeper of a tooth',
    intro:'Someone has caught the lower part of a smile in a herring net. At low water you can see its other half, a row of chalk sea stacks. Every night they come a little closer together. Old Pal has had a light on the back tooth for forty years. It is beginning to hurt.',
    turn:'“You could quiet the pain,” says Old Pal. “Mind you, the last time these two met they chewed the western fleet to pieces. A little pain is quite a useful thing.”',
    ways:[
      ['Pull the lighthouse tooth','A winch turns in the belly of a tug. One by one the stones of the lighthouse come free of the gum. Behind them a new little island is beginning to show white.','Pal is on the beach in slippers, breaking up a molar for lime.','brewJaw','salt'],
      ['Set the jaw open','A red bridge of hot metal. You can walk right out to Old Pal’s lamp now, but you have to carry a bucket of seawater to tip on the joint as your toll.','You make the crossing under a flock of white birds, pail swinging.','brewWolf','fish']
    ]
  },{
    title:'An honest fire',at:'mine',speaker:'Widow Cole, second shift',
    intro:'Every flame in Copper Delve is repeating a conversation held over a kitchen fire on the day of the Reversal. A man asks a woman if he should leave her. The flame dies before she gets to reply. At the face the men are driving blind.',
    turn:'Widow Cole has sat the whole shift with an unlit lamp between her knees. “I wish, very much, to know what I said.”',
    ways:[
      ['Burn the conversation away','The lamps burn white again. The widow leans down and whispers a different answer to each one as it goes past.','Widow Cole holds a lamp to the blue seams while you work.','brewSummer','ore'],
      ['Keep one flame burning','“Mend the stool first.” The last words of a woman to her husband, no more, no less. She swears and kicks the stove until her boot begins to smoke. You sit with her well into the next shift.','The stool holds both your weight. You take a light from the stove.','brewSun','oil']
    ]
  },{
    title:'The autumn migration',at:'high',speaker:'Merrin, bellhanger',
    intro:'The houses on the Windward Steps are going south in long, lazy skeins. The people in them had very little warning. At the edge of the snow the bellhanger has fixed his cottage to the rock by the clapper of the big bell. The rope is beginning to sing.',
    turn:'A tiny postcard tumbles out of the spout. “WARM HERE. SEND THE REST.” In the corner a drawing of a house in the company of some very tall birds.',
    ways:[
      ['Bring the flock down','The roofs come down all in a rush with a slate noise that makes the teeth ache. The bird houses winter in Merrin’s rafters. In the spring he lets the empty ones go.','Merrin is on the roof. You hold the ladder as he clips a chimney.','brewLeague','rope'],
      ['Teach the cottages to come back','You put a north wind in the pantry and lock it till spring. Merrin comes back with a tan and a very high opinion of anchovies.','Merrin is laying a carpet for the returning houses. You walk across it in clean feet.','brewRain','cloth']
    ]
  },{
    title:'The right of likeness',at:'court',speaker:'Nim, court painter',
    intro:'A portrait in the Last Court has won the right to vote. Since then every mirror in the colonnade has been breeding electors. “My own wife,” says Nim, “is in a minority of one in our bathroom.”',
    turn:'The model of the Court is silver from end to end. “If you’re going to smash the mirrors,” says a small tin voice from the bottom, “I would like to make a statement first.”',
    ways:[
      ['Give each household one vote','For an hour every standing pool in the kingdom resounds with argument. A considerable number vote against the man on the other side of the glass.','Nim is teaching his wife to paint the back of her own head.','brewCat','ink'],
      ['Give each likeness a life','The new voters step out in a line. They have no backs. A thriving trade in easels springs up in the colonnade.','A very thin woman shows you how to get under a locked door.','brewTutor','gem']
    ]
  },{
    title:'The parcel boats',at:'still',speaker:'Dora, receiving clerk',
    intro:'It is no longer possible to tell which of the banks at Stillwater is the land of the living. A bargeload of birthday presents lies at anchor between them. For safety Dora has put her heart in a biscuit tin.',
    turn:'You put an ear to the lid. The beat is quicker on the left than on the right. Dora is looking at a label on which she has written her own name fourteen different ways.',
    ways:[
      ['Set a boundary at the keel','The water parts around a strip of hard blue mud. Everybody on it must decide which bank to jump to. Dora stays to the last possible moment, enjoying the feeling of being needed on both sides.','Dora shows you the return addresses on the parcels that came back.','brewStone','fish'],
      ['Make an island of the barge','The birthday parties go on all through the night. At dawn the dead carry their children down to the shore on their shoulders. The children board little boats by themselves.','You help Dora take down the flags and count the candles.','brewTurtle','bread']
    ]
  },{
    title:'Night milk',at:'covenPool',speaker:'A goose with two bills',
    intro:'On the underside of Gander Pool the shadows have taken to milking the night. Yesterday for the first time they carried the pails up here to market. The moment you take the lid off one, every star goes out.',
    turn:'“Who’s to have it?” says a bill. “Who’s to go thirsty?” says the other. On the painted street in the tray you can see a figure with your exact gait hurrying home.',
    ways:[
      ['Skim off the cream for the witches','At dawn the surface of the pond is a mirror again. Under it the shadows let down long white nets and go fishing for pieces of morning.','The goose lends you a skimmer. The handle is warm.','brewCat','ink'],
      ['Fill the cisterns below','It will be dark in Farbank when the people there choose, no matter where our sun is in the sky. From deep in the pool a bell sounds the end of the first short shift.','You turn the tap on the side of the pond. The first water out is dark blue.','brewRain','cloth']
    ]
  },{
    title:'The country of the jar',at:'brewHouse',speaker:'Mally, practitioner to large bodies',
    intro:'The maker of Blue Pottle once put a model of the kiln in its own tray. At the time the model was empty. It now has a kitchen, a nursery and an exact copy of this room. In the room a tiny Mally has taken the cloth off a painted tray. She is looking up.',
    turn:'All six countries you have treated are in there, on the walls. Half an inch of porcelain between that world and this one. A little hand reaches up and taps the glaze three times.',
    ways:[
      ['Turn the kiln inside out','Everything turns blue. A minute later you find yourself walking outside on the other side of the glaze, with a friend the same size as yourself. Together you wrap up the smaller world in clean straw.','Two practitioners work on opposite sides of the pot.','brewSummer','iron'],
      ['Put a door in the glaze','The first thing through the door is a tiny invoice for six treatments. Mally turns it over with the tip of a penknife. On the back is a picture of the two of you holding hands.','A menu in very fine print comes sliding under the door.','brewClover','herb']
    ]
  }
]
