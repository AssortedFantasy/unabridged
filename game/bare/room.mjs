import {options,named,visible,rich,turn,done} from './common.mjs'

// A long interval without a body. What the customer buys changes with
// the teller, the address given at hiring, and what they can carry in.
const bills={
  siege:['pathHelm','what the bread sounded like','One man is kneading dough with his sleeve rolled right up the white of his arm. A second has his ear to the underside of the board. Every time the first man brings his hand down flat the other one gives a great start and knocks the whole thing over. Half the room has worked out what he did in the war before he gets round to telling them.','a lump the shape and weight of a loaf'],
  court:['pathRing','the noise you made to tell a bride when to speak','A very tall young man is going on his knees from one lady to the next and mouthing the words of a marriage. Another has cut two white circles out of paper to stick on his eyes. At a certain point in the vows this man goes over backwards. He keeps his legs straight as a pole and they have put the necessary mattresses at the back of the stage.','a little bundle of paper flowers'],
  field:['pathSickle','the last thing that went in the pot','A man in a turned coat has got a pot of water up to the boil. All round the room there are people laughing. He has put one foot in the water and the little drops of boiling grease are running down the top of the boot. He is trying to get his teeth in through the leather.','a pair of damaged boots'],
  mill:['pathCalipers','how you fastened the old man’s work down','A man sits at a table with two empty sleeves. He is asking the man behind him for a hand with his supper. It happens that the other fellow’s arms are sticking out the front of the shirt and the two hands are very busy with the knife and the glass of beer, and every time the full man out front asks for something those hands have it off the plate away round the back.','a place laid for two'],
  cell:['pathCoat','the first thing the crowd did when you were stripped','The man wearing your name steps onto a stool in a square of light and a little fat man, no higher than his belt, is taking a run from well down the room at him. The second man throws himself across the first, his hands stretched to cover the face. He falls short. He has a good hold of a piece of shirt when he goes down. Nobody could do it better.','the corner of a white shirt'],
  chart:['pathRule','the place you were glad to shut up','A man with an enormous head, trying to find a road home on a piece of paper so small he has to hold it in the corner of his eye. Someone in the front row has been supplied with a long rod to point out the places he has been looking for. When they get to the town you name, the rod goes right through the paper into the eye. A great noise from the back row. That’s where the people who know the town are sitting.','a little map of the district'],
  unknown:[null,'how it feels to have come here looking for money','The young man under the lamp is explaining that what he’s about to say is the truth. He does it so carefully, takes such precautions against any misunderstanding, that people keep getting up to leave. When he begins again at the beginning, as you knew he would, one man sits down right on top of another. The place goes to pieces.','three bad pennies']
}
export function visitor(c){
  const f=c.f
  f.bill=c.past||'unknown'
  f.identified=visible(c)
  const [,line]=bills[f.bill]
  turn(c,'ask','The room is so dark at first that you have to feel your way down round the line of chairs. There is a space in the line just big enough to stand in. A place for a head at the height you would expect if you were sitting. You have to bend at the waist to see out of it.\n\n“Seven pennies. We take it you know what this house does.” An open hand in the slot. “You give us a piece we can do on the evenings. We keep it and take it on the road.”\n\n'+(f.identified?'“Mind, we know who you are. They know too.”':'“We’ve got a name off the wall. That ought to be as much as anybody needs.”')+'\n\nWhat they’ve asked you to describe is '+line+'.')
}
export function room(c,add){
  const f=c.f,[key,line]=bills[f.bill],pick=options(add,'By the partition')
  if(f.part==='ask'){
    pick('six','Say what you remember','Give them the use of this part of your life. Seven pennies. They’ll give the first performance at the Fox and Firkin.',answer=>{
      f.said=answer||'I couldn’t tell you.'
      f.billed=f.identified?c.name:named(c)
      c.give('coin',7)
      turn(c,'pay','At the end of the first sentence the man at your elbow gets up to come round the front to get the movement right. When he does it with your hands in his you have the most acute and horrible sense of him knowing you. You can say no more until they send him back to his place.\n\n“'+f.said+'”\n\nThey want that one again. You have a good long while in the little space before they pay you. When the light comes on you see all the chairs on your side have been occupied throughout.')
    },{hours:2,input:{label:'Something they should know about '+line,initial:'',limit:80}})
    if(c.job==='palm'||c.job==='salt'||c.rank('guile')>=4)pick('understudy','Sell them someone else’s account','Give them the woman at the pay window in your place. Four pennies. An innocent person’s name goes on the bill.',()=>{
      f.billed='Mave';f.said='I reckon if you get a bit of good weather you can go right through to the wet months without a room.'
      c.give('coin',4)
      done(c,'You show them the way she holds her wrist and the little division in her upper lip when she bites on it. They stop you there and ask to see the mouth again. Someone comes very close behind you and a warm, light hand touches the side of your chin.','borrow')
    })
    pick('out','Go back up the line of chairs','Give them nothing. Leave the house for good.',()=>{
      done(c,'It’s the coming back up that starts it. First one and then another of the people in the chairs gets up and walks the few paces after you, very close behind in the dark, to see how it is you walk when you think you are getting away.','leave')
    })
    return
  }
  if(key&&c.state.bag[key])pick('property','Sell them the '+c.item(key).name,'Give up your own equipment for eighteen more pennies. The company keeps the original. This can’t be undone.',()=>{
    f.soldKey=key;c.give('coin',18)
    done(c,'It is handed overhead from one side of the partition to the other. Somebody takes the price off with the wet end of a finger. Only afterwards do you think to ask which night it will be in the village.','sale')
  },{cost:{[key]:1}})
  pick('keep','Take the seven and go','Keep what you brought. The piece will still be performed.',()=>{
    done(c,'Before you are quite out in the street one man says something only for the benefit of the other and he gives a peculiar little snort of recognition. You know it for the first time you’ve heard anybody laugh at the piece.','sold')
  })
}
export function playing(c) {
  const f=c.f
  const [,line,bit,last]=bills[f.bill]
  const faces=f.saw.curtain==='borrow'?
    'The man on the bench is making up his mouth. The room is anxious to see whether he can hold it that way when he talks. He puts one finger up the side of his nose and pulls till the nostril comes forward on the end of the finger. With the other hand he’s started to beat time on his wrist. There is a twitch of pain you remember, exactly, in the small of the neck.':
    bit
  const namedAfter=f.saw.curtain==='borrow'?'At the back of the room is a woman from the wall. She is looking down at her own hands. On the way out she stands aside to let you through, as if you had some particular right to the door.':
    (f.soldKey?'They’ve put your '+c.item(f.soldKey).name.toLowerCase()+' on a dish by the door. People take it up as they go out and give it a turn to see how the trick was done.':'There is '+last+' on a dish by the door to pay for the next night.')+
    (f.billed===c.name?'\n\nIn the crowd a man you have known for years has caught sight of you. Just for a moment he hunches his shoulders, bracing himself for the next bit, and you realise he’s seen the show before.':'\n\nThe worst thing about the applause is where it stops, with the rest of your life about to begin, the bit they didn’t buy.')
  done(c,'“'+f.billed+'.” The first of the cards goes up.\n\n'+faces+'\n\n“'+f.said+'”\n\n'+namedAfter,'house')
}
