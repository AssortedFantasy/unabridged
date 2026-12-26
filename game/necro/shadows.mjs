// A rider offers one spell on the public roads. The third cast settles their
// affairs if the player has not intervened. No timer runs on other adventures.
const free={hours:0}
const toll={necroGold:1}
export const names={per:'Perrin',dog:'Silt',doc:'Dulcet',lord:'Moss'}
const intro={
  per:'Perrin shakes your right hand and leaves his in it. “Two to a place,” he says. “They pay for one to stand at the gate and the other to do the work. I could put nine hundred people on one slip.”',
  dog:'You have four points of contact with the earth. The little girl on the label is grown. Her name is Etta. To a dog the last twenty years of a person’s life are in the things their shoes have stepped in.',
  doc:'As Dulcet settles in the back of your throat you find you can hit a note just outside the range of human hearing. The doctor is trying to tell you where she hid the instrument.',
  lord:'“I was elected. Ask anybody.” The fingers of your left hand walk along your right forearm. A voter’s name at every hair. A great deal of space still to cover.'
}
const gift={
  per:'Call up a buried shift to bring you local supplies.',
  dog:'Bury a scent, then follow it back from distant towns.',
  doc:'Heal and keep mending after injuries.',
  lord:'Borrow a trade from the local dead for eight hours.'
}
const fate={
  per:'He will take the first contract for the entire shift at one wage.',
  dog:'She will find Etta by herself and set the excise dogs loose.',
  doc:'She will destroy the testimony and use the wax for skin grafts.',
  lord:'He will fill every vacant place on the electoral roll with himself.'
}
const stats={per:{dig:2,haul:1},dog:{sight:2,speed:1},doc:{heart:1,focus:1},lord:{speech:2,guile:1}}
// [local yield, memory, one sight from beneath the ground]
const sites={
  vine:['herb','heart','the bare feet of nine hundred pickers'],
  pass:['oil','craft','a hundred dents in the road where a queue has stood since dawn'],
  mine:['ore','craft','an axe sunk to the haft in a name on a wall'],
  woods:['wood','wild','the pads of a dog that stopped to look behind it'],
  fen:['herb','wild','little flames picking their way across the water'],
  quay:['fish','guile','a pair of boots held together with blue string'],
  coast:['salt','wild','the heavy silver undersides of waves'],
  ruin:['iron','blade','the crowded screw stair of a tower long demolished'],
  free:['ink','guile','two hundred accounts laid like slates on a roof'],
  court:['ink','heart','women putting braids of bread in the hands of judges'],
  still:['cloth','heart','the stitching on the inside of a man’s last suit'],
  ink:['ink','lore','a child tracing a word with the toe of a boot'],
  under:['ore','lore','a lit window in a boat lying upside down'],
  bone:['iron','blade','the low red fires of the butchers'],
  orchard:['herb','lore','a circle of chairs under a tree full of unripe snow'],
  high:['salt','blade','the blue backs of men hauling a plough over the ice'],
  fell:['wood','wild','a wind blowing right through the oldest wall in the world'],
  steppe:['cloth','blade','a line of ponies strung out as far as a summer lasts'],
  sky:['cloth','lore','the web of small dark feet under a nest'],
  sun:['oil','heart','the soft print of a bird inside a sandstone block'],
  glass:['wood','guile','the reflections of people yet to reach the crest of the hill']
}
const descriptions={
  wage:'One wage buys all hands. Each shift also earns 3 coin.',
  shares:'The crews work for themselves. Take an extra share of each harvest. The walking vineyard can recruit here.',
  march:'The crews will march under their own names. Half the cost of raising the vineyard’s guards.',
  loose:'Excise dogs run loose. Silt gives another 2 Stealth.',
  home:'Etta keeps a lamp burning. A scent road to the Red Cantons is always open.',
  hunt:'Silt works the quarry. Following a scent takes no time.',
  skin:'New skin. Dulcet’s mending lasts twice as long.',
  public:'The recording plays in the infirmaries. Ordinary rest while riding Dulcet arms another four hours of mending.',
  name:'The patient has her own voice. Dulcet gives another 2 Heart.',
  proxy:'Moss elects himself. His trade memories last twice as long.',
  charter:'Every voice counts. His memories grant one additional rank.',
  vessel:'One person, one body. He can teach two different trades at once.'
}
function errand(c,k){
  const f=c.f
  if(f.ends[k])return descriptions[f.ends[k]]
  if(k==='per')return f.slip?'Take the counterfoil to Lorn or offer it to the dead at the Lantern Sea.':'Hear Perrin out on High Drovers’ Road.'
  if(k==='dog')return f.scent?'Follow the boot to '+(f.scent==='tar'?'Shingle Bay.':'Copper Delve.'):'Look for a boot in Hartwood or at Orr Ferry.'
  if(k==='doc')return f.voice?'Let the patient speak at Stillwater or play her voice at the Last Court.':'Find the speaking tube at Saint Orra’s Keep.'
  return f.signed.length>=2?'Bring two districts to the Last Court or take Moss to the Yearwood.':'Borrow two different trades for Moss’s petition ('+f.signed.length+'/2).'
}
export function riderNote(c,k=c.f.rider){
  const f=c.f
  return names[k]+' · '+errand(c,k)+(f.ends[k]?'':' '+(3-(f.used[k]||0))+' cast'+(f.used[k]===2?'':'s')+' before they act alone.')
}
export function shadowStats(c){
  const f=c.f
  if(!f.rider&&!f.lessons.length)return
  const a={...stats[f.rider]},end=f.ends[f.rider]
  if(end==='loose')a.stealth=2
  if(end==='name')a.heart=3
  for(const [skill,until,bonus] of f.lessons)if(c.hour<until)a[skill]=(a[skill]||0)+bonus
  return a
}
export function trestle(c,add){
  const f=c.f
  if(f.page!=='riders'){
    if(f.won.per)add('riders','Choose a shadow at the trestle',{...free,hint:'Carry one of the dead to the public roads. Their magic can settle their affairs.'},()=>{
      f.page='riders';c.log('Four pots of blacking and a stool at the exact height of your shin.')
    })
    return
  }
  for(const [k,name] of Object.entries(names))if(f.won[k]&&f.rider!==k){
    const benefit=Object.entries(stats[k]).map(([s,n])=>s+' +'+n).join(', ')
    add('ride'+k,'Give '+name+' your shadow',{...free,hint:benefit+'. '+gift[k]+' '+errand(c,k)},()=>{
      f.rider=k;f.page='';c.log(intro[k]+'\n\n'+riderNote(c)+' Open your shadow in the Red Cantons or along the public roads.')
    })
  }
  if(f.rider)dismiss(c,add)
  add('back','Get up from the stool',free,()=>{f.page='';c.log('You stand up. A moment later so do the rest of you.')})
}
function dismiss(c,add){
  add('dismiss','Send '+names[c.f.rider]+' back to the trestle',{...free,hint:'Keep all progress. Pick a rider again in the Marrow Press yard.'},()=>{
    c.f.rider='';c.f.road='';c.f.page='';c.log('You cast a perfectly ordinary shadow.')
  })
}
function end(c,id,text){
  const f=c.f,k=f.rider
  f.ends[k]=id;c.mark(id,names[k]+' · '+descriptions[id].split('.')[0]);c.log(text+'\n\n'+descriptions[id])
}
function cast(c){
  const f=c.f,k=f.rider
  if(f.ends[k])return
  f.used[k]=(f.used[k]||0)+1
  if(f.used[k]<3){c.log(riderNote(c));return}
  if(k==='per')end(c,'wage','You look down to see your hand folding a slip into thirty small squares, then thirty again. One or two of the buried men refuse to sign. The rest are ready to start on Monday. The rate is an insult. “You’ll think different,” says Perrin, “when you’ve gone a century without a penny of your own.”')
  if(k==='dog')end(c,'loose','For a whole minute you can see the world only through the gap under a gate. A woman calling to you, a pail of pink meat. You rear up and catch the latch with your teeth. When the excise men come running, every dog in the county is on its way home.')
  if(k==='doc')end(c,'skin','A sound like somebody trying to speak in a burning room. In your hand a spoon full of melted wax. Dulcet dresses a wound with it so neatly that the patient cannot tell which side of his hand he cut.')
  if(k==='lord')end(c,'proxy','Moss arranges for a thousand little men in black coats to have their dinner at the same instant in a thousand different houses. Outside the windows the people whose votes he needed eat what is left.')
}
function local(c,add){
  const f=c.f,k=f.rider,here=c.at
  if(f.ends[k])return
  const act=(id,label,hint,fn)=>add(id,label,{hint,group:names[k]},fn)
  if(k==='per'){
    if(here==='pass'&&!f.slip)act('slip','Read the back of the pay slip','Take a counterfoil. No magic spent.',()=>{
      f.slip=true;c.log('“See those two lines? You sign on the first, your partner on the other. They cut off the bottom half at the pay window. You can get the whole rate for the pair if you can show both parts in Lorn.”\n\nThe dead would also accept a place of their own on the shore of the Lantern Sea.')
    })
    if((f.slip&&here==='free')||(here==='pass'&&c.done('bare:rotation')&&!c.state.flags.bare?.away))
      act('shares','Make a place for every pair',descriptions.shares,()=>end(c,'shares','The clerk lays the counterfoils in a row along his desk. There is enough to paper the windows on the next floor. For the first time in his life Perrin is paid under his own name.'))
    if(f.slip&&here==='under')act('march','Lay the slip under a lamp',descriptions.march,()=>end(c,'march','A troop of ragged figures comes out along the shore. One by one they cut their names free of the paper and pin them to the place where a man ought to have his heart.'))
  }
  if(k==='dog'){
    if(here==='woods'||here==='quay'){
      const tar=here==='quay'
      act('boot','Lift the '+(tar?'left':'right')+' boot','Replace the scent trail. Leads to '+(tar?'Shingle Bay.':'Copper Delve.'),()=>{
        f.scent=tar?'tar':'clay';c.log(tar?'Pitch behind the heel. The woman in the wine label has been making false bottoms for the salt boats. Shingle Bay smells like this.':'A very fine red dust lodged in the stitching. Etta’s boot went underground at Copper Delve. Silt would walk the whole world on three legs to keep from putting it down.')
      })
    }
    if(f.scent==='tar'&&here==='coast')act('lamp','Take Etta the boot',descriptions.home,()=>end(c,'home','Etta puts it on. Silt fits her head exactly between Etta’s knees. It is a considerable inconvenience for a human being to be where a dog’s head should be, but you are very glad you came.'))
    if(f.scent==='clay'&&here==='mine')act('sniff','Send Silt down the test hole',descriptions.hunt,()=>end(c,'hunt','At a depth of thirty feet Silt finds a boot, a ham, a drill, eight illegal barrels of good wine and a woman with her nose in a book. Etta hires her on the spot.'))
  }
  if(k==='doc'){
    if(!f.voice&&here==='ruin')act('tube','Speak into the old drain','Find whose voice the doctor took.',()=>{
      f.voice=true;c.log('“I agree to be laid down. I agree to wake at the end of the week.” A respectable voice, firm as a handle. You try three other drains and the same woman speaks down each. They played her consent for everyone. Dulcet has the only surviving cylinder.')
    })
    if(f.voice&&here==='court')act('public','Play all nine hundred consents',descriptions.public,()=>end(c,'public','At the fifteenth repetition the court retires to the garden. You follow them there with the instrument. At the seven hundredth a woman sends for a chair for you.'))
    if(f.voice&&here==='still')act('name','Let the patient hear it first',descriptions.name,()=>end(c,'name','“I did agree,” she says. “It was the best part of that week.” She takes the cylinder in both hands, bites a small piece out of it and starts again. Her second word is her own name.'))
  }
  if(k==='lord'&&f.signed.length>=2){
    if(here==='court')act('charter','Seat the representatives',descriptions.charter,()=>end(c,'charter','At first the court will recognise only the man in the black coat. When he undoes his buttons they hear the noise inside him. A clerk comes down with a very long bench.'))
    if(here==='orchard')act('vessel','Plant a second Moss',descriptions.vessel,()=>end(c,'vessel','You cut him in two under a fruiting tree. One Moss still thinks he was elected. The other remembers standing outside the window with a stone in his hand. They cannot get enough of one another.'))
  }
}
function powers(c,add){
  const f=c.f,k=f.rider,res=f.ends[k],spot=c.at,[item,skill,view]=sites[spot]
  const warn=!res&&f.used[k]===2?' Last cast. '+fate[k]:''
  const spell=(id,label,hint,use,hours=1)=>add(id,label,{cost:toll,hours,hint:hint+warn,group:'Necromancy'},()=>{use();cast(c)})
  if(k==='per'){
    const wall=c.state.flags.bare,roll=wall?.week
    const listed=roll?.vote&&!wall.away&&roll.ballot===spot
    const n=(['iron','ink'].includes(item)?1:2)+(res==='shares'?1:0)+(listed?1:0)
    spell('shift','Raise a buried shift','Bring up '+n+' × '+c.item(item).name+(res==='wage'?' and 3 coin.':'.'),()=>{
      c.give(item,n);if(res==='wage')c.give('coin',3)
      c.log('From below you see '+view+'. A hundred unsteady hands pass up the last of the load.')
      if(listed)c.log('One more for the hand on the back of the sheet. A wedding ring catches your sleeve.')
    },2)
  }
  if(k==='dog'){
    if(f.anchor!==spot)add('bury','Bury this scent',{...free,hint:'Set the return point here. No tooth or cast spent.'},()=>{
      f.anchor=spot;c.log('The whole country smells of other dogs. Here you press one small unmistakable signature under the heel of your shoe.')
    })
    const trail=new Set([f.anchor,...(res==='home'?['vine']:[])])
    for(const at of trail)if(at&&at!==spot)spell('follow'+at,'Run to '+c.place(at).name,'Travel by scent. Keep your return point.',()=>{
      c.move(at);f.road='';c.log('A whole long mile in the distance from the tip of your nose to the hand that feeds you.')
    },res==='hunt'?0:1)
  }
  if(k==='doc'){
    const n=res==='skin'?16:8
    const mend=spell('mend','Borrow the doctor’s hands','Heal 10. Recover up to 4 lost health after each nonfatal injury for '+n+' hours.',()=>{
      c.heal(10);f.mend=c.hour+mend.hours+n;c.log('Dulcet has you stand very still. There is something in the wound she would like you to keep.')
    })
  }
  if(k==='lord'){
    const n=res==='proxy'?16:8,b=res==='charter'?4:3
    const borrow=spell('borrow','Drink the memory of '+skill,'+'+b+' '+skill+' for '+n+' hours. '+(res==='vessel'?'Keep two trades.':'Replace your previous trade.'),()=>{
      f.lessons=[...f.lessons.filter(([s,t])=>t>c.hour&&s!==skill),[skill,c.hour+borrow.hours+n,b]].slice(res==='vessel'?-2:-1)
      if(!f.signed.includes(skill))f.signed.push(skill)
      c.log('A little sour at first. Then '+view+'. Your own hands surprise you.')
    })
  }
}
export function roads(c,add){
  const f=c.f
  if(!f.rider||!sites[c.at])return
  if(f.road!==c.at){
    add('shadow','Shadow · '+names[f.rider],{...free,hint:riderNote(c)},()=>{f.road=c.at;c.log(intro[f.rider])})
    return
  }
  local(c,add);powers(c,add);dismiss(c,add)
  add('close','Cover your shadow',free,()=>{f.road='';c.log('You find a patch of shade.')})
}
export function shadowScene(c){
  const f=c.f,k=f.rider
  if(!k||f.road!==c.at)return
  return riderNote(c)+' '+(f.ends[k]?'':fate[k])+' Gilt teeth · '+c.count('necroGold')
}
export function shadowAfter(c,a,old){
  const f=c.f
  if(f.road&&f.road!==c.at)f.road=''
  if(a.id==='rest'&&f.rider==='doc'&&f.ends.doc==='public')f.mend=Math.max(f.mend,c.hour+4)
  if(f.mend>c.hour&&c.hp>0&&c.injury(old)){
    const n=Math.min(4,c.injury(old))
    c.heal(n);c.log('The doctor’s hands find the rent. Recovered '+n+' health.')
  }
}
