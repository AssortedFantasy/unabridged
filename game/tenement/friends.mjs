import {mate,name,back,choose} from './house.mjs'
// Shared customs are free supper treats while the pair live across the hall.
const scenes={
 '01':['The little catalogue','Dar’s daughter Polly has broken a bone in his ear. At least she thinks so. She whispered a secret into it yesterday and this morning he slept through the whole band of the Tower Guard. Eska takes her seriously. By teatime they have compiled a list of sounds a father needs to hear.',
   ['Hang a little flag for each','quiet','A wick catches, a man comes to collect, I need to sit on your knee. Dar tries to wave the last flag himself. Polly says it belongs to everybody.'],
   ['Recruit a second listener','company','Eska takes the bell by his bed on a long string down to her desk. Whole nights pass before Polly thinks of the possibilities.']],
 '02':['The taste of home','Una has brought a dumpling for Eska to describe. She must get the flavour across to a brother who has married in the west and can never come back over the water. The letter runs to six pages. Eska will not take payment. “It still tastes of paper.”',
   ['Prick the steps of the recipe','meals','Una beats her time on the board and Eska makes a row of dots for every fold. When they cook from the pinholes alone the dumpling holds.'],
   ['Send the spice man along','trade','They get him a berth by the onion sacks. By winter each week brings a letter ordering more of something.']],
 '03':['A stain on the record','Tess brings a heap of collars to Eska. Someone has written in indelible ink under each chin. “I shall wear the blue for you.” “I hope she loves you.” “I was a fool.” All the same writer. None the same size neck.',
   ['Let each man have his own','water','It takes two rinses to get rid of the starch around the buttonholes. Each neck does have its rightful number. They never do learn who wrote the words.'],
   ['Leave them out to fade','sun','By noon a charwoman’s daughter comes running. She wrote them for practice, she says. Eska gives her the end of a good red pencil.']],
 '04':['Another good leg','One of Rook’s older pupils has died halfway through a course of six dances. His will leaves the other three to a man who lives alone above a pie shop. Eska has to serve him notice. She asks for a demonstration.',
   ['Walk the steps on paper','quiet','They sit at the sill making little black prints with the ends of their thumbs. A week later the pie man sends back page two with a correction.'],
   ['Hold the lessons in the shop','trade','The pie man has a beautiful turn and a terrible stomach. Rook tells his pupils to keep a basket by the door for the pies.']],
 '05':['A pigeon’s wages','Every letter that comes in on a pigeon’s leg has a few blank inches near the top. Eska wants to fill them with news. Len says that bit belongs by rights to the bird.',
   ['Print a little bird column','company','“Fine today over the saltpans. Saw forty of our people on the dyke.” Eska reads him the first one. Len introduces her to the bird.'],
   ['Fold the paper into a trough','water','Each bird comes home to its own little cup, made out of its last journey.']],
 '12':['Steam','Dar has found out that Una can tell by putting her ear to a steaming pot whether the dough has risen. He wants her to listen to the boilers at the night works. She says they have men for that. Dar shows her a paper listing the dead.',
   ['Teach the men over supper','meals','All the way round the table the bowls are turning over. Hear that? A dry rolling sound. Cut your fire.'],
   ['Make a singing valve','lift','The first valve sings so beautifully the men let a crane blow just to hear the high notes. Una insists on a much uglier whistle for the second.']],
 '13':['A warm coat','Polly has found a green army coat in the wash and marched back and forth in it all day. Tess knows the woman it belongs to. Dar asks her not to give the address.',
   ['Go with them to take it back','company','The woman gives Polly one silver button. Her father comes up the stairs crying. He thought she would want her daughter back.'],
   ['Borrow it for the parade','sun','They hang out a bleached sheet for a banner. From a window down the street a second green sleeve goes up in salute.']],
 '14':['A left foot','Rook has advertised for a man who stands quite still all night. Dar has the qualifications. The work consists of presenting his feet in iron shoes to all the people who fear stepping on their partners.',
   ['Rig a pair on wheels','lift','At the end of the evening Rook wheels the feet home. Two boys put their baby sister on them and give her a ride.'],
   ['Keep Dar on the floor','trade','He keeps them talking until they forget their fear. Late one evening a woman asks him to take the shoes off.']],
 '15':['The night bird','A pure white hen has learned to follow Dar to work. Len wants her back in the loft before her feet are ruined by the hot slag. Dar eats his one hot meal of the night on a low wall. He would miss her.',
   ['Build a roost at the gate','quiet','Between shifts the whole gang tiptoe past. Dar finds a little white egg in the toe of a boot.'],
   ['Share breakfast in the loft','meals','Bread fried in clean fat, a spot of black on the edge of the pan. By morning a double line of sleepy birds has gathered along Dar’s leg.']],
 '23':['The things we kept','There was a time when Tess and Una could sleep the whole night in a bed the width of a bench. Now they have two good beds and different keys and one very big copper pot between them. It is your turn to say who gets to use it first.',
   ['Start with the laundry','water','The women call out “last rinse” and “first boil” and carry it between them in a long, even swing. They will go on keeping two keys.'],
   ['Start with the broth','meals','On the first night they just sit. On the second Tess asks for a slice of marrow. On the third Una has already laid it aside.']],
 '24':['Last waltz','Una wants the dancers fed before they go home. Rook would like them on their feet to the very last beat. You find the two of them in the yard with a row of dumplings on the head of a drum.',
   ['Take the drum into the street','trade','You can hear a potato dumpling bounce from the other end of the lane. Una doubles the next batch.'],
   ['Teach them to dance in shifts','company','They take it in turns to watch. The room acquires an audience and all the old mistakes become a sort of comedy.']],
 '25':['A clean breast','Len has discovered the source of the little white feathers on Una’s stair. Her pigeons are eating his pigeons’ corn. She swears those birds are doves and destined for the pot.',
   ['Have a race before dinner','sun','By sundown the doves have brought home three of his best strays. Una will spare a few for breeding.'],
   ['Give them separate feeders','lift','They rope up the two boxes on opposite ends of a pulley. It serves just as well for a laden pot.']],
 '34':['Clouds moving east','Rook has been borrowing white sheets from the wash to make a sky for the winter recital. Tess takes you behind it. Every last one has been stabbed through in a hundred places.',
   ['Let the stars shine through','sun','Tess gets a little money for each star. The children sell seats on the good side of the sheet.'],
   ['Make the dancers darn them','quiet','To hold the room still Tess asks the pupils to count their stitches under their breath. The music starts up again in a strange new time.']],
 '35':['An afternoon off','A bird has brought in a slip of blue paper with the tiny words “Take Thursday off.” Tess and Len have been asking around the washhouse. Everybody has a theory. Nobody has taken Thursday off.',
   ['Take them both to the baths','water','Steam settles in the fine hairs of their eyebrows. An old man asks whether they got his note.'],
   ['Do the round for them','lift','You find a trail of blue paper leading to the old men’s baths. The man on the high seat signs you up for the following week.']],
 '45':['The only view','Between classes Rook likes to stand at the window in his stockings. A bird has been landing on his hand. Len wants to get the man a glove. Rook is afraid of what that will do to the friendship.',
   ['Leave the window open','company','When the bird starts landing on a pupil instead, Rook opens the other window. There are birds enough.'],
   ['Try a bright red glove','sun','At the other end of the yard twenty small hands answer. Len buys a second glove and they start giving lessons outdoors.']]
}
const names=k=>name(+k[0])+' and '+name(+k[1])
export const active=f=>Object.keys(f.friends).filter(k=>mate(f,+k[0])===+k[1]&&f.rest[+k[0]]&&f.rest[+k[1]])
const rule=(f,k)=>scenes[k][f.friends[k]+1]
export function dishes(c,add){
  const f=c.f
  for(const k of f.notes)choose(c,add,'note'+k,names(k),'note',scenes[k][0],()=>{f.which=k},'Stay for the washing up')
  for(const k of Object.keys(f.friends))choose(c,add,'read'+k,names(k)+' · '+rule(f,k)[1],'note',scenes[k][0]+(active(f).includes(k)?' · together':' · apart or shut'),()=>{f.which=k},'Old friends')
  back(c,add)
}
export const dishView=f=>{
  const k=f.which,b=scenes[k]
  return b[0]+' · '+names(k)+'\n'+b[1]+(f.friends[k]?'\n\n'+rule(f,k)[2]:'\n\nThey’ll keep helping each other wherever they live. Pick their custom for suppers when they live on the same landing.')
}
export function note(c,add){
  const f=c.f,k=f.which
  if(!f.friends[k])scenes[k].slice(2).forEach(([label,kind,story],n)=>add('keep'+n,label,{hint:'Friendship and a free '+kind+' treat when together.'},()=>{
    f.friends[k]=n+1;f.notes.splice(f.notes.indexOf(k),1);f.page='dishes'
    c.log(story);c.xp('heart',1)
    if(Object.keys(f.friends).length===15){
      c.mark('family','Made fifteen friendships at Basket End');f.extraHand=true
      c.log('Every door on the stairs is standing open. There will always be an extra hand for favours now.')
    }
  }))
  choose(c,add,'dishes','Back to the washing up','dishes')
  back(c,add)
}
export function customs(c,add){
  const f=c.f
  if(!f.guest)for(const k of active(f)){
    const [,kind,text]=rule(f,k)
    add('invite'+k,names(k)+' · '+kind,{group:'Free supper treat',hours:0,hint:'Everyone has '+kind+' until supper. Replaces the option to buy a treat.'},()=>{
      f.guest=kind;c.log(text)
    })
  }
}
