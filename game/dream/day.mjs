import {keys,figure,names,object,prize,title,count,once,prompt} from './thread.mjs'
import {begin,settle} from './loom.mjs'

const letters={
  send:['ink','On a scrap of pale blue paper, a drawing of a boat with a printer’s cross at each end. “Your presence requested at the shop by the tide line. I’ll be with my mother. Sal.”'],
  seal:['ink','The letter is still wet. Under the impressions of your fingertips is a notice of the sale by public subscription of A SEAMAN’S GARDEN in two volumes, with one hundred and eleven full colour plates. Sal requests the honour of your presence at the press.'],
  pass:['sky','From the high lines, a good length of cable with a message scratched along one of the twists in it. “It’s a very long way down. Come to the Blue Stair to see for yourself.”'],
  touch:['veil','Your invitation to the opening of Sash’s school is printed on the wing of a paper bird. “On the rooftops above the curtain at the Velvet Border. Beginners welcome. People who think they’re beginners doubly welcome.”'],
  books:['market','An engraved card with a little scale of charges. The scale has only one mark, at the very bottom. Bram is holding his first free clinic at the Cloth Market.'],
  witness:['court','A summons for the month of fruit, or any time that suits. There is a little drawing on the back of the steps up to the Last Court with an arrow to show the one to avoid.'],
  lease:['veil','A receipt for one night’s lodging, endorsed in a tiny hand. “I have let the house to us. Come and have a look next time you’re at the Velvet Border. Noon.”'],
  rail:['spire','A fare to Twelve Towers, paid in full and cancelled before you could use it. Noon has written to apologise on the reverse and hopes to see you in the upper town.']
}
const namesOf={
  send:'Tell Sal the truth',seal:'Publish the letters',pass:'Follow the high lines',touch:'Teach the two-seat kite',
  books:'Open a free clinic',witness:'Bring the book to court',lease:'Let the old house',rail:'Move to the towers'
}
const morning={
  send:'While you were sleeping Lin tied up her belongings in a pillowcase and went to the coast. Someone has cut a stamp for the fare out of the patch in your trousers.',
  seal:'Lin wakes with the shape of the letter pressed into her cheek. She goes off to the coast with a box under each arm.',
  pass:'Sash has left her room in very good order. There are two long streaks in the dew on the tiles, like the marks a bird makes when taking off into a strong wind.',
  touch:'Two small boys on the roof are arguing about who is to have first turn at the controls. Sash comes up through the trap, ties one leg of each together and sets them to practising on the ground.',
  books:'Bram has taken down his brass plate. You hear him in the yard, filing away the word PRIVATE, a little at a time.',
  witness:'The keeper has given Bram the money for the coach to court. The cook has made him a dish fit for such an occasion. An omelette with a sprig of watercress and a side dish of more omelette.',
  lease:'Ropes of children go by under the window. Noon is leading them back to the house, showing them how to give each other a boost over the high step.',
  rail:'You are just in time to see the old walls come down. Noon has sorted the bricks into two piles, one for the railway and one to put up again in a different order in Twelve Towers.'
}
export function wake(c,hours) {
  const {f}=c
  if(f.hand){
    delete f.hand
    c.log('You feel the pull of that other small hand for a moment more. She’s back in her bed. You can try the stairs again.')
  }
  settle(c)
  f.dawn=(f.dawn||0)+1
  for(const [id,result] of Object.entries(f.promises)){
    f.days[id]=result
    f.post[result]=c.hour+hours+12
    c.log(morning[result]+' Expect post twelve hours after you wake.')
    c.xp({R:'heart',G:'wild',T:'lore',D:'craft'}[id],3)
    c.mark(result,prize[id])
  }
  f.promises={}
  if(count(f)===4&&c.mark('awake','Woke all four sleepers at the Exchange')){
    c.log('For the first time all four beds are empty. A draught lifts the velvet at the border. Three small holes let in the light. ○  ◇  ○')
  }
  if(count(f)>=2&&!f.opened) {
    f.opened=true
    c.log('The keeper has put away a fifth share of bread. “Next time, play all four images one after another in any night. They ought to hold a bed up between them now.”')
  }
}
export function tick(c,from,to) {
  if(!c.f.post)return
  for(const [id,when] of Object.entries(c.f.post)) if(when>from&&when<=to){
    c.log('Post from the Sleepers’ Exchange. '+letters[id][1])
  }
}
export function agenda(c) {
  const f=c.f
  const notes=[]
  for(const [id,k] of Object.entries(f.days)){
    if(!f['met'+k])notes.push(names[id]+' — '+(c.hour<f.post[k]?'post in '+(f.post[k]-c.hour)+'h':'visit '+c.place(letters[k][0]).name))
  }
  return notes.join(' · ')
}
export function house(c){
  const {f}=c
  const out=['Beds — '+keys.map(k=>names[k]+(f.days[k]?' (awake)':'')).join(' · ')]
  if(!f.dawn)out.push('The keeper offers you a little bowl of salt to set by your head. A copy of last night’s rules hangs over the bed. You can start with any sleeper.')
  else if(f.town)out.push('A fifth place set for breakfast. The boiled egg has gone cold while Tam stood at the window watching an ordinary cart go by.')
  else if(f.owner)out.push('The bed at the end is let out by the night to anyone wanting to visit Pepper’s Field.')
  else if(f.opened)out.push('All four beats in any order will open the fifth bed. Tam’s memories found — '+Object.keys(f.gifts).length+'/4. You can revisit any sleeper’s last night.')
  else out.push('When two sleepers wake to different lives there will be room for another. Revisit old nights at any time.')
  if(f.book)out.push(keys.map(k=>f.days[k]?names[k]+' · '+namesOf[f.days[k]]:f.visits[k]?names[k]+' · '+title[k]:names[k]+' · unvisited').join('\n')+'\n'+agenda(c))
  return out.join('\n\n')
}
export function pension(c,add) {
  const {f}=c
  const ask=once(c,add,'Mrs Batt'),go=prompt(add,'Sleep at the exchange')
  ask('school','Read the rules over the bed','“First make a little nonsense. Say you wanted to take flight. A gull goes by. Then another. By the third you should know yourself for a gull and be up in the air. If you want to come down you can break that law just as easily.”\n\nThree the same create a law. Match the two ends around a different middle to enter the night of the sleeper in the middle. Three different beats let you keep the missing fourth for the morning. Look in Practise for help and shortcuts.\n\n“Do use the big wake when you want to come home. An ordinary rest just means more sleep.”')
  ask('mrs','Ask why they share their nights','“All brought up together at Chance House. First people to hire a room here, those four. At night they used to complain about the noise their old memories made knocking about inside their heads, so I told them to try leaving the doors open and see if they could get the things to go outside. You’re here to follow a few out and see where they go.”')
  ask('price','Ask what the salt is for','“To keep you from shrinking. The deeper you go into one of these people the smaller and smaller you’ll get. That’s all right once in a while but what if you were to make a habit of it?” Mrs Batt shivers. “I once went through an eye of a needle to find an old friend. She was just the right size to lay across a freckle.”')
  if(c.done('hall:wedding'))ask('rook','Ask if a whole house can dream','“Very much so. Used to have one up from Houndfell every year. We had to move everyone out downstairs for the occasion.” She shows you a little place in the rail where a rook has worried at the wood. “The bird came along to ring when she wanted anything.”',{},()=>c.give('dmHinge'))
  if(c.has('key'))ask('brass','Press the little brass key into the salt','It leaves the impression of a latch at the bottom of a staircase. The old knight used to spend the night here sometimes. “Never saw anybody else’s dreams,” says Mrs Batt. “Took a long walk down the stairs and came up in the morning with a bit of chalk between the toes.”',{},()=>c.give('dmIvory'))
  if(f.dawn){
    add('book',f.book?'Close the night ledger':'Read the night ledger',{hours:0,group:'Mrs Batt'},()=>{
      f.book=!f.book
      c.log(f.book?'The latest entries are still moving on the page.':'You put the blotter between the pages to keep one night from leaking into the next.')
    })
  }
  if(f.nights.length) {
    go('resume','Return to your interrupted night','Go back to the last sleeper.',()=>{
      c.move('dmNight');c.log('That same old feeling of being picked up by the scruff of the neck.')
    })
    return
  }
  for(const id of keys)go('visit'+id,(f.visits[id]?'Revisit ':'Visit ')+names[id]+' · '+figure[id],title[id]+'. Sleep here, then wake for 7 hours. A fresh visit resets local puzzles only.',()=>{
    c.move('dmNight')
    begin(c,id)
  })
  if(f.owner||f.town)go('visitX','Go straight to Tam','The fifth bed.',()=>{
    c.move('dmNight');begin(c,'X')
  })
}

