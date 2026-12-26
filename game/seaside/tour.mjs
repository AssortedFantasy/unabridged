// Calls at public places exist only while escorting the honeymooners.
// letter reads trip + ribbon for the Sunday post. That adventure owns
// replySummer, sundayAlbum and sundayTrip. Deeds are optional in both directions.
export const tourInit=()=>({trip:false,album:[],spare:false,festival:''})
const stops={
  rim:['Rimhaven','Climb a ship’s wheel',
    'Lolo pours herself over the rim. As the ship rolls forward, she gathers a little wreath of buttercups. “Look at me, Nip. I’m going to be a cart.”',
    'Ask about the axle',
    'Nip finds a tiny wooden man carved on the end of the axle, always about to plunge into the mud. “They ought to let him walk occasionally.” He stands the watch in his place for an hour.'],
  jade:['The Jade Estuary','Make an entrance',
    'Lolo climbs inside the saluting gun just before they fire the blank. For a few heart-stopping seconds there’s nothing there. Then every man in the welcoming party puts a hand up to the delicious rain.',
    'Row a leaf',
    'Nip takes a leaf the length of your hand up the first creek. He comes back with a very small fish, which he has named Afterthought. She travels as far as the next bend.'],
  coast:['Shingle Bay','Taste the loud stones',
    'Lolo puts a pebble in her mouth and a sound like applause goes right through her. “Lovely. Do you suppose that’s what it’s like to be an ear?”',
    'Let the tide sort you',
    'The great stones knock the little ones up the beach. Nip, divided between the pair of them, comes up laughing in droplets of just two sizes.'],
  quay:['Orr Ferry','Pull the ferry rope',
    'The river pours through Lolo from one bank to the other. She has never been so long and thin. On the far side Nip is waiting for her with a halfpenny to taste.',
    'Make a wake',
    'Nip swims behind a moorhen for a little way. When he comes back he asks you to tell him everything you know about eggs. “We might like to try that some day.”'],
  woods:['Hartwood','Have a go at being dew',
    'All over a tangle of wild roses, a hundred little Lolos hanging upside down. The sun comes out. You get them back just in time, smelling of hot apples.',
    'Keep a secret',
    'In the crotch of a tree, Nip finds a little hoard of coins and a letter. He covers it over with moss. “One thing,” he tells Lolo, “that nobody asked me to do, and nobody need ever know I did.”'],
  vine:['The Red Cantons','Crush a grape',
    'Lolo takes the skin off a grape without breaking it. In her clear belly the pale green flesh hangs like a second moon. A wasp falls in love with her and has to be reasoned with.',
    'Try the oldest language',
    'Nip tries speaking to the people over the last wall. What comes out of him is a succession of soft little pops. The dead laugh. He does it again, on purpose.'],
  spire:['Twelve Towers','Fly from a balcony',
    'Lolo leaps from a window and lands in a washbasin four towers away. The maid, a woman of great presence of mind, puts a piece of soap and a fresh towel on the chair.',
    'Be in two places at once',
    'Nip leans out of two adjoining windows at the same time. The two halves manage to wave at one another quite independently. It takes some persuasion to get them back together again.'],
  ink:['The Lettered Coast','Walk barefoot',
    'In the writing sand she takes the first six steps of the wedding dance. At the seventh step she turns out an ankle with the air of a great dancer. “There. If you want to see it again it’s there.”',
    'Add a line',
    'Nip writes a sentence in the sand by dripping very slowly from the lip of the flask. I WISH YOU WERE HERE. He looks up at Lolo. “Oh good. You are.”'],
  wheelYard:['The Wheel Yard','Bet on the last ship',
    'Lolo puts a bead of herself on the slowest ship in the yard. When it limps in last she goes to collect. “I said it would come last.” After some discussion they pay her in pea soup.',
    'Join the pit crew',
    'Nip cools an axle between races. The crew take him round the yard on their shoulders in a punch bowl, singing a very improper song about springs.'],
  sailDeck:['Aboard the Magpie','Climb the mast',
    'She gets half way up before she realises how many legs she can have at once. After that the rigging is a veritable playground. You count eighteen little knees against the sky.',
    'Look down the hatch',
    'Nip stares and stares. “A room. And you can go anywhere. I thought for a house you had to stop.” He goes aft to ask about prices.'],
  letterHall:['The pier post office','Read over Orla’s shoulder',
    'Lolo settles in the warm hollow behind Orla’s ear. At the end of a page the letters swim a little. “Here,” says Orla, putting down a new blotter. “Only on this bit, love.”',
    'Take a turn at the counter',
    'Nip licks envelopes until he has stuck himself inside one. You have to steam him out again. There is an excellent wet impression of his profile on the flap.']
}
// A second flask lets the quiet partner take a turn even after the last stop.
// The album and party still require distinct places.
const count=f=>new Set(f.album.map(a=>a[0])).size
const turns=(f,at)=>[1,3].filter(i=>!f.album.some(([place,lead])=>place===at&&(!f.spare||lead===i)))
const voice=(f,p)=>f.album.filter(x=>x[1]===p).length
const ready=f=>count(f)>=3&&voice(f,1)&&voice(f,3)
const note=f=>count(f)+' '+(count(f)===1?'stop':'stops')+' · Lolo '+voice(f,1)+' · Nip '+voice(f,3)+'. '+
  (f.festival?count(f)<6?'Visit six places for the album.':'Their party is over. The album still takes pictures.':
    ready(f)?f.trip?'Return to the hotel for their party.':'Collect the couple for their party.':
      'For the party make three stops and let each of them lead at least once.'+(count(f)>=3&&!f.spare?' Pick up a second flask at the hotel to revisit old stops.':''))
