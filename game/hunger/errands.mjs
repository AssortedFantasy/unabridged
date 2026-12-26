// Keep the crossings compact. Fields are zero-based except pivot (after N
// strokes). Each ★ catches a parcel on any run. A clean double matters for
// the kiln inquiry but a rough landing always advances the main story.
export const jobs={
  stone:{
    name:'Lower the millstone',hint:'Bring the mill back into use.',wind:[0,1,-1,0,1,-1],gate:{2:[2,3]},parcel:{1:3,4:2},
    open:'First they have you sit in the basket. You can hear Ora breathing in the other one, all the way across the water. They take you out and roll in the upper stone.\n\nCoast for the first two spans. Keep speed between 1 and 4, within the brackets at the posts. Aim for the stars to catch the old packets hanging from the wire.',
    notes:['A small packet of oiled rag. Inside, a pebble of salt.','A little paper sack of meat cut into squares, each pierced with a round hole.']
  },
  cattle:{
    name:'Bring the last tow cow across',hint:'Win an extra pair of hands on the line.',draw:-1,wind:[0,2,-1,0,-2,1,0],
    gate:{1:[1,2],4:[2,2]},parcel:{2:1,5:3},pivot:[3,2,'On the island a man slips two calves into the descending basket.'],
    open:'A brindled cow, six winters older than any of the people leading her. The harness that turns the great wheel has been altered to fit her half a dozen times. She stands quietly for the portraits the kiln children draw in the dust.',
    notes:['A paper twist of mustard. Enough to flavour a pail of water.','A slip of vellum. A drawing of a child with a full set of teeth.']
  },
  night:{
    name:'Hoist the night watch',hint:'Put proper brakes on the line. The wind turns after three spans.',wind:[-1,-1,2,2,0,-1,1],
    gate:{0:[1,1],3:[3,4],5:[2,3]},parcel:{2:2,4:3},pivot:[3,-1,'The watch lift off the first passenger in a chair.'],
    open:'Old soldiers, mostly, with hands damaged just enough to get them sent home. A curly-haired engineer weighs the castings for the new brake. “I was with the guns,” he says, though you haven’t asked.',
    notes:['A length of blue cotton, faded nearly white.','A book of psalms with the pages pasted together. There are teeth inside.']
  },
  kiln:{
    name:'Follow the parcels to the kiln',hint:'Take both ★ on a clean trip to identify the sender.',wind:[2,-2,0,-1,1,-2,1,1],
    gate:{1:[1,2],4:[2,3],7:[1,1]},parcel:{2:2,6:3},
    open:'All the packets have the same knot. A sailor’s knot drawn very tight round a little peg of chalk. “I can do that in the dark,” says Ora. “I can do that with one hand broken.”\n\nShe hangs her father’s coat on the wire for ballast. You must miss neither packet and break no slats to reach the sender.',
    notes:['A cutting from a roll of prisoners of war. The name beside the grease stain is hardly legible.','The other piece of the roll. Cut through the seal in the middle so it could never be forged.']
  },
  bones:{
    name:'Move the grave earth',hint:'Make the old field a burial ground. Locks out ploughing.',wind:[0,-2,0,1,-1,2,-2,1],
    gate:{1:[1,1],3:[2,2],5:[3,3]},parcel:{2:1,6:2},
    open:c=>'There has been an argument at the far gate over which soil ought to come first. In the end they dig one spadeful from each hearth. '+(c.f.house.where.includes('dead')?'You know exactly where one of those must be taken. You do it yourself.':'You follow the old wall by the bulbs of the bluebells buried under it.'),
    notes:['A broken silver clasp, still fastened.','Three milky beads on a thread. You leave them with the earth.']
  },
  furrow:{
    name:'Swing the ploughs over',hint:'Bring the field back into cultivation. Locks out reburial.',draw:1,wind:[-1,1,-2,0,0,2,-2,1],
    gate:{2:[2,2],5:[3,4]},parcel:{1:4,6:1},pivot:[4,-1,'The children unload the first plough at the mill.'],
    open:'They have drawn a line of white lime on the ground where the old lane crossed the field. The blades will come out there, an arm’s length either side. A man paces along the line, making small corrections with the toe of his shoe.',
    notes:['A plait of marsh grass, wrapped in oilcloth.','A silver penny with all the writing rubbed away by a thumb.']
  },
  toll:{
    name:'Run the levy boat',hint:'Settle what the army will take. An officer boards after the fourth span.',draw:-1,
    wind:[1,2,-1,0,-2,2,-1,-1,1],gate:{1:[2,2],4:[1,3],6:[2,3],8:[1,1]},parcel:{3:2,7:2},
    open:c=>'A red strip of cloth appears on the mill roof. The army have heard there is flour in Rill. '+({
      master:'They recognise the hand you hold up to shade your eyes. Rusk’s signet has left a little yellow patch.',
      take:'The accountant asks how much you want for the order book.',
      river:'The officer has a sore on his lip in just the same place.',
      walk:'It is the first time you have heard Rusk’s name since you cut him loose.',
      black:'There is a smell of burnt leather in the basket. Or you have brought it with you.'
    }[c.f.end]||'The little heap on the floor of the basket is exactly the size of a man kneeling with his arms bound.')+'\n\nThe officer will board at the fourth post. He wants one sack in every three.',
    notes:['The receipt for the first year’s levy. Dated seven years ago tomorrow.','A straight knife in a narrow wooden case. Somebody had expected to need it.']
  },
  chair:{
    name:'Send the test chair to the Shears',hint:'Prove a short route into the pit and bring in a teacher.',wind:[2,-1,-1,2,1,-2,0,1,-1],
    gate:{0:[3,4],2:[1,2],5:[2,2],8:[1,1]},parcel:{3:3,7:3},pivot:[4,1,'A column of warm air gets under the empty chair.'],
    open:'Gilly has sent a child’s high chair from the Shears. She wants a wire rigged through the mouth of the pit. “Seven times the weight we used to carry,” Ora says, “and no post at the other end.” For the test she straps seven sacks of flour to the chair.',
    notes:['A dipping cup from a milk churn. It has a small handprint inside it.','A list of children in Tal’s eldest class. All have put their names forward.']
  },
  bread:{
    name:'Carry flour for the double oven',hint:'Earn more flour. ★ packets add one sack each.',wind:[1,0,-2,1,2,-2,0],gate:{1:[3,3],3:[1,2]},parcel:{0:3,5:2},
    open:'There are two ovens now. The first goes in at dawn and the second when you can shake your hand above the bricks and feel the heat in your nails.',
    notes:['A sack of rye. The cold wet smell of good earth.','A sack of pure white flour tied up in a Sunday shirt.']
  }
}
const has=(b,k)=>b.done.includes(k)
function flour(b,n){b.flour=Math.min(15,b.flour+n)}
export function arrive(c,t){
  const f=c.f,b=f.cable
  const id=t.id
  if(id==='kiln'&&(!t.clean||t.parcels<2)){
    c.log('The paper that remains is too badly torn to read. Ora sends a boy back up to the kiln with the pieces. Try again for both stars without a break.')
    return
  }
  if(!has(b,id))b.done.push(id)
  if(id==='stone'){
    c.mark('mill','Turned the stones at Rill')
    c.give('hungerPulley')
    flour(b,3+t.parcels)
    c.log('The stone makes one slow revolution, two. The third time it sends up a sheet of white dust. Somebody screams on the far bank and it comes back to you that this was what the women used to do when the first grain went in. Ora gives you a running block off the old winch. Keep it for the Shears.')
  }else if(id==='night'){
    b.safety=1
    c.log('By the light of the lanterns you see which men are missing fingers. Watch them work for a while and you cannot tell any more. Reinforced baskets start with three slats.')
  }else if(id==='cattle'){
    b.crew++
    c.log('She steps on to the treadwheel backward, without looking round. For the next six hours she will work on one apple and a kind word at each turn of the watch. One extra hand on every trip.')
  }else if(id==='kiln'){
    c.mark('chalk','Learned why Ora’s father came to the door')
    c.log('The chalk burner’s name is on the roll. So are the names of nineteen other men from the kiln. All listed as fed, two meals a day, signed for by a man you knew.\n\n“He never asked for salt,” says Ora. “He wanted somebody to see him. He had walked out of the yard and he had to get himself counted outside.” She folds the paper. “You saw him. You can say that.”')
    b.inquiry=true
  }else if(id==='furrow'||id==='bones'){
    b.house=id
    if(id==='furrow'){
      flour(b,4)
      c.mark('furrow','Put the long field back under the plough')
      c.log('A year of green promised on either side of the white line. The mill can now send an extra sack in every flour boat. In the middle of all the cheering a woman in black asks you to read out the names of the people who no longer have a grave. You do your best.')
    }else{
      c.mark('rest','Made a place to lie down at Rill')
      c.log('They spread the earth over the long field in a single layer, very thinly, until they can stand at any point and say with certainty that someone from their house is there. The men who have come to dig stay to work the line. Gain one hand.')
      b.crew++
    }
  }else if(id==='toll'){
    c.mark('levy','Faced the army at the mill')
    c.give('hungerBells')
    const result={
      buy:'They take three sacks and the man on the island gets off. You have bought the line outright. It will take some time to earn the flour back.',
      duck:'Through the reeds comes the officer in a shallow boat, green from head to foot. The other soldiers are helpless with laughter. When asked to point out which line did it, he insists that he never saw a line at all.',
      proof:'You ring the little iron bell. The hands come forward one by one and hold up two fingers, for the two meals charged to each man each day. The officer does his sums twice. It will be eleven years before he can ask you for a single bushel.',
      deal:'He takes the dust off the top with his finger and licks it. “Fair weight.” There will be a man at the mill every morning to see it done.'
    }
    b.levy=t.pact||'deal'
    c.log(result[b.levy]+'\n\nA new sound over Rill. Every time a basket lands they ring both bells and call out the name of the next house to be served. Ora has left the first line empty. She hands you the chalk.')
  }else if(id==='chair'){
    c.mark('chair','Proved the running chair for the Shears')
    c.log('They send the pattern over to Kettle Country. By the end of the day there is a child perched on Ora’s bench, swinging her legs. “Miss Tal says I can teach sums,” she says. “I can teach you how to go up and down the wire at one and the same time.” You can take the chair from the Shears to Goodwife now.')
    b.school=true
  }else if(id==='bread'){
    const n=2+t.parcels+Number(b.house==='furrow')-Number(b.levy==='deal')
    flour(b,n)
    c.log('The baker weighs out '+n+' sacks for the carrier. '+(b.levy==='deal'?'There is a third scale beside yours for the army.':'Ora rights the measure with the back of her hand.'))
  }
}
export function hearing(c,add){
  const f=c.f,b=f.cable,t=b.trip
  if(t.id!=='toll'||t.step!==4||t.pact)return false
  const choose=(id,label,hint,draw,text,condition='',paid=0)=>{
    add('fee'+id,label,{group:'At the fourth post',hours:0,hint:hint+' Draw changes by '+(draw>=0?'+':'')+draw+'.',disabled:condition},()=>{
      t.pact=id
      if(id==='deal')t.hands=t.max
      if(id==='proof')t.slats++
      if(id==='duck'){t.wind[t.step]+=2;t.slats--}
      t.draw+=draw
      b.flour-=paid
      c.log(text)
    })
  }
  choose('deal','Let him weigh the sacks','Army takes one sack from each future flour boat. Regain all hands.',1,'He comes aboard with his own scales. Two men in uniform take hold of the rope.')
  choose('buy','Pay him off','Three sacks now. No further levy.',-1,'Ora tips the flour down the open hatch into the boat below.',b.flour<3?'Need three sacks on hand before launching.':'',3)
  choose('duck','Spill him in the shallows','No levy. Wind rises by 2 next span. Lose a slat.',0,'The chair turns over in the reeds. A wet sleeve flaps against the wire.',t.slats<2?'Need two slats.':'')
  if(f.paper||f.free||b.evidence==='public'||f.end==='take'||f.end==='master'){
    choose('proof','Make him credit the missing rations','No levy. Restore one slat.',1,'The count goes slowly down one bank and up the other. The officer unbuttons his collar.')
  }
  return true
}
export function aftermath(c){
  const b=c.f.cable
  if(b.inquiry)return 'Ora wants your answer about the wartime roll.'
  if(!b.done.length)return 'Lower the millstone to start the line. Keep the speed within brackets. Stars are optional parcels.'
  if(!b.house)return 'Get the cow or the night watch across, then settle the long field. The kiln packets are still coming.'
  if(!b.levy)return 'The army are at the fourth post. You can bring extra flour for a settlement.'
  return (b.name?'First house · '+b.name+'. ':'Ora waits for a name to put first on the roll. ')+(b.levy==='deal'?'A sack from every boat for the army.':'The line owes nothing.')
}
export function errands(c,add,launch){
  const f=c.f,b=f.cable
  if(!has(b,'stone')){launch('stone');return}
  if(b.inquiry){
    for(const [key,label,text] of [
      ['public','Put your name on the deposition','The clerk asks what he was wearing. '+(f.house.acts.includes('coat')?'You take the coat from its hook. Your name goes down a second time, in a different column.':'You remember the chalk. It is enough.')+' Ora enters the claim against the army.'],
      ['private','Give the roll to Ora alone','She sits down on a sack and reads out all twenty names. You realise, when she gets to the end, that she has been drawing a little plan of the village. The sons of the prisoners come to help you.']
    ])add('roll'+key,label,{hint:key==='public'?'Evidence against the levy. Permanent.':'One extra hand. Permanent.'},()=>{
      b.inquiry=false;b.evidence=key
      if(key==='private')b.crew++
      c.log(text)
    })
    return
  }
  if(!has(b,'night'))launch('night')
  if(!has(b,'cattle'))launch('cattle')
  if(!has(b,'kiln'))launch('kiln')
  if(!b.house&&(b.safety||b.crew)){
    launch('bones');launch('furrow')
  }
  if(b.house&&!b.levy)launch('toll')
  if(c.done('hungerpit:town')&&!b.school)launch('chair')
  if(b.levy&&!b.name){
    add('firstHouse','Write the first name on the roll',{input:{label:'First household served',initial:'The chalk kiln',limit:36},hours:0},answer=>{
      b.name=answer||'The chalk kiln'
      c.mark('line','Set the basket line ringing again')
      c.log('“'+b.name+'!” The words come back to you very clearly. Forty names to call, each morning before light. The last will be first tomorrow.'+(f.word?' You think of the answer you gave a stranger, once. “'+f.word+'”':''))
    })
  }
  launch('bread')
  if(b.flour)add('bakeRye','Bake two flood loaves',{group:'Mill',hint:'One sack. Eat for 6 health, share on the line or pack at the Shears.'},()=>{
    b.flour--;c.give('hungerRye',2)
    c.log('Ora lifts the lid of the iron box with a pair of tongs. Even now, with a whole loaf for each hand, you wait till there is nobody there to see you eat.')
  })
}