export function contact(c,add) {
  const {f,at}=c,meet=once(c,add,'Post from the exchange'),doIt=prompt(add,'Post from the exchange')
  for(const [k,when] of Object.entries(f.post)) {
    if(c.hour<when||at!==letters[k][0])continue
    const id='met'+k
    if(k==='send'){
      meet(id,'Sit for Sal’s portrait of the botanist','She has been crying. She wants a face for the front of the book, to go opposite the dedication. You put on a straw hat and arrange your hands as if they were holding a particularly difficult flower. “He’d have been the age you are or he wouldn’t,” she says. “We decided the only thing about him we can really settle is the name.” Lin, in the kitchen, is teaching a little boy how to make folded boats.',{hours:2},()=>{c.give('ink',2);c.xp('heart',3)})
      if(f[id])meet('plates','Read the dedication','FOR OUR READER. On the second sheet is the picture of a tree with little paper boats for leaves. The second edition will carry a photograph of the real thing. It has started coming up here and there on the Lettered Coast.',{},()=>c.give('wood',2))
    }
    if(k==='seal'){
      meet(id,'Buy into A Seaman’s Garden','You hear the press working from half a mile up the coast. The youngest subscribers are standing in the wash waiting for the seeds from the first page to come ashore. Lin has done a new drawing for the end. The botanist leading a boy with a very large hat across a field. Both figures have their backs to you. Sal has just got them to come out right in black.',{cost:{coin:2},hours:1},()=>{c.give('herb',4);c.xp('craft',2)})
      if(f[id])meet('portrait','Ask why he’s turned away','Sal puts the plate in your hand. “He has my eyes and the rest of him I have had to make up for myself. It seemed right to let the reader have a go.” She is smiling, a little flatly. “You see we’re great inventors in our family.”')
    }
    if(k==='pass'){
      meet(id,'Meet Sash on the high lines','The girl has taken a job at the very end of the line, over the moon where a road of cable goes off into the dark. Sash has elected to stay on at the foot of the ladder. She teaches you to go up against the wind, a good trick on a high stair. “I’ll know when she comes home,” she says. “I can tell by the cable. Everybody has their own way of walking on a wire.”',{hours:2},()=>{c.give('rope',2);c.xp('wild',3)})
      if(f[id])doIt('highline','Follow Sash’s cable to the exchange','Spend a gull feather to return.',()=>{c.move('dmHouse');c.log('The wind goes right through you. The cable makes a little hum of satisfaction as you spring off the far end.')},{hours:1,cost:{dmWing:1}})
    }
    if(k==='touch'){
      meet(id,'Take the second seat','You and Sash fly out above the city with your arms and legs laced together. The people sunning themselves on the rooftops see a very large creature go by with two heads and a single long cry of astonishment. Back on the tiles you feel the constant little trembling of her hand for the first time.',{hours:2},()=>{c.give('dmWing',2);c.xp('wild',3)})
      if(f[id])doIt('lesson','Teach a flying lesson','Fold one dream feather into two lengths of good silk.',()=>{c.give('cloth',2);c.log('Your pupil falls from the roof six times before she gets the knack. A fine net of silk gives each time with a soft wheezing sound.')},{hours:2,cost:{dmWing:1}})
    }
    if(k==='books'){
      meet(id,'Hold the light at Bram’s clinic','The first patient is a woman who has been wrapping her jaw in an old shawl to keep the teeth from falling out. “Keep it in,” she says over and over again. “I like that one.” At the end she is in tears at the sight of the little white chip in the mirror. He has kept it in.',{hours:2},()=>{c.xp('heart',3);c.heal(20)})
      if(f[id])doIt('chair','Take the chair at the clinic','A sound night tooth will buy a full recovery.',()=>{c.heal(c.maxHp);c.log('You are out again with a light step and a sense of some old heaviness lifted from the bones.')},{hours:1,cost:{dmIvory:1}})
    }
    if(k==='witness'){
      meet(id,'Stand witness for Bram','It takes most of the morning to serve the papers on a company dissolved before the memory of the oldest living member of the court. By dinner a tray of small change has been found in the evidence. The clerk starts by handing out pennies to the living. When the dead begin to turn up for theirs Bram asks for a chair and a jug of water.',{hours:4},()=>{c.give('coin',11);c.xp('lore',2)})
      if(f[id])meet('sentence','Hear the judgement','“The company being found to be still at large in the persons of those it has housed, those persons are required to return to themselves the sums in question.” You help Bram count the money into his left hand and then into his right. Only on the third or fourth transfer is he willing to put it in his pocket.')
    }
    if(k==='lease'){
      meet(id,'Call on the new tenant at Chance House','There are paper chains looped from one end of the street to the other. All the missing people have been found, traced and hung up to dry in the sun. Noon takes you round the new kitchen. This time they have left all the irons hot so people can press out the creases in themselves before going upstairs.',{hours:1},()=>{c.give('cloth',3);c.xp('craft',2)})
      if(f[id])meet('laminate','Read the new house rules','“In the event of fire please remove the tacks before attempting to fly. Do not lend parts of yourself to strangers. If you find a loose name bring it to the office where a person in need of one will be waiting.”')
    }
    if(k==='rail'){
      meet(id,'Help Noon put up the last wall','You had thought a great deal of a house would be lost in transit. In fact they have a bit left over at the end, including the whole of a bathroom, complete with a man in the bath. Noon goes in to explain and comes out with a spare set of taps for your trouble.',{hours:3},()=>{c.give('iron',2);c.xp('craft',3)})
      if(f[id])doIt('tram','Go back by the removal train','Spend a hinge to return to the exchange.',()=>{c.move('dmHouse');c.log('Noon puts you up beside him in the cab. He is wearing an old coat with the green turned in.')},{hours:1,cost:{dmHinge:1}})
    }
  }
}