export function tourNote(c){
  const f=c.f
  return f.trip?' Honeymoon · '+note(f):f.festival?' The honeymooners live in '+(f.festival==='boat'?'a travelling room.':'the copying pool.'):' The honeymooners want a day out.'
}
export function deskTour(c,add) {
  const f=c.f
  if(!f.rooms.includes(3)||f.desk)return
  if(!f.trip)add('bottle',count(f)?'Take the honeymooners out again':'Bottle the honeymooners',{group:'Lolo and Nip',hours:0,hint:'Take them to Rimhaven, the Jade Estuary, Shingle Bay and beyond. No clock.'},()=>{
    f.trip=true
    c.mark('together','Took the honeymooners on the road')
    c.log(f.spare?'“My side of the bag,” says Nip. “Your side of the bag.” They spend a happy minute getting the corks mixed up.':'“One flask will be quite sufficient,” says Lolo. Nip comes to the neck and whispers, “Would you bring a second? In case one of us wants a little time alone.”')
    c.log('Look for their outings along the road. '+note(f))
  })
  else{
    if(!f.spare)add('spare','Find a second flask for Nip',{group:'Lolo and Nip',hours:0,hint:'Each can lead once at every stop, including old ones. Count each place just once for the party and album.'},()=>{
      f.spare=true
      c.log('The skate brings a little blue flask with a screw top. “I’ll be just next door,” says Nip, and disappears into it.\n\nLolo comes to the lip of her flask. “I was going to ask you to get me one of those.” She takes a deep breath and spreads out to fill every inch of the glass.')
    })
    if(!f.festival&&ready(f))for(const k of ['boat','pool'])add('party'+k,k==='boat'?'Launch the travelling room':'Open a copying pool',{group:'A homecoming',hint:k==='boat'?'Build a home afloat. Keep a travelling kitchen for the road.':'Give them their own surf school. Unlock a backwards tilt lesson.'},()=>{
      f.festival=k;f.trip=false
      const [last,p]=f.album.at(-1)
      c.log('They begin the evening by showing the guests what they did at '+stops[last][0]+'. '+(p===1?'Lolo plays herself at twice life size. Nip has all the other parts.':'Nip plays himself. Lolo, in one particularly fine stretch of the imagination, plays the entire landscape.'))
      c.log((f.love==='t'?'Tonio finds your hand under the table. ':f.love==='c'?'Clary’s knee comes to rest very firmly against yours. ':'')+'It is the first party the hotel has ever had where nobody did what was expected of them. The ceiling, after much thought, decides to remain exactly where it is.')
      if(k==='boat'){
        c.log('They take a room with a view, saw it away from its neighbours and give it a mast. Whenever you want them they’ll be back. Nip hands you a little stove that runs on the motion of walking.')
        c.give('seasideStove')
      }else{
        c.log('Lolo puts up a sign in the shallows. IF YOU WOULD LIKE TO DO AS YOU PLEASE BRING A TOWEL. On a competition wave you can now ask the pool for one extra reversal of the board’s tilt.')
      }
      c.mark('honeymoon','Gave the Hotel Kiss its first unscripted party')
      c.xp('heart',3)
    })
    add('unbottle','Leave the flasks at the desk',{group:'Lolo and Nip',hours:0,hint:'Pause outings. Keep the album.'},()=>{
      f.trip=false;c.log('They spend a little time as a single deep puddle in the sun.')
    })
  }
  if(count(f))add('album','Read the honeymoon album',{group:'Lolo and Nip',hours:0,hint:note(f)},()=>{
    c.log(f.album.map(([at,p])=>stops[at][0]+' · '+stops[at][p]).join('\n'))
    for(const [at,p] of f.album.slice(-2))c.log(stops[at][p+1])
    const more=Object.keys(stops).filter(i=>turns(f,i).length)
    c.log(more.length?'More outings · '+more.map(i=>stops[i][0]).join(', '):f.spare?'Two pictures on every page. Lolo and Nip would like to start showing them to you again from the beginning.':'There’s a picture on every page. With a second flask you can take another at each stop.')
  })
}
export function outing(c,add){
  const f=c.f,at=c.at
  if(!f.trip||!Object.hasOwn(stops,at))return
  for(const i of turns(f,at))add('turn'+i,(i===1?'Lolo':'Nip')+' · '+stops[at][i],{group:'The honeymoon',hint:(f.spare?'One turn each per place. ':'One outing per place. ')+note(f)},()=>{
    f.album.push([at,i])
    c.log(stops[at][i+1])
    if(count(f)===6&&!c.done('seaside:voyage')){
      c.mark('voyage','Took the salt couple to six places')
      c.give('seasideAlbum')
      c.log('Six pictures, each with a little wet handprint on the back. The book makes a sound like a breaking wave when you close it.')
    }
    if(!f.festival)c.log(note(f))
  })
}
