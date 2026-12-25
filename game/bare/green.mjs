import {options,rich,visible,weapon,hard,named,costOf,risk,turn,done} from './common.mjs'

export function queue(c) {
  const f=c.f
  f.dress=rich(c)?'money':weapon(c)||hard(c)?'force':c.past==='field'||c.job==='field'?'hungry':'hand'
  turn(c,'line','The bottom end of the line has lost touch with the front of it. It goes round the back of a pen of live geese. A woman is walking down it feeling inside the mouths of the people too sick to stand.\n\n“She’s seeing who’s had any.” A thin young man in a dead white smock is standing on your heel. “They’re saying if you’ve had a piece today you can go back.”\n\n'+{
    money:'He takes his foot off when he sees who he’s standing on. “I’ve buttons to sell, if you’ll give what they’re worth.” They are in his hand. He has a hand on the front of his smock to keep it closed.',
    force:'An old man makes a way for you. At the far end somebody says to let you through, and all down the line comes the whisper that they’ve begun letting in the armed men.',
    hungry:'You remember the flat smell of the last bread made of straw and skins. The smell is coming from him. He’s seen you trying to tell which part of his clothing it is and he smiles and opens his mouth wide.',
    hand:'He goes on standing on your heel until you ask him what he wants. “When you go will you leave me that piece of ground?”'
  }[f.dress])
}
export function bread(c,add) {
  const f=c.f,pick=options(add,'At the end of the queue')
  if(f.part==='line'){
    pick('bread','Give him one of your loaves',f.dress==='money'||f.dress==='force'?'People see you do it. The rest will have to watch him eat.':'You can’t keep the others off him. Someone may get hurt.',()=>{
      if(f.dress==='money'||f.dress==='force'){
        done(c,'He gets it down raw and dry in a series of little heaves. He has a fit of retching at the end of it and permission to sit in the doorway.\n\nA woman turns her back on him. The man behind her turns his back. The movement goes right out into the street until everybody for whom there is nothing has their back turned and their hand on the shoulder of the person in front.\n\nWhen the door opens the first five through it do not include the man in the white smock.','loaf')
      } else {
        turn(c,'fight','He puts it under his arm. A little bit shows round his back. A hand, coming up between two coats, closes on it and another hand takes hold of the bared elbow.\n\nHe tries to bite the bread before the rest of it goes. He gets a very much older man on the cartilage of the nose instead. He has a prodigious grip for somebody with so little flesh on his face. The whistling from further back in the line has become deafening.')
      }
    },{cost:{bread:1}})
    pick('place','Let him have your place','Leave the queue immediately.',()=>{
      const bitter=f.dress==='hungry'
      done(c,bitter?'You have seen this from between two backs before, the way a crowd goes in at the waist as if attempting to breathe in all at once. This time you get to see it from the side. You can see the open space up ahead of the crush where nobody goes.\n\nWhen the police have got them upright again the smock comes by with nothing in it.':'You go out sideways and he comes in sideways and all the time he is saying excuse me. “Excuse me, excuse me, excuse me.” The two people he’s apologising to are sitting on the ground. One has been put against the other to keep the place. They’re both gone quite grey about the lips.',bitter?'missing':'grey')
    })
    if(f.dress==='money')pick('button','Pay for his buttons','He’ll be able to buy bread at the other oven. Someone else pays for it in the line.',()=>{
      f.knowsCoin=true
      done(c,'He climbs through the rail of the goose pen to get across to the shop. Over there a girl in a blue apron is throwing out the end pieces that aren’t big enough to sell. You see him put a coin down.\n\nThe first woman to try the rail after him is too broad in the shoulders. They pull her back out by her feet and lay her at the edge of the road. Nobody turns her over.','button')
    },{cost:{coin:4}})
    if(c.job==='house'||c.done('grief:supper'))pick('back','Try the back of the kitchen','You know a knock they’ll answer. Get him out alone.',()=>{
      done(c,'They let you in to the smell of bad fat. He is given the knife and an apple with the middle gone and told to get on with peeling. His hands shake so badly that the first one falls in the gutter. The woman bends over him to take the first penny off his pay. She has a little piece of hard fat between her front teeth.','peel')
    })
    return
  }
  pick('takeBlow','Pull the two men apart',risk(c,4)+' He has lost the loaf.',()=>{
    c.hurt(4)
    done(c,'A scald of pain in the web of your thumb. The rim of the old man’s nostril has come away in a pink ribbon. Somebody has got it out of his way and tucked it up against his cheek.\n\nThe young man goes down under you and the filthy press of boots moves forward all at once.','blood')
  })
  pick('stood','Get up on the rail out of it','Look down into the crowd.',()=>{
    done(c,'For a little while there’s a space clear round them. You can see two white patches where his heels have scraped the surface off the packed dirt. They close over.\n\nA new sound spreads from where you were standing. They are shouting for the front to move up.','blood')
  })
}
export function stool(c){
  const f=c.f
  f.whoAtWheel=c.past==='cell'?'post':c.job==='oath'||c.job==='folio'?'writer':c.job==='palm'||c.job==='salt'?'one':weapon(c)||hard(c)?'hired':'onlooker'
  turn(c,'stool','It’s a morning’s pay in a saucer. Beside it the sole of a shoe fastened to a flat stick. Out of the ten women at the wheels only one has her hair undone. She is holding the end of the plait in her teeth so she can part it with one hand.\n\n“She’s bloody done it again, she has.” The man in the shirt front shows you a nick in the edge of a wooden wheel. “We’ve had to ask somebody in off the street.”\n\n'+{
    post:'You know how the end of a sleeve looks when it has been turned back three times, and why the stitches in the leather run the way they do. The woman looks up once. “Were you there,” she says. A statement. You know what she means.',
    writer:'“They say you have a good hand.” He turns the saucer to show you the names written round the rim. “You can say it was all done properly.”',
    one:'There are two little words under the saucer in the cant of the road. TAKE BACK. With your finger on the edge you can feel the fine grinding of two pieces of crockery. There are more wages under the first.',
    hired:'He goes a little easier at the sight of you. “I said, here’s somebody won’t be queasy about it. You can have your money beforehand.”',
    onlooker:'“There’s a piece drawn down the side of the stick to say how far to hold it. You’ll want the sleeves back over the elbow.”'
  }[f.whoAtWheel])
}
export function wheels(c,add){
  const f=c.f,pick=options(add,'Half a day’s pay')
  if(f.part==='stool'){
    const roles=f.whoAtWheel
    pick('lash','Take the stick',roles==='writer'?'They expect you to record the number of blows. You can interfere with the count.':'Accept the work of beating her. You can refuse before the first blow. Paid only if you do it.',()=>{
      if(roles==='writer')turn(c,'count','He puts you down on a stool with the money by your knee. From where you’re sitting you can see no part of her except her shoes. One lace undone. The lace gives a little twitch each time the noise comes.\n\nYou can make the next chalk mark anywhere you like along the row.')
      else turn(c,'leather','It feels as if there’s hardly any weight in it. The woman has got her hair tied up in a square of grey stuff. “Across the shoulders if you can,” she says, into the cloth on the bench. “I have to sit to work.”\n\nA man and a woman have come in from the street to watch.')
    })
    if(roles==='one')pick('tip','Lift both saucers together','Recover the concealed wages for the women. Leave before it starts.',()=>{
      done(c,'The coins stick where the grease has gone hard. A young woman at the near wheel takes both dishes out of your hands and walks down the room giving everybody a little back. The woman at the end of the bench has to come out of her position for a moment to take hers. Then she bends down again.','two')
    })
    if(roles==='post'||(c.items.pathCoat&&c.wears('pathCoat')))pick('over','Stand behind her with a coat','You know exactly where to stand. '+risk(c,3)+' She keeps her face covered.',()=>{
      c.hurt(3)
      done(c,'You make a tent between your hands and her outstretched arms. The first one misses her entirely. For as long as you are able you watch her eyes to try to recognise the moment somebody in this position might have decided you were worth staying with. At the very end a white hand comes out hunting for you and misses by the width of your sleeve.','cloth')
    })
    pick('deny','Refuse him to his face','Someone else will take the job. Remain a witness.',()=>{
      f.beater='another'
      done(c,'He calls to the door without a moment’s interruption to the piling up of coins on the table. A porter comes through with the ends of his braces hanging down. “That one?” he says, and walks across the room and hits her.\n\nThe porter is wearing carpet slippers. That troubles you for a long time.','refuse')
    })
    return
  }
  if(f.part==='count'){
    pick('wrong','Put the chalk in the last space','End it now. They’ll know you’ve done it.',()=>{
      done(c,'You draw a single stick of chalk down the board. The noise stops. The man who has been doing it looks over his shoulder at you and draws the back of his hand across his mouth. Then he points out of the door and she goes, leaving the wheel still slowly carrying a little piece of thread round.\n\nHer name is taken off the dish before you have put your things away.','fired')
    })
    pick('exact','Keep an exact count','Take six for the day.',()=>{
      c.give('coin',6)
      done(c,'With seven to go you run out of space. Two people have to take the end of the bench and move it to let you get to the clean wood. The woman walks forward on the balls of her feet as they go along, still bent over and holding on.','count')
    })
  } else {
    pick('hit','Go through with it','Beat a woman for six pennies. Someone will know you by this.',()=>{
      c.give('coin',6);f.beater=named(c)
      done(c,'There’s a little drag at the end of each one. It’s the wet inside of the blouse coming away from the leather. You become extremely skilful at stopping your arm just as you feel it.\n\nThe woman and the man from the street are too far apart to be a couple. One of them nods the whole time, as if to someone behind your back. When you have finished you find you’ve been nodding too.','hit')
    })
    pick('drop','Put it down and step away','You haven’t struck her. Somebody will.',()=>{
      done(c,'A man takes it out of your hand. You are still in the way when he draws back his arm and have to lift your chin to let his elbow go by.\n\nBehind it the woman has turned her face towards you. You don’t think you’ve ever seen a face so patient.','refuse')
    })
  }
}
export function witness(c) {
  const f=c.f
  const msg={
    hit:'He says your name. He calls you '+f.beater+'. “Here’s the one I told you about.”\n\nAt the end of the bench someone is demonstrating the little movement you made with your head after each blow. He does it once for each member of the company. It goes right round the table and comes back to you. You are laughing when it gets there.',
    count:'There is an argument going on over the last seven. Two men have a good deal of money riding on whether you moved the bench before or after the last seven. For the rest of the evening as soon as a new person comes in you are taken to them and asked to establish the number and the name of the person who moved it.',
    fired:'It is the girl who used to do the finishing for her, looking to get her wages off you. There is very little money at her end of the table. It sounds as if half the street has been told how much there was at yours.',
    cloth:'He has a little piece of coarse wool in his pocket, to show where he took his coin out of your coat. You recognise the colour. He brings the coin out. “You’re taking it very well,” he says. “The last person I had this off wanted to kill me.”',
    two:'The man he has by the shoulder is explaining what a lot of money he lost over a mistake in the wages at the wheels. He has just about got to what he would do to the person who took it when you recognise the knot of hands on his shoulder for what it is. They are trying to turn him to face you.',
    refuse:'The porter, still in his slippers, is drinking his pay at the end of the bar. You recognise him. He is sitting with the woman who was at the bench. They are neither looking at each other nor speaking. The little boy on the bench between them calls one of them Dad, and then the other one Mum.'
  }[f.saw.spin]
  done(c,msg,'seen')
}
