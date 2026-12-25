// Memories and witnesses off Ebi’s ordinary rounds. Keep the ford, letters
// and loop playable whether the player ever went into one of these trades.
import {bank} from './river.mjs'
import {award} from './tackle.mjs'

export function seat(c){
  if(c.past==='cell')return 'Your old hand on the chair. No adult writes that small except a man with a lot of names to fit in a ledger. Ebi picks up a knife and makes the end of the last stroke a little longer.'
  if(c.past==='court')return 'Ebi hums the three low notes that come before the bride stands up. You have to sit down to make him stop. “Right,” he says, putting a foot on the rung. “Keep still for the fitting.”'
  if(c.fame>15)return 'Ebi drags his thumb over the lettering on the back of the chair. “'+c.name+'. They’ve been saving this one for you. I suppose I’d better show you how to get in.” He turns it round, seat to the river.'
  if(c.count('coin')===0)return 'When you go to promise him the first fish he puts a finger across your mouth. “That one’s yours to take home.”'
  return '“Got a table?” he asks. You haven’t.'
}
export function debtScene(c){
  const f=c.f,i=bank(c)
  if(i===4&&f.fake&&f.post<3)return 'There’s a little hole beside each of Ebi’s seals. Somebody has been passing a needle through to feel for money. You were taught that trick before you ever held a pen.'
  if(i===2&&f.loop&&f.loop.song)return 'The answering voice is one note higher on every circuit. You can feel it in the brass ferrule on the oar.'
  if(i===6&&c.past==='siege'&&!f.roll)return 'From the bottom of the Cut a deliberate sound of marching. You recognise the bad third beat made by a man trying to keep step on one good foot.'
  if(i===3&&(c.past==='mill'||c.job==='join')&&f.wheel&&!f.flue)return 'You smell hot oak before you see the tally. Someone has put a false floor in the tail of the trough.'
}
export function peopleRemember(c,add){
  const i=bank(c),f=c.f
  const option=(key,label,hint,act,more={})=>add(key,label,{group:'Old business',hours:0,hint,...more},act)
  if(i===2&&f.loop){
    const b=f.loop
    if(!b.song&&c.past==='court')option('verse','Sing the line before the vows','The bride knows the tune. Call her to your boat.',()=>{
      b.song=true
      if(!b.aboard)b.aboard=true
      b.groom=(b.you+11)%12
      c.log('You pitch it low the way they liked it in narrow halls. In your memory the priest lifts a sleeve. The oar under your hand goes rigid. Then the bride steps off a board that was never there and leaves the last word of the song to you.\n\nA man in a blue jacket stands immediately astern. The next beat will bring him alongside if you anchor.')
    })
    if(b.met&&!f.refusal&&(b.song||c.job==='oath'||c.done('road:bride')))option('ban','Witness the broken engagement','Give the younger Tolly leave to walk out. The older pair keep their marriage. Ends the circuit here.',()=>{
      f.bride=true;f.refusal=true;delete f.loop
      c.mark('loop','Saw Tolly safely out of the loop')
      c.mark('ban','Witnessed a marriage keep only one of its two futures')
      c.log('The bride lifts the warm hand she has been holding and puts it into yours. He has pulled the ring so far down on the finger that you nearly have to cut it.\n\n“'+c.name+', before you and the water, I have changed my mind.”\n\nHe puts his jacket under his arm and walks the entire length of the boat. There is a door in the bow when he reaches it. Behind it a woman sits folding his shirts to put in a sea chest.\n\nThe door goes. Across the loop a grey-haired man has come down the stairs two at a time to kiss his wife.')
      award(c,'ferry','They send the rod over on a string. The ferrule is a wedding ring.')
    })
  }
  if(i===2&&f.refusal&&f.book.widow&&!f.returned)option('packet','Send a pearl to sea','A packet has come from the younger Tolly. Give him the bride’s leave to use her name.',()=>{
    f.returned=true;c.give('angBladder',2);c.xp('heart',2)
    c.log('On a piece of sailcloth stiff with glue there’s a plan of a little covered boat. Two empty holes in the bow for eyes. You take the pearl out of the loop in the chain, wrap it and the new name together, and throw the packet over the edge.\n\nA long time afterwards you hear a little engine coughing, and a hoarse voice calling for someone to give the bride a push.')
  })
  if(i===3&&f.wheel&&!f.flue&&(c.past==='mill'||c.job==='join'||c.done('deep:mill')))option('bottom','Raise the false floor','Recover two heads of water in the current hour. Store or spend them carefully.',()=>{
    f.flue=true;f.wheel.pool+=2;c.xp('craft',2)
    c.log('Stale hot air hits you in the face. You know exactly what you’ll find screwed to the underside of the plank. A little drinking pipe run along the wall and down a dry channel into a second set of stones.\n\nDot says, “How many people do you suppose he was married to?” You give her the board with the second toll book nailed to it.')
  })
  if(i===3&&f.flue&&f.gate&&!f.second)option('woman','Walk the little pipe to the other mill','Take Dot up to the second set of stones.',()=>{
    f.second=true;c.give('bread',4);c.give('cloth',2)
    c.log('It is his mother. She has been grinding the husks a second time and selling the meal in the poor quarter. Dot sits down hard on the basket that holds all the money. “You said you went to your sister’s. I had a letter from your sister.”\n\n“I did go,” the old lady says crossly. “Did you think I’d never come back?”\n\nBy the time you leave three new loaves are rising, the first out of the same flour the other mill gets. They give you the old sacks.')
  },{hours:2})
  if(i===4&&f.letters&&f.post<3&&!f.fake&&(c.past==='cell'||c.job==='palm'||c.job==='salt'))option('candle','Hold the mail up to a candle','Look for cuts in the wax. You know where to feel.',()=>{
    f.fake=true
    c.log('In the hard red wax a second thin shadow runs up the side of every crown. Whoever fixed the red seal back into place wore a ring and was in a hurry.\n\nIn your old line of work you saw a thousand such marks. Here at the ferry you see the same one on the catch of Ebi’s old bag.')
  })
  if(i===4&&f.fake&&!f.loss)option('pin','Ask Ebi for his pin','Read the account under the leather. Learn where to find a second load of mail.',()=>{
    f.loss=true
    c.log('“Eight days’ wages,” he says to the floor. “I took that much in one day.”\n\nYou have him pick the stitches himself. Little white packets come loose, the hard round shapes in them still sharp under the paper. On the bottom the mark of the postmaster of Lorn.\n\n“I gave it up,” he says. “It went feelingly against me every time. Then one day I was the one opening up a letter in the morning and nothing inside.” Check the tobacco shop in Lorn.')
  })
  if(i===4&&f.receipt&&!f.paid)option('pay','Bring back the receipt','Have the post office make restitution. Clear any unsorted loads.',()=>{
    f.paid=true;f.post=3;c.give('ink',2);c.give('coin',6);c.mark('cash','Returned the pin money out of the old post')
    c.log('It takes a long time to get rid of all the little white packets. After the last one an old man comes up the steps to shake Ebi’s hand for finding his bus fare. Ebi keeps his hands behind his back.\n\nYou put what remains of the seal and the stamp in the drawer. At the back are long parallel scratches where a Letter Eater has been trying to get out. Look at the Nine Mouths.')
  },{hours:1})
  if(i===6&&!f.roll&&(c.past==='siege'||c.job==='ward'))option('dress','Call the file to a halt','Give the order you once waited for. Hear the men in the cut answer.',()=>{
    f.roll=1
    c.log('Without thinking how far away the end of the column must be, you call the halt. A cough. The first bit of talk in the ranks after a long march. And finally the little echo of your voice carrying the order down as far as the last man.\n\n“Where do we stack the shields?” one of them says out of the mud, in an accent you thought you’d never have to hear again.')
  })
  if(i===6&&f.roll===1)option('pile','Give them leave to stack arms','Open the black channel. Raise an old weapon if you have heard the hymn.',()=>{
    f.roll=2;f.siphon=true;c.give('iron',f.hymn?3:1)
    c.log('You show them the slope of a bank. Over the next hour, in an orderly file, shields come floating up through the peat. Men in their shirtsleeves stand hip deep for a moment beside them, kneading the muscles where the straps used to cut. Then the current gets them.\n\nA wide black back rises beneath the pile, enough to scatter it. The Drowned vicar is here.')
  },{hours:1})
  if(i===5&&f.orchard&&!f.saved&&(c.past==='field'||c.done('ranch:homes')))option('windfall','Gather the apples that sank','Before the first harvest, save a cask for a bad year. Repeat harvests come six hours sooner.',()=>{
    f.saved=true;f.apples=Math.min(f.apples,c.hour+1);c.give('bread',2)
    c.log('Even a good crop leaves things behind. Pau stands by the trunk, as people will when they’ve never been hungry. You drag your sleeve through the mud right up to the armpit and come out with a double handful of sound fruit. Her face changes. When you go in again she comes with you.')
  },{hours:1})
  if(i===0&&f.watch&&!f.drawclock&&(c.past==='chart'||c.job==='clock'||c.done('atlas:finish')))option('cross','Plot the bell against the road','Take a line of sight to the ship. Reach the Tongue in one hour.',()=>{
    f.drawclock=true;c.move('angTongue')
    c.log('You set one pin in the ground by your boot and the other in the line on the chart at which the Orr ends. Or begins, depending on how the tide is set. A little tug and the pins line up. You step across and hear the sudden hard racket of a halyard against a mast.')
  },{hours:1})
}

export function elsewhere(c,add){
  if(c.at==='free'&&c.f.loss&&!c.f.receipt)add('account','Take apart the smoking model of Lorn',{group:'Bottom post',hint:'Look for the postmaster’s copy of the seal.'},()=>{
    c.f.receipt=true;c.xp('guile',2)
    c.log('You give the tobacconist Ebi’s ring and he brings the model round to the back. When he’s done unscrewing the church he has a copperplate covered in writing. Eight days’ wages for every man on the bottom post. Below it a number for “loss in the river”.\n\nYou rub off a print on the back of an old receipt. Take it to Penny’s Chair.')
  })
}

