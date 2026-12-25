// Three very different uses for each earned rank. A calling has a passive
// at 1, a technique at 3, a new way of doing existing work at 6 and a legacy at 9.
export const trees={
 blade:[
  ['ward','Shield-bearer',{guard:1,vigor:4},'Set a watch','Treat injuries on the next six timed moves. Regain 2 health after each.','An injury leaves you with a free strip of dressing. Use in Pack training.','You survive a mortal wound once per day at 5 health.',{guard:2},'You drive four stakes into the earth and string a single horsehair between them. When the first stake moves you feel it in your back teeth.'],
  ['wolf','Outrider',{speed:2,sight:1},'Ride hard','The next four public roads take no time.','Earn 2 coin for every third new place you reach.','Each journey to an unvisited place restores a use of Ride hard, up to six.',{speed:2,haul:2},'The world is full of little wasted distances, and you have been trained to cut them out without breaking stride.'],
  ['edge','Sword for hire',{might:3},'Take an advance','Take 15 coin against your next 12 hours of paid work. The company collects at most 15 coin. One contract at a time.','Your first injury of each day earns 6 coin in danger pay.','The company pays an extra gem on each new deed.',{blade:1,might:2},'A careful hand records which of your fingers are still present. You keep a copy. The money comes in a little wash-leather purse.']
 ],
 lore:[
  ['folio','Copyist',{focus:2,spirit:1},'Prepare a desk','The next four separate ink expenses are refunded.','Copy an extra unit of each new kind of material you obtain by spending ink.','Gain 3 paper and 2 ink on every new deed.',{focus:3},'You rule the sheets from edge to edge. Seven different hands line up in your head and wait to be chosen.'],
  ['oracle','Reader of bones',{sight:2,luck:1},'Roll the knuckles','Find a hidden pocket of the world. Gains depend on the hour, with doubles at dawn and dusk.','Every fresh place reveals an extra local resource.','On each completed deed, recover a use of your technique.',{spirit:3},'There is a very old joke about a coroner with a bag of bones. You remember it all but the last word, and then the bones spell it for you.'],
  ['glass','Optician',{focus:2,sight:2},'Catch a day’s sun','Charge a burning glass. Your next five oil, salt or ore expenses are refunded.','Double the first gem, salt or iron you find each day.','Work that spends a gem takes up to 4 fewer hours, minimum one.',{sight:3,fire:2},'You pass a dot of white fire from lens to lens. It comes to rest in the dark behind your thumb.']
 ],
 craft:[
  ['waste','Rag picker',{haul:2,luck:1},'Open the rag bag','Recover up to five distinct common materials spent since you took up this calling.','Also salvage uncommon tagged raw materials.','Recover up to ten different materials including gems and iron.',{haul:4},'Every good workshop has a bin for pieces too small to use. Every excellent one has you.'],
  ['join','Joiner',{might:1,focus:2},'Fit the pieces','Recover two seasoned boards and a roll of cord.','Wood and rope costs above one are reduced by one.','Actions using wood or rope finish in half the hours, rounded up.',{craft:1,haul:2},'You rub the joint with chalk, close it and open it again. A few strokes with a plane take off all the white.'],
  ['clock','Maker of small hours',{focus:3},'Wind a spare hour','Your next three jobs of at least 2h take one hour less.','One more job each time you wind.','Each new deed winds the watch three jobs further.',{speed:3},'You hold the spring by its edge and listen to the irregular little knocks of lost time.']
 ],
 guile:[
  ['palm','Cutpurse',{stealth:3},'Work a crowd','Take a purse in a public settlement. Repetition in the same place before a new deed risks a beating.','One free repeat in each settlement.','Take silver, gold and an occasional precious stone.',{luck:3},'You keep your hands in plain view until you see a man with a handkerchief out. His will be the only pair of eyes down.'],
  ['barter','Factor',{speech:2,luck:1},'Present your credentials','The next three purchases costing 3 coin or more cost 2 less.','Each new adventure milestone grants one extra discount.','Discount rises to 4, always paying at least one.',{speech:3},'You put the right seal on the wrong letter. For a few hours people will be remarkably helpful.'],
  ['salt','Smuggler',{stealth:2,haul:2},'Take a sealed parcel','Carry it between two public places for coin. Crossing more roads pays better.','Carry it through the night for a hazard bonus.','A clean delivery also earns a gem.',{stealth:3},'It fits between your shoulder blades. There is no way to test the weight without making a sound.']
 ],
 wild:[
  ['field','Gleaner',{sight:2,haul:1},'Scour the verge','Gather seeds, bread, herbs and occasional local materials, depending on the terrain.','Every fifth public road yields more forage.','Earn a second bundle of each food you gather on the road.',{wild:1,sight:2},'You kneel against the light, so every stem and little hair is edged in gold. Nothing edible can hide from you now.'],
  ['bear','Winter sleeper',{warmth:3,vigor:3},'Lay up fat','Convert two loaves into nine turns of recovery.','Rest six hours instead of eight.','Rest four hours and wake with two more turns of recovery.',{vigor:12},'You eat slowly, without stopping. Then you put on your thickest coat, even if the day is hot.'],
  ['ford','River guide',{sail:3,rain:2},'Net the backwater','Gather fish, cord and lost cargo by the water.','Each trip to a new landing earns 6 coin.','Leaving a landing by road is instantaneous.',{sail:3,haul:2},'Every river has a still part where the old current goes to sleep. You open a little net in it.']
 ],
 heart:[
  ['hand','Surgeon’s mate',{focus:1,spirit:2},'Bind up a wound','Spend a herb to heal fully and ready three field dressings.','Tending yourself also grants a day of +2 guard.','Field dressings become strong enough to heal 12.',{vigor:6},'You sew the skin in pairs of little bites. The thought that this used to frighten you seems very distant now.'],
  ['house','Keeper of open doors',{speech:2,warmth:1},'Call on a household','Receive local hospitality once in each public town. A new deed renews invitations.','A visit also covers the cost of two future meals.','Households share a portion of their savings.',{heart:1,speech:1},'The door opens before you have quite thought what to say. That is the best kind of door.'],
  ['oath','Witness',{spirit:2,speech:1},'Make a promise','Pledge the next deed to a skill. Fulfil it for 10 XP in your chosen skill.','A kept word also grants 10 coin.','A kept word grants a permanent memento with its own powers.',{spirit:4},'You say aloud what you would like to become. Two people listen in silence. You are one of them.']
 ]
}
export const trades={}
for(const [skill,branch] of Object.entries(trees))for(const [id,name,traits,act,hint,six,nine,master,prose] of branch)
  trades[id]={id,skill,name,traits,act,hint,six,nine,master,prose}

export const past={
 field:['Before the harvest','wild','Rain put an end to the work before it put an end to the war. With the grain fallen black on the stalk, there was nothing to stay for.',['pathSickle','herb','bread']],
 mill:['A millwright’s apprentice','craft','When the old man lost the use of one hand you screwed a vice to his bench. You left after he sent you away for refusing wages.',['pathCalipers','iron','wood']],
 court:['A singer at a wedding','heart','You sang their vows because she was too shy and he was too ill. The very next morning she had cause to remember every word.',['pathRing','cloth','oil']],
 cell:['A clerk in disgrace','guile','At the public whipping a man from the crowd came and covered your face with his coat. You could hear his heart through it.',['pathCoat','ink','coin']],
 siege:['One winter under arms','blade','A siege ended when both armies went home for the spring sowing. For months you could hear the drum in the sound of kneading dough.',['pathHelm','salt','rope']],
 chart:['A map in a book','lore','The entire town, the only place you had ever been, took up one comma of the great atlas. You shut up the shop that afternoon.',['pathRule','ink','oil']]
}

