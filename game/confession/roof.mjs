// The criminal record is never overwritten. Release, a finding against the
// borough, a funeral and Ames's second trade are independent later events.
const ending={
  walk:'Ames asks for the weather report. You can unstop his travelling lung at Hartwood, Houndfell, the Sorrel Sea, Stillwater, the Lettered Coast or the Meridian.',
  let:'They have set out their best silver. There is going to be a funeral.',
  witness:'The little hand is busy on its typewriter in the court below. It wants a case to hear.',
  own:'A man in a flask has put in a bid for the right to operate the town’s private switchboard. He is the only applicant.'
}
const address={
  woods:['bark','Describe a tree without using colour','“It’s putting on another coat over its coat, yes. I can picture that.” In a little while a woodpecker starts up and you hear Ames gamely trying to do the same.'],
  fell:['wool','Hold the mouth of the flask up to the wind','He says he’d forgotten that on a hill you can be as still as you like and your clothes go on living their own life. He would like to have a coat again.'],
  steppe:['house','Ask what he’d carry in the procession','“A pane of glass. I’d hold it up all the time I was walking so I could look out.”'],
  still:['death','Show him the other bank','“You know I might be there as well.” Somebody on the far shore out for a stroll with a dish under his arm takes an unreasonably long time to turn round.'],
  ink:['feet','Walk the tide line for him','You put the lung down in your last footprint. A little running commentary begins on the difficulty of balancing on one leg.'],
  clock:['time','Let him hear the trains','“I like the fact that they’re going to do all that tomorrow as well, whether we come or not.” He makes you stay till the light on the last carriage has gone out.']
}
const callhome={
  bark:'He asks if there’s work in the woods. He has a woodpecker to keep.',
  wool:'In the flask somebody spends the afternoon trying to say “a coat” without sighing.',
  house:'He wants a window at speaking height. “Where would you say that was?”',
  death:'“There’s a man across the river I shall have to send my address to. He might be able to tell me a thing or two.”',
  feet:'He asks you to describe the shape of his footprint again.',
  time:'All the way home he makes the little shut sound of the carriage doors.'
}
const closed=(f,p)=>f.lost.includes(p)
const free=f=>['free','owner'].includes(f.sentence)||f.release
const proof=f=>f.end==='witness'||f.end==='own'||f.proof>=(f.told==='truth'?1:2)||f.affidavit
const party=f=>f.end==='let'?'the funeral':'the supper'
const pay=(c,k,id,xp='heart')=>{c.mark(k,id);c.xp(xp,2)}
export function journey(c,add){
  const f=c.f,k=c.at
  if(f.end==='walk'&&address[k]&&!f.places.includes(k)){
    const [,label,log]=address[k]
    add('travel'+k,label,{group:'Ames',hint:'Unstop the travelling lung. Three different stops open a request on the laundry roof.'},()=>{
      f.places.push(k);c.log(log)
      if(f.places.length===3)c.log('He starts to tell you something and changes his mind. “Can we go up to the roof some day?”')
      if(f.places.length===6){c.give('confessionWindow');pay(c,'six','Carried Ames Pike to the end of the day');c.log('On the inside of the flask, where the light falls, a clear little window has formed. He prises it up with a sharp word and you catch it in your hand.')}
    })
  }
  if(k==='court'&&f.case&&!f.finding){
    const win=f.case==='proof'
    add('hearing',win?'Read out the finding against the borough':'Enter Nell’s petition in the public book',{group:'The Pike hearing',hours:2,
      hint:win?'End the use of live minutes. '+damages(f):'Let Nell go home. Obtain the right to inspect other sentences.'},()=>{
        f.finding=true
        if(win){
          if(!f.testified)c.give('coin',14)
          else c.log('The clerk reads your name among the defendants. You have to go round and stand on the other side for a bit. Fourteen coin to the people who had to listen. A woman comes forward in slippers to get the first two.')
          c.log('An old gentleman on the bench calls to his footman to bring him the law of batteries. He hears his mother’s voice in the snap of the book being opened. “Very well,” he says. “We’ll give them all a rest.”')
          pay(c,'ban','Ended the use of live minutes in the Ninth Borough','lore')
        }else{
          f.release=true
          c.log('Nell makes the speech in her own time. The boy taking down her words keeps well back from the end of the page so he won’t appear to be hurrying her.')
          pay(c,'petition','Had Nell’s petition heard by the kings','lore')
        }
        c.give('confessionRibbon')
      })
  }
  if(f.end==='own'&&f.deskjob&&k===f.deskjob&&f.sent!==k){
    const t=jobs[k]
    for(const [i,[label,log]] of t.slice(1).entries()){
      add('answerjob'+i,label,{group:'Ames’s private wire',hint:i?'Collect 8 coin and a copy of the call.':'Keep the confidence. Earn 3 coin and a favour.'},()=>{
        c.log(log);c.give('coin',i?8:3)
        if(i)c.give('confessionBootleg')
        f.sent=k;f.clients[k]=i?'copy':'safe'
      })
    }
  }
}
const jobs={
  jade:['A private call to the Jade Estuary. A woman needs a word from her son before he sails.',
    ['Put the mother through alone','When she comes out of the little booth she bends down to get the hem of her skirt warm on the brazier. “All that way and I can smell the gin on him.”'],
    ['Let the captain listen too','The captain gives you a purse and sends down for a new boy. The old one is asleep on the open deck with a smile on his face.']],
  red:['The smiths in Kettle Country have lost the recipe for a metal that was exceptionally kind to horses.',
    ['Whisper the formula to the apprentice','Ames takes the two names of the metal apart so slowly that you can almost see what colour it is in the fire. The apprentice scrapes the words into the dirt with her heel.'],
    ['Sell it to the horse traders','Two men come in and carry the anvil away. You’ve never seen anybody remove a business from a town so quickly.']],
  sky:['The Blue Stair has a swift over the border. There is a difficulty about its papers.',
    ['Hold the line for the whole flock','A white crack opens in the sky. You put down the receiver and wait for the last young bird to make it through.'],
    ['Describe the hole to the guards','They let the bird go home and then close the crack up with a little glue on a high pole.']]
}
function wire(c,add){
  const f=c.f
  if(f.deskjob){
    if(f.sent===f.deskjob)add('collectjob','Hear the other end',{group:'Private calls',hours:0},()=>{
      c.log(f.clients[f.sent]==='copy'?'Ames asks who else was listening. You can hear yourself explaining to a voice in a bottle that a business has to make money.':'“I’ve torn the corner off the docket where it says what they said. I ought to have thought of doing that a long time ago.”')
      f.deskjob='';f.sent=''
      if(Object.keys(f.clients).length===3){
        const privateCount=Object.values(f.clients).filter(k=>k==='safe').length
        pay(c,'wire','Set Ames Pike up in business')
        if(privateCount>=2){c.give('confessionWindow');c.log('Two customers send up money to have a little window put in the booth. They give you the pane that was there before.')}
        else {c.give('ink',4);c.log('An auditor sends you four bottles of ink and an account of the uses to which your copies have been put. Ames asks you to read it to him. All of it.')}
      }
    })
    return
  }
  for(const [k,[hint]] of Object.entries(jobs))if(!f.clients[k]){
    add('job'+k,'Take a wire to '+c.place(k).name,{group:'Private calls',hours:0,hint},()=>{f.deskjob=k;c.log(hint)})
  }
}
const rites={
  coat:['Bury the shirt',['Sid cuts the two cuffs off the shirt and buries it with the arms folded up as if it were preparing for some heavy work. He buttons one of the cuffs round Nell’s wrist. She has to hold her arm up all the way down the stairs.','Make peace with Sid. Keep the other cuff.']],
  voice:['Leave a chair empty',['It is an awful dinner. There is no room for their legs with the other chair in the way. On the walk home Em says she hasn’t enjoyed a funeral quite so much for years.','Make peace with Em. Invite the hands to dine here.']],
  pear:['Buy a pear in the street',['They ask Nell if she’s sure it’s what she wants. She asks if any of them has ever bought a pear in a state of perfect certainty. She comes back with two.','Make peace with Nell. Receive her signed instructions.']]
}
function funeral(c,add){
  const f=c.f
  if(f.rite)return
  for(const [k,[label,[line,hint]]] of Object.entries(rites)){
    const p={coat:'s',voice:'m',pear:'n'}[k]
    add('rite'+k,label,{group:'One last errand',hint},()=>{
      c.log(line);f.rite=k
      if(!f.amends.includes(p))f.amends.push(p)
      if(f.lost.includes(p)){f.lost=f.lost.filter(x=>x!==p);f.leave.push(p)}
      if(k==='coat')c.give('confessionCuff')
      if(k==='pear')f.affidavit=true
      pay(c,'funeral','Attended Ames Pike’s second funeral')
    })
  }
}
function walk(c,add){
  const f=c.f
  if(f.lodging||f.places.length<3)return
  for(const [k,label,line] of [
    ['coat','Sew him a coat with a pocket for himself','You carry him out to the parapet in his new coat. “I thought I’d look too much like a child. People cooing over me on the stairs. I look like rather a nice old pocket.”'],
    ['person','Enter him on the roll as a householder','He gives the registrar a bit of a fright by asking if, as a householder, he may be permitted a small dog.'],
    ['away','Promise to take him as far as you go','He clears his throat and says, “I want to tell you about the time I tried to have a moustache.” It is a very long story.']
  ]){
    add('home'+k,label,{group:'A life for Ames',hint:callhome[address[f.places[2]][0]]+' '+({coat:'Gain a warm shirt.',person:'Obtain a sworn affidavit.',away:'Gain a second wind on the road.'})[k]+' Keep travelling.',cost:k==='coat'?{cloth:1}:{}},()=>{
      f.lodging=k;c.log(line);pay(c,'lodged','Made room for Ames in the world')
      if(k==='coat')c.give('confessionCoat')
      if(k==='person')f.affidavit=true
    })
  }
}
const damages=f=>f.testified?'The prisoners take the 14 coin in damages.':'Collect 14 coin in damages.'
function inquiry(c,add){
  const f=c.f
  if(f.case)return
  const court='File at the Last Court. The bench will take one case.'
  const available=proof(f)||c.done('disgrace:clean')||c.state.bag.gaolPaper
  add('caseproof','Prosecute the borough',{group:'Last Court',hours:0,hint:'Forbid the punishment. '+damages(f)+' '+court,
    disabled:available?'':'Need '+(f.told==='truth'?'one visit':'two visits')+' with evidence, a living witness at the exchange, a signed affidavit, a Visitor’s duplicate or the rogues’ retraction.'},()=>{
    f.case='proof'; c.log('A writ against the city entire. The clerk gives you a second copy, just in case the city eats the first.')
  })
  add('casenell',free(f)?'Open the prison books to Nell':'Ask for Nell’s immediate discharge',{group:'Last Court',hours:0,hint:'Nell goes free with the right to inspect sentences. '+court,
    disabled:closed(f,'n')?'Regain Nell’s confidence over supper.':''},()=>{
      f.case='nell';c.log('Nell appoints you to speak on her behalf. At the door she changes her mind. All you have to do is point her in the right direction.')
    })
}
const talk={
  n:['Nell','“Do people at the other end of the line really wait when you ask them to?”',
    'You give her a little card on which she can write down whatever it is she wants you to say. You leave the back blank in case she wants you to keep quiet. When you get the card back there is nothing on either side. You get on with the washing up together.'],
  m:['Em','“The nicest thing anybody ever said to me was that the sheets came back the same size they went.”',
    'She shows you how to turn a worn sheet inside out, which you would have said was impossible. All this time she has been working on something that will fit your bed.'],
  s:['Sid','“It’s the precise moment in the evening when I go to tell him something and then I have to tell myself what’s happened instead.”',
    'You listen to him tell it a second time. Some of the details have changed. By the third time neither of you is feeling quite so tired and when he looks up and sees the sun he swears.']
}
function supper(c,add){
  const f=c.f
  for(const [p,[name,line,result]] of Object.entries(talk)){
    if(f.amends.includes(p)){
      // A player can return to an unheard confidence after dinner.
      if(closed(f,p))add('repair'+p,'Go back and apologise to '+name,{group:'After supper',hours:3,hint:'Make amends for playing a private record after the meal.'},()=>{
        f.leave.push(p);f.lost=f.lost.filter(k=>k!==p)
        c.log('“You see, I thought you’d be careful with me. After we’d eaten together.” You sit on the back stairs and go through the list of everybody who heard. You agree to come back and do it again with them.')
      })
      continue
    }
    const needs=closed(f,p),heard=({nell:'n',em:'m',sid:'s'})[f.friend]===p
    add('table'+p,'Sit beside '+name,{group:'After the hearing',hours:needs?3:1,hint:needs?'A long conversation to make amends. '+line:line},()=>{
      f.amends.push(p)
      if(needs){f.leave.push(p);f.lost=f.lost.filter(k=>k!==p)}
      const echo={n:'“They’ve drawn the scar on a picture of me. Wrong knee.”',m:'“I did rather enjoy having the last word. I didn’t know you could sell it.”',s:'“A man at the stage door wants to buy our knocker. I said he’d have to speak to the thief.”'}
      c.log((heard?(f.onAir?echo[p]:'“I keep thinking about that minute.”')+' ':'')+result); c.xp('heart',1)
      if(p==='m')c.give('cloth',2)
      if(p==='s')c.give('ink')
    })
  }
  if(f.amends.length===3&&!f.company){
    add('leave','Clear the table',{hours:1,group:'After the hearing',hint:'Arrange another supper every two days. Restore health and take home bread.'},()=>{
      f.company=true;f.meal=c.hour;c.give('bread',2);c.heal(12)
      c.log('You take the dishes inside. Each of the three, meeting you on the stairs alone, tells you the others seemed to have a very good time.')
      pay(c,'table','Sat at the same table with all three Pikes')
    })
  }else if(f.company&&c.hour>=f.meal+48)add('eat','Come to supper again',{hours:2,group:'After the hearing',hint:'Heal 12 and take two loaves home.'},()=>{
    f.meal=c.hour;c.give('bread',2);c.heal(12);c.log('Everybody has brought the same thing. A small boy you have never seen before takes your hat.')
  })
}
export function roof(c,add){
  const f=c.f
  if(f.sentence==='owner'&&!f.negative){
    add('destroy','Let Nell melt the negatives',{group:'The inheritance',hint:'Surrender the right to stage the act. Reconcile with Nell. Receive a signed affidavit.'},()=>{
      f.negative='melt';f.affidavit=true
      if(c.has('confessionBox'))c.take('confessionBox')
      if(!f.amends.includes('n'))f.amends.push('n')
      f.lost=f.lost.filter(p=>p!=='n')
      c.log('Eleven childhoods melt into a single candle. You stay on the roof together long enough to see her turn sixteen.')
    })
    add('royal','Licence the final show',{group:'The inheritance',hint:'Omit the girl’s part. Collect 16 coin and keep a copy.'},()=>{
      f.negative='royal';c.give('coin',16);c.give('confessionBootleg')
      c.log('The first night they play the accompaniment and at all the places where the girl would have asked for a pear there is a space, precisely the length of her asking. People stay late and put their own words into it.')
    })
  }
  if(f.end==='let'&&!f.rite)funeral(c,add)
  else supper(c,add)
  if(f.end==='walk')walk(c,add)
  if(f.end==='own')wire(c,add)
  if(f.end==='witness'&&!c.done('confession:correction')){
    add('depose','Dictate a sworn correction',{group:'Witness box',hint:'Secure the right to reply for all future prisoners. Keep the good cuff.'},()=>{
      c.log('The little hand writes very carefully. “She had no means of knowing if I’d said it. Just put that. Take the thing about what a nice girl she was out of it.”')
      f.affidavit=true;c.give('confessionCuff');pay(c,'correction','Made room for a reply','lore')
    })
  }
  inquiry(c,add)
  if(f.leaks&&!f.sold){
    const pro=c.done('disgrace:choir')
    add('leaks','Trace the unauthorised copies',{hours:pro?0:2,group:'Illegal matinees',
      hint:'Recover '+f.leaks+' recording'+(f.leaks>1?'s':'')+' from the theatre. A rogues’ choir can call them in instantly.'},()=>{
        f.sold=true;c.give('confessionBootleg',f.leaks)
        c.log('Little brown wafers, wrapped in paper on which somebody’s printed a surprisingly good picture of you. You’re supposed to hold one under your tongue for a minute before bed.')
      })
  }
  if(f.sold&&!f.case&&!f.testified){
    const copies=Math.min(f.leaks,c.count('confessionBootleg')),missing=f.leaks-copies
    add('testify','Put your own name on the charge sheet',{group:'Illegal matinees',hours:2+4*missing,
      cost:{coin:8,...(copies?{confessionBootleg:copies}:{})},
      hint:'Return Em’s money and surrender the theatre copies.'+(missing?' Work four hours to recall each missing copy.':'')+' Your statement proves the case against the borough. Any damages go to prisoners. Choose a case afterwards.'},()=>{
        f.testified=true;f.affidavit=true
        c.log('The clerk takes down your statement in his very best hand. “I was paid eight coin to leave the tap open. I could have shut it on the wheel. I knew.”\n\nYou ask him to read it back. He has left off the last two words.'+
          (missing?'\n\nBy the time you’ve been round to every pawnbroker on the hill you recognise your voice through a closed door.':'')+
          '\n\nNell comes up behind you with a pencil. “Here,” she says. “Put them in yourself.”')
        pay(c,'testify','Named yourself as the operator who left the tap open')
      })
  }
  if(f.order==='hands'||f.rite==='voice'||f.silence)add('linen','Take the linen shift',{group:'Long Laundry',hours:4,hint:'Earn 6 coin and two lengths of cloth.'},()=>{
    c.give('coin',6);c.give('cloth',2);c.log('Dawn in the wash house comes early, on the backs of six hundred shirts.')
  })
  add('landing','Back to the exchange',{group:'Leave',hours:0},()=>{c.move('confessionRoom');c.log('The exchange is still warm.')})
}
export function errands(f){
  return [
    f.case&&!f.finding?'File the case at the Last Court.':'',
    f.end==='walk'&&f.places.length<6?'Ames · '+Object.keys(address).filter(k=>!f.places.includes(k)).map(k=>({woods:'Hartwood',fell:'Houndfell',steppe:'Sorrel Sea',still:'Stillwater',ink:'Lettered Coast',clock:'Meridian'})[k]).join(', ')+'.':'',
    f.deskjob&&!f.sent?jobs[f.deskjob][0]:''
  ].filter(Boolean).join(' ')
}
export function roofScene(c){
  const f=c.f
  const now=f.rite?'There is a little pear blossom on the table where the funeral silver stood.':f.end==='own'&&Object.keys(f.clients).length?'The flask on the desk asks you to hold.':f.end==='walk'&&f.places.length===6?'Ames has started telling people about the country. His account of your travels is a good deal longer than yours.':ending[f.end]
  return now+'\n\n'+(free(f)?'Nell has a key to the street door. ':f.sentence==='life'?'A warder is keeping watch by the chimney. ':'Nell has to go back to work in the morning. ')+
    (f.finding&&f.case==='proof'?'The prison has stopped playing people to one another. ':'')+
    (f.leaks&&!f.sold?'A hawker outside the theatre is selling your conversations. ':'')+
    (f.end==='let'&&!f.rite?'Choose one last errand for '+party(f)+'. ':'')+
    (f.company?'Supper again in '+Math.max(0,f.meal+48-c.hour)+'h. ':'')+errands(f)
}
