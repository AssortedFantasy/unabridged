// An old friend arrives at a relationship already in progress. Silence
// here is deliberate play. It takes a night, and may elicit a different
// answer from any the player could have chosen for their partner.
import {names,trust,bond,list} from './common.mjs'
import {oldFriends} from './past.mjs'
const talk=list('After closing')
export const ache=()=>({hurt:0,pace:0,loan:0,accused:'',spoken:'',nights:0,practice:'',returning:0,horizon:0,confide:'',keptWord:'',waited:0})
const parts={
  lin:{
    break:'A lump of cold bronze lies between two pillows. Linnet has been practising taking the same note out of different pieces of metal. They have to be struck in exactly the same place.',
    first:'“I think I’d be happier if there had been something between you. Then I could be jealous of it and be done. I can’t be jealous of someone who knows how you used to sit when you were tired.”',
    envy:'“People come to me with things that have cracked. I can get something very like the old sound out of them. Sometimes, if you’re pleased with me, I think it’s because I know how to do that.”',
    pride:'“I went out once in my best blue coat and three people asked which way you’d gone. I had the bell on the cart behind me. Four years’ work. I wanted one of them to look at the bell.”',
    still:'She puts the piece of bronze on your palm. It weighs exactly what it weighs. You find that an immense relief. By morning it has taken a little of your heat.',
    absence:'Linnet takes a commission in the north. A bell for a miners’ lift. “It’ll be a little one. I’m going to spend an absolutely disgraceful amount of time on it.”',
    letter:'One of the little boys made a clay copy of my bell. It’s got a frog for a clapper. I could stay here quite a long time if I let myself.',
    share:'She starts teaching you how to listen to a bell after the last sound has gone. You are a very poor pupil. She has rarely enjoyed anything so much.',
    far:'From now on, at supper, you each keep a place for the other wherever you are. The first evening there’s a little copy of your hand on the pillow in baked red clay.',
    empty:'The bell on your door rings at half speed. It takes you a while to notice that the little hammer is missing.'
  },
  reed:{
    break:'Reed is working on a chart on the floor. A careful dotted line follows every place the two of you have been together. At the end of the line the paper is coming apart under an india rubber.',
    first:'“I borrowed your shirt once. I meant to go through your pockets. I got as far as putting it on. Why should that be all right when reading a line in somebody else’s hand isn’t?”',
    envy:'“I’ve got your name in seven hands. In one of them there’s a dot over a letter there shouldn’t be. I keep thinking, that could be the exact way you want to be known.”',
    pride:'“I’m good at what I do. There’s a little star after my name on every chart. On the last one the printer took it off and put yours in. You’ve never even seen that bay.”',
    still:'They mark another little place on the chart. The two of you sitting on the floor in your shirts with the candle burning down between you. They keep making the flame taller.',
    absence:'Reed has got a place on the survey of the upper Orr. “They’ve asked me three times. I wanted you to say I should go. Then I thought I’d much rather have you ask me to stay.”',
    letter:'We found a mouth of the river nobody ever put down before. I got to choose the name. I gave it mine. I hope you’ll tell them that when you’re down at the ferry.',
    share:'You learn to set out a chart for two hands. On the right side all the places Reed goes without you. On the left your own. In the gutter a place wide enough to write a little every night.',
    far:'They have left a little clock with two faces. One for you and one for the person at the other end of the river. It is very nearly always raining on one side.',
    empty:'The tide tables have run out. You wake three times in the night with the conviction that there is somebody standing at the gate wanting to be let in.'
  },
  war:{
    break:'Warril has hung his boots on the opposite wall, toes up. There are two little piles of sand where they used to stand. He sits cross-legged on the air above them.',
    first:'“They can put a hand on your shoulder and leave it there. They can still get old with you. You’ll forgive me if I find it hard to sit in the same room as that.”',
    envy:'“I’m afraid of being the thing you come back to because it’ll always be here. Hard to explain when you’ve spent your whole life wishing for a thing like that.”',
    pride:'“I went for a drink the other day. Man bought me the whole bloody bottle to tell him what you’re like. I told him you sweat through the pillow. I’m sorry. It was good brandy.”',
    still:'You put your two feet in his boots. He puts his feet in afterwards. All night you share the very definite sense of having arrived somewhere a little too small.',
    absence:'The east bank needs somebody to take a long boat out for those who died on the road. “You’d hate it,” he says. “That’s why I want it.”',
    letter:'There’s a lady with us has gone back for her dog three times. I know the way to her kitchen in the dark. We’ve got the dog now and its two little ones.',
    share:'On the mornings when you cannot see him he draws a line in the flour on the board. You answer it with another. From time to time the lines wander for several days before they meet.',
    far:'Every time he goes he leaves one boot behind. You take it with you into the strangest places. Sometimes at night it stamps to get warm.',
    empty:'You walk straight through the place where he would have been. For the first time you know it before you look round.'
  }
}
const memory={
  cell:'“You still look to see who’s standing behind you. I wanted you to know I’d noticed that. I can’t tell you what I’d have done in that square.”',
  siege:'“One day I dropped a pan on the flags and I saw where you went. It took you a minute to come back. I was a little afraid of you then.”',
  chart:'“You drew your town on my hand once with a finger. You never said anything about the shop.”',
  mill:'“We had that terrible row about the price of a day’s work. I wish I’d known then what you thought a day of yours was worth.”',
  field:'“We used to argue about throwing away the bread. I thought it was one of those little habits you have when you live alone.”',
  court:'“The first time I heard you sing I thought I’d never be unhappy again. I’ve been missing the person I was when I thought that.”'
}
export const tension=c=>{
  const f=c.f
  return f.chapter>=3&&(f.vow||f.sweet||f.accused)
}
export const far=c=>c.f.pace===4&&c.f.returning>c.hour
export function afterScene(c){
  const f=c.f,k=f.accused||f.vow||f.sweet,d=parts[k],g=oldFriends[c.past]
  if(!g||!d)return 'The room has emptied.'
  return names[k]+' · '+[
    d.break,
    f.horizon===1?d.pride:d.first,
    d.envy+'\n\n'+memory[c.past],
    'Two people at one table, each waiting for the other to speak. Your words so far · '+(f.spoken||'none')+'.',
    far(c)?'Away for another '+(f.returning-c.hour)+' hours. No shared work until the return.':names[k]+' has come home. The chair opposite you is still wet from the rain.',
    'There’s a letter for you. “'+d.letter+'” What would it mean to make a life capable of holding both stories?',
    f.keptWord?'“'+f.keptWord+'”\n\n'+(f.practice==='near'?d.share:f.practice==='far'?d.far:d.empty):d.empty
  ][f.pace]
}
export function heartActions(c,add){
  const f=c.f,k=f.accused||f.vow||f.sweet,d=parts[k],g=oldFriends[c.past]
  if(!g||!d)return
  const n=names[k]
  if(!f.pace){
    talk(add,'notice','Ask what’s wrong','Make a little time for '+n+'.',()=>{
      f.accused=k;f.pace=1
      f.horizon=c.fame>=12||f.license?1:0
      const start=f.word==='deny'?'“One of your letters is addressed to '+f.publicName+'. I don’t know what to call you when I talk to the person who wrote it.”':
        f.word==='open'?'“I heard the story. Of course I did. Everyone heard it at the same time.”':
        '“I know you asked to keep it quiet. It came out anyway. Nobody’s to blame. I was listening.”'
      c.log(start+'\n\n'+(f.horizon?d.pride:d.first))
    },{hours:1})
    return
  }
  if(f.pace===1){
    talk(add,'listen','Wait for the rest','Take the night. You’ll have a chance to answer.',()=>{
      f.pace=2;f.waited++;c.log(d.still+'\n\n'+d.envy)
    },{hours:8})
    talk(add,'guess','Ask if it’s jealousy','A shorter route to an answer. They may remember how you asked.',()=>{
      f.pace=2;f.hurt+=f.word==='deny'?2:1
      c.log('“Yes,” says '+n+'. “It is.”\n\n'+d.envy)
    })
    if(c.count('coin')>=40)talk(add,'buy','Offer to pay for the journey','Leave 15 coin in their hand. It buys a ticket.',()=>{
      f.pace=2;f.loan=15;f.hurt++
      c.log('“You really do carry that much money round.” A little space is cleared on the table and every penny turned heads up. “Thank you. I mean that. I wish you’d let me finish.”')
    },{cost:{coin:15}})
    return
  }
  if(f.pace===2){
    const reply=(text,privateWord)=>{
      f.pace=3;f.spoken=text||'I don’t know where to start.';f.confide=privateWord
      if(privateWord==='confess'&&f.word==='deny'){f.word='quiet';f.oldWord='deny';bond(c,g.friend)}
      if(privateWord==='keep')f.hurt++
      c.log('“'+f.spoken+'”\n\n'+(privateWord==='keep'?'You can see '+n+' trying to put it somewhere safe, even this little bit of you.':memory[c.past]))
    }
    talk(add,'confide','Tell the story from the beginning','Choose a first line. A denial will become a private admission.',text=>reply(text,'confess'),{hours:2,input:{label:'Your first sentence',initial:'I should have told you myself.',limit:120}})
    talk(add,'forget','Keep the old life private','You needn’t explain. Name a boundary.',text=>reply(text,'keep'),{input:{label:'What can you tell them?',initial:'I can be here with you. I can’t go back there.',limit:120}})
    if(f.card)talk(add,'quote','Read your words to '+g.guest,'Share just the sentence on the card.',()=>reply(f.card,'card'))
    return
  }
  if(f.pace===3){
    const leave=(paid,days,extra)=>{
      f.pace=4;f.returning=c.hour+24*days;f.nights=days
      c.log(extra+'\n\n'+d.absence+'\n\n'+(paid?'There’s money for a fast coach. ':'')+'Expect word in '+days+' days.')
    }
    talk(add,'pack','Help with the packing','Travel apart. '+(f.loan?'One day by coach.':'Three days apart, plus one for each hurt ('+f.hurt+').'),()=>leave(f.loan,f.loan?1:3+f.hurt,'You pack the things you know will get forgotten. Halfway through, your own hand catches in a pocket and you stand a moment without being able to move.'))
    if(c.job==='hand'||c.job==='oath'||c.job==='house'||f.waited||trust(c,k)>=5)talk(add,'room','Let them tell you their own old story','Sit until dawn. Two days apart without resentment.',()=>{
      f.waited++;f.hurt=0
      leave(false,2,'It starts with the first time somebody really frightened them. It ends in a small, rather ordinary room a few doors from where you’re sitting. You realise with a shock that you’ve been there together. You ask to hear that part again.')
    },{hours:5})
    return
  }
  if(f.pace===4){
    if(far(c)){
      if(!f.sent)talk(add,'answer','Send a note after them','Take a day off the journey. Keep a copy in the room.',text=>{
        f.sent=text||'I’m here.';f.returning=Math.max(c.hour,f.returning-24)
        c.log('The carrier folds it into his cap. Your own copy lies open on the table. “'+f.sent+'”')
      },{cost:c.job==='folio'?{}:{ink:1},input:{label:'On the back of an envelope',initial:'I’ve remembered something else.',limit:100}})
      talk(add,'alone','Sleep in the empty room','Pass up to eight hours.',()=>{
        c.log(d.empty)
      },{hours:Math.min(8,f.returning-c.hour)})
    }else talk(add,'welcome','Meet at the foot of the stairs','Hear what happened on the road.',()=>{
      f.pace=5;c.log('The last letter comes out of a pocket before either of you thinks of the post. “'+d.letter+'”'+(f.sent?' They unfold your note. “'+f.sent+'”':''))
    })
    return
  }
  if(f.pace===5){
    const choose=(key,line,title)=>{
      f.pace=6;f.practice=key;f.keptWord=line||'Come back when you’re ready.'
      c.mark('life'+key,title)
      if(key==='near'){bond(c,k,2);f.hurt=0}
      c.log('“'+f.keptWord+'”\n\n'+(key==='near'?d.share:key==='far'?d.far:d.empty))
    }
    const words={label:'What will you promise?',initial:'I will make room for what I don’t know.',limit:120}
    talk(add,'near','Keep a shared record','Write the promise you want to keep. Together, an extra 3 coin on shared work. Requires patience or a confidence.',text=>choose('near',text,'Made room for two lives at the Firkin'),{input:words,disabled:!f.waited&&f.confide==='keep'?'Hear their story first':''})
    if(!f.waited&&f.confide==='keep')talk(add,'unlock','Stay to hear their story','A night of listening.',()=>{f.waited++;c.log('You hear everything. Much of it is very funny. It takes an effort to keep your mouth shut when you think you know what comes next. More often than not you’re wrong.')},{hours:8})
    talk(add,'far','Keep separate seasons','Your bond stays. They send supplies after each new deed. Domestic work takes longer.',text=>choose('far',text,'Learned to come and go'),{input:{...words,initial:'There will be a light so you can find the door.'}})
    return
  }
  if(f.practice==='far'&&c.fame>f.event)talk(add,'parcel','Open the travel parcel','One household parcel. Another comes after a new deed.',()=>{
    f.event=c.fame;const gift={lin:'iron',reed:'ink',war:'fish'}[k];c.give(gift,2)
    c.log('Two '+gift+'. A half sheet comes with it, folded into the shape of a door. “'+f.keptWord+'”')
  })
  if(f.practice==='near'&&f.shared!==c.day)talk(add,'remember','Add a line to the shared book','One day at a time. Earn heart and trust.',text=>{
    f.shared=c.day;f.entry=text||'Nothing much today.';bond(c,k);c.xp('heart')
    c.log(n+' turns the book round and reads aloud. “'+f.entry+'”')
  },{input:{label:'One thing that happened today',initial:f.entry||'The morning was cold.',limit:100},hours:1})
}
