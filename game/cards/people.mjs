import {name,desc,modes} from './battle.mjs'
import {suits} from './stock.mjs'

export const home='cardsParlour', table='cardsTable'
export const list=s=>s.split(' ')
export const starter=list('M3 I2 G5 M1 I1 G1 O3 C1 Q7 C7 I5 M12')
export const gifts=list('M4 I3 O1 O9 C9 Q2 G2 Q5')
export const bench={
  lesson:{at:home,title:'Ada Felt',mode:'home',level:0,
    deck:'Q6 Q1 M4 G12 C11 M8 Q2 O11 O4 I6 I12 G1',
    offer:'Learn the game. Fixed hands, no stake. You play second at the first and last bells.',
    greet:'Ada lays three little boats on the green felt. Each has a thimble for a chimney. “You can bring this lot back to life for a penny,” she says. “Good thing too. We shall sink a few.”',
    after:'Ada turns the board over. Under the felt lie twelve squares cut out of a book. “The wreck inquiry. My father bound it. I need a print of every missing face. People still play their own cards. Ask around.”'},
  house:{at:home,title:'The night porter',mode:'home',level:1,
    deck:'M1 O2 C1 G2 I10 I5 M6 M9 O9 C7 C9 M13',
    offer:'Club rules. Earn proofs for your collection.',
    greet:'The porter flicks the dust out of each ferry with one enormous little finger.',
    after:'“Next time,” he says, putting a thumb over the Licensed Fool in the catalogue, “ask her what that one used to do for a living.”'},
  M17:{at:'woods',title:'Aunt Sila',mode:'guild',level:1,
    deck:'M1 M4 M6 M13 M17 I3 Q10 O2 O8 G3 C10 G8',
    offer:'Grow a mixed crew. Sila has a different leaf for everyone in the village.',
    greet:'Sila taps a blank leaf. “This one is for my daughter. Lost in the flood, they said. They put my face on her card.”',
    after:'Sila tears the Fern Aunt clean in two. There is a much smaller card underneath. A child in a hat of bees, standing at a tollbooth. “You see? Even the artist knew she was alive.”'},
  M18:{at:'vine',title:'Mel with the bees',mode:'wreck',level:1,
    deck:'M18 M5 M13 M15 G6 G12 G16 O7 I2 Q10 O9 G8',
    offer:'Silent crowds fill the punts. Mel sells honey by the sting.',
    greet:'“I sell them a sting, then I give them the honey. No sugar tax that way.” A veil of bees covers the familiar face on the playing card.',
    after:'“My mother never liked the picture. We got off the ferry here. A man at the tollbooth said there wasn’t enough paper for us all. We were told to pick which names he could leave out.”'},
  I17:{at:'mine',title:'Oxshoe Tom',mode:'fire',level:1,
    deck:'I2 I4 I5 I7 I9 I12 I14 I17 M1 M12 O2 C6',
    offer:'Fire eats waiting crews. Tom knows how the hulls split.',
    greet:'“The little brass chimneys. Those were my idea. In a wreck the water whistles through them. Lets you find the boats.” He takes a fourth thimble out of his pocket.',
    after:'Tom sets the fourth thimble on the carpet. “Count the pontoons on the original contract. Count the sets of rivets I signed for. There was a fourth boat.”'},
  I18:{at:'ruin',title:'Pip Little',mode:'low',level:2,
    deck:'I18 I1 I3 I5 I7 I13 I16 Q1 Q3 G10 C1 Q12',
    offer:'Keep below the weight limit. A customs officer works out of a pigeon loft.',
    greet:'Pip consults the schedule of permitted weights. “You’ve two hands? Good. I can issue you a permit for a pair.”',
    after:'On the back of your permit is a confession in the tiniest possible hand. “I weighed the fourth boat empty. I gave it a seal so they could make the crossing. I knew what was in the hold.”'},
  O17:{at:'quay',title:'Della at the rope',mode:'rain',level:1,
    deck:'O1 O2 O3 O6 O8 O10 O14 O16 O17 M1 M11 I4',
    offer:'The tide rewrites the route. The widow knows her knots.',
    greet:'A widow in a man’s wedding coat is winding up the ferry rope. “It was here when I married into the job. They say at the other end there’s a widower in a white dress.”',
    after:'Della shows you a stretch of rope neatly spliced in the middle. Four old mooring marks, each a different colour. The fourth is white. It rubs off like chalk.'},
  O18:{at:'sky',title:'Olive Swift',mode:'moon',level:2,
    deck:'O18 O3 O10 O11 O14 Q6 Q11 I5 I12 C1 C15 G9',
    offer:'Small crews on even bells. Find the saint alive and mending laundry.',
    greet:'Olive mends the sleeve of a white dress. Behind her a young man in petticoats shivers ferociously. “His wife promised him she’d sew pockets. That was before the rope broke.”',
    after:'Olive takes a pocket off the dress. It is long enough to hold a rolled chart. Inside, a plan of the river from farm to sea. In the margin several additions in white chalk. All the places people wanted to go.'},
  G17:{at:'fen',title:'Pall the undertaker',mode:'lee',level:1,
    deck:'G2 G4 G5 G7 G8 G12 G13 G17 C1 C2 C9 M5',
    offer:'Brass for a passenger even if beaten. Pall buried the empty boxes.',
    greet:'He takes off his boots before sitting down. Each heel has been made from a tiny coffin lid. “Promised the dead I’d wear them everywhere.”',
    after:'“Forty-eight people drowned on paper. They sent me forty-eight empty boxes. So I filled each with something that had to die and buried it. Obsolete deeds. Bad old debts. An ordinance against dancing.”'},
  G18:{at:'still',title:'Dame Moss',mode:'wreck',level:2,
    deck:'G18 G2 G6 G7 G8 G10 G12 G16 M15 M13 O9 I8',
    offer:'The beaten return. A lady in green brings a basket of pears.',
    greet:'She splits the fruit down the middle. “One half for me. The other for the ghost I keep meeting on the bridge. I am very much alive. Wouldn’t do to turn her away.”',
    after:'A translucent woman, her double, steps through the chair to collect the fruit. “They printed my name on the roll of the dead,” says Moss. “So the far bank made room for me. She even knows my grandchildren.”'},
  C17:{at:'market',title:'Betony of the Mint',mode:'loan',level:1,
    deck:'C17 C1 C2 C4 C5 C9 C10 C11 C12 C16 I4 Q6',
    offer:'Cheap passages and confiscations. Betony checks every counter with her teeth.',
    greet:'“They made the game money the exact size of a ferry token,” she says. “I went through a summer as the richest girl in the world.”',
    after:'The last piece in her purse has a hole punched off centre. “A seat on the white boat. They collected these twice. Coming aboard, and getting off. Only the first forty-eight ever came back.”'},
  C18:{at:'free',title:'Ledger Len',mode:'frost',level:2,
    deck:'C18 C1 C7 C8 C9 C14 C15 C16 M1 O6 I4 I14',
    offer:'Five points a crossing at the finish. Win a look at the death benefits.',
    greet:'Len puts a taper between his ledgers to heat tea. “There’s so much interest building up in this room that the books pay for their own replacements.”',
    after:'He turns a page edged with the names of forty-eight estates. A penny of insurance paid on each, every day, for seven years. The beneficiaries are all the same. The company which ran the ferries.'},
  Q17:{at:'inn',title:'Nim the printer',mode:'home',level:1,
    deck:'Q17 Q2 Q3 Q5 Q6 Q7 Q9 Q10 Q11 M4 I3 O2',
    offer:'Standard crossing. The inn’s resident artist knows who drew the faces.',
    greet:'“I cut them all. At the time, I was too young to know why the passengers kept their hats on. My father said it was the weather.”',
    after:'“Look at the shadows, how each one wears a crown. It was the king’s own boat. That’s why the passengers kept their hats on. Didn’t want anyone seeing the same shadow all down the line.”'},
  Q18:{at:'high',title:'Cora Sky',mode:'rain',level:2,
    deck:'Q18 Q13 Q14 Q16 M1 M8 M12 I6 I16 O2 O16 G5',
    offer:'Watch the route. A draughtswoman works on a sky large enough for two horizons.',
    greet:'Cora drags a long white line across the hills. “Our transport ministry put the river in the wrong place. I’m trying to make it agree.”',
    after:'“A boat certified empty owes no duty. An empty royal boat can go wherever it wants. That’s why we put the crown on every single one of them. The road, of course, came with it.”'},
}
export const portraits=Object.keys(bench).filter(id=>id.length===3)
export function invite(c,add,play){
  for(const id of portraits){
    const r=bench[id]
    if(c.at!==r.at)continue
    add('meet'+id,'Play '+r.title,{group:'Nine Crossings',hint:modes[r.mode].join(' · ')+' '+r.offer+(c.f.won[id]?' Rematch.':' Win '+name(id)+'.')},()=>play(id))
  }
}

