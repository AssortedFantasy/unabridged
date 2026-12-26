// Households have a memory separate from the street's. Time away is
// counted between departures from Malt End and the next return. A promise
// is only binding if offered. Its length is chosen by the player.
import {age,name,person,alive,act,record,note,bond,clamp,join,trades,jobName,can} from './common.mjs'
import {bookName,observer,tutors,histories} from './identity.mjs'
const quiet=act('The evening after')
const page=act('In the family’s hand')
export const intimate=()=>({knot:0,dueHome:0,broken:0,kept:0,lastHome:0,daysAway:0,promise:'',changed:0,box:[],firstChair:'',chairLeft:false,whileAway:'',mourning:0})
const rooms={
  shy:[
    'There’s a pile of mending on your chair. For once, instead of whisking it out of your way, your partner sits with it. One stocking over the hand like a long grey animal.',
    '“It’s a pleasure, you know, having the whole of the bed. I’ve been trying to find a way to tell you that. I’ve been lying here feeling wicked about it.”',
    'In the evening you find the bed pulled a foot from the wall. A person can come and go on either side without waking the other.',
    'A stocking inside a stocking. From the smallest one you shake a little silver penny. You can’t imagine who it was hidden from.'
  ],
  merry:[
    'You can hear the company laughing all the way from the gate. It gets very quiet when you lift the latch. Someone halfway through a story is trying to find a way of ending it without a name.',
    '“It was about you. A little thing you do when you’re eating. I’ve got so used to getting a laugh with it I’d forgotten how much I missed seeing you do it.”',
    'You sit down again and do the thing with the spoon. It turns out to be very difficult to be funny in exactly the way the people who love you think you are.',
    'A card with a list of all the things your partner meant to say at a party. At the bottom the little drawing of a man with a spoon has a startling likeness to you.'
  ],
  steady:[
    'The best potatoes are on the table and your wet coat is already on the chair by the fire. Except that yours is still over your arm. The other coat belongs to a neighbour.',
    '“We’ve been doing each other’s errands. It’s got very easy. I don’t think you know how long it took me to ask someone to help.”',
    'You go round to the neighbour with a plate. The woman at the door is rather relieved you’ve come. She’s been needing somebody to take a turn with the hens.',
    'Three little lists of work. One for yesterday, one for today. One for the day you were supposed to get home. On yours, just a single line. “Put up feet.”'
  ],
  proud:[
    'A very good bottle stands just out of arm’s reach on the shelf above the hearth. The seal is broken. Two glasses put away without being dried have left rings on the board.',
    '“I had a little party. The first time I’ve had enough money of my own to pay for one. I wanted people to know it was mine.”',
    'You drink to each other out of the same glass with a long pause in the middle. The good bottle gets to keep the last of its contents for some future occasion.',
    'A receipt for a very good bottle. On the back a little tally of the number of days it took to save up for it.'
  ],
  careful:[
    'On the shelf a row of envelopes stands propped against the cups. One for each of the places you might be. A handful of copper pennies inside each one.',
    '“I keep thinking you’ll need the fare home and won’t know how to ask me. I know where you are most of the time. I don’t know where you’d write from if things were bad.”',
    'You agree on the wording of a letter to send if things ever get that bad. The hardest part is thinking of a word that will mean you have enough to eat.',
    'Every one of the envelopes is empty but the one with your name and this address on it. Inside is a little folded square of paper that says “You’re here.”'
  ],
  fierce:[
    'Your partner has hung the gate to open outwards. In your haste and happiness at being home you hit it hard enough to take a little skin off a shin.',
    '“If you’re going to go stamping out of here at a moment’s notice I want to be able to do it too. I’ve been thinking about that for a long time.”',
    'You make it swing both ways. Several children take quite an interest in it and there is a short happy period when the gate never shuts.',
    'Two gate hinges carefully greased and wrapped in an old cloth with a label to tell you which way round they go. There is a fair amount of swearing on the label.'
  ]
}
const voices={
  siege:'“You’ve taught them all how to duck when a pan falls. Is there anything you could teach the rest of us about getting up again?”',
  mill:'“I’d like to know if you were ever going to count the days I’ve been keeping all this going. I’d like to know what they’d be worth to you.”',
  field:'“There are seven loaves in the loft. I found them under the eaves. There’s nothing wrong with the grain here. I don’t know who I’m saving them for.”',
  chart:'“I’m in the little bit at the edge of every map. I want to be in the middle of one for a change.”',
  court:'“I’ve heard you say the words in your sleep. Which of us are you saying them for?”',
  cell:'“When the post comes I turn the letter over. I keep thinking one day it’s going to be a different hand telling me they’ve got you again.”'
}
const adultWords={
  shy:['I’d like to work somewhere I can hear the kettle.','dyer'],
  fierce:['I’ve seen what a man can get away with when the lane’s asleep.','watch'],
  merry:['I want the best part of my day to happen with other people in it.','singer'],
  steady:['If I can be where I can see the end of the road I’ll be all right.','driver'],
  proud:['I can earn my own bread. I’d like to earn somebody else’s as well.','hawk'],
  careful:['There ought to be a person who reads all the little writing on the back.','scribe']
}
function keep(f,text){
  f.box.unshift(text);if(f.box.length>10)f.box.pop()
}
function spouse(f){return person(f,f.spouse)}
export function privateScene(c){
  const f=c.f,p=spouse(f),r=f.homecoming
  if(!p)return (f.widow?f.widow+'’s place at the table. ':'')+(f.firstChair||'A clean place in the curtain where it was always lifted to see who was coming.')
  if(r?.id===p.id){
    const lines=rooms[p.nature]
    return p.name+' · '+r.days+' days apart. '+(r.wrote?'Your letter arrived.':'No letters on the way.')+'\n\n'+[
      lines[0],lines[1],r.ask||voices[c.past]||'“How long are you home for?”'
    ][r.step||0]
  }
  return p.name+' · '+(f.knot?'Promised to return within '+f.knot+' days of leaving.':'No date agreed.')+' '+f.kept+' returns kept · '+f.broken+' missed.\n\n'+(f.promise?'“'+f.promise+'”':'You can agree on a date, give each other the freedom to travel without a promise or leave the question open.')
}
export function rememberReturn(c,f,n){
  const p=spouse(f)
  if(!p||!f.knot)return
  if(n>f.knot){
    f.broken++;bond(p,-2)
    const word=p.name+' waited for you on day '+f.dueHome+'. You were '+(n-f.knot)+' days late.'
    keep(f,word);c.log(word)
  }else{
    f.kept++;bond(p)
    if(f.kept===3){c.mark('kept','Kept three dates at Long Cottage');c.give('villageNeedle')}
    if(f.kept<=3)c.log(n===f.knot?'You come round the corner as the last lamp is being lit. A good deal of pretended unconcern at the gate.':'You are early. There is time to sit a little on the step before supper.')
  }
  f.dueHome=0
}
const issue=(c,f,r,p)=>{
  if(f.knot&&r.days>f.knot)return '“I counted them twice. I didn’t want to think you’d forgotten the day you picked yourself.”'
  if(r.wrote)return '“I keep your letter in the sugar jar. I get it out when the room’s full. I don’t read it. I like to be the only person who knows it’s there.”'
  if(observer(c)&&!f.reform)return '“I need to know what name to put on the back of a letter if you don’t come home. I’d rather have it now than try to think of one over an empty bed.”'
  if(c.fame>=15&&r.deeds>0)return '“They’d already printed what you did before I knew if you were alive. I paid a penny to find out. Do you understand? I paid a penny.”'
  if(c.count('coin')>=40&&p.money<6)return '“You’re carrying four years of my pay. You just put it there on the side of the bed where the cat sleeps.”'
  return voices[c.past]||'“Did you think of me at all? I’d be quite happy with once. I’d like to know what I was doing when you thought of me.”'
}
function close(c,p,r,text){
  const f=c.f
  keep(f,p.name+' · '+r.days+' days. '+r.ask+' '+text)
  c.log(text);f.homecoming=null
}
function meeting(c,add,p,r){
  const f=c.f,[,,line]=rooms[p.nature]
  if(!r.step){
    quiet(add,'waitUp','Wait for an explanation','Leave the moment to them.',()=>{
      r.step=1;r.care=true;c.log(rooms[p.nature][1])
    },{hours:1})
    quiet(add,'suspect','Ask who else has been here','They will remember the question.',()=>{
      r.step=1;bond(p,-1)
      c.log('“Are you asking me who’s been in our bed?” You may have meant something quite different. It’s too late now to ask it any other way.\n\n'+rooms[p.nature][1])
    })
    return
  }
  if(r.step===1){
    quiet(add,'what','Ask what they need','Hear them out.',()=>{
      r.step=2;r.ask=issue(c,f,r,p);c.log(r.ask)
    })
    if(r.wrote)quiet(add,'showLetter','Read the letter together','Recover 2 trust. Put off making a new promise.',()=>{
      r.ask=r.card||'Your letter.';bond(p,2)
      if(r.card)c.log(r.card)
      close(c,p,r,issue(c,f,r,p)+'\n\n'+line)
    },{hours:1})
    return
  }
  quiet(add,'account','Tell them about one day','Let them see what you saw. Earn trust if you let them speak first.',text=>{
    if(r.care)bond(p,2)
    const reply=text||'I remember the walk back.'
    close(c,p,r,'“'+reply+'”\n\n'+line)
  },{hours:2,input:{label:'One thing you remember',initial:'I thought of you at the very worst part.',limit:120}})
  if(c.count('coin')>=20)quiet(add,'apart','Put half your money in their hands','Transfer '+Math.floor(c.count('coin')/2)+' coin. They may be offended if you haven’t listened.',()=>{
    const n=Math.floor(c.count('coin')/2)
    c.take('coin',n);p.money+=n
    bond(p,r.care?2:-1)
    close(c,p,r,r.care?'“Thank you.” A hand shaken, a little awkwardly. It turns out there is something they have wanted to buy for a long time. A square of ground down by the river and a fence to put round it.':'“Did I ask you to do that?” The money goes into a stocking. You have the distinct impression that some of it will go on a new lock.')
  })
  quiet(add,'saylittle','Say you don’t know','Leave your next return open. Cancel any timetable.',()=>{
    f.knot=0;f.promise=''
    close(c,p,r,'You have been saying it over and over under your breath since you left the road. There is something to be said for saying it out loud. For the first time in a week you sleep right through the night.')
  },{hours:8})
}
export function privacy(c,add){
  const f=c.f,p=spouse(f)
  if(p&&f.homecoming?.id===p.id)meeting(c,add,p,f.homecoming)
  else if(p){
    for(const n of [7,14,28])if(f.knot!==n)quiet(add,'agree'+n,'Promise to return in '+n+' days','For journeys of one day or more. On time +1 trust, late −2. Three returns earn a keepsake.',line=>{
      f.knot=n;f.promise=line||'I’ll be back.';f.pledged=p.id
      note(c,'“'+f.promise+'” '+p.name+' turns the long hand on the little paper clock to '+n+'.')
    },{input:{label:'Your promise',initial:'No longer than '+n+' days. You have my word.',limit:120}})
    if(f.knot)quiet(add,'release','Give each other the freedom to go','Remove the timetable. Keep your old letters.',()=>{
      f.knot=0;f.promise=''
      c.log('The hand comes off the little paper clock with a tug. Underneath it you see the first date you wrote, almost rubbed away.')
    })
    if(!p.confession)quiet(add,'confess','Ask about somebody before you','Make room for a different story of love.',()=>{
      p.confession=true;bond(p)
      const t=({
        careful:'“I had a penny put by for every day we were apart. He came back and bought me a necklace and I bought him a book. The necklace was a horrible thing. The book he already had.”',
        steady:'“There was a whole winter I thought I could love someone into being well. I was young. It seemed so certain. If I’m sharp with you when you won’t rest, it’s that.”',
        proud:'“I was somebody’s person to talk to about the person they were really going to marry. I could tell you the colour of every thread in that dress.”',
        shy:'“I still keep an eye out on the road for that particular way of walking. I can’t even tell you what it was. A sort of dip at the knee.”',
        fierce:'“She left because I thought every time she told me she loved me I’d won something. I never made the mistake again. Have I?”',
        merry:'“We had a little boy between us. Only six weeks. People have forgotten that about me. I’d rather you didn’t.”'
      })[p.nature]
      keep(f,t);c.log(t)
    },{hours:2})
  }else if(f.widow&&!f.chairLeft){
    quiet(add,'coat','Take down the old coat','Choose what to remember. Keep the words at Long Cottage.',line=>{
      f.chairLeft=true;f.firstChair=line||f.widow+' lived here.'
      // Graves are newest first. A second marriage must not overwrite the first remembrance.
      const grave=f.graves.find(g=>f.people[g.id]?.spouse)
      if(grave)grave.coat=f.firstChair
      keep(f,f.firstChair);c.give('villageCoat');c.mark('coat','Took down a coat at Long Cottage')
      c.log('The first pocket is empty. The other has a whole fistful of the small rubbish that accumulates in a life beside somebody. You leave it in there.\n\n“'+f.firstChair+'”')
    },{input:{label:'For the household book',initial:f.widow+' came home by this door.',limit:120}})
    quiet(add,'hang','Leave the coat where it is','Keep the hook free for this memory. You can come back later.',()=>{
      c.log(f.whileAway||'There is a place in the sleeve worn thin at the elbow. You stand with a finger inside it, watching the light through the weave.')
    })
  }
  if(f.box.length)quiet(add,'reread','Read the pages you kept','The last ten entries.',()=>c.log(f.box.join('\n\n')))
}
export function farewell(f,p){
  f.whileAway=rooms[p.nature][3];keep(f,f.whileAway)
  f.firstChair='';f.chairLeft=false;f.knot=0;f.promise='';f.homecoming=null;f.dueHome=0
}
export function childWords(c,add,p){
  const f=c.f,y=age(f,p)
  if(p.card&&p.readCard!==p.posted){
    const lesson=y<18&&p.study&&p.lessons<8
    page(add,'readCard','Find out what became of your postcard','Read your last card with '+p.name+'. '+(lesson?'One extra '+jobName(p.study)+' lesson.':'Gain 1 trust.'),()=>{
      p.readCard=p.posted
      if(lesson)p.lessons++
      else bond(p)
      const reply=y<4?'You know the card by the little row of teeth marks. They match the ones in the edge of the kitchen table.':
        y<10?'The back is covered in drawings of things you might have seen. You make a little dot by every one you did see. There are two dots by the dragon.':
        lesson?'They’ve copied your account into a '+jobName(p.study)+'’s daybook. The next page is an estimate for the same journey, with a place for you to sign.':
        y<18?'“It came at breakfast. I put it by my plate. When they asked what you’d said I told them it was private.”':
        '“Do you remember writing this? I used to read it whenever I thought you were never coming home. I should have something like it for you.”'
      const text=p.card+'\n\n'+reply
      f.keeps.unshift('Day '+f.day+' · '+p.name+' at '+y+'. '+text);f.keeps=f.keeps.slice(0,18)
      c.log(text)
    },{hours:1})
  }
  if(y<3&&!p.named)page(add,'nameChild','Give a household name','Write a name used all over the lane. The old birth entry stays in the book.',line=>{
    if(!line||line===p.name){c.log('You look into the small solemn face and decide the first name fits after all.');return}
    if(alive(f).some(q=>q.name===line)){c.log('Somebody in the lane already answers to that. You put the pen down to think of another.');return}
    const old=p.name;p.named=old;p.name=line;f.names[p.id]=line
    note(c,'The child entered as '+old+' is to be called '+line+'. You try it out in a low voice until it sounds like the name of someone you’ve known a long time.',true)
  },{input:{label:'Name in the lane',initial:p.name.slice(0,32),limit:32}})
  if(y>=6&&y<18&&!p.fable)page(add,'fable','Tell the child where you came from','Choose what they will tell their friends. Your public record matters.',line=>{
    p.fable=line||'I came here on foot.';p.oldName=bookName(c)
    const h=histories[c.past]
    let reaction='The child repeats it back with two tiny mistakes. Each of the mistakes makes it a much better story.'
    if(f.status==='other'||observer(c)&&!f.reform)reaction='“I know. They told me at school. I’ve been saying it was somebody else because I thought you’d like that.”'
    else if(f.status==='blank')reaction='“Can I tell one person? Not the whole school. Just the person that sits next to me.”'
    else if(h&&f.status==='name')reaction='“They told me about '+h[2]+' already. Nobody said that bit.”'
    p.truth=f.status||'none';bond(p,2);keep(f,p.name+' at '+y+' · “'+p.fable+'” '+reaction)
    c.log('“'+p.fable+'”\n\n'+reaction)
  },{hours:1,input:{label:'The story at home',initial:'I remember the first time I saw this door.',limit:120}})
  if(y>=18&&p.fable&&!p.choice){
    const [want,job]=adultWords[p.nature],same=job===p.trade
    const reply=(choice,text)=>{
      p.choice=choice;keep(f,p.name+' · '+text);note(c,text)
    }
    page(add,'askChild','Ask what they tell people','Recall the story shared at home. It is theirs to tell now.',()=>{
      p.asked=true
      const changed=p.oldName!==bookName(c)||p.truth!==(f.status||'none')
      const wish=y>=70?'You remember what '+p.name+' wanted at eighteen. ':''
      c.log('“'+p.fable+'” '+p.name+' has kept it word for word. '+(changed?'“I still tell people the old version. You never told me what made you change it.”':observer(c)&&!f.reform?'“I saw the two names. I’ve often wondered which of us you meant to protect.”':'“If I’d known I was going to remember it that well I’d have asked another question.”')+'\n\n'+wish+'“'+want+'”')
    })
    if(p.asked){
      page(add,'leaveIt','Leave them the story',y>=70?'Remember the working years together. +2 trust.':'Let them choose their trade · '+jobName(job)+'. +2 trust.',()=>{
        bond(p,2)
        if(y>=70)return reply('self','“I used to tell it at work. By the time I left, everyone thought it had happened to me.” '+p.name+' has to stop twice for laughing on the way home.')
        if(!same){p.last=p.trade;p.trade=job;p.rank=2;p.study='';p.lessons=0}
        reply('self',p.name+' tries out the story with the places in it turned round. It starts to sound like the story of someone leaving home. You let them get to the end before you ask how far they mean to go.')
      })
      page(add,'teachMe','Offer an apprenticeship together',tutors[c.job]?'Teach the '+jobName(tutors[c.job][0])+' trade. At trust 6 they accept and add up to four shifts.':'Share your calling.',()=>{
        const k=tutors[c.job]?.[0]||p.trade
        const accepts=p.trust>=6&&y<70&&trades[k]
        const shifts=Math.min(4,20-(f.jobs[k]||0))
        if(accepts){p.last=p.trade;p.trade=k;p.rank=3;f.jobs[k]=(f.jobs[k]||0)+shifts}
        reply('trade',accepts?'“I’ll do it. But if anybody asks, you’re working for me.” '+(shifts?'The clerk enters '+shifts+' '+(shifts===1?'shift':'shifts')+' under '+p.name+'’s name.':'The shift book is full. '+p.name+' puts you down for the sweeping up.'):'“I know what you’re trying to give me. I heard the story. I can’t spend the rest of my life in it.” You still share the walk to work.')
      },{hours:3,disabled:y>=70?'Retired at seventy.':tutors[c.job]?'':'Take up a calling first.'})
      if(c.fame>=12)page(add,'attribution','Put their name before yours','Your reputation draws custom. Their household receives 10 coin.',()=>{
        p.money+=10;bond(p)
        reply('name','The board goes up with '+p.name+' first, in very large letters. At the bottom, in a hand so small it’s hard to read from across the street, “and '+bookName(c)+'”.')
      })
    }
  }
}
export const smallThings={
  villageNeedle:{name:'Needle of the little clock',desc:'It points to the day you said you would come home.',slot:'charm',traits:{speed:2,focus:1},tags:'metal tool'},
  villageCoat:{name:'Coat from the old hook',desc:'There is a great deal in the pockets. Leave it there.',slot:'body',traits:{warmth:3,spirit:2},tags:'garment wool'}
}
