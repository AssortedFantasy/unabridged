const evidence=[
 ['Ask to see the proclamation','Cor has printed a beautiful tall IIII. In the margin of the proof beside it there is an equally beautiful small III, in a much shakier hand.','A correction in the margin.'],
 ['Ask the king his age','“Seventy-two, on the last count. I keep a tally of my birthdays with the carver.” The carver says nothing but turns the haft of the knife so you can see the hundreds of little notches on it.','The carver keeps the birthdays.'],
 ['Ask the carver who pays','“The crown pays for the beef. We put the roots and the fat in ourselves. On the day he died they promised us a pension as long as we keep his table laid.” The carver’s voice is very level.','A pension if the table stays laid.'],
 ['Borrow Ebb’s reading glass','You look closely at the mark on the proof. The third stroke has a tiny hook at the foot, like the curl of a letter g. Cor has just such a letter on his wrist.','Cor’s hand in the margin.']
]
export function kingScene(c,s){
 if(s.private)return '“I did correct it,” whispers Cor. “The foreman said leave it. A dead king doesn’t need a supper. We can pay three more printers on what they put into the gravy.”\n\nThe old man is pushing a grain of rye round his plate. The carver, he tells you, is his great-great-grandson. '+s.saw.map(i=>evidence[i][2]).join(' ')
 if(s.called)return 'Ebb has called the court to order. Does the old man get his supper? The carver’s knife hovers over the roast. You can still take evidence.'
 return 'A row of kings is waiting for the beef. The one with the long beard has been told to go away. According to the printed bill there has been a succession.\n\n'+(s.saw||[]).map(i=>evidence[i][2]).join(' ')
}
export function kingActions(c,add,s,finish){
 const a=s.saw||[]
 for(const [i,[label,line]] of evidence.entries())if(!a.includes(i))add('ask'+i,label,{hours:0,group:'At court'},()=>{
  s.saw=[...a,i];c.log(line)
 })
 if(!s.private){
  if(!s.called)add('call','Call the court to order',{hours:0},()=>{s.called=true;c.log('“It’s a small matter,” says Ebb. The kings draw their chairs up close.')})
  if(a.includes(0)&&(a.includes(3)||c.rank('lore')>=3||c.done('feast:book')))add('private','Take Cor aside about the correction',{hours:0},()=>{
   s.private=true;s.called=true;c.log('The curl is unmistakable. Cor gives you his inky hand and walks behind a pillar.')
  })
 }
 if(!s.called)return
 add('cancelOrder','Strike the old supper off the bill',{hint:'The carver loses the pension. Fund Cor’s print shop and take six sheets and two ink.'},()=>{
  c.log('The king gives his knife to the youngest printer. The carver wraps the roast up in a cloth and carries it home. “The last one,” he says. A week’s worth, if he cuts it thin.')
  c.log('“If you hear of anything going at the White Apron,” he adds, “I can carry letters. I know every house on that road. My boy could do the last mile.”')
  c.mark('carver','Sent the royal carver looking for work on the mail road')
  c.give('corePaper',6);c.give('ink',2);finish('shop')
 })
 add('correct','Pay for a new bill with three strokes',{cost:{coin:3},hint:'Keep his table laid. The king will lend you his last grain of rye.'},()=>{
  c.log('The king puts the grain in your pocket. “I’ve been saving that for seed.” The carver looks at the new bill and cuts four very thick slices.')
  c.give('supperSeed');finish('rye')
 })
 if(a.includes(2)&&s.private)add('shared','Put the printers on the king’s guest list',{hint:'Keep the pension. The printers can afford to feed their apprentices. Cor insulates all future breakfast crossings.'},()=>{
  c.log('It costs the crown precisely nothing to move the printers’ ordinary allowance of bread to this table. The king, who has not had anyone young to talk to in a very long time, wants to hear everything about setting type.')
  c.give('corePaper',2);finish('proof')
 })
}

const tubs=[
 ['Dulcie holds a hand out, palm down. “Look first. Mind the little scar.”','One nail is split right down to the quick. Under the ring on her other hand is a tight red band.','Her knuckles are stiff. The little finger is crooked. She closes the hand in yours and lets it go.'],
 ['Fara keeps her hands in her apron. “Could I do this bit myself?” The steam turns the white ladders on her thumbs pink.','Her nails are short and clean. Her right wrist trembles a little when she lifts the kettle.','She turns her right hand over. There, in the crease below the thumb, is a little fleck of oyster shell.']
]
export function poolScene(c,s){
 if(s.finish)return 'The smiths are putting the shutters up. The women have found a tiny green shoot in the pile of used mint leaves. They’ve asked you to take something home.'
 const i=Number(!!s.dulcie),a=tubs[i]
 return a[0]+(s.look?' '+a[1]:'')+(s.ask?' '+a[2]:'')+(s.ring?' Her ring lies in the soap dish.':'')+(s.shell?' The little shell is out.':'')
}
export function poolActions(c,add,s,done){
 if(s.finish){
  add('mint','Take a cutting from the green shoot',{hint:'Grow bath mint in the stair. Pick a herb daily.'},()=>{
   c.log('Back at the foot of the tower, a trail of warm droplets has crept up the inside of the bottle. The mint is coming up to see what city life is like.');done('mint')
  })
  add('cream','Learn to make oyster balm',{hint:'Keep three tins. Make more from herb and oil at the Orange Kitchen.'},()=>{
   c.log('Dulcie teaches you to wait until the cooling cream has a little skin on it before you stir in the shell. Fara taps the tin to settle the contents.');c.give('supperSalve',3);done('cream')
  })
  return
 }
 const i=Number(!!s.dulcie)
 if(!s.look)add('look','Look at the nails',{hours:0},()=>{s.look=true;c.log(tubs[i][1])})
 if(!s.ask)add('question',i?'Ask what would help':'Offer your hand',{hours:0},()=>{s.ask=true;c.log(tubs[i][2])})
 if(!i){
  if(s.look&&!s.ring)add('ring','Lend her the soap for her ring',{hours:0},()=>{s.ring=true;c.log('“I thought it’d never come off.” It turns out to have a little enamel mermaid on the inside.')})
  add('soak','Set out a bowl of warm milk',{hours:0},()=>{
   if(!s.ring){s.look=true;c.log('“Have a look at this first.” '+tubs[0][1]);return}
   c.log('“I’ve set out a thousand of these. I thought it would feel just like water.” She closes her eyes. Fara sits down in the chair next to her.')
   s.dulcie=true;s.ring=false;s.look=false;s.ask=false
  })
  return
 }
 if(s.ask&&!s.shell)add('shell','Hold the light for Fara',{hours:0},()=>{
  s.shell=true;c.log('“A little more to the left. There.” The tiny bit of shell comes out. She puts it on the edge of the saucer where you can hardly see it.')
 })
 add('bowl','Pass Fara the empty bowl',{hours:0},()=>{
  if(!s.shell){s.ask=true;c.log('“Could you help me with this first?” '+tubs[1][2]);return}
  s.finish=true;c.log('She chooses a little hot water, a great deal of cool, a handful of mint. Her hands float in it for the best part of the afternoon.')
 })
}