// Each plate can be taken without a victory. The matching portrait acts as
// a stencil and bypasses the material cost or field skill.
export const digs={
  M19:['fell','a pear tree in the marching wall','wood','wild','In the heartwood of a pear is a picture of a pear. The copy has one more pip than the original. Under the wall a ferry stop, its name grown over.'],
  M20:['vine','a root beneath the winepress','herb','wild','You ease apart the rings of a root. The flood reached this far. At every inch of the high-water mark someone had planted an apple seed.'],
  I19:['court','a break in the royal pavement','ore','blade','A mould for a crown, cracked as if hit with a shoe. A line from the charter still visible in reverse. “Where the crown goes, the road shall oblige.”'],
  I20:['ruin','the teeth of the gate','iron','craft','An iron block comes away in your hands. Its teeth could print the shape of a gate or tally a fare, depending which way up you held it.'],
  O19:['coast','a dock in the dunes','rope','craft','A print of a dry dock, found forty feet above the tide line. The scaffolding around the picture is made of people standing one on another’s shoulders.'],
  O20:['under','a blade among the drowned lamps','oil','wild','An oar blade with two faces, black on black. Turn it under the light. On one side an infant learns to swim. On the other, the river learns to walk.'],
  G19:['still','a jar under the bridge','salt','heart','A letter scorched to the shape of a card. “For your other mother. I am setting a place for her. I don’t know if she eats.”'],
  G20:['fen','a box of dead laws','wood','lore','Under the dancing ban, a small book of steps. Its covers are stout enough to print from. You copy a whole procession, each bearer swinging a coffin like a partner.'],
  C19:['mine','a plugged assay hole','ore','craft','Four coins in a row. One bears the king, one a boat, one a hole. The fourth shows the nearest face. A little scratch under your left eye still there when you turn away.'],
  C20:['sun','a toll stone in the sand','salt','guile','A white stroke runs straight across the worn face of Orra. It is a road. On the reverse a roll of foreign names, one new entry every day for seven years.'],
  Q19:['free','a tobacconist’s chimney','cloth','guile','You draw a copper plate from a slot in the smoking model. The city is built around a wharf that was never there. Inside the plate a mirrored street with two taverns open.'],
  Q20:['clock','a timetable behind the clocks','ink','lore','The notice you lift is a rubbing of tomorrow’s deaths. Every afternoon another royal crossing. Every afternoon forty-eight extra dead.'],
}
export function dig(c,add,get){
  const f=c.f
  for(const [id,[at,place,item,skill,text]] of Object.entries(digs)){
    if(at!==c.at||f.album.includes(id))continue
    const stencil=id[0]+(id.endsWith('19')?'17':'18')
    const free=f.album.includes(stencil)||c.rank(skill)>=2
    add('rub'+id,'Trace '+place,{group:'Nine Crossings',cost:free?{}:{[item]:1},hint:'Recover '+name(id)+'. Free with '+name(stencil)+' or '+skill+' 2.'},()=>{
      c.log(text);get(c,id);c.xp('lore',2)
      if(Object.keys(digs).every(k=>f.album.includes(k)))c.mark('plates','All twelve lost ferry plates')
    })
  }
}
export const pairs={
  M:['Reunite the beekeeper and her mother','You press the leaves together. The smaller card slips into the larger one like a child climbing into bed. At the next market Sila stakes out six feet of grass for her daughter. The bees follow.'],
  I:['Rebuild the fourth boat','Pip has the seal. Tom brings the plates. The boat takes the shape of a great iron shoe. He heats the bottom until it is as red as a winter sun. Only then do the first passengers step aboard.'],
  O:['Join the ends of the rope','The last splice is the length of a lifetime. Olive sits on the rope to test it. Della and her husband come hand over hand from opposite ends, scolding one another furiously about the laundry.'],
  G:['Hold a wake for the empty coffins','By dawn every double has been offered a pair of boots. Half the procession turns back at the bridge. The other half keeps walking, in search of all the places the originals were afraid to go.'],
  C:['Call in the insurance','Betony counts the holes in the tokens as carefully as Len counts the money. Each hole represents an unclaimed seat. By lunch the ferry company is obliged to offer free passage to every widow on the Orr.'],
  Q:['Print the missing road','Cora draws. Nim cuts away the wood around her line. On the first sheet the new road is thick as a thumb. On the thousandth the road has dwindled to a hair, but it is still there.'],
}
export function restore(c,add,get){
  const f=c.f
  for(const [s,[label,story]] of Object.entries(pairs)){
    const needs=[17,18,19,20].map(n=>s+n).filter(id=>!f.album.includes(id))
    if(f.album.includes(s+21))continue
    add('restore'+s,label,{group:'Restore the woodcuts',hint:suits[s]+' · '+name(s+21)+' · '+desc(s+21),disabled:needs.length?'Missing '+needs.map(name).join(', '):'',hours:2},()=>{
      c.log(story);get(c,s+21);c.xp('heart',2);c.give('cardsToken')
      if(Object.keys(pairs).every(k=>f.album.includes(k+21)))c.mark('registry','Found the passengers of the fourth boat')
    })
  }
}
